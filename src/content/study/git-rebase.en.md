---
title: "Rebase"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Rebase in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 1
draft: false
---
## 1. What is Rebase?

Rebase is an operation that reapplies a series of commits on top of a different base commit. Instead of joining two lines of development with a merge commit, Git reconstructs the selected development history on the new base.

Consider a feature branch created from commit B. While work continues on the feature branch, the main branch advances to D.

```
Before:
A --- B --- C --- D (main)
       \
        E --- F (feature / HEAD)

After rebasing feature onto main:
A --- B --- C --- D (main)
                   \
                    E' --- F' (feature / HEAD)
```

Conceptually, Git identifies the changes introduced by E and F, starts from D, and reapplies those changes in order. E' and F' are new commits, not the original commits moved to another location. Their parent references have changed, so their commit IDs are different. The main branch itself is not moved.

This example assumes a simple linear feature history whose changes are not already present in main. Git may omit redundant or empty commits; ordinary rebase also does not preserve merge commits by default.

## 2. Why Rebase?

Rebase is commonly used to bring an independent development branch up to date with its intended target branch while keeping the resulting commit history linear.

```
Starting point:
A --- B --- C --- D (main)
       \
        E --- F (feature)

Merge main into feature:
A --- B --- C --- D (main)
       \           \
        E --- F --- M (feature)

Rebase feature onto main:
A --- B --- C --- D (main)
                   \
                    E' --- F' (feature)
```

- **Work on the latest base:** Integrate the current target branch before continuing development or requesting a review.

- **Keep a linear history:** Avoid merge commits created solely to synchronize a private feature branch.

- **Prepare changes for integration:** Make the feature's commits easier to review against the updated target and enable a fast-forward merge if the target has not advanced again.

Rebase is not always preferable to merge. Merge preserves the existing commit identities and records how histories came together. Rebase creates a reconstructed history. The choice depends on whether the commits are shared and on the team's branching strategy.

## 3. How to Rebase

Start with a clean working tree and switch to the branch whose commits should be reapplied. The argument to rebase identifies the upstream/base in this ordinary usage, not the branch that will be rewritten.

```bash
git switch feature
git fetch origin
git rebase origin/main
```

In this example, fetching updates origin/main in the local repository; rebase then reapplies the feature branch's selected commits onto that reference. It does not change the remote repository. Inspect the resulting history and run the relevant tests before publishing.

```bash
git status
git log --oneline --graph --decorate --all
```

When the local main branch is already up to date, <code>git rebase main</code> is another way to perform the same conceptual operation.

## 4. Rebase Conflict

As described in [Merge](/en/study/git-merge) , a conflict occurs when Git cannot automatically reconcile incompatible changes. During a rebase, Git applies the selected commits one at a time. It may stop more than once, because each replayed commit can introduce a separate conflict.

```
D --- E' (successfully replayed)
       \
        F' (not yet created: applying F caused a conflict)
```

### 4.1. Resolve and continue

```bash
git status
# Edit the conflicted files and review the result.
git add <file>
git rebase --continue
```

Repeat the process if a later commit also conflicts. Git may open an editor for a commit message. Unlike an ordinary merge, do not create a separate merge commit to complete the rebase.

<table><tbody><tr><th><p>Command</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>git rebase --continue</code></p></td><td><p>Resume the rebase after staging the resolved files.</p></td></tr><tr><td><p><code>git rebase --abort</code></p></td><td><p>Cancel an ongoing rebase and return to the original branch state.</p></td></tr><tr><td><p><code>git rebase --skip</code></p></td><td><p>Omit the commit currently being replayed and proceed. Use only if its changes are intentionally unnecessary.</p></td></tr></tbody></table>

### 4.2. Ours and Theirs during Rebase

With an ordinary merge, ours refers to the checked-out target branch, and theirs refers to the incoming branch. During a typical rebase conflict, ours refers to the new base plus any commits already replayed, while theirs refers to the original commit currently being replayed. This is why the labels may seem reversed from the feature developer's perspective.

