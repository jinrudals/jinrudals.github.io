---
title: "Revert"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Revert in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 3
draft: false
---
## 1. What is Revert?

Revert is an operation that undoes the changes introduced by an existing commit by recording a new commit containing the inverse changes. It does not remove the original commit or move the branch backward.

```
Before:
A --- B --- C --- D (main / HEAD)

After reverting C:
A --- B --- C --- D --- R (main / HEAD)

R: reverses the changes introduced by C.
```

Git identifies the difference between C and its parent B and attempts to apply the opposite change to the current project state D. The new commit R records the resulting snapshot. Changes introduced by D are retained where they are compatible with the reversal.

For example, suppose B contains timeout = 10, C changes it to 20, and D modifies an unrelated setting. Reverting C changes the timeout back to 10 while retaining the unrelated change introduced by D.

Revert is conceptually the inverse of [Cherry-pick](/en/study/git-cherry-pick) : cherry-pick reapplies a selected change, whereas revert applies its inverse.

## 2. Why Revert?

- **Undo a faulty change:** Reverse a commit that introduced a regression without discarding subsequent independent development.

- **Preserve shared history:** Correct a change that has already been pushed or integrated into a shared branch without rewriting existing commit IDs.

- **Maintain traceability:** Keep a record of both the original implementation and the decision to undo it.

- **Roll back a feature integration:** Reverse the contents introduced by a merge when a feature must be removed from the current branch.

On shared branches, a revert can normally be published through a regular fast-forward push or a Pull Request, subject to branch protection rules. No force push is normally required.

## 3. How to Revert

### 3.1. Revert a single commit

Start with a clean working tree. Select the destination branch and review the commit before reversing its changes.

```bash
git switch main
git log --oneline
git show <commit-id>
git revert <commit-id>
```

Git normally opens an editor for the new commit message. Keep the reference to the original commit and explain why its changes are being undone. Review the resulting commit and test the project.

```bash
git show HEAD
```

To reverse the most recent commit, use <code>git revert HEAD</code>. This creates a new commit rather than deleting HEAD.

### 3.2. Revert multiple commits

Multiple commits can be reverted. When changes depend on one another, it is generally sensible to undo the newest dependent change first and then its prerequisites.

```
A --- B --- C --- D (main)

To undo C and D:
A --- B --- C --- D --- R_D --- R_C (main)
```

```bash
git revert <commit-D> <commit-C>
```

Git normally creates a separate reversal commit for each selected commit. If the changes are independent, other orders may also work.

### 3.3. Useful options

<table><tbody><tr><th><p>Option</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>--no-edit</code></p></td><td><p>Use the generated revert message without opening the editor.</p></td></tr><tr><td><p><code>-n</code> / <code>--no-commit</code></p></td><td><p>Prepare the reversal in the working directory and index without automatically committing it. Review or combine related reversals before committing.</p></td></tr></tbody></table>

```bash
git revert --no-commit <commit-id>
git diff --staged
git commit -m "Revert configuration change"
```

This is an alternative to the normal revert command, not a second step after reverting the same commit.

## 4. Revert Conflict

A reversal can conflict with changes introduced after the original commit. For example, if B sets timeout to 10, C changes it to 20, and D changes it to 30, reverting C on top of D may require a developer to decide the intended final value. Git cannot assume that 10 should replace the newer value of 30.

```bash
git status
# Resolve the conflicted files and review the result.
git add <file>
git revert --continue
```

<table><tbody><tr><th><p>Command</p></th><th><p>Purpose</p></th></tr><tr><td><p><code>git revert --continue</code></p></td><td><p>Resume once the conflicts are resolved and staged.</p></td></tr><tr><td><p><code>git revert --abort</code></p></td><td><p>Cancel the active reversal sequence and restore its starting state.</p></td></tr><tr><td><p><code>git revert --skip</code></p></td><td><p>Omit the current reversal and continue with any remaining selected commits.</p></td></tr></tbody></table>

See [Merge](/en/study/git-merge) for the general principles of conflicts. Review the intended inverse change rather than blindly accepting either side.

## 5. Important Considerations

### 5.1. Revert does not restore an entire historical snapshot

