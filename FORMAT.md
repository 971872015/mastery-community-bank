# 数据格式 / Data format

静态数据和贡献文件为 UTF-8 JSON。字段和值使用下述固定结构，禁止附带文字、课程标识、账号或时间元数据。 All documents use schema 1, exact keys and UTF-8 JSON without BOM or duplicate object keys.

## 索引及分片 / Catalog and shards

以下仅为历史 v1 的空目录示例，当前版本见 [catalog.json](catalog.json)。 Historical v1 example only.

```json
{"schema":1,"version":1,"shards":{}}
```

`version` 是正的 JavaScript 安全整数。每次增加、修改或删除分片都应提高版本。每个 `shards` 键是两位小写十六进制前缀，值是同名 `shards/<前缀>.json` 文件**原始字节**的 SHA-256 小写十六进制。保持字节编码和换行稳定。仓库的 `.gitattributes` 保留 JSON 原始字节。

The client fetches the catalog and requests only new or changed shards by exact digest. Removing a listed shard evicts that shard on the next successful sync. A shard is a nonempty `{"schema":1,"entries":[...]}`, sorted by question fingerprint. Every question fingerprint starts with the shard's two-character prefix and appears only once across the bank.

## 条目及贡献文件 / Entries and contributions

每条记录仅包含 `question`、`options` 和 `answer`。指纹均为 UTF-8 输入的 SHA-256 小写 64 位十六进制。

1. 文本规范化依次做 JavaScript NFKC、将所有 JavaScript `\s+` 替换成一个 ASCII 空格及 `trim()`。题型为 `single`、`multi` 或 `judge`。
2. 题目指纹 `question` 是 `JSON.stringify([stem, type, options])` 的哈希。题干和选项都已规范化，选项字符串按 JavaScript 默认 `sort()` 排序。
3. 每个选中选项的指纹为 `SHA256(JSON.stringify(["msa-option-v1", question, optionText]))`，其中选项文本已规范化。条目的 `options` 包含 1 到 8 项，按默认 `sort()` 排序，不能重复。
4. `answer` 为 `SHA256(JSON.stringify(["msa-answer-v1", question, options]))`。其中 `options` 是已排序的选中选项指纹数组。题目匹配后，扩展还要重新计算当前选项并校验题型和所选项数。

The contribution envelope uses the same `{"schema":1,"entries":[...]}` structure. Fields store fingerprints only. Optional fields and empty contribution files fail validation. An executable synthetic arithmetic example is in [the tests](tests/check.test.mjs).

| 文件 / File | 上限 / Limit |
| --- | --- |
| `catalog.json` | 32 KiB |
| 单个分片 / One shard | 256 KiB |
| 同版分片合计 / All shards of one version | 4 MiB |
| 单份贡献 / One contribution | 1 MiB and 1,000 entries |

SHA-256 指纹不等同于匿名化。已知题干和选项的人可重算指纹，因此仅可使用允许分享的数据。 Fingerprints permit comparison against already-known content. Only share fingerprints you have permission to redistribute.

## 兼容旧版的纠错候选格式（暂停接收）

`corrections/` 的候选文件不供客户端同步。文件要求精确字段 `schema`（1）、`question`（题目指纹）、`previousAnswer`（旧答案指纹）、`replacement`（标准答案条目）、`catalogVersion`（观察原答案时的目录版本）、`verification`（`platform-incorrect-then-correct`）。新条目必须保留相同的题目指纹，旧答案必须与当前可信条目匹配，目录版本须与当前版本完全相同。单个文件最大 4 KiB。

文件名为 `SHA256(JSON.stringify(["msa-answer-v1", question, [previousAnswer, replacement.answer]])).slice(0,32) + ".json"`。同一题目只能有一个待审核纠错。任何题目原文、课程标识、账号标识及解析字段都会导致格式检查失败。

Each correction must match the current catalog version and the answer fingerprint already published for that question. After review, a maintainer replaces the original entry and increments the catalog version. Candidate files remain outside the published catalog and have a 4 KiB limit.
