---
title: "Partial Clone"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Partial Clone in Git."
tags: [git, version-control]
series: git
part: repository-management
order: 5
draft: false
---
## 1. What is a Partial Clone?

A partial clone is a Git repository created with an object filter so that some otherwise reachable objects are omitted from the initial transfer. Git can obtain the missing objects from a configured promisor remote when they become necessary.

```
Ordinary clone of selected history:
Commits + Trees + Blobs -> Local object database

Blobless partial clone (initial filtered transfer):
Commits + Trees        -> Local object database
Blobs                  -> Retrieved as needed
```

A commit identifies a snapshot via a tree; trees describe directories and refer to blobs or other trees. Partial clone reduces the initially transferred object data without imposing a shallow commit-history boundary by itself. A normal checkout immediately needs some of the omitted blobs, so a blobless clone with checkout is not a repository containing zero blobs.

## 2. Why Partial Clone?

- Retain ancestry for history-based analysis while avoiding the initial download of historical file contents.

- Reduce the cost of large or long-lived repositories with many binary or frequently changed files.

- Combine deferred object retrieval with sparse checkout to populate only the areas needed for a development or build task.

The benefit depends on how many missing objects a workload later accesses. Commands that compare or inspect large amounts of history may trigger substantial additional transfers.

## 3. How Partial Clone Works

### 3.1. Object filters

<table><tbody><tr><th><p>Filter</p></th><th><p>Initial selection</p></th></tr><tr><td><p><code>blob:none</code></p></td><td><p>Omit blob objects from the filtered transfer; retain commits and trees.</p></td></tr><tr><td><p><code>blob:limit=1m</code></p></td><td><p>Omit blobs at or above the specified size threshold.</p></td></tr><tr><td><p><code>tree:0</code></p></td><td><p>Omit trees and blobs from the filtered transfer; commits remain available.</p></td></tr></tbody></table>

These are common filter examples, not a guarantee that every server supports every filter. An initial checkout or later operation can retrieve omitted objects. Tree filtering is more aggressive and may trigger additional tree lookups even for path-oriented commands.

### 3.2. Promisor remote

A promisor remote is a configured source expected to provide objects intentionally omitted by the filter. Git distinguishes those expected omissions from ordinary repository corruption. When an operation needs a missing object, Git can fetch it on demand.

```
Command needs blob X
      |
      v
Local object database -- missing --> Promisor remote
      ^                                    |
      +------------- fetch X --------------+
```

## 4. How to Use Partial Clone

### 4.1. Blobless clone

```bash
git clone --filter=blob:none <repository-url>
cd <repository-directory>
git log --oneline -10
```

The initial checkout retrieves blobs needed for the selected revision. A simple history walk can often use already available commits, whereas showing a historical file or generating a patch may require missing blobs.

### 4.2. Defer the initial checkout

```bash
git clone --filter=blob:none --no-checkout <repository-url>
cd <repository-directory>
git log --oneline -10
```

This avoids immediately materializing the working tree. Select a suitable checkout or enable sparse checkout before populating files.

### 4.3. Combine with sparse checkout

```bash
git clone --filter=blob:none --sparse <repository-url>
cd <repository-directory>
git sparse-checkout set components/parser shared
```

The filter reduces initial object transfer; sparse checkout limits which files are needed in the working tree. Root-level files and some ancestor-directory files are also included under the default cone rules. See [Sparse Checkout](/en/study/git-sparse-checkout).

### 4.4. Inspect the configuration

```bash
git config --get remote.origin.promisor
git config --get remote.origin.partialclonefilter
git count-objects -vH
```

These commands inspect the usual promisor configuration and local object storage. A missing configuration value or unexpected clone size warrants checking server support and the actual transfer. Some unsupported servers ignore a filter with a warning and send ordinary objects.

## 5. Important Considerations

Partial clone requires appropriate client and server support. Missing objects may be fetched during diff, checkout, blame, merge or other operations. In an offline or restricted-network environment, an operation can fail when a required object is unavailable locally. Test the actual workload and prepopulate required content or use an appropriately complete clone for offline execution.

Disabling a filter setting alone does not retrieve previously omitted objects. For an independently complete repository, a new unfiltered clone from a complete source is a straightforward option. Backups of a partial clone must account for missing objects and continued access to their source.

Partial clone applies to Git objects, not external LFS content. LFS and submodule transfers must be planned separately.

## 6. Shallow Clone vs. Partial Clone vs. Sparse Checkout

<table><tbody><tr><th><p>Mechanism</p></th><th><p>What is limited?</p></th><th><p>What remains available?</p></th></tr><tr><td><p>Shallow Clone</p></td><td><p>Commit ancestry downloaded.</p></td><td><p>Recent snapshots; older history requires deepening.</p></td></tr><tr><td><p>Partial Clone</p></td><td><p>Initially downloaded Git objects.</p></td><td><p>Selected refs' history, subject to missing object retrieval.</p></td></tr><tr><td><p>Sparse Checkout</p></td><td><p>Tracked paths materialized in the working tree.</p></td><td><p>Repository history and objects, subject to clone options.</p></td></tr></tbody></table>

Read [Shallow Clone](/en/study/git-shallow-clone) for history depth and [Sparse Checkout](/en/study/git-sparse-checkout) for working-directory selection.

**References:** [Git — Partial Clone design](https://git-scm.com/docs/partial-clone); [git-clone](https://git-scm.com/docs/git-clone); [git-rev-list object filters](https://git-scm.com/docs/git-rev-list).