Reverting C in the history A — B — C — D does not necessarily make the project identical to B. It attempts to undo only C's changes against the current state. Other changes may remain, and conflicts may require manual resolution.

### 5.2. Commit dependencies

Later commits may rely on the behavior introduced by the commit being reverted. For example, reverting the addition of an API may leave subsequent callers without their required function. A clean textual reversal can still introduce build failures or incorrect behavior. Check dependent changes and run tests.

### 5.3. Reverting a revert

A revert commit is itself an ordinary commit. If the original change must be reintroduced, reverting the reversal can restore its effect, provided the changes are still applicable.

```
A --- B --- C --- D --- R --- U (main)
                       |     |
                       |     Reverts R (reintroduces C's change)
                       Reverts C
```

```bash
git revert <revert-commit-id>
```

This creates another commit; it does not erase the reversal. Review the current code and explain the reason for reintroducing the change.

### 5.4. Revert vs. Reset vs. Restore

<table><tbody><tr><th><p>Operation</p></th><th><p>Purpose</p></th><th><p>Typical effect</p></th></tr><tr><td><p>Revert</p></td><td><p>Undo a committed change while retaining history.</p></td><td><p>Adds a new reversal commit.</p></td></tr><tr><td><p>Reset</p></td><td><p>Change the current reference or reset the index.</p></td><td><p>Commit-based reset can move the branch and optionally change local file states.</p></td></tr><tr><td><p>Restore</p></td><td><p>Restore selected file contents.</p></td><td><p>Updates the working directory and/or index, without moving the branch.</p></td></tr></tbody></table>

Detailed explanations are provided in [Reset](/en/study/git-reset) and [Restore](/en/study/git-restore) .

## 6. Reverting a Merge Commit

### 6.1. Choose the mainline parent

A merge commit has multiple parents. Unlike a regular commit, its changes cannot be defined relative to a single parent without first choosing which parent represents the mainline.

```
A --- B --- C ----- M --- D (main / HEAD)
       \           /
        E -------- F (feature)

M^1 = C (first parent: original main)
M^2 = F (second parent: feature)
```

In this ordinary two-parent merge, the first parent is the commit that was checked out when the merge was performed. The second parent is the incoming branch tip. Inspect the actual parent order before choosing the mainline.

```bash
git show --no-patch --pretty=raw <merge-commit-id>
git revert -m 1 <merge-commit-id>
```

The <code>-m 1</code> option selects parent number 1 as the reference point for calculating the inverse change. Git reverses the difference between that parent and the merge result, applying it to the current state. It does not mean that parent 1 itself is reverted. Selecting <code>-m 2</code> would calculate a different reversal relative to the second parent.

```
After reverting M relative to parent 1:
A --- B --- C ----- M --- D --- R (main)
       \           /
        E -------- F (feature)

R reverses the changes introduced by M relative to C.
```

### 6.2. What happens when the feature is merged again?

**Reverting a merge changes the project contents, not the commit graph.** The original merge M still exists, and E and F remain ancestors of main. Git therefore considers those commits already integrated.

```
A --- B --- C ----- M --- D --- R (main)
       \           /
        E -------- F --- G (feature)
```

If feature still points to F, attempting another ordinary merge will report that there is nothing new to integrate. If the feature has advanced to G, Git will normally integrate changes introduced after the already-merged commits, rather than automatically restoring the changes removed by R.

### 6.3. Reintroducing a reverted feature

If development continues on top of the original feature commits and the feature is ready to return, one common approach is to revert R before merging the additional feature changes. This restores the previously removed content and then integrates the newer work.

```bash
git switch main
git revert <revert-commit-R>
git merge feature
```

```
A --- B --- C ----- M --- D --- R --- U --- N (main)
       \           /                       /
        E -------- F --------------------- G (feature)

U: reversal of R
N: integration of additional feature changes
```

This is appropriate only when the earlier changes should be restored and the subsequent feature work addresses the original problem. Perform the operation on a suitable review branch when required, resolve conflicts, and test before integrating. If the feature was rebuilt as independent commits rather than fixed on top of its original history, a different integration approach may be more appropriate.

**References:** [git-revert documentation](https://git-scm.com/docs/git-revert) and [Pro Git — Advanced Merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging).
