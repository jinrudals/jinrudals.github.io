---
title: "Reflog"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Reflog in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 7
draft: false
---
## 1. What is Reflog?

Reflog (Reference Log) records changes to Git references in the local repository. While commit history describes how commits are related through their parents, reflog describes how a reference such as HEAD or a local branch has changed over time.

Operations such as commit, merge, rebase and reset may update a branch reference. The HEAD reflog also records branch switches. The old commit IDs can be used to locate previously referenced commits, even when they are no longer reachable from the current branch.

```
Before reset:
A --- B --- C --- D (feature / HEAD)

After resetting to B:
A --- B --- C --- D
      ^
      feature / HEAD

Commit history from feature: A, B
HEAD reflog (newest first): B, D, ...
```

The reset moves the reference rather than immediately deleting the commit objects C and D. A reflog entry can help locate D while the object still exists.

### 1.1. Commit History vs. Reference History

<table><tbody><tr><th><p>Aspect</p></th><th><p>git log</p></th><th><p>git reflog</p></th></tr><tr><td><p>Information</p></td><td><p>Commit ancestry reachable from selected starting references.</p></td><td><p>Recorded updates to local references.</p></td></tr><tr><td><p>Structure</p></td><td><p>Commit graph (DAG).</p></td><td><p>Sequence of reference updates, usually displayed newest first.</p></td></tr><tr><td><p>Branch switching</p></td><td><p>Does not record the act of switching.</p></td><td><p>Recorded in the HEAD reflog.</p></td></tr><tr><td><p>Sharing</p></td><td><p>Commit history can be exchanged through fetch and push.</p></td><td><p>Reflog entries are local and are not exchanged through ordinary fetch or push.</p></td></tr></tbody></table>

## 2. Why Reflog?

- **Recover commits after reset:** Locate a commit that was previously at the tip of a branch.

- **Inspect history rewriting:** Find the original branch tip before rebase or commit --amend.

- **Recover detached HEAD work:** Locate a commit made without an attached branch and create a branch to retain it.

- **Investigate local operations:** Examine recent reference movements when the current branch state is unexpected.

Reflog itself is primarily an inspection tool in these scenarios. Recovery is performed using the commit identified in the reflog, together with operations such as branch creation, switch or cherry-pick.

## 3. How to Use Reflog

### 3.1. Inspect reference history

```bash
git reflog
# Equivalent:
git reflog show HEAD

# Inspect a particular branch:
git reflog show feature

# Inspect available reflogs across references:
git reflog show --all
```

The HEAD reflog includes movements between branches. A branch's own reflog instead helps track updates to that branch's tip, where a reflog exists.

Example output (illustrative abbreviated commit IDs):

```
b222222 HEAD@{0}: reset: moving to HEAD~2
d444444 HEAD@{1}: commit: Update documentation
c333333 HEAD@{2}: commit: Add configuration parser
b222222 HEAD@{3}: checkout: moving from main to feature
```

Each row identifies the reference value after the recorded action. Here the branch was reset from D to B; the entry for D remains visible even though the current branch no longer reaches D.

### 3.2. Understand reflog revision syntax

<table><tbody><tr><th><p>Expression</p></th><th><p>Meaning</p></th></tr><tr><td><p><code>HEAD@&#123;0&#125;</code></p></td><td><p>The newest recorded HEAD value.</p></td></tr><tr><td><p><code>HEAD@&#123;1&#125;</code></p></td><td><p>The preceding HEAD value in the reflog.</p></td></tr><tr><td><p><code>feature@&#123;1&#125;</code></p></td><td><p>The preceding recorded value of the feature branch.</p></td></tr><tr><td><p><code>feature@&#123;yesterday&#125;</code></p></td><td><p>The locally recorded branch value as of the specified time, if the relevant history is available.</p></td></tr><tr><td><p><code>HEAD~1</code></p></td><td><p>The first parent of the current commit; this follows commit ancestry, not reference movement.</p></td></tr></tbody></table>

