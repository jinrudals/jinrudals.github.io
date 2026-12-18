---
title: "Anatomy of .git"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Anatomy of .git in Git."
tags: [git, version-control]
series: git
part: deep-dive
order: 2
draft: false
---
## 1. What is the .git Directory?

In a conventional non-bare repository, the .git directory contains Git's persistent repository data and local metadata. The working directory contains the editable project files. The repository can reconstruct committed snapshots from its object database; it does not store every version as a separate working directory.

```
project/
  src/
  README.md
  .git/
    HEAD
    config
    index
    objects/
      info/
      pack/
      ab/...
    refs/
      heads/
      remotes/
      tags/
    logs/
    hooks/
    info/
    packed-refs
```

This is an illustrative files-backend layout after normal development. Some paths are created only when needed, and alternate reference storage, worktrees and submodules change the physical arrangement.

## 2. Important Files and Directories

<table><tbody><tr><th><p>Path</p></th><th><p>Purpose</p></th></tr><tr><td><p>HEAD</p></td><td><p>Identifies the currently checked-out branch or detached commit.</p></td></tr><tr><td><p>objects/</p></td><td><p>Content-addressed Git object database: loose objects and packfiles.</p></td></tr><tr><td><p>refs/heads/</p></td><td><p>Loose local branch references in the files backend.</p></td></tr><tr><td><p>refs/remotes/</p></td><td><p>Loose remote-tracking references.</p></td></tr><tr><td><p>refs/tags/</p></td><td><p>Loose tag references.</p></td></tr><tr><td><p>packed-refs</p></td><td><p>Compact reference storage in the files backend.</p></td></tr><tr><td><p>index</p></td><td><p>Binary staging index, including paths, modes, object IDs and filesystem metadata.</p></td></tr><tr><td><p>config</p></td><td><p>Repository-local configuration.</p></td></tr><tr><td><p>logs/</p></td><td><p>Reflog records when using the files backend and reflogs are enabled.</p></td></tr><tr><td><p>hooks/</p></td><td><p>Default hook directory.</p></td></tr><tr><td><p>info/exclude</p></td><td><p>Local ignore rules.</p></td></tr><tr><td><p>shallow</p></td><td><p>Commit IDs defining shallow history boundaries, when applicable.</p></td></tr><tr><td><p>modules/</p></td><td><p>Git directories of absorbed submodules, when applicable.</p></td></tr></tbody></table>

## 3. HEAD, Branches and References

### 3.1. Attached HEAD

```
.git/HEAD:
ref: refs/heads/main

.git/refs/heads/main:
<commit-object-id>

HEAD -> refs/heads/main -> commit
```

In the ordinary loose-reference example, HEAD points to a branch reference and that branch stores the commit ID. When a commit advances the branch, HEAD remains attached to the same branch.

### 3.2. Detached HEAD

```
.git/HEAD:
<commit-object-id>

HEAD ------------------> commit
```

When detached, HEAD directly identifies a commit. There is no named current branch to advance. Creating a new branch can preserve work performed in this state.

### 3.3. Inspect refs through Git

```bash
git symbolic-ref HEAD
git rev-parse HEAD
git show-ref
git for-each-ref
```

symbolic-ref reports the branch in an attached state and fails when detached. show-ref and for-each-ref are more reliable than listing .git/refs alone: references may be packed or stored by a different backend, including reftable on supporting Git versions.

## 4. The Index and the Object Database

```
Working file -- git add --> Blob in objects/
                     |
                     +--> index entry: path + mode + blob ID

Index -- git commit --> Tree(s) --> Commit
                                  ^
                                  branch reference
```

The index is not a directory of copied files. It is a structured binary file describing prepared entries. File contents normally reside in blob objects; conflict entries can represent multiple stages for one path. Trees represent committed directory snapshots. See [Three Areas of Git](/en/study/git-three-areas-of-git) and [Git Object Model](/en/study/git-object-model).

```bash
git ls-files --stage
git ls-tree HEAD
git count-objects -vH
```

## 5. Temporary Operation State

<table><tbody><tr><th><p>Name / location</p></th><th><p>Typical role</p></th></tr><tr><td><p>MERGE_HEAD</p></td><td><p>Incoming commit(s) during a merge.</p></td></tr><tr><td><p>CHERRY_PICK_HEAD / REVERT_HEAD</p></td><td><p>Commit being processed when the relevant operation stops.</p></td></tr><tr><td><p>ORIG_HEAD</p></td><td><p>Previous HEAD saved by certain history-changing operations.</p></td></tr><tr><td><p>FETCH_HEAD</p></td><td><p>Information about the most recently fetched refs.</p></td></tr><tr><td><p>rebase-merge/ or rebase-apply/</p></td><td><p>State for a rebase or related application operation, depending on backend.</p></td></tr></tbody></table>

These files are operation-dependent and are not a permanent audit log. Inspect git status and use the documented continue or abort command rather than manually deleting temporary state. For past reference movements use [Reflog](/en/study/git-reflog).

## 6. Bare Repositories, Worktrees and Submodules

<table><tbody><tr><th><p>Layout</p></th><th><p>Difference</p></th></tr><tr><td><p>Ordinary clone</p></td><td><p>Working tree and typically a .git directory.</p></td></tr><tr><td><p>Bare repository</p></td><td><p>Repository data at its root, without the usual checked-out working tree.</p></td></tr><tr><td><p>Linked worktree</p></td><td><p>A .git text file can point to a separate worktree-specific Git directory; common objects and many refs are shared.</p></td></tr><tr><td><p>Submodule</p></td><td><p>A .git text file often points to module metadata under the superproject's Git directory.</p></td></tr></tbody></table>

```bash
git rev-parse --show-toplevel
git rev-parse --absolute-git-dir
git rev-parse --git-common-dir
git rev-parse --git-path index
git rev-parse --is-bare-repository
```

The first command assumes a working tree exists. In automation, discover these locations through Git rather than hard-coding .git paths. See [Submodule](/en/study/git-submodule).

## 7. Important Considerations

Treat .git as a database managed by Git. Directly editing an index, ref file, lock file or object can bypass consistency checks or destroy access to history. Use supported commands and preserve important work before repository maintenance. A copy of working files alone is not a backup of Git history, and a Git-only backup may not include separate LFS payloads or child repositories.

Next: [Git Object Model](/en/study/git-object-model) and [Object Storage & Compression](/en/study/git-object-storage-compression).

**References:** [gitrepository-layout](https://git-scm.com/docs/gitrepository-layout); [git-rev-parse](https://git-scm.com/docs/git-rev-parse); [reftable](https://git-scm.com/docs/reftable).
