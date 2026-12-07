# Mastery Community Bank

[中文](README.md) · [Data format](FORMAT.md) · [Contributing and review](CONTRIBUTING.md)

A manually reviewed bank of fingerprinted answers for Mastery Study Assistant, for explicitly authorized automation of ungraded practice only. It consists of static GitHub data and review tooling.

To sync the extension, enter `OWNER/mastery-community-bank` and run community sync. The source must be publicly readable once released. The extension fetches `main/catalog.json` through GitHub Raw, verifies the shards and caches the resulting version locally. The initial catalog is empty.

Export a contribution voluntarily after results have been verified. Confirm your redistribution rights, then submit the fingerprint-only JSON to `contributions/` via a GitHub PR. Clients read curated shards indexed in the catalog. A maintainer reviews every promotion, correction or removal and increments the catalog version.

Before remote publication, protect `main` with required PR review by a maintainer, dismissal of stale approvals, the required `validate-community-bank` check and restrictions on bypass, force pushes and deletion. [GitHub protected branches guide](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

Tooling and docs are provided under [MIT](LICENSE). Curated data is dedicated under [CC0 1.0](LICENSE-DATA.md). See [privacy](PRIVACY.md) and the [disclaimer](DISCLAIMER.md).
