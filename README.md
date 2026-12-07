# Mastery Community Bank

[English](README_EN.md) · [指纹与文件格式](FORMAT.md) · [贡献与审核](CONTRIBUTING.md)

为掌握度学习助手提供经过人工审核的指纹化答案。使用范围限于明确获准自动化的非计分练习。库仅包含静态数据和审核工具，使用 GitHub 托管，无需专用服务器。

## 同步

在扩展点「同步社区答案库」，输入来源 `OWNER/mastery-community-bank`。发布后，客户端从 GitHub Raw 读取 `main` 分支上的 `catalog.json`，校验分片内容，按目录版本和分片摘要更新本地缓存。初版目录为空，真实课程数据不会作为种子导入。

```text
https://raw.githubusercontent.com/OWNER/mastery-community-bank/main/catalog.json
```

仅从你认可的维护者同步。文件校验验证完整性与格式，人工审核负责内容来源及答案可信度。

## 贡献、纠错和删除

从扩展主动导出经过练习结果核验的答案贡献文件，核对授权后通过 GitHub PR 提交到 `contributions/`。客户端仅消费审核后写入 `shards/` 且列入 `catalog.json` 的数据。通过格式校验的候选仍需人工审核；贡献者提交不会自动覆盖可信答案。纠错、撤下和权利投诉路径见 [贡献指南](CONTRIBUTING.md)。

首发前请在 GitHub 保护 `main`，要求 Pull Request、至少一位有写权限的人员审批、必过的 `validate-community-bank` 检查和更新后重新审核，并限制绕过、强推和删除。仓库维护者需要在远端配置这些规则。 [GitHub 受保护分支说明](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

代码和文档采用 [MIT](LICENSE)，已审核数据采用 [CC0 1.0](LICENSE-DATA.md)。另请阅读 [隐私说明](PRIVACY.md) 和 [免责声明](DISCLAIMER.md)。
