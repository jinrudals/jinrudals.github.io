---
title: "Reset"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Reset in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 4
draft: false
---
## 1. What is Reset?

Reset is an operation that changes the current commit reference and, depending on the selected mode, updates the staging area and the working directory to match a specified commit. Unlike revert, a commit-based reset does not create a new commit to reverse a change.

```
Before:
A --- B --- C --- D (feature / HEAD)

After resetting feature to C:
A --- B --- C (feature / HEAD) --- D

D is no longer part of feature's reachable history.
```

When HEAD is attached to a branch, reset moves that branch reference while HEAD remains attached to it. When HEAD is detached, reset changes the commit referenced directly by HEAD. The existing commit objects are not modified. Reset can point to any valid target commit, not only an earlier commit.

Git also provides a path-based form of reset that updates selected entries in the staging area without moving HEAD. This distinction is explained in Section 3.

## 2. Why Reset?

- **Undo a local commit:** Move the current branch back while retaining its changes for further editing or recommitting.

- **Reorganize unpublished commits:** Combine several related commits into one or separate changes into multiple logical commits.

- **Unstage changes:** Remove selected changes from the next commit without losing the working files.

- **Return to a known state:** Intentionally synchronize the local branch, staging area and tracked working files with a known commit when the current local changes are no longer needed.

Reset is primarily useful for managing local development. If a change has already been integrated into a shared branch, [Revert](/en/study/git-revert) is normally the better choice because it preserves the published history.

## 3. How to Reset

### 3.1. Commit-based Reset

```bash
git reset <mode> <commit>
```

The target can be a commit ID, branch name, tag or revision expression. For example, HEAD~1 denotes the first parent of the current commit. If the target is omitted, Git uses HEAD. If the mode is omitted, Git uses --mixed.

Before choosing a reset mode, inspect the current state and the target.

```bash
git status
git log --oneline --graph --decorate
git show HEAD~1
```

For example, to undo the most recent local commit but keep its content in the staging area:

```bash
git reset --soft HEAD~1
```

The detailed effects of each mode are explained in Section 4. A commit-based reset does not contact or update a remote repository.

### 3.2. Path-based Reset

```bash
git reset HEAD -- config.txt
# Equivalent when using HEAD as the source:
git reset -- config.txt
```

These commands copy the selected file's entry from HEAD into the index, effectively unstaging its changes. They leave the current branch and working file unchanged. The double dash separates revision arguments from file paths.

```bash
git restore --staged -- config.txt
```

For ordinary unstaging, the modern restore command expresses the same intent more explicitly. See [Restore](/en/study/git-restore). The commit-based modes in Section 4 should not be confused with path-based reset.

## 4. Differences between Reset Modes

> **Info:** **Prerequisite:** Read [Three Areas of Git](/en/study/git-three-areas-of-git) before continuing. Understanding the difference between the working directory, staging area (index), and the snapshot referenced by HEAD is essential to understanding reset.

The three primary reset modes differ in how far the target commit's state is propagated through these areas.

<table><tbody><tr><th><p>Mode</p></th><th><p>HEAD / current branch</p></th><th><p>Staging Area (Index)</p></th><th><p>Working Directory</p></th></tr><tr><td><p><code>--soft</code></p></td><td><p>Set to target</p></td><td><p>Unchanged</p></td><td><p>Unchanged</p></td></tr><tr><td><p><code>--mixed</code> (default)</p></td><td><p>Set to target</p></td><td><p>Match target</p></td><td><p>Unchanged</p></td></tr><tr><td><p><code>--hard</code></p></td><td><p>Set to target</p></td><td><p>Match target</p></td><td><p>Match target for tracked files; local changes may be lost</p></td></tr></tbody></table>

HEAD is a reference, not a separate physical copy of the project's files. In the following examples, the HEAD column represents the file contents in the currently referenced commit.

### 4.1. --soft

Only the current commit reference changes. The staging area and working directory retain their exact previous contents.

```bash
git reset --soft HEAD~1
```

```
                 Before      After
HEAD snapshot       D    -->   C
Staging Area        D    -->   D
Working Directory   D    -->   D

Result: D's changes relative to C are staged.
```

