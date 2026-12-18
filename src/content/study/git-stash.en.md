---
title: "Stash"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Stash in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 6
draft: false
---
## 1. What is Stash?

Stash is an operation that temporarily saves uncommitted changes in a local repository so that developers can work on something else and restore those changes later. By default, it records both staged and unstaged changes to tracked files and restores the index and tracked working files to match HEAD.

> **Info:** **Prerequisite:** Read [Three Areas of Git](/en/study/git-three-areas-of-git)  to understand how stash interacts with the working directory, staging area and current commit.

```
Before git stash push:
HEAD snapshot       = A
Staging Area        = B (staged changes)
Working Directory   = C (additional unstaged changes)

After git stash push:
HEAD snapshot       = A
Staging Area        = A
Working Directory   = A (tracked files)
Stash entry         = saved index B and working state C
```

The current branch and HEAD remain unchanged. Although Git internally represents a stash using commit objects, creating a stash does not append an ordinary commit to the current branch's history. Stash entries are stored locally, independently of a particular branch, and can be applied to another branch when compatible.

## 2. Why Stash?

- **Interrupt an unfinished task:** Temporarily set aside incomplete work to address an urgent bug on another branch without committing an unfinished change.

- **Prepare for integration:** Clear local tracked changes before pulling, merging or rebasing, then reapply them afterward.

- **Move uncommitted work:** Save changes made on the wrong branch and apply them to the intended branch.

- **Experiment temporarily:** Set aside local changes while examining or testing the committed version.

Switching branches does not always require stashing: Git can retain compatible local changes. Stash is useful when those changes would interfere with switching or when a clean starting point is desired.

## 3. How to Stash

### 3.1. Save local changes

```bash
git status
git stash push -m "WIP: configuration parser"
git status
```

The message identifies the saved work. Without options, <code>git stash</code> is shorthand for <code>git stash push</code>. The usual operation includes tracked staged and unstaged changes, but not untracked or ignored files.

<table><tbody><tr><th><p>Option</p></th><th><p>Behavior</p></th></tr><tr><td><p><code>git stash push</code></p></td><td><p>Save tracked staged and unstaged changes.</p></td></tr><tr><td><p><code>git stash push -u</code> / <code>--include-untracked</code></p></td><td><p>Also save untracked files; ignored files remain excluded.</p></td></tr><tr><td><p><code>git stash push -a</code> / <code>--all</code></p></td><td><p>Also save untracked and ignored files. This may include generated outputs, local configuration or sensitive files; inspect carefully before use.</p></td></tr><tr><td><p><code>git stash push --keep-index</code></p></td><td><p>Save changes while leaving already staged changes intact, for example to test the staged portion separately.</p></td></tr><tr><td><p><code>git stash push --patch</code></p></td><td><p>Interactively select groups of working-tree changes to save.</p></td></tr></tbody></table>

To stash changes to a specific path rather than the entire working tree:

```bash
git stash push -m "WIP: config changes" -- config.txt
```

### 3.2. Inspect saved changes

```bash
git stash list
```

The list is ordered from the newest entry to the oldest. The numeric position is relative to the current stash list.

```
stash@{0}: On feature: WIP: configuration parser
stash@{1}: On main: WIP: update documentation
```

```bash
git stash show "stash@{0}"
git stash show -p "stash@{0}"
```

The first command summarizes changes; -p displays the patch. Use -u with stash show when the saved untracked contents should also be displayed. Quoting stash references is useful in shells that interpret braces or other special characters.

### 3.3. Restore saved changes — Apply vs. Pop

```bash
git stash apply "stash@{0}"
```

Apply attempts to reintroduce the saved changes into the current working state but retains the stash entry. This is useful when the result needs to be reviewed before discarding the saved copy.

```bash
git stash pop "stash@{0}"
```

Pop attempts to apply the saved changes and removes the entry if the application succeeds. If application conflicts, Git retains the entry. Both commands default to the latest stash when no entry is specified. They are alternative operations; do not apply and then pop the same entry onto the same unchanged working state.

```
                 Apply                Pop
Stash entry      Retained             Removed on success
Working changes  Reapplied            Reapplied
Branch / HEAD    Unchanged            Unchanged
```

### 3.4. Restore the original staging state

