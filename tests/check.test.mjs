import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { applyCorrection, check, limits, parseCatalog, parseEntries, rebuild, verifyVersion } from '../scripts/check.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
const pack = entries => Buffer.from(JSON.stringify({schema:1, entries}) + '\n');
const first = example('2 + 3 = ?', 'single', ['4','5','6'], ['5']);
const wrong = example('2 + 3 = ?', 'single', ['6','5','4'], ['4']);
const second = example('3 + 4 = ?', 'single', ['6','7','8'], ['7']);
const empty = {schema:1, version:1, shards:{}};

function example(stem, type, options, selected) {
  const norm = text => text.normalize('NFKC').replace(/\s+/g, ' ').trim();
  const question = digest(JSON.stringify([norm(stem), type, options.map(norm).sort()]));
  const fingerprints = selected.map(text => digest(JSON.stringify(['msa-option-v1', question, norm(text)]))).sort();
  const answer = digest(JSON.stringify(['msa-answer-v1', question, fingerprints]));
  return {question, options:fingerprints, answer};
}

function repository(t) {
  const parent = resolve(tmpdir());
  const root = mkdtempSync(join(parent, 'msa-community-test-'));
  t.after(() => {
    assert.ok(dirname(root) === parent && basename(root).startsWith('msa-community-test-'));
    rmSync(root, {recursive:true, force:true});
  });
  mkdirSync(join(root,'shards'));
  mkdirSync(join(root,'contributions'));
  writeFileSync(join(root,'catalog.json'),JSON.stringify(empty));
  return root;
}

function curated(root, row) {
  const path = join(root, 'shards', row.question.slice(0,2) + '.json');
  writeFileSync(path, pack([row]));
  return path;
}

test('empty version, add curated shard, then withdraw it in a newer version', t => {
  const root = repository(t);
  assert.deepEqual(check(root), {version:1, shards:0, curated:0, candidates:0, corrections:0});
  const shard = curated(root, first);
  assert.throws(() => check(root), /exact byte digests/);
  const next = rebuild(root);
  assert.equal(next.shards[first.question.slice(0,2)], digest(readFileSync(shard)));
  assert.equal(next.version, 2);
  assert.deepEqual(check(root, empty), {version:2, shards:1, curated:1, candidates:0, corrections:0});
  assert.deepEqual(rebuild(root), next);
  rmSync(shard);
  assert.deepEqual(rebuild(root), {schema:1, version:3, shards:{}});
  assert.deepEqual(check(root, next), {version:3, shards:0, curated:0, candidates:0, corrections:0});
});

test('candidate entries never become curated automatically', t => {
  const root = repository(t);
  writeFileSync(join(root,'contributions','synthetic.json'),pack([first]));
  assert.deepEqual(check(root), {version:1, shards:0, curated:0, candidates:1, corrections:0});
  assert.deepEqual(rebuild(root), empty);
  assert.deepEqual(check(root), {version:1, shards:0, curated:0, candidates:1, corrections:0});
});

test('review replaces the exact original shard entry and rejects stale or private proposals', t=>{
  const root = repository(t);
  const file = curated(root,wrong);
  const previous = rebuild(root);
  const directory = join(root,'corrections');
  mkdirSync(directory);
  const proposal = {schema:1,question:first.question,previousAnswer:wrong.answer,replacement:first,
    catalogVersion:previous.version,verification:'platform-incorrect-then-correct'};
  const name = digest(JSON.stringify(['msa-answer-v1',first.question,[wrong.answer,first.answer]])).slice(0,32)+'.json';
  const request = join(directory,name);
  writeFileSync(request,JSON.stringify({...proposal,course:'never public'}));
  assert.throws(()=>check(root),/invalid correction format/);
  writeFileSync(request,JSON.stringify({...proposal,catalogVersion:previous.version+1}));
  assert.throws(()=>check(root),/version or original answer/);
  writeFileSync(request,JSON.stringify({...proposal,catalogVersion:previous.version-1}));
  assert.throws(()=>check(root),/version or original answer/);
  writeFileSync(request,JSON.stringify(proposal));
  assert.equal(check(root).corrections,1);
  assert.deepEqual([...parseEntries(readFileSync(file),file).values()],[wrong]);
  assert.equal(applyCorrection(root,name).version,previous.version+1);
  assert.equal(check(root,previous).corrections,0);
  assert.deepEqual([...parseEntries(readFileSync(file),file).values()],[first]);
  writeFileSync(request,JSON.stringify(proposal));
  assert.throws(()=>check(root),/version or original answer/);
});

