---
title: "Merge"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Merge in Git."
tags: [git, version-control]
series: git
part: merge
order: 1
draft: false
---
## 1. What is Merge?

Merge is the process of integrating changes from one line of development into another. In Git, a merge combines the histories or contents of commits, depending on the merge method. It does not necessarily create a new commit.

Suppose a developer has completed work on a feature branch and wants to integrate it into main. The branch currently checked out is the target; the branch passed to git merge is the source.

```bash
git switch main
git merge feature
```

The target branch (main) is updated. The source branch (feature) is not moved or deleted by the merge. These commands operate on the local repository; sharing the result requires a separate push, subject to repository permissions. In the following examples, the letters A, B, C, etc. represent commits.

## 2. Three-way Merge

When two branches have diverged, comparing only their latest snapshots is not enough to determine what each developer changed. Git normally performs a three-way merge using three versions:

- **Base:** the common ancestor (merge base) of the two histories.

- **Ours:** the current target branch's commit (HEAD).

- **Theirs:** the source branch's commit being merged.

```
        C (main / HEAD, ours)
       /
A --- B (base)
       \\
        D (feature, theirs)
```

Git identifies the changes from B to C and from B to D, then attempts to combine them into a consistent result. In more complex histories Git may have to consider multiple merge bases.

**Example — Independent changes to the same file**

<table><tbody><tr><th><p>Base (B)</p></th><th><p>Ours (C)</p></th><th><p>Theirs (D)</p></th><th><p>Merged result</p></th></tr><tr><td><p>timeout = 10</p><p>retries = 3</p></td><td><p>timeout = 20</p><p>retries = 3</p></td><td><p>timeout = 10</p><p>retries = 5</p></td><td><p>timeout = 20</p><p>retries = 5</p></td></tr></tbody></table>

Each side modifies a different part of the file. Git can normally combine such non-overlapping text changes automatically. A successful textual merge does not guarantee that the resulting software behaves correctly; the integrated code must still be reviewed and tested.

## 3. Fast-Forward Merge

A fast-forward is possible when the target branch's current commit is an ancestor of the source commit. There is no divergent history to reconcile. Git can integrate the existing commits simply by advancing the target branch reference.

```
Before:
A --- B --- C --- D (feature)
      ^
      main (HEAD)

After:
A --- B --- C --- D (main / HEAD, feature)
```

```bash
git switch main
git merge --ff-only feature
```

No new commit is created; existing commit IDs remain unchanged. If the histories have diverged, --ff-only refuses the operation. If the source is already an ancestor of the target, there is nothing new to integrate.

## 4. Merge Commit

When the source and target histories have diverged, a normal merge combines their changes using the merge base. Once the merge succeeds, Git records the result as a new merge commit with two parents in an ordinary two-branch merge.

```
Before:
A --- B --- C (main / HEAD)
       \\
        D --- E (feature)

After:
A --- B --- C ----- M (main / HEAD)
       \\           /
        D -------- E (feature)

M has two parents: C and E.
```

```bash
git switch main
git merge feature
```

The merge commit contains the resulting project snapshot and preserves the relationship to both histories. If changes conflict, Git pauses before creating the merge commit.

**Controlling merge behavior**

<table><tbody><tr><th><p>Option</p></th><th><p>Behavior</p></th></tr><tr><td><p><code>--ff</code></p></td><td><p>Use a fast-forward if possible; otherwise perform a merge that creates a merge commit. This is the usual default when merging a branch, unless configured differently.</p></td></tr><tr><td><p><code>--ff-only</code></p></td><td><p>Allow only a fast-forward or an already-integrated history; reject divergent histories.</p></td></tr><tr><td><p><code>--no-ff</code></p></td><td><p>Create a merge commit even when a fast-forward would be possible (unless already up to date). This can preserve an explicit feature integration point.</p></td></tr></tbody></table>

```bash
git merge --no-ff feature
```

## 5. Merge Conflict

For text files, Git normally combines changes by comparing regions of content against the merge base. Editing the same file does not automatically produce a conflict: non-overlapping changes can often be combined, and identical changes may also merge cleanly. A conflict occurs when Git cannot determine a consistent result automatically, such as incompatible changes to the same region. Other conflicts can involve deletion, renaming, or binary files.

**Example — Both branches change the same setting**

