# 维护与反馈 · Maintenance

目前仅维护者发布获准分发的数据，暂不接收外部答案包、自动投稿或纠错数据 PR。工具和协议问题请使用合成样本。请勿粘贴题目原文、课程标识、登录信息或解析。

## 纠错与撤下

在 Issues 中说明目录版本和问题类型。可引用已公开的条目指纹。涉及非公开信息请先请求私下联系。维护者核实后更正或移除相应条目，更新目录并走 PR 审核。历史提交与已下载副本可能保留旧内容。

## 发布检查

1. 公开前核实来源、逐题验证记录和 CC0 1.0 分发许可。课程练习授权与数据分发授权分别确认。
2. 仅将审核通过的指纹按题目指纹前两位分片、按题目指纹排序。删除空分片。执行 node scripts/check.mjs catalog，再运行 node --test 和 node scripts/check.mjs。
3. 保留受保护主分支、必需 CI 和单维护者人工审阅。PR 合并后从公开目录验证增量同步。禁止自动合并未审核内容。

Only the maintainer publishes authorized, verified fingerprints under CC0 1.0. External data submissions are closed. Report corrections or removal requests with the catalog version and a published fingerprint only. Request private contact for sensitive reports. Protected main requires PRs, CI and manual maintainer review.
