---
title: "Shallow Clone"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Shallow Clone in Git."
tags: [git, version-control]
series: git
part: repository-management
order: 4
draft: false
---
## 1. What is a Shallow Clone?

A shallow clone limits how far back the initially downloaded commit history extends. Git records a shallow boundary and treats commits at that boundary as having no traversable parents, even though their original commit objects may contain parent IDs.

```
Remote history:
A --- B --- C --- D --- E (main)

Shallow clone with depth 2:
                  D --- E (main)
                  ^
                  shallow boundary
```

The diagram illustrates a linear history. With merges, a depth value is not a guarantee of an exact total number of commit objects. Git still obtains the objects necessary to represent the included snapshots, unless a separate partial clone filter is used.

## 2. Why Shallow Clone?

- Reduce the initial transfer for a build or test job that needs only a recent source revision.

- Reduce local storage and setup time for short-lived CI agents.

- Avoid downloading years of history when it is not needed for the task.

A shallow clone does not reduce the size of the current tracked snapshot. A repository containing very large current assets may still require considerable transfer. Git LFS payloads and submodule histories have their own retrieval rules.

## 3. How to Use Shallow Clone

### 3.1. Clone with a depth limit

```bash
git clone --depth 1 --branch main <repository-url>
cd <repository-directory>
git log --oneline
git rev-parse --is-shallow-repository
```

The depth option implies --single-branch unless --no-single-branch is provided. Subsequent default fetches normally follow the configured branch selection. The --branch option can also select a tag, in which case HEAD is detached.

### 3.2. Select other shallow boundaries

<table><tbody><tr><th><p>Option</p></th><th><p>Purpose</p></th></tr><tr><td><p>--depth N</p></td><td><p>Limit history by depth from selected tips.</p></td></tr><tr><td><p>--shallow-since=&lt;date&gt;</p></td><td><p>Request history subject to a time boundary.</p></td></tr><tr><td><p>--shallow-exclude=&lt;ref&gt;</p></td><td><p>Exclude ancestry reachable from a specified reference.</p></td></tr></tbody></table>

These options are alternative ways of controlling the shallow boundary, subject to the server and Git version. Do not interpret a depth value as a number of days or file versions.

### 3.3. Deepen the history

```bash
git fetch --deepen=50 origin
# Alternative: request depth 100 from the selected remote tips.
git fetch --depth=100 origin
```

Deepen extends the existing boundary by a relative amount; depth sets an absolute depth from the fetched tips. Inspect the resulting history rather than assuming that all branches or tags have become available.

### 3.4. Convert to a non-shallow repository

```bash
git fetch --unshallow origin
git rev-parse --is-shallow-repository
```

If the source repository has complete history, unshallow removes the shallow limitation for the fetched history. It does not automatically expand a single-branch fetch refspec or remove an independent partial clone filter. Fetch additional branches or tags explicitly when needed.

## 4. CI/CD Considerations

<table><tbody><tr><th><p>Task</p></th><th><p>Shallow clone suitability</p></th></tr><tr><td><p>Build or unit test a specified revision</p></td><td><p>Often suitable if all required inputs are available.</p></td></tr><tr><td><p>PR/MR change analysis against a target</p></td><td><p>May need both candidate and target history plus their merge base.</p></td></tr><tr><td><p>Version calculation using git describe</p></td><td><p>May require older commits and tags.</p></td></tr><tr><td><p>Changelog, blame, bisect, historical analysis</p></td><td><p>Generally requires more history.</p></td></tr><tr><td><p>Merge or rebase across old branches</p></td><td><p>May require deepening to find the common ancestor.</p></td></tr></tbody></table>

For example, a PR/MR job that checks changed files must not assume that the target branch or merge base is locally available. Fetch the required refs and sufficient history, or use a full-history checkout for that job. A depth-one checkout can be a good build optimization but a poor default for every pipeline.

## 5. Submodules and Local Repositories

```bash
git clone --depth 1 --recurse-submodules --shallow-submodules <repository-url>
```

The shallow-submodules option requests shallow child clones as well. The parent and child repositories have independent history boundaries. Ensure that the pinned child commit can be obtained; a shallow child clone may need additional fetching. For local filesystem cloning, Git may ignore depth under its local-copy optimization; use an appropriate transport such as file:// for a controlled practice example.

## 6. Shallow Clone vs. Partial Clone vs. Sparse Checkout

<table><tbody><tr><th><p>Mechanism</p></th><th><p>What is limited?</p></th><th><p>What remains available?</p></th></tr><tr><td><p>Shallow Clone</p></td><td><p>Commit ancestry downloaded.</p></td><td><p>Recent snapshots; older history requires deepening.</p></td></tr><tr><td><p>Partial Clone</p></td><td><p>Initially downloaded Git objects.</p></td><td><p>Selected refs' history, subject to missing object retrieval.</p></td></tr><tr><td><p>Sparse Checkout</p></td><td><p>Tracked paths materialized in the working tree.</p></td><td><p>Repository history and objects, subject to clone options.</p></td></tr></tbody></table>

These mechanisms address different dimensions and can be combined where supported. See [Partial Clone](/en/study/git-partial-clone) and [Sparse Checkout](/en/study/git-sparse-checkout).

**References:** [git-clone](https://git-scm.com/docs/git-clone); [git-fetch](https://git-scm.com/docs/git-fetch).
