---
title: "File Lifecycle"
date: 2026-12-17
summary: "Notes on the concepts and practical use of File Lifecycle in Git."
tags: [git, version-control]
series: git
part: misc
order: 2
draft: false
---
## 1. What is the File Lifecycle?

The file lifecycle describes how a path becomes tracked, how its local changes are staged, and how they become part of commit history. Read [Three Areas of Git](/en/study/git-three-areas-of-git) first: the state of a file is determined by comparing those areas.

## 2. Tracked and Untracked Files

A tracked file is a path known to Git through the current index or committed history in the current state. Untracked files are present in the working directory but are not currently in the index and are not staged as changes to the current snapshot. Ignored files are normally untracked paths excluded from ordinary discovery and staging.

<table><tbody><tr><th><p>State</p></th><th><p>Meaning</p></th></tr><tr><td><p>Untracked</p></td><td><p>New path not yet added to Git.</p></td></tr><tr><td><p>Unmodified</p></td><td><p>Working and index contents match HEAD.</p></td></tr><tr><td><p>Modified (unstaged)</p></td><td><p>Working file differs from its index entry.</p></td></tr><tr><td><p>Staged</p></td><td><p>Index entry differs from HEAD; prepared for the next commit.</p></td></tr><tr><td><p>Unmerged</p></td><td><p>Index contains unresolved conflict entries.</p></td></tr></tbody></table>

Modified and staged are not mutually exclusive: a staged file can be edited again, leaving both staged and unstaged changes.

## 3. Lifecycle Transitions

```
Untracked ---- git add ----> Staged (new file)
                                  |
                              git commit
                                  v
Unmodified ---- edit ------> Modified
     ^                            |
     |                         git add
     |                            v
     +------- git commit ------ Staged

Staged -- git restore --staged --> unstaged change
Modified -- git restore --> index version (discard edit)
```

These transitions are simplified for a clean starting state. Git add captures the current version; commit records the index. Restoring from the index does not necessarily restore HEAD.

## 4. Reading Git Status

```bash
git status
git status --short
```

<table><tbody><tr><th><p>Short status</p></th><th><p>Interpretation</p></th></tr><tr><td><p>??</p></td><td><p>Untracked path.</p></td></tr><tr><td><p><code>A </code></p></td><td><p>New file staged.</p></td></tr><tr><td><p><code> M</code></p></td><td><p>Tracked file modified only in working tree.</p></td></tr><tr><td><p><code>M </code></p></td><td><p>Modification staged.</p></td></tr><tr><td><p>MM</p></td><td><p>Staged modification followed by another unstaged edit.</p></td></tr><tr><td><p><code>D </code></p></td><td><p>Deletion staged.</p></td></tr><tr><td><p><code> D</code></p></td><td><p>Working file deleted but deletion not staged.</p></td></tr><tr><td><p>UU</p></td><td><p>Both sides modified an unresolved path.</p></td></tr><tr><td><p>!!</p></td><td><p>Ignored path, when shown with --ignored.</p></td></tr></tbody></table>

In the usual short format, the first column describes index changes and the second describes working-tree changes. Conflict codes use special meanings. Spaces are significant.

## 5. Add, Modify, Rename and Delete

### 5.1. Add or edit

```bash
git add new-file.txt
git add --patch config.txt
git diff --staged
git commit -m "Add configuration"
```

Patch staging is useful when one file contains unrelated changes.

### 5.2. Rename or remove

```bash
git mv old-name.txt new-name.txt
# Or, to remove an unrelated tracked file:
git rm obsolete.txt
git status
```

Git mv performs a working-tree move and updates the index. Git can also infer renames by comparing deleted and added content; renames are not a distinct stored commit operation. Git rm normally removes the tracked path from both the index and the working tree. Ordinary filesystem deletion can instead be staged with git add -u.

### 5.3. Stop tracking but keep a file

```bash
git rm --cached -- generated.log
```

This stages removal from the repository snapshot while keeping the working file. Add an appropriate ignore pattern if the file should stay untracked. Commit the removal after reviewing it. This does not remove older committed versions.

## 6. Practical Diagnosis

```bash
git status --short
git diff
git diff --staged
git ls-files -- config.txt
git status --ignored
```

Use the appropriate comparison before applying a restoration or reset. See [.gitignore](/en/study/git-gitignore), [Restore](/en/study/git-restore) and [Reset](/en/study/git-reset).

**References:** [Pro Git — Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository); [git-status](https://git-scm.com/docs/git-status).
