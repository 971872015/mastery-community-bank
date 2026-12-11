import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const limits = Object.freeze({
  catalog: 32 * 1024,
  shard: 256 * 1024,
  totalShards: 4 * 1024 * 1024,
  contribution: 1024 * 1024,
  contributionEntries: 1000,
});

const fingerprint = /^[a-f0-9]{64}$/;
const prefix = /^[a-f0-9]{2}$/;
const decoder = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true});
const sha256 = data => createHash('sha256').update(data).digest('hex');
const answerHash = (question, options) => sha256(JSON.stringify(['msa-answer-v1', question, options]));
const keyTokens = /"(?:\\.|[^"\\])*"(?:\s*(:))?/gs;

function fail(file, detail) {
  throw Error(file + ': ' + detail);
}

function countKeys(text) {
  let count = 0;
  for (const token of text.matchAll(keyTokens)) {
    if (token[1]) count++;
  }
  return count;
}

function keys(object, expected) {
  return object !== null && typeof object === 'object' && !Array.isArray(object) &&
    Object.keys(object).length === expected.length && expected.every(key => Object.hasOwn(object, key));
}

function json(raw, file, max) {
  if (raw.length > max) fail(file, 'exceeds the UTF-8 byte limit');
  let source, parsed;
  try {
    source = decoder.decode(raw);
    parsed = JSON.parse(source);
  } catch {
    fail(file, 'invalid UTF-8 JSON');
  }
  if (countKeys(source) !== countKeys(JSON.stringify(parsed))) fail(file, 'duplicate JSON keys');
  return parsed;
}

export function parseCatalog(raw, file = 'catalog.json') {
  const catalog = json(raw, file, limits.catalog);
  if (!keys(catalog, ['schema','version','shards']) || catalog.schema !== 1 ||
      !Number.isSafeInteger(catalog.version) || catalog.version < 1 ||
      catalog.shards === null || typeof catalog.shards !== 'object' || Array.isArray(catalog.shards) ||
      !Object.entries(catalog.shards).every(([name,digest]) =>
        prefix.test(name) && typeof digest === 'string' && fingerprint.test(digest))) {
    fail(file, 'invalid catalog format');
  }
  return catalog;
}

function checkEntry(row, file) {
  if (!keys(row, ['question','options','answer']) || typeof row.question !== 'string' ||
      !fingerprint.test(row.question) || typeof row.answer !== 'string' || !fingerprint.test(row.answer) ||
      !Array.isArray(row.options) || row.options.length < 1 || row.options.length > 8 ||
      row.options.some((hash, index) => typeof hash !== 'string' || !fingerprint.test(hash) ||
        (index > 0 && row.options[index - 1] >= hash))) {
    fail(file, 'invalid entry or unsorted/repeated option fingerprints');
  }
  if (answerHash(row.question, row.options) !== row.answer) fail(file, 'answer fingerprint mismatch');
}

function record(entries, row, file) {
  const previous = entries.get(row.question);
  if (previous) fail(file, (previous.answer === row.answer ? 'duplicate' : 'conflicting') +
    ' question fingerprint ' + row.question);
  entries.set(row.question, row);
}

export function parseEntries(raw, file, shard = null) {
  const payload = json(raw, file, shard ? limits.shard : limits.contribution);
  if (!keys(payload, ['schema','entries']) || payload.schema !== 1 ||
      !Array.isArray(payload.entries) || payload.entries.length === 0 ||
      (!shard && payload.entries.length > limits.contributionEntries)) {
    fail(file, 'invalid dataset format or entry count');
  }
  const found = new Map();
  for (const row of payload.entries) {
    checkEntry(row, file);
    if (shard && !row.question.startsWith(shard)) fail(file, 'question is in the wrong shard');
    record(found, row, file);
  }
  if (shard && payload.entries.some((row, index) => index > 0 &&
      payload.entries[index - 1].question > row.question)) fail(file, 'shard must be sorted by question fingerprint');
  return found;
}

