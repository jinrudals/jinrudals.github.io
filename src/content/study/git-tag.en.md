---
title: "Tag"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Tag in Git."
tags: [git, version-control]
series: git
part: misc
order: 6
draft: false
---
## 1. What is a Tag?

A tag is a named reference to a specific Git object, typically a commit. Tags are commonly used to identify released versions, milestones and reproducible build baselines. Unlike a branch, a tag does not advance automatically when new commits are created.

```
A --- B --- C --- D --- E (main)
            ^          ^
          v1.0.0     v1.1.0
```

The tags remain attached to their selected objects even when main advances.

## 2. Lightweight and Annotated Tags

<table><tbody><tr><th><p>Type</p></th><th><p>Representation</p></th><th><p>Typical use</p></th></tr><tr><td><p>Lightweight tag</p></td><td><p>A reference directly to an object, usually a commit.</p></td><td><p>Temporary or simple local markers.</p></td></tr><tr><td><p>Annotated tag</p></td><td><p>A reference to a tag object containing target, tagger information, date and message.</p></td><td><p>Versioned releases and important milestones.</p></td></tr></tbody></table>

```
Lightweight: refs/tags/v1.0.0 -> commit C
Annotated:   refs/tags/v1.1.0 -> tag object -> commit E
```

```bash
git tag checkpoint
# Alternative: create an annotated release tag.
git tag -a v1.1.0 -m "Release version 1.1.0"
```

Annotated tags may also be cryptographically signed using an appropriately configured signing key. Signing does not by itself guarantee that the release passed tests; verification and trust policies are still required.

## 3. Create, Inspect and Publish Tags

```bash
git tag -a v1.0.0 <commit-id> -m "Release version 1.0.0"
git tag --list
git show v1.0.0
git log -1 v1.0.0
```

If no target is provided, git tag normally tags HEAD. Confirm the intended revision, build and test evidence before creating a release tag.

```bash
git push origin v1.0.0
```

An ordinary branch push does not necessarily push tags. Push the intended tag explicitly. git push --tags publishes all local tags, and --follow-tags can publish missing reachable annotated tags together with branch updates. Prefer explicit release tag publication when only one version is intended.

```bash
git fetch origin --tags
git switch --detach v1.0.0
# Or create a maintenance branch instead:
git switch -c maintenance/1.0 v1.0.0
```

The two switch commands illustrate alternatives. Checking out a tag directly normally detaches HEAD. Create a branch if new commits should belong to a named development line.

## 4. Tag vs. Release

**An annotated tag and a Release are different concepts.** An annotated tag is a native Git object with metadata and a message. A Release is usually an additional hosting-platform record associated with a Git tag, with release notes, downloadable artifacts and possibly other metadata. A platform Release may use a lightweight or annotated tag depending on its implementation.

<table><tbody><tr><th><p>Item</p></th><th><p>Git tag</p></th><th><p>Platform Release</p></th></tr><tr><td><p>Storage</p></td><td><p>Git reference; optional tag object.</p></td><td><p>Hosting service metadata associated with a tag.</p></td></tr><tr><td><p>Description</p></td><td><p>Annotated tag message.</p></td><td><p>Release notes, possibly rich formatting.</p></td></tr><tr><td><p>Artifacts</p></td><td><p>Identifies source revision; no native arbitrary release asset collection.</p></td><td><p>May attach binaries or link build artifacts.</p></td></tr><tr><td><p>Transfer</p></td><td><p>Git fetch/push.</p></td><td><p>Platform UI or API; not transferred by ordinary Git clone.</p></td></tr></tbody></table>

```
Verified commit -> Git tag v1.0.0
                         |
                         v
                   Platform Release
                   - Release notes
                   - Binary / artifact links
                   - Build provenance
```

## 5. Versioning and CI/CD

Projects commonly use tags such as v1.2.3 with Semantic Versioning, but Git itself imposes no version ordering or release semantics. CI can use an approved tag as a release trigger, verify the corresponding source commit, and publish versioned artifacts. A tag alone does not prove a successful release or deployment.

## 6. Important Considerations

Published release tags should be treated as immutable. Moving a tag can make different clones interpret the same version as different source revisions. If a release must be corrected, prefer a new version and follow the release policy.

Local tag deletion uses git tag -d; remote tag deletion is a separate server update and may be restricted. Removing a tag does not automatically delete the associated commit or platform Release. Review authorization and downstream consumers before any deletion.

Related: [Branch Protection](/en/study/git-branch-protection), [Commit Conventions](/en/study/git-commit-conventions).

**References:** [git-tag](https://git-scm.com/docs/git-tag); [Pro Git — Tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging); [Semantic Versioning](https://semver.org/).
