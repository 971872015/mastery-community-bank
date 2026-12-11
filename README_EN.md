# Mastery Community Bank

[中文](README.md) · [Data format](FORMAT.md) · [Contributing and review](CONTRIBUTING.md)

A manually reviewed bank of fingerprinted answers for Mastery Study Assistant, for explicitly authorized automation of ungraded practice only. It consists of static GitHub data and review tooling. [Extension and installation instructions](https://github.com/971872015/zhihuishu-mastery-assistant)

To sync the extension, use `https://github.com/971872015/mastery-community-bank` as the community source. The extension reads the public catalog on `main`, verifies the shard hashes and caches the resulting version locally. The initial catalog is empty. [GitHub Raw catalog](https://raw.githubusercontent.com/971872015/mastery-community-bank/main/catalog.json)

Export a contribution voluntarily after results have been verified. Confirm your redistribution rights, then submit the fingerprint-only JSON to `contributions/` via a GitHub PR. Clients read curated shards indexed in the catalog. A maintainer reviews every promotion, correction or removal. For public corrections, include the question fingerprint, catalog version and issue type. Request a private contact if details are sensitive. [Contribution guide](CONTRIBUTING.md) · [Open a contribution PR](https://github.com/971872015/mastery-community-bank/compare) · [Report a sanitized issue](https://github.com/971872015/mastery-community-bank/issues/new)

When explicitly enabled per course, the extension may open a fingerprint-only correction candidate under `corrections/`. The maintainer reviews and manually merges a separate publication PR for the corrected shard. Clients receive the replacement on their next manual sync. [Correction review workflow](CONTRIBUTING.md#纠正已收录答案)

This repository has one maintainer. The protected `main` branch requires a PR, the `validate-community-bank` check and resolved review conversations. The maintainer reviews the latest revision and merges manually. GitHub does not require a second approver. [Contributing and review](CONTRIBUTING.md)

Tooling and docs are provided under [MIT](LICENSE). Curated data is dedicated under [CC0 1.0](LICENSE-DATA.md). See [privacy](PRIVACY.md) and the [disclaimer](DISCLAIMER.md).