Ordinary apply or pop does not necessarily restore the original separation between staged and unstaged changes. Use --index to ask Git to reinstate the saved index state as well as the working changes.

```bash
git stash apply --index "stash@{0}"
# Alternative:
git stash pop --index "stash@{0}"
```

For example, if HEAD contained value = 10, the index contained value = 20, and the working file contained value = 30 before stashing, applying with --index to the original clean base attempts to reproduce those three values. Without --index, the working changes can be restored without reproducing the original staged state. Restoring the index may fail if conflicts prevent reconstructing it.

### 3.5. Remove a saved entry

After successfully applying a stash and verifying the restored work, the saved entry can be removed explicitly.

```bash
git stash list
git stash drop "stash@{0}"
```

Verify the intended entry before dropping it. The indices of other entries can change whenever a stash is added or removed. <code>git stash clear</code> removes all stash entries; avoid it unless every saved entry is no longer needed.

### 3.6. Practical example — Interrupt a development task

```bash
git switch feature
git status
git stash push -u -m "WIP: parser implementation"

git switch main
git switch -c hotfix/example
# Complete, test and commit the hotfix separately.

git switch feature
git stash list
git stash apply --index "stash@{0}"
git status
# Review the recovered changes before dropping the saved entry.
```

The example assumes the stash has not been displaced by another newly created entry. Check the message in the list to select the correct stash. The feature branch resumes its unfinished work without having recorded it as an ordinary branch commit.

## 4. Stash Conflict

A conflict may occur when applying saved changes to a working state that differs from the original base. For example, a file modified in the stash may also have changed in the branch since the stash was created. Git must reconcile the changes rather than simply overwrite the newer version.

```bash
git stash apply "stash@{0}"
git status
# Resolve the conflicted files manually and review the result.
git add <file>
```

After resolving the conflicts, continue normal development. There is no <code>git stash --continue</code> or <code>git stash --abort</code> command. Stash application does not create a pending merge commit that must be completed. Commit the restored work only when it is ready.

If pop encounters conflicts, the stash is not automatically removed. After verifying that the resolution has recovered all required changes, the entry can be dropped manually. Do not discard the entry or unrelated local work while attempting to undo a failed application.

### 4.1. Recover on the original base

When the current branch has changed substantially since the stash was created, applying it on its original base may be easier. Git provides a command that creates and switches to a new branch at the commit on which the stash was originally made and applies the saved changes, including the index state.

```bash
git stash branch recovered-work "stash@{0}"
```

Use this from a suitable clean working state. When the application succeeds and a stash-list reference was supplied, Git drops that stash entry. This can help recover work without having to resolve differences introduced by a later base.

## 5. Important Considerations

### 5.1. Stash is local and temporary

Stash entries belong to the local repository and are not published by an ordinary git push. They are not included in an ordinary clone. Do not rely on stash as a shared checkpoint or a durable backup. A private work branch with reviewed commits is generally better for longer-term work.

### 5.2. Understand what is actually saved

By default, untracked and ignored files are not included. Use git status before and after stashing to check the actual state. Files included in a stash can contain sensitive information, even when they are not on a published branch. Avoid storing credentials and other secrets in Git objects.

### 5.3. Apply before deleting when uncertain

Use apply when the destination differs from the original base or when recovery needs to be verified. Dropped or cleared stash objects may eventually be removed by garbage collection; recovery is not guaranteed.

### 5.4. Stash vs. Restore vs. Reset

<table><tbody><tr><th><p>Operation</p></th><th><p>Primary purpose</p></th><th><p>Effect on current branch</p></th></tr><tr><td><p>Stash</p></td><td><p>Save unfinished local work temporarily and reapply it later.</p></td><td><p>No branch movement for ordinary push, apply or pop.</p></td></tr><tr><td><p>Restore</p></td><td><p>Replace selected local file contents from a source.</p></td><td><p>No branch movement.</p></td></tr><tr><td><p>Reset</p></td><td><p>Change the current commit reference and optionally synchronize local areas, or update selected index entries.</p></td><td><p>Commit-based reset can move the branch.</p></td></tr></tbody></table>

See [Restore](/en/study/git-restore) and [Reset](/en/study/git-reset) for details.

**Reference:** [git-stash documentation](https://git-scm.com/docs/git-stash).