```bash
git reflog --date=iso
git show "HEAD@{1}"
git show "feature@{yesterday}"
```

Quote reflog expressions to avoid shell interpretation of braces. Reflog positions can change whenever new entries are added; after locating the desired commit, use its verified commit ID for recovery. See [Revision Syntax](/en/study/git-revision-syntax) for related notation.

## 4. Recovering Commits with Reflog

### 4.1. Recover after an accidental reset

Suppose feature previously pointed to D, but a reset moved it back to B. The objective is to preserve the original committed work without overwriting the current working state.

```
Current:
A --- B --- C --- D
      ^           ^
      feature     previous tip (found in reflog)

After creating a recovery branch:
A --- B --- C --- D (recovered-work)
      ^
      feature
```

```bash
git reflog
# Identify and inspect the previous tip.
git show d444444
# Create a new reference without changing local files.
git branch recovered-work d444444
git log --oneline recovered-work
```

After verifying the recovered commits, switch to the recovery branch when the working tree is suitable, or integrate selected changes into the intended branch. Creating a recovery branch first is preferable to performing another destructive reset immediately.

```bash
git switch recovered-work
```

Use the actual commit ID identified in your repository, not the illustrative hash shown above. If the original branch is later to be moved, first verify the intended target and preserve any additional local work. See [Reset](/en/study/git-reset) for the effects of its different modes.

### 4.2. Recover the original history after rebase

```
Before rebase:
A --- B --- C --- D (main)
       \
        E --- F (feature)

After rebase:
A --- B --- C --- D (main)
       \           \
        E --- F     E' --- F' (feature)

F: old tip; F': new tip
```

Rebase may replace commits with new objects. Inspect the feature branch's reflog to identify F, then create a branch pointing to that original tip.

```bash
git reflog show feature
git show <old-tip-commit-id>
git branch feature-before-rebase <old-tip-commit-id>
```

This preserves both histories and allows them to be compared before deciding whether to change the original branch. If rebase is still in progress and should be canceled, use git rebase --abort instead. See [Rebase](/en/study/git-rebase).

### 4.3. Recover commits made in detached HEAD state

Commits made while HEAD is detached are not attached to a named local branch automatically. After switching away, locate the last detached commit in the HEAD reflog and create a branch there.

```bash
git reflog
git show <detached-commit-id>
git branch recovered-detached <detached-commit-id>
```

Similarly, the HEAD reflog may help locate commits from a deleted branch if HEAD previously visited them. Deleting a branch normally removes that branch's own reflog, so other retained references or reflogs may be needed.

## 5. Important Considerations

### 5.1. Reflog is local

Different clones of the same project can have identical commit histories but different reflogs. Cloning again does not reproduce another repository's reference history. If a remote branch was overwritten, a developer whose local repository previously recorded its tip may still have the needed commit.

### 5.2. Reflog entries and commit objects do not last forever

Reflog retention is configurable. The ordinary default for gc.reflogExpire is 90 days; entries that are no longer reachable from the current reference tip have a shorter default of 30 days under gc.reflogExpireUnreachable. These are expiration settings, not guaranteed recovery periods.

Once old entries expire and no remaining references protect an object, garbage collection can eventually remove it. Create a named branch promptly when a commit must be retained. Avoid expiring reflogs or pruning objects while trying to recover lost work.

### 5.3. Reflog does not record every file edit

Reflog tracks reference updates, not each change to the working directory or index. It cannot reliably recover uncommitted edits overwritten by restore or hard reset. Save important work using an appropriate commit, stash or independent backup before changing local state. Dropped stash entries are not guaranteed to be recoverable either.

> **Info:** **Recovery principle:** Locate the old commit, verify its contents, and preserve it under a new reference before attempting further changes.

**References:** [git-reflog documentation](https://git-scm.com/docs/git-reflog) and [gitrevisions documentation](https://git-scm.com/docs/gitrevisions).