Inspect the contents rather than assuming that ours always means the original feature branch. Selecting either side for an entire conflicted file can discard useful changes.

## 5. Important Considerations — History Rewriting

Commit IDs are derived from commit contents and metadata, including parent references. When rebase creates replacement commits, other developers who still reference the original commits may have a different history. Avoid rewriting shared or protected branches without coordination and explicit permission.

If the feature branch has not been published, a normal first push is sufficient. If it was previously published, the rewritten history may be rejected as a non-fast-forward update. For a branch that you are authorized to rewrite, after checking the remote state and coordinating with collaborators, use the lease-protected form rather than an unconditional force push:

```bash
git push --force-with-lease origin feature
```

A lease rejects the update when the remote reference does not match the expected value. It is not a substitute for collaboration: the usual implicit lease relies on local remote-tracking information, which background fetches can update. Respect branch protection and the team's workflow. If in doubt, publish a new branch rather than overwrite shared history.

## 6. Interactive Rebase

Interactive rebase lets a developer explicitly choose how selected commits are replayed. It can be used to change the base and also to organize a branch's existing history before sharing it.

### 6.1. Select the commits to edit

```bash
git rebase -i HEAD~3
```

In a simple linear history, HEAD~3 selects the commit three first-parent steps behind HEAD as the base; the three subsequent commits are included in the editable list. The base itself is excluded.

Alternatively, to organize feature commits while rebasing onto a remote-tracking branch:

```bash
git rebase -i origin/main
```

### 6.2. Understand the todo list

Git opens the configured sequence editor. For a simple linear history, the commits are listed from oldest to newest, which is the order in which they will be replayed. The hashes below are illustrative.

```
pick a1b2c3d Add configuration parser
pick b2c3d4e Fix parser validation
pick c3d4e5f Update documentation
```

<table><tbody><tr><th><p>Action</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>pick</code></p></td><td><p>Replay the commit.</p></td></tr><tr><td><p><code>reword</code></p></td><td><p>Replay the commit and edit its message.</p></td></tr><tr><td><p><code>edit</code></p></td><td><p>Pause after replaying the commit so its content or message can be changed.</p></td></tr><tr><td><p><code>squash</code></p></td><td><p>Combine the commit with the preceding one and edit the combined message.</p></td></tr><tr><td><p><code>fixup</code></p></td><td><p>Combine the commit with the preceding one while normally discarding the fixup commit's message.</p></td></tr><tr><td><p><code>drop</code></p></td><td><p>Leave the commit out of the reconstructed history.</p></td></tr></tbody></table>

Changing the order of the lines changes the replay order. Be careful when one commit depends on another. Saving and closing the todo editor starts the operation.

### 6.3. Example — Combine related commits

Suppose the validation fix belongs to the configuration parser feature and should be part of the same logical commit. Change the todo list as follows:

```
pick  a1b2c3d Add configuration parser
fixup b2c3d4e Fix parser validation
pick  c3d4e5f Update documentation
```

```
Before:
B --- E --- F --- G (feature)
      parser fix  docs

After:
B --- H --- G' (feature)
      parser docs
      + fix
```

The parser and its correction are now represented by one logical commit H, while the documentation remains separate. The documentation commit is recreated because its parent changes. Use squash instead of fixup if the combined commit message should be edited to incorporate both messages.

### 6.4. Example — Modify an existing commit

Set a todo entry to edit. When Git pauses, make the required changes, stage them, and amend the current commit before continuing.

```bash
git add <file>
git commit --amend
git rebase --continue
```

Use reword instead when only the message needs to change. If an interactive rebase encounters conflicts, the same continue, abort and skip operations described earlier apply.

After editing history, inspect the result and test it. Interactive rebase is best performed on unpublished or privately owned branches whose history may safely be rewritten.

**References:** [git-rebase](https://git-scm.com/docs/git-rebase), [git-push](https://git-scm.com/docs/git-push).