<table><tbody><tr><th><p>Base</p></th><th><p>Ours (main)</p></th><th><p>Theirs (feature)</p></th></tr><tr><td><p>timeout = 10</p></td><td><p>timeout = 20</p></td><td><p>timeout = 30</p></td></tr></tbody></table>

For a typical text conflict, Git writes conflict markers into the working file:

```
<<<<<<< HEAD
timeout = 20
=======
timeout = 30
>>>>>>> feature
```

The first section is the current branch's version; the second is the incoming branch's version. The correct result depends on the intended software behavior, not on which branch is newer.

### 5.1. Resolve a conflict manually

1. Use <code>git status</code> to identify conflicted files.

2. Edit each file to produce the desired final content, removing all conflict markers.

3. Review the result and use <code>git add</code> to mark the file as resolved (or <code>git rm</code> if deletion is the intended resolution).

4. After resolving all conflicts, review the staged result, run relevant tests, and complete the merge.

```bash
git status
git diff
# Edit config.txt and resolve the conflict.
git add config.txt
git diff --staged
git merge --continue
```

<code>git commit</code> can also complete an ordinary pending merge after all conflicts are resolved.

### 5.2. Select Ours or Theirs

If the correct resolution is to retain one side's entire version of a conflicted file, Git provides the following alternatives. In an ordinary merge, ours means the current target branch and theirs means the incoming source branch.

```bash
# Option A: keep the current branch's version.
git restore --ours -- config.txt

# OR Option B: keep the incoming branch's version.
git restore --theirs -- config.txt

# Mark the chosen result as resolved.
git add config.txt
```

**Important:** these options select a complete version of the conflicted file, not just an individual conflict region. They may discard useful changes from the other side of that file. Review the result before committing. During rebase, the meanings of ours and theirs can appear reversed; this will be discussed in the Rebase page.

### 5.3. Abort an ongoing merge

```bash
git merge --abort
```

Use this if you decide not to complete a pending ordinary merge. Git attempts to restore the pre-merge state. Begin merges with a clean working tree, since pre-existing uncommitted changes can be difficult to reconstruct. Aborting is not the same as undoing a merge that has already been committed.

## 6. Squash Merge

A squash merge integrates the combined changes from a source branch into the target as one new ordinary commit, rather than recording the source branch's individual commits as ancestors of the target.

```
Before:
A --- B --- C (main / HEAD)
       \\
        D --- E --- F (feature)

After squash and commit:
A --- B --- C --- S (main / HEAD)
       \\
        D --- E --- F (feature)

S contains the integrated result, but its only parent is C.
```

```bash
git switch main
git merge --squash feature
git status
git diff --staged
git commit -m "Implement feature"
```

Unlike a normal merge, --squash prepares the merged content in the working directory and index without creating a commit or recording a second parent. The subsequent commit records the staged result as a single-parent commit. If conflicts occur, resolve and stage the files before running git commit.

This approach keeps the target history concise, especially when a feature branch contains intermediate development commits. However, the original source commits are not recorded as merged ancestors. Their history remains on the source branch while it is retained. Repeatedly squash-merging a long-lived source branch can therefore complicate later integrations.

## 7. Comparison

<table><tbody><tr><th><p>Method</p></th><th><p>New commit?</p></th><th><p>Source history recorded as ancestors?</p></th><th><p>Typical purpose</p></th></tr><tr><td><p>Fast-forward</p></td><td><p>No</p></td><td><p>Yes</p></td><td><p>Advance the target along an existing linear history.</p></td></tr><tr><td><p>Merge commit</p></td><td><p>Yes (normally two parents)</p></td><td><p>Yes</p></td><td><p>Preserve divergent development histories and their integration point.</p></td></tr><tr><td><p>Squash merge</p></td><td><p>Yes, after git commit (one parent)</p></td><td><p>No, not through the squash operation itself</p></td><td><p>Record a feature's integrated changes as one logical commit.</p></td></tr></tbody></table>

Three-way merge describes how Git calculates an integrated result. Fast-forward, merge commits, and squash describe how integration is recorded in the commit history. Merge conflict describes a condition that requires resolution, not a separate history strategy.

**References:** [git-merge documentation](https://git-scm.com/docs/git-merge) and [git-restore documentation](https://git-scm.com/docs/git-restore).