export function parseCorrection(raw, file) {
  const data = json(raw,file,4096);
  if (!keys(data,['schema','question','previousAnswer','replacement','catalogVersion','verification']) ||
      data.schema!==1 || typeof data.question!=='string' || !fingerprint.test(data.question) ||
      typeof data.previousAnswer!=='string' || !fingerprint.test(data.previousAnswer) ||
      !Number.isSafeInteger(data.catalogVersion) || data.catalogVersion<1 ||
      data.verification!=='platform-incorrect-then-correct') fail(file,'invalid correction format');
  checkEntry(data.replacement,file);
  if (data.replacement.question!==data.question || data.replacement.answer===data.previousAnswer) {
    fail(file,'correction must change the answer of the same question');
  }
  return data;
}

function readCorrections(root,catalog,entries) {
  const questions = new Set();
  const list = [];
  for (const name of dataDirectory(root,'corrections',/^[a-f0-9]{32}\.json$/)) {
    const file = 'corrections/'+name;
    const data = parseCorrection(dataFile(join(root,file),4096),file);
    const expected = answerHash(data.question,[data.previousAnswer,data.replacement.answer]).slice(0,32)+'.json';
    if (name!==expected) fail(file,'correction filename does not match fingerprints');
    if (data.catalogVersion!==catalog.version || entries.get(data.question)?.answer!==data.previousAnswer) {
      fail(file,'base catalog version or original answer conflicts with the trusted entry');
    }
    if (questions.has(data.question)) fail(file,'duplicate or conflicting pending correction');
    questions.add(data.question);
    list.push({file,data});
  }
  return list;
}

function dataFile(file, max) {
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > max) fail(basename(file), 'expected a regular file within the byte limit');
  return readFileSync(file);
}

function dataDirectory(root, name, namePattern) {
  const directory = join(root, name);
  let stat;
  try { stat = lstatSync(directory); }
  catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  if (!stat.isDirectory()) fail(name, 'expected a regular directory');
  return readdirSync(directory, {withFileTypes:true}).map(item => {
    if (!item.isFile() || !namePattern.test(item.name)) fail(name, 'unexpected file or directory');
    return item.name;
  }).sort();
}

function readShards(root) {
  const entries = new Map();
  const hashes = {};
  let totalBytes = 0;
  for (const name of dataDirectory(root, 'shards', /^[a-f0-9]{2}\.json$/)) {
    const shard = name.slice(0, 2);
    const file = 'shards/' + name;
    const raw = dataFile(join(root, file), limits.shard);
    totalBytes += raw.length;
    if (totalBytes > limits.totalShards) fail('shards', 'exceeds the total byte limit');
    hashes[shard] = sha256(raw);
    for (const row of parseEntries(raw, file, shard).values()) record(entries, row, file);
  }
  return {hashes, entries};
}

function sameHashes(left, right) {
  return Object.keys(left).length === Object.keys(right).length &&
    Object.entries(left).every(([key, digest]) => Object.hasOwn(right, key) && right[key] === digest);
}

export function verifyVersion(catalog, previous) {
  const changed = !sameHashes(catalog.shards, previous.shards);
  if (changed ? catalog.version <= previous.version : catalog.version !== previous.version) {
    fail('catalog.json', changed ? 'changed shards require an increased version' : 'unmodified shards must retain the version');
  }
}

export function check(root, previous) {
  const catalog = parseCatalog(dataFile(join(root,'catalog.json'), limits.catalog));
  const {hashes, entries} = readShards(root);
  if (!sameHashes(catalog.shards, hashes)) fail('catalog.json', 'shard names or exact byte digests do not match');
  if (previous) verifyVersion(catalog, previous);
  const curated = entries.size;
  const corrections = readCorrections(root,catalog,entries).length;
  for (const name of dataDirectory(root, 'contributions', /^[a-z0-9][a-z0-9-]{0,63}\.json$/)) {
    const file = 'contributions/' + name;
    const raw = dataFile(join(root, file), limits.contribution);
    for (const row of parseEntries(raw, file).values()) record(entries, row, file);
  }
  return {version:catalog.version, shards:Object.keys(hashes).length, curated, candidates:entries.size-curated, corrections};
}

