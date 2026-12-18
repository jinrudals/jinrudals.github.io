---
title: "Three Areas of Git"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Three Areas of Git in Git."
tags: [git, version-control]
series: git
part: misc
order: 1
draft: false
---
## 1. Working Directory, Staging Area and Commit Area

Git separates the files being edited, the contents prepared for the next commit, and the contents already committed. These three conceptual areas explain why editing a file, staging it, and committing it are separate operations.

```
Working Directory       Staging Area (Index)       Local Repository
  editable files  --add--> prepared snapshot --commit--> commit objects
                                                           ^
                                                           HEAD
```

<table><tbody><tr><th><p>Area</p></th><th><p>What it represents</p></th><th><p>Example</p></th></tr><tr><td><p>Working Directory (Working Tree)</p></td><td><p>Files available to edit, build and test.</p></td><td><p>config.txt currently contains value = 30.</p></td></tr><tr><td><p>Staging Area (Index)</p></td><td><p>Entries describing the snapshot to be committed next.</p></td><td><p>config.txt is staged with value = 20.</p></td></tr><tr><td><p>Commit Area (Local Repository)</p></td><td><p>Stored commits and their snapshots. For comparisons, use the commit currently referenced by HEAD.</p></td><td><p>HEAD contains config.txt with value = 10.</p></td></tr></tbody></table>

Commit Area is a teaching term, not a separate Git directory containing another editable copy of every file. HEAD identifies the current commit; when attached, it refers to a branch that points to that commit. The local repository also contains older objects and references.

## 2. Why Separate These Areas?

Separating the index from the working directory lets a developer choose exactly which changes belong to a commit. Multiple unrelated edits may coexist in the working tree while only one coherent change is staged. This supports [Commit Conventions](/en/study/git-commit-conventions).

## 3. A File Through the Three Areas

Assume a tracked config.txt exists in a clean repository and contains value = 10. Edit it to 20, stage that version, and then edit it to 30 without staging again.

<table><tbody><tr><th><p>Action</p></th><th><p>HEAD snapshot</p></th><th><p>Index</p></th><th><p>Working Directory</p></th></tr><tr><td><p>Initial clean state</p></td><td><p>10</p></td><td><p>10</p></td><td><p>10</p></td></tr><tr><td><p>Edit file to 20</p></td><td><p>10</p></td><td><p>10</p></td><td><p>20</p></td></tr><tr><td><p>git add config.txt</p></td><td><p>10</p></td><td><p>20</p></td><td><p>20</p></td></tr><tr><td><p>Edit file to 30</p></td><td><p>10</p></td><td><p>20</p></td><td><p>30</p></td></tr><tr><td><p>git commit</p></td><td><p>20</p></td><td><p>20</p></td><td><p>30</p></td></tr><tr><td><p>git add config.txt</p></td><td><p>20</p></td><td><p>30</p></td><td><p>30</p></td></tr><tr><td><p>git commit</p></td><td><p>30</p></td><td><p>30</p></td><td><p>30</p></td></tr></tbody></table>

The first commit records 20, not 30. Git add captures the file content at the time it is staged. A later edit does not automatically change the staged version. Git normally creates a commit from the entire index, not simply a list of modified files.

## 4. Comparing the Three Areas

<table><tbody><tr><th><p>Command</p></th><th><p>Comparison</p></th></tr><tr><td><p><code>git status</code></p></td><td><p>Summarizes staged, unstaged and untracked changes.</p></td></tr><tr><td><p><code>git diff</code></p></td><td><p>Index versus working directory (unstaged tracked changes).</p></td></tr><tr><td><p><code>git diff --staged</code></p></td><td><p>HEAD versus index (staged changes).</p></td></tr><tr><td><p><code>git diff HEAD</code></p></td><td><p>HEAD versus working tree (net tracked changes).</p></td></tr></tbody></table>

```
HEAD ---------> Index ---------> Working Directory
      diff --staged      diff
  |____________________________________^
                  diff HEAD
```

Untracked files do not normally appear in ordinary git diff output. Use git status to identify them.

## 5. Operations and Their Effects

<table><tbody><tr><th><p>Operation</p></th><th><p>Main effect</p></th></tr><tr><td><p>git add / git rm</p></td><td><p>Prepare additions, changes or removals in the index; git rm also normally removes the working file.</p></td></tr><tr><td><p>git commit</p></td><td><p>Create a commit from the index and advance the current reference.</p></td></tr><tr><td><p>git restore</p></td><td><p>Copy selected file content into the index, working tree or both.</p></td></tr><tr><td><p>git reset</p></td><td><p>Move the current reference and optionally synchronize other areas, or update selected index entries.</p></td></tr><tr><td><p>git stash</p></td><td><p>Save local changes temporarily and clean the selected local state.</p></td></tr></tbody></table>

See [Restore](/en/study/git-restore), [Reset](/en/study/git-reset) and [Stash](/en/study/git-stash) for the precise rules of each operation.

## 6. Local Repository vs. Remote Repository

```
Working Directory -> Index -> Local Commit History
                                   |
                                   | git push
                                   v
                              Remote Repository
```

The remote repository is not a fourth local area. Commit stores history locally; push requests a remote reference update. Fetch downloads objects and updates configured references without automatically changing the current working tree.

Related: [File Lifecycle](/en/study/git-file-lifecycle), [Basic Operations](/en/study/git-basic-operations).

**References:** [Pro Git — What is Git?](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F); [Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified).