Assuming the repository was clean before the reset, the changes introduced by D are ready to commit again. Use this when the existing commit should be replaced but its content should be retained. For example, several unpublished commits can be combined by resetting softly to their common starting point and creating a new commit.

### 4.2. --mixed (Default)

The current commit reference and the staging area are updated to the target. The working directory retains its existing contents.

```bash
git reset --mixed HEAD~1
# Equivalent:
git reset HEAD~1
```

```
                 Before      After
HEAD snapshot       D    -->   C
Staging Area        D    -->   C
Working Directory   D    -->   D

Result: differences between D and C remain in working files.
```

Starting from a clean repository, the former commit's changes become unstaged. Files newly added in D may become untracked. This mode is useful when a commit should be undone and its contents reviewed, modified, or staged selectively.

### 4.3. --hard

The current commit reference, staging area, and tracked working files are all reset to the specified commit.

> **Note:** **Warning:** This operation can permanently discard uncommitted changes. Check git status and preserve any work that must be retained before executing it. The following is a separate example intended for a disposable practice repository.

```bash
git reset --hard HEAD~1
```

```
                 Before      After
HEAD snapshot       D    -->   C
Staging Area        D    -->   C
Working Directory   D    -->   C

Result: tracked contents match C.
```

Ordinary untracked files are generally not removed, but untracked files or directories that obstruct writing the target's tracked paths may be overwritten or removed. Hard reset is not a general command for cleaning untracked files.

### 4.4. Comparison with different contents in each area

To understand the distinction even when local work is already staged or modified, suppose a tracked configuration file has the following independent contents immediately before reset:

<table><tbody><tr><th><p>State</p></th><th><p>HEAD snapshot</p></th><th><p>Index</p></th><th><p>Working file</p></th></tr><tr><td><p>Before reset</p></td><td><p>value = 20</p></td><td><p>value = 30</p></td><td><p>value = 40</p></td></tr><tr><td><p>After --soft</p></td><td><p>value = 10</p></td><td><p>value = 30</p></td><td><p>value = 40</p></td></tr><tr><td><p>After --mixed</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td><td><p>value = 40</p></td></tr><tr><td><p>After --hard</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td></tr></tbody></table>

All three rows assume the same original state and a target commit containing value = 10. They are alternatives, not consecutive operations. Soft reset retains the staged and unstaged differences; mixed reset retains working contents but replaces the index; hard reset overwrites both.

### 4.5. Additional modes

Git also provides --merge and --keep for specialized situations where some local modifications should be preserved. Both can refuse to proceed if the requested reset would interfere with local changes. For introductory training, focus on the three primary modes and consult the official reference before using the additional modes.

## 5. Important Considerations

### 5.1. Reset is not Revert

```
Original:
A --- B --- C --- D (main)

Reset to C:
A --- B --- C (main) --- D

Revert D:
A --- B --- C --- D --- R (main)
```

Reset changes the branch's reachable history by moving its reference. Revert adds a new commit to undo a selected change while keeping the original history. Do not casually reset and overwrite a shared remote branch; coordinate any permitted history rewriting with collaborators.

### 5.2. Reset is not Restore

Commit-based reset can move the current branch reference. Restore updates selected file contents in the working directory and/or staging area without moving the branch. For a file-level correction or ordinary unstaging, restore is often clearer.

### 5.3. Recovering a previously referenced commit

Moving a branch reference does not immediately erase the old commit object. Git records recent local reference movements in its reflog. Before changing a branch, create a backup reference if the previous committed state must be retained.

```bash
git branch backup-before-reset
git reflog
```

If a reset was already performed, locate the previous commit in the reflog and create a new branch at that commit after verifying it:

```bash
git branch recovered-work <old-commit-id>
```

A backup branch preserves committed history, not uncommitted file changes. Reflog entries and unreachable objects can expire, and reflog cannot reliably recover working changes that were never committed. See [Reflog](/en/study/git-reflog) for details.

**References:** [git-reset documentation](https://git-scm.com/docs/git-reset) and [Pro Git — Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified).