export function applyCorrection(root,name) {
  const catalogFile = join(root,'catalog.json');
  const oldCatalog = dataFile(catalogFile,limits.catalog);
  const catalog = parseCatalog(oldCatalog);
  const {hashes,entries} = readShards(root);
  if (!sameHashes(catalog.shards,hashes)) fail('catalog.json','rebuild or restore the catalog before applying a correction');
  const [record,...other] = readCorrections(root,catalog,entries);
  if (!record || other.length || record.file!=='corrections/'+name) {
    fail('corrections','check out only the single approved proposal to apply');
  }
  const {data,file} = record;
  const shard = data.question.slice(0,2);
  const target = join(root,'shards',shard+'.json');
  const oldShard = dataFile(target,limits.shard);
  const rows = parseEntries(oldShard,target,shard);
  rows.set(data.question,data.replacement);
  const body = Buffer.from(JSON.stringify({schema:1,entries:[...rows.values()]},null,2)+'\n');
  parseEntries(body,target,shard);
  if (Object.keys(hashes).reduce((total,prefix)=>total+(prefix===shard ? body.length :
      lstatSync(join(root,'shards',prefix+'.json')).size),0)>limits.totalShards) fail('shards','exceeds the total byte limit');
  if (catalog.version===Number.MAX_SAFE_INTEGER) fail('catalog.json','version has reached the safe integer limit');
  const next = {...catalog,version:catalog.version+1,shards:{...hashes,[shard]:sha256(body)}};
  const raw = Buffer.from(JSON.stringify(next,null,2)+'\n');
  parseCatalog(raw);
  try {
    writeFileSync(target,body);
    writeFileSync(catalogFile,raw);
    unlinkSync(join(root,file));
  } catch (error) {
    writeFileSync(target,oldShard);
    writeFileSync(catalogFile,oldCatalog);
    throw error;
  }
  return next;
}

export function rebuild(root) {
  const file = join(root, 'catalog.json');
  const old = parseCatalog(dataFile(file, limits.catalog));
  const {hashes} = readShards(root);
  if (sameHashes(old.shards, hashes)) return old;
  if (old.version === Number.MAX_SAFE_INTEGER) fail('catalog.json', 'version has reached the safe integer limit');
  const next = {schema:1, version:old.version + 1, shards:hashes};
  const raw = Buffer.from(JSON.stringify(next, null, 2) + '\n');
  parseCatalog(raw);
  writeFileSync(file, raw);
  return next;
}

function baseCatalog(root, commit) {
  if (!/^[a-f0-9]{40}$/.test(commit)) throw Error('Provide a 40-character Git commit hash for --base');
  const raw = execFileSync('git', ['show', commit + ':catalog.json'], {cwd:root, maxBuffer:limits.catalog});
  return parseCatalog(raw, 'base catalog');
}

function main() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const [command, option, commit, ...extra] = process.argv.slice(2);
  if (command === 'catalog' && !option) console.log(JSON.stringify(rebuild(root)));
  else if (command === 'apply-correction' && /^[a-f0-9]{32}\.json$/.test(option || '') && !commit) {
    console.log(JSON.stringify(applyCorrection(root,option)));
  }
  else if ((!command || command === 'check') &&
      (!option || (option === '--base' && commit)) && !extra.length) {
    console.log(JSON.stringify(check(root, option ? baseCatalog(root, commit) : undefined)));
  } else throw Error('Usage: node scripts/check.mjs [check [--base <commit>] | catalog | apply-correction <filename>]');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
