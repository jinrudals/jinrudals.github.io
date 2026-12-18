---
title: "Cherry-pick"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Cherry-pick in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 2
draft: false
---
## 1. What is Cherry-pick?

Cherry-pick is an operation that applies the changes introduced by a selected commit to the currently checked-out branch. Unlike merge, which integrates a line of development, cherry-pick allows individual changes to be selected without integrating the entire source branch.

```
Before:
A --- B --- C --- D (main / HEAD)
       \
        E --- F --- G (feature)

After cherry-picking F onto main:
A --- B --- C --- D --- F' (main / HEAD)
       \
        E --- F --- G (feature)
```

In this example, Git determines the changes introduced by F relative to its parent E, applies those changes to the current state D, and normally creates a new commit F'. The original commit F and the source branch remain unchanged.

F' has D as its parent rather than E, so it has a different commit ID even if the applied changes are identical. The changes introduced by E and G are not automatically included, and F does not become an ancestor of main merely because its changes have been cherry-picked.

Cherry-pick uses the same general concept of replaying changes as [Rebase](/en/study/git-rebase). Rebase typically reconstructs a series of commits on a new base, whereas cherry-pick explicitly selects commits to apply to the current branch.

## 2. Why Cherry-pick?

- **Backport a bug fix:** Apply a specific fix from the main development branch to an older maintenance or release branch without including newer features.

- **Propagate a hotfix:** Apply a fix made on a release branch to other development or release branches when appropriate.

- **Reuse an independent change:** Bring a useful commit from another branch without integrating unrelated work.

- **Correct a branch selection mistake:** Copy a commit made on the wrong branch onto the intended branch. Cherry-pick does not remove the original commit; handling it is a separate operation.

**Example — Backporting a bug fix**

```
A --- B --- C --- D --- E (main)
       \          ^
        R1 --- R2 | (release/1.0)
                  |
                  D: Bug fix

After backporting D:
A --- B --- C --- D --- E (main)
       \
        R1 --- R2 --- D' (release/1.0)
```

The maintenance branch receives the fix introduced by D without automatically receiving the changes introduced by C or E. This is useful when release branches must remain stable and accept only selected changes.

## 3. How to Cherry-pick

### 3.1. Apply a single commit

Identify the desired commit, review its changes, and switch to the destination branch. Start with a clean working tree.

```bash
git fetch origin
git log --oneline origin/main
git show <commit-id>
git switch release/1.0
git cherry-pick <commit-id>
```

The branch currently checked out is the destination. The argument identifies the source commit, not the destination branch. Git normally creates one new commit using the original commit's author information and message, with new committer information. Review and test the resulting change before pushing.

### 3.2. Apply multiple commits

Multiple commit IDs can be supplied explicitly. For dependent changes, select the prerequisite commits first and apply the remaining commits in the intended order.

```bash
git cherry-pick <commit-1> <commit-2> <commit-3>
```

For a contiguous, linear sequence, a revision range can also be used.

```
A --- B --- C --- D --- E (source)
            [-------]
            C, D and E
```

```bash
git cherry-pick B..E
```

Here B and E are symbolic labels for actual commit IDs or references. In this simple linear history, B..E selects C, D and E, excluding B. If the history is not linear, a revision range may select additional commits; inspect the range before applying it.

### 3.3. Useful options

<table><tbody><tr><th><p>Option</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>-x</code></p></td><td><p>Record the original commit ID in the new commit message for a conflict-free cherry-pick. Useful for tracing backports between public branches; verify the reference if conflicts occur.</p></td></tr><tr><td><p><code>-n</code> / <code>--no-commit</code></p></td><td><p>Apply changes to the working tree and index without automatically creating a commit. This allows review, adjustment, or combining related changes before committing.</p></td></tr></tbody></table>

```bash
# Backport with a source commit reference:
git cherry-pick -x <commit-id>

# Alternative: apply changes without creating a commit:
git cherry-pick --no-commit <commit-id>
git diff --staged
git commit -m "Describe the applied change"
```

The two examples are alternative operations; do not apply the same commit twice.

## 4. Cherry-pick Conflict

Cherry-pick can encounter conflicts when the selected commit's changes cannot be reconciled automatically with the destination branch. Conceptually, for a regular single-parent commit, Git compares the source commit with its parent and integrates those changes into the current state, using the source parent as the base for a three-way comparison when needed.

As with rebase, Git can stop at more than one commit when a sequence is being applied.

```bash
git status
# Resolve the conflicted files and review the result.
git add <file>
git cherry-pick --continue
```

<table><tbody><tr><th><p>Command</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>git cherry-pick --continue</code></p></td><td><p>Resume after resolving and staging conflicts.</p></td></tr><tr><td><p><code>git cherry-pick --abort</code></p></td><td><p>Cancel the ongoing operation and return to the state before the cherry-pick sequence began.</p></td></tr><tr><td><p><code>git cherry-pick --skip</code></p></td><td><p>Skip the current commit and continue the sequence. Use only when omitting its changes is intentional.</p></td></tr></tbody></table>

In an ordinary cherry-pick conflict, ours is the destination's current state (including earlier successfully applied commits), while theirs is the selected source commit. See [Merge](/en/study/git-merge) for general conflict concepts.

## 5. Important Considerations

### 5.1. Commit dependencies

A commit may depend on changes introduced by earlier commits, such as a new API, configuration field, or data structure. Selecting only the desired commit may therefore produce a conflict or a change that applies cleanly but fails to build or behave correctly. Review dependencies and test against the actual destination branch.

### 5.2. Duplicate changes and history

Cherry-pick normally creates a new commit without establishing a parent relationship to the original source commit. Equivalent changes can therefore appear under different commit IDs on different branches. A later merge may reconcile identical changes automatically, but subsequent modifications can still conflict. Repeated cherry-picking is not a substitute for a well-defined branching and integration strategy.

Use <code>-x</code> where appropriate and retain issue or review references so that equivalent fixes can be traced across release branches. If a change is already present, a cherry-pick may become empty; inspect the result before deciding whether to skip it.

### 5.3. Cherry-picking merge commits

A merge commit has multiple parents, so Git needs an explicit mainline parent to determine which changes to apply. The <code>-m</code> option selects that parent by number (starting from 1). Inspect the parents and the intended change first; selecting the wrong parent can apply an unintended set of changes.

### 5.4. Merge vs. Rebase vs. Cherry-pick

<table><tbody><tr><th><p>Operation</p></th><th><p>Primary purpose</p></th><th><p>Typical history result</p></th></tr><tr><td><p>Merge</p></td><td><p>Integrate a line of development.</p></td><td><p>Normal merge preserves source ancestry; fast-forward or merge commit.</p></td></tr><tr><td><p>Rebase</p></td><td><p>Reapply a development history onto a different base.</p></td><td><p>Reconstructs selected commits on the new base.</p></td></tr><tr><td><p>Cherry-pick</p></td><td><p>Apply selected commits to the current branch.</p></td><td><p>Normally creates new commits without integrating the entire source history.</p></td></tr></tbody></table>

**Reference:** [git-cherry-pick documentation](https://git-scm.com/docs/git-cherry-pick).
