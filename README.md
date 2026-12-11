# Mastery Community Bank

[English](README_EN.md) · [指纹与文件格式](FORMAT.md) · [贡献与审核](CONTRIBUTING.md)

为掌握度学习助手提供经过人工审核的指纹化答案。使用范围限于明确获准自动化的非计分练习。库仅包含静态数据和审核工具，使用 GitHub 托管。 [扩展项目与安装说明](https://github.com/971872015/zhihuishu-mastery-assistant)

## 同步

在扩展点「同步社区答案库」，确认来源为 `https://github.com/971872015/mastery-community-bank`。客户端读取 `main` 分支上的公开目录，校验分片内容，按目录版本和分片摘要更新本地缓存。初版目录为空。 [GitHub Raw 数据目录](https://raw.githubusercontent.com/971872015/mastery-community-bank/main/catalog.json)

## 贡献、纠错和删除

从扩展主动导出经过练习结果核验的答案贡献文件，核对授权后通过 GitHub PR 提交到 `contributions/`。客户端仅读取经过人工审核后写入 `shards/` 且列入 `catalog.json` 的数据。普通纠错只需提供题目指纹、目录版本和问题类型。涉及非公开资料时，先请求维护者提供私密联系方式。 [贡献指南](CONTRIBUTING.md) · [创建贡献 PR](https://github.com/971872015/mastery-community-bank/compare) · [提交脱敏问题](https://github.com/971872015/mastery-community-bank/issues/new)

扩展中按课程启用的自动纠错可以提交 `corrections/` 候选 PR；维护者核验后另行提交分片更新，用户在下一次同步收到修订。 [纠错审核流程](CONTRIBUTING.md#纠正已收录答案)

维护要求包括保护 `main`、通过 PR 提交、至少一位有写权限的维护者审核、通过 `validate-community-bank` 检查，以及更新后重新审核。同时限制绕过、强推和删除。 [GitHub 受保护分支说明](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

代码和文档采用 [MIT](LICENSE)，已审核数据采用 [CC0 1.0](LICENSE-DATA.md)。另请阅读 [隐私说明](PRIVACY.md) 和 [免责声明](DISCLAIMER.md)。
