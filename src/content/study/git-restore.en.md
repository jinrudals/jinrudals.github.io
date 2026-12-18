---
title: "Restore"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Restore in Git."
tags: [git, version-control]
series: git
part: advanced-operations
order: 5
draft: false
---
## 1. What is Restore?

Restore is an operation that replaces the contents of selected files in the working directory, the staging area (index), or both with contents from a specified source. It neither moves the current branch reference nor creates a commit.

> **Info:** **Prerequisite:** Read [Three Areas of Git](/en/study/git-three-areas-of-git)  before proceeding. Restore is best understood as a transfer of file contents between these areas.

```
A --- B --- C --- D (feature / HEAD)

After restoring a file from C:
A --- B --- C --- D (feature / HEAD)

The branch still points to D.
Only the selected file's local contents change.
```

Git introduced the restore command in version 2.23 to separate file restoration from the branch-switching responsibilities of checkout. The switch command handles branch switching, while restore handles file contents.

## 2. Why Restore?

- **Discard unwanted local edits:** Return a tracked working file to its staged version without changing other files.

- **Unstage changes:** Remove a file's staged changes from the next commit while retaining its current working contents.

- **Retrieve an earlier version:** Copy selected files from a previous commit or another branch without switching branches.

- **Recover a deleted tracked file:** Restore its contents from the index or an existing commit.

- **Assist conflict resolution:** Retrieve one side of a conflicted file when that is the intended resolution.

## 3. How to Restore

### 3.1. Source and Destination

```bash
git restore [--source=<tree>] [--staged] [--worktree] -- <path>
```

There are three decisions: which files to restore, where to get their contents, and which local area to update. The target paths appear after --. A source can be specified using a commit ID, branch, tag or revision expression.

<table><tbody><tr><th><p>Command</p></th><th><p>Source</p></th><th><p>Destination</p></th></tr><tr><td><p><code>git restore -- file</code></p></td><td><p>Index</p></td><td><p>Working directory</p></td></tr><tr><td><p><code>git restore --staged -- file</code></p></td><td><p>HEAD</p></td><td><p>Index</p></td></tr><tr><td><p><code>git restore --staged --worktree -- file</code></p></td><td><p>HEAD</p></td><td><p>Index and working directory</p></td></tr><tr><td><p><code>git restore --source=HEAD~1 -- file</code></p></td><td><p>Previous commit</p></td><td><p>Working directory</p></td></tr><tr><td><p><code>git restore --source=HEAD~1 --staged -- file</code></p></td><td><p>Previous commit</p></td><td><p>Index</p></td></tr><tr><td><p><code>git restore --source=HEAD~1 --staged --worktree -- file</code></p></td><td><p>Previous commit</p></td><td><p>Index and working directory</p></td></tr></tbody></table>

When no source is specified, restore uses HEAD if --staged is present; otherwise it uses the index. When neither destination option is specified, only the working directory is updated. The branch reference remains unchanged in all cases.

### 3.2. Discard unstaged changes

Suppose a file contains value = 10 in HEAD, value = 20 in the index, and value = 30 in the working directory. To discard only the unstaged changes, restore the working file from the index.

```bash
git status
git diff -- config.txt
# After confirming the unstaged edits are not needed:
git restore -- config.txt
```

```
                     Before    After
HEAD snapshot          10  -->   10
Staging Area           20  -->   20
Working Directory     30  -->   20

Index -----> Working Directory
```

The staged version is retained. This is not necessarily a restoration to the latest commit: the index may contain a newer version of the file.

### 3.3. Unstage changes

```bash
git restore --staged -- config.txt
```

```
                     Before    After
HEAD snapshot          10  -->   10
Staging Area           20  -->   10
Working Directory     30  -->   30

HEAD -----> Index
```

Git replaces the index entry with the committed version. The working file still contains 30, so its changes can be reviewed and staged again. This is equivalent to the path-based form <code>git reset HEAD -- config.txt</code>.

### 3.4. Restore both the staging area and working directory

> **Note:** **Warning:** Restoring both areas can discard staged and unstaged changes. Inspect git diff and git diff --staged and preserve any work you still need. Use the following example only when the local changes are intentionally unwanted.

```bash
git restore --source=HEAD --staged --worktree -- config.txt
```

```
                     Before    After
HEAD snapshot          10  -->   10
Staging Area           20  -->   10
Working Directory     30  -->   10

HEAD -----> Index
     \----> Working Directory
```

Both local versions now match the current commit. Unlike a commit-based hard reset, this command can target a single file and does not change the current commit reference. The examples in Sections 3.2 through 3.4 are independent alternatives starting from the same initial state.

### 3.5. Restore from a different commit or branch

To retrieve a selected file from a different committed snapshot, specify its source explicitly.

```bash
git restore --source=HEAD~1 -- config.txt
# Alternative: retrieve the file from the locally known remote branch.
git restore --source=origin/main -- config.txt
```

