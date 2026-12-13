# 贡献和维护 / Maintenance

## 官方模板

仅接收脚本、测试、文档和协议修复。不要提交题库、答案包、分片或纠错候选。测试使用临时合成样本。main 要求 PR、validate-community-bank 检查通过和审阅对话解决。单人维护者检查最新提交并手动合并，无需第二名审核者。旧客户端生成的数据 PR 不予收录。

## 独立仓库维护者

下列步骤只用于从模板新建的独立仓库。先确认非计分练习授权、数据来源、验证方式和 CC0 公开分发许可。公开 PR 本身就会披露数据，请在提交前审核。禁止账号、原题、原文答案、解析、日志、密钥及无权分享的指纹。存疑时保留原条目。

1. 使用 Node.js 24。仅将已获准的候选答案包放在本机 contributions/ 下，文件名使用小写字母、数字和连字符，扩展名为 .json。执行 node scripts/check.mjs，排查格式、重复和冲突。格式正确不能证明授权或答案正确。
2. 人工核对后，将接受的 entries 按 question 的前两个十六进制字符分组，合并至 shards/xx.json，按 question 升序排列，保持 schema 为 1。移除本次已处理的候选文件。详见 [FORMAT.md](FORMAT.md)。
3. 执行 node scripts/check.mjs catalog 生成分片摘要和新版本，然后执行 node --test 和 node scripts/check.mjs。仅在自己的仓库提交 PR，通过检查后由维护者复核及合并。
4. 纠错或撤下请联系该独立库的维护者。公开问题只提供必要的指纹、版本与问题类型，敏感信息通过获准的私密渠道处理。核实后更新或移除对应条目，移除空分片，再执行第 3 步。若使用旧版 corrections/ 协议，先核对原版本和答案，仅在本地放入一份已审核候选，执行 node scripts/check.mjs apply-correction <id>.json 并复核差异。不要合并未审核的候选。
5. 用户下次手动同步成功后使用新版本。历史提交、离线缓存及第三方副本可能仍包含旧数据。

## English

Upstream accepts tooling, documentation and protocol PRs only. One maintainer reviews changes manually after required CI. Never send course data upstream. In your independent repository, confirm practice authorization, provenance, verification and CC0 rights before any public submission. Validate candidates locally using Node 24 and node scripts/check.mjs. Group approved entries by the first two hex digits of the question fingerprint, merge and sort by question in shards/xx.json, then remove processed candidates. Run node scripts/check.mjs catalog, node --test and node scripts/check.mjs. Require CI and manual review. Handle correction and removal requests in the repository that distributes the data. Update the affected shards and rebuild the catalog. Old copies may persist.
