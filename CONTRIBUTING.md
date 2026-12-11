# 贡献、审核与维护 / Contributing and maintaining

## 提交一份候选

1. 在明确获准自动化的非计分环境完成练习。仅主动导出扩展已核验的答案，确认你可以公开分发指纹并作出 [CC0 1.0](LICENSE-DATA.md) 的许可。
2. Fork 仓库，以新文件 `contributions/<短名>.json` 创建 GitHub PR。文件名只使用小写字母、数字和连字符。文件、文件名、PR 描述及日志都要避免账号、个人信息、课程标识、原题、答案原文及密钥。 [Fork 社区库](https://github.com/971872015/mastery-community-bank/fork) · [发起 PR](https://github.com/971872015/mastery-community-bank/compare)
3. 完成 PR 模板的授权声明，按审核意见处理重复、冲突或来源问题。公开 PR、提交和 fork 可能会被第三方复制。仅在获准公开时提交。

## 审核和发布

维护者核对许可声明、非计分授权、来源可核验性和答案验证方式。需要核实的原始资料只走获准的非公开渠道。核验失败或有分歧时保留现有可信数据。

- Node.js 24 下执行 `node --test` 和 `node scripts/check.mjs`。检查覆盖格式、分片摘要、重复、冲突及 PR 版本变化。哈希格式检查无法证明来源、正确性或授权。
- 审核通过后，在受保护分支的审核流程中将接受条目按题目指纹前两位写入 `shards/<前缀>.json`，按题目指纹排序。如果候选文件曾合并到 `contributions/`，同步移除已接收的候选，避免同题重复。
- 运行 `node scripts/check.mjs catalog` 计算原始分片摘要并在内容变化时递增版本，再次执行检查并提交审核。初始 `main` 留空，后续版本经过人工审核才能发布。
- 本仓库采用单人维护。所有变更须通过 PR，`main` 强制要求 `validate-community-bank` 检查通过，并要求解决审阅中的对话。GitHub 不要求第二位独立审核者。维护者人工审阅最新版本的 PR，记录审核结论，再手动合并。自动合并关闭，主分支规则限制绕过、直接推送、强推和删除。 [GitHub 分支规则说明](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)

## 纠错、撤下与权利投诉

普通纠错可用 GitHub Issue，提供题目指纹、目录版本及问题类型。涉及隐私、权限证据或版权时，先通过脱敏请求联系维护者，获取非公开提交渠道。 [提交脱敏问题](https://github.com/971872015/mastery-community-bank/issues/new)

维护者应核对请求并在确认后更正或移除当前分片条目，重新生成索引并发布更高版本；下一次成功同步会替换客户端缓存。需要移除历史敏感数据时，由仓库维护者评估 GitHub 的清理流程及影响。旧 Git 提交、已保存的缓存和第三方副本可能继续存在。CC0 已有效作出的权利处置与撤下当前副本是独立事项。 [GitHub 敏感数据删除说明](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)

## English summary

Create a PR containing only the fingerprint-only export in `contributions/<short-name>.json` after checking authorization and completing the CC0 declaration in the PR template. Maintainers review rights and evidence, promote accepted records manually and rebuild the versioned catalog. Keep the curated answer in place while reviewing a dispute. To request a correction or removal, send the fingerprint and version in a sanitized issue and ask for a private contact if details are sensitive. A correction or removal takes effect for clients after their next successful sync. Older copies may persist.

This repository has one maintainer. Changes to `main` require a PR, a passing `validate-community-bank` check and resolved review conversations. GitHub does not require a second approver. The maintainer reviews the latest revision, records the decision on the PR and merges manually. Auto-merge is disabled.
## 纠正已收录答案

扩展可提交只含指纹的 `corrections/<id>.json`。贡献者须确认有权公开这些指纹，且原社区答案已被明确判错、修订答案已通过平台验证。PR 校验题目身份、旧答案指纹、目录版本、候选格式及冲突。维护者应根据授权和核验情况作出审核决定。

1. 在候选 PR 核验分享权、实际作答证据和当前目录版本；每个 PR 只处理一个知识点条目的纠错。过期候选应按最新目录重新核对，禁止直接提高文件里的版本号。
2. 在维护者可写的分支上，从最新 `main` 检出并复制这一份已审核的候选文件。提交者的公开 fork 可以保留禁止上游改写的设置。执行 `node scripts/check.mjs apply-correction <id>.json`，它会在原分片替换条目、重算摘要、递增目录版本，并移除已采用的候选文件。
3. 提交正式收录 PR，关联原候选 PR。通过 CI 后，由维护者人工审核最新提交并手动合并分片和目录变更，然后关闭原候选 PR。不要合并仍含待审核纠错文件的提交。用户下次手动同步时会取得修订后的分片。

For a correction, review the fingerprint-only proposal against the exact current catalog and check its source and redistribution rights. Copy the reviewed file to a writable maintainer branch based on current `main`, run `node scripts/check.mjs apply-correction <id>.json`, and open a linked publication PR for maintainer review and required CI. Users obtain the new shard on their next sync.