test('rejects corrections for missing entries and competing corrections for one question', t=>{
  const root = repository(t);
  curated(root,wrong);
  const {version} = rebuild(root);
  const directory = join(root,'corrections');
  mkdirSync(directory);
  const propose = (replacement,previousAnswer)=>{
    const {question} = replacement;
    const name = digest(JSON.stringify(['msa-answer-v1',question,[previousAnswer,replacement.answer]])).slice(0,32)+'.json';
    const file = join(directory,name);
    writeFileSync(file,JSON.stringify({schema:1,question,previousAnswer,replacement,catalogVersion:version,
      verification:'platform-incorrect-then-correct'}));
    return file;
  };
  const absent = propose(second,wrong.answer);
  assert.throws(()=>check(root),/version or original answer/);
  rmSync(absent);
  const conflict = example('2 + 3 = ?', 'single', ['4','5','6'], ['6']);
  propose(first,wrong.answer);
  propose(conflict,wrong.answer);
  assert.throws(()=>check(root),/duplicate or conflicting pending correction/);
});

test('duplicates and conflicting answers are rejected in and across files', t => {
  assert.equal(first.question, wrong.question);
  assert.notEqual(first.answer, wrong.answer);
  assert.throws(() => parseEntries(pack([first,first]),'candidate'), /duplicate question/);
  assert.throws(() => parseEntries(pack([first,wrong]),'candidate'), /conflicting question/);
  const root = repository(t);
  curated(root, first);
  rebuild(root);
  const path = join(root,'contributions','sample.json');
  writeFileSync(path,pack([wrong]));
  assert.throws(() => check(root), /conflicting question/);
  writeFileSync(path,pack([first]));
  assert.throws(() => check(root), /duplicate question/);
  writeFileSync(path,pack([second]));
  writeFileSync(join(root,'contributions','another.json'),pack([second]));
  assert.throws(() => check(root), /duplicate question/);
});

test('rejects excess fields, unsafe shapes, duplicate JSON keys and non-UTF-8 data', () => {
  for (const record of [
    {...first, course:'synthetic'},
    {...first, question:'nonhash'},
    {...first, options:[first.options[0],first.options[0]]},
    {...first, answer:'0'.repeat(64)},
  ]) assert.throws(() => parseEntries(pack([record]),'candidate'), /invalid entry|fingerprint mismatch/);
  assert.throws(() => parseEntries(Buffer.from('{"schema":1,"schema":1,"entries":[]}'),'candidate'), /duplicate JSON keys/);
  assert.throws(() => parseEntries(Buffer.from([0xc0,0x80]),'candidate'), /invalid UTF-8/);
  assert.throws(() => parseEntries(Buffer.alloc(limits.contribution+1),'candidate'), /byte limit/);
  assert.throws(() => parseCatalog(Buffer.from('{"schema":1,"version":1,"shards":{"__proto__":{}}}')), /invalid catalog/);
});

test('accepts a formatted contribution over 256 KiB and retains the entry limit', () => {
  const options = ['1','2','3','4','5','6','7','8'];
  const entries = Array.from({length:1001}, (_, index) => example('Synthetic question '+index, 'multi', options, options));
  const formatted = Buffer.from(JSON.stringify({schema:1, entries:entries.slice(0,825)}, null, 2));
  assert.ok(formatted.length > 256 * 1024);
  assert.equal(parseEntries(formatted, 'candidate').size, 825);
  assert.throws(() => parseEntries(pack(entries), 'candidate'), /entry count/);
});

test('shard prefix, order and raw digests must match', t => {
  const prefix = first.question.slice(0,2);
  const secondPrefix = prefix === '00' ? 'ff' : '00';
  assert.throws(() => parseEntries(pack([first]),'shard',secondPrefix), /wrong shard/);
  const samePrefix = prefix + 'f'.repeat(62);
  const row = {...first, question:samePrefix,
    answer:digest(JSON.stringify(['msa-answer-v1',samePrefix,first.options]))};
  assert.throws(() => parseEntries(pack([row,first]),'shard',prefix), /sorted by question/);
  const root = repository(t);
  const shard = curated(root,first);
  rebuild(root);
  writeFileSync(shard, Buffer.concat([readFileSync(shard), Buffer.from(' \n')]));
  assert.throws(() => check(root), /exact byte digests/);
});

test('a data change needs a new version and an unchanged set keeps its version', () => {
  const changed = {...empty, shards:{ab:'0'.repeat(64)}};
  assert.throws(() => verifyVersion(changed,empty), /increased version/);
  assert.throws(() => verifyVersion({...empty,version:2},empty), /retain the version/);
  assert.doesNotThrow(() => verifyVersion({...changed,version:2},empty));
});