Only the selected working file is restored. HEAD and the index remain unchanged. If you want the retrieved version to become part of a new commit, review it, stage it and commit it normally. The second example uses the local remote-tracking reference, which may need to be updated with fetch.

### 3.6. Restore a deleted file

If a tracked file was accidentally deleted from the working directory but its index entry is still present, it can be recovered from the index:

```bash
git restore -- config.txt
```

If the deletion has already been staged, use a committed source containing the file and choose both destinations when appropriate:

```bash
git restore --source=HEAD --staged --worktree -- config.txt
```

### 3.7. Restore selected changes interactively

```bash
git restore --patch -- config.txt
```

Patch mode allows individual groups of changes (hunks) to be selected rather than replacing the entire file. Review the interactive choices carefully. By default this restores selected working changes from the index; source and destination options can alter that behavior.

## 4. Restore and Conflicts

Unlike merge, rebase, cherry-pick and revert, ordinary restore does not attempt to combine two divergent histories. It replaces selected local contents, so it does not normally introduce a merge conflict. However, it can encounter an index that already contains unresolved entries from another operation.

### 4.1. Select one side of an existing conflict

When restoring an unmerged file from the index into the working directory, choose the intended side explicitly:

```bash
# Option A: restore the entire ours version.
git restore --ours -- config.txt

# OR option B: restore the entire theirs version.
git restore --theirs -- config.txt
```

These are alternatives. They retrieve the available index version for the selected side, not just the conflicting hunk. In an ordinary merge, ours corresponds to the current branch and theirs to the incoming side. During rebase the meanings may appear reversed, as explained in [Rebase](/en/study/git-rebase) . Some conflict types lack one of the two file versions.

After reviewing the chosen contents, mark the file resolved and continue the operation that originally produced the conflict.

```bash
git add config.txt
# For example, if resolving an ongoing merge:
git merge --continue
```

Restore itself has no continue or abort sequence. The continuation command depends on whether merge, rebase, cherry-pick or revert is in progress.

### 4.2. Recreate conflict markers

```bash
git restore --merge -- config.txt
```

If the index still contains unmerged entries, this can recreate the conflicted working-file representation. It overwrites any manual resolution edits already made to that file. Use it only when those edits are not needed. The options --ours, --theirs and --merge apply to restoration from the index, not an explicitly selected commit source.

## 5. Important Considerations

### 5.1. Restore may discard local changes

Restore is a replacement operation, not an inverse patch or a backup mechanism. Review staged and unstaged changes before restoring, particularly when using a broad pathspec such as a directory or the entire repository. Reflog does not reliably recover uncommitted file edits overwritten by restore.

When a tracked path is absent from the selected source, the default restore behavior can remove that path to match the source. Restore is not a general tool for retrieving arbitrary untracked files that Git has never recorded.

### 5.2. Restore vs. Reset vs. Revert

<table><tbody><tr><th><p>Operation</p></th><th><p>Moves current reference?</p></th><th><p>Creates a commit?</p></th><th><p>Primary purpose</p></th></tr><tr><td><p>Restore</p></td><td><p>No</p></td><td><p>No</p></td><td><p>Replace selected local file contents.</p></td></tr><tr><td><p>Commit-based Reset</p></td><td><p>Yes, when the target differs</p></td><td><p>No</p></td><td><p>Change the current commit reference and optionally synchronize the index and working directory.</p></td></tr><tr><td><p>Path-based Reset</p></td><td><p>No</p></td><td><p>No</p></td><td><p>Replace selected index entries.</p></td></tr><tr><td><p>Revert</p></td><td><p>Advances with the new commit</p></td><td><p>Normally yes</p></td><td><p>Record an inverse change without rewriting existing commits.</p></td></tr></tbody></table>

See [Reset](/en/study/git-reset) and [Revert](/en/study/git-revert) for their respective operation models.

### 5.3. Restore vs. traditional Checkout

The traditional checkout command has both branch-switching and file-restoration forms. Modern Git separates these intentions:

<table><tbody><tr><th><p>Traditional command</p></th><th><p>Modern command</p></th><th><p>Intent</p></th></tr><tr><td><p><code>git checkout main</code></p></td><td><p><code>git switch main</code></p></td><td><p>Switch branch.</p></td></tr><tr><td><p><code>git checkout -- file</code></p></td><td><p><code>git restore -- file</code></p></td><td><p>Copy the index version into the working directory.</p></td></tr><tr><td><p><code>git checkout HEAD -- file</code></p></td><td><p><code>git restore --source=HEAD --staged --worktree -- file</code></p></td><td><p>Restore an existing tracked file from HEAD into both local areas.</p></td></tr></tbody></table>

The last comparison assumes the selected file exists in HEAD; checkout and restore have different default overlay behavior for paths absent from the source.

**Reference:** [git-restore documentation](https://git-scm.com/docs/git-restore).
