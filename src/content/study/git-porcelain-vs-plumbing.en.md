---
title: "Porcelain vs. Plumbing"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Porcelain vs. Plumbing in Git."
tags: [git, version-control]
series: git
part: deep-dive
order: 1
draft: false
---
## 1. What are Porcelain and Plumbing?

Git can be understood as a content-addressed object database and a reference-management system, with a version-control interface built on top. Git documentation distinguishes high-level commands (porcelain) from low-level commands (plumbing).

```
Developer / CI / GUI
          |
          v
Porcelain: add, commit, switch, merge, log, status
          |
          v
Internal operations / Plumbing interfaces
          |
          v
Objects, index, references, working tree
```

The names describe the intended abstraction level rather than two independent Git installations. A high-level command may use internal functions that implement the same concepts as plumbing commands; it need not literally launch those commands as child processes.

## 2. Porcelain Commands

Porcelain commands express development intentions, manage multiple internal steps, and usually provide convenient human-readable output.

<table><tbody><tr><th><p>Command</p></th><th><p>User-level intention</p></th></tr><tr><td><p>git add</p></td><td><p>Prepare file contents for the next commit.</p></td></tr><tr><td><p>git commit</p></td><td><p>Record the prepared snapshot.</p></td></tr><tr><td><p>git switch</p></td><td><p>Change the checked-out branch or commit.</p></td></tr><tr><td><p>git status</p></td><td><p>Summarize the current working state.</p></td></tr><tr><td><p>git log</p></td><td><p>Explore commit history.</p></td></tr><tr><td><p>git merge / rebase</p></td><td><p>Integrate or reconstruct development history.</p></td></tr><tr><td><p>git fetch / push</p></td><td><p>Synchronize selected data and references.</p></td></tr></tbody></table>

## 3. Plumbing Commands

Plumbing commands expose smaller operations on Git's underlying data. They are useful for learning, diagnostics, scripts and alternative Git interfaces.

<table><tbody><tr><th><p>Command</p></th><th><p>Internal operation</p></th></tr><tr><td><p>git hash-object</p></td><td><p>Compute an object ID and optionally write an object.</p></td></tr><tr><td><p>git cat-file</p></td><td><p>Inspect an object's type, size or contents.</p></td></tr><tr><td><p>git ls-files</p></td><td><p>Inspect index entries and selected working-tree paths.</p></td></tr><tr><td><p>git ls-tree</p></td><td><p>List the entries in a tree object.</p></td></tr><tr><td><p>git update-index</p></td><td><p>Manipulate index entries.</p></td></tr><tr><td><p>git write-tree</p></td><td><p>Create a tree from the index.</p></td></tr><tr><td><p>git commit-tree</p></td><td><p>Create a commit object from a tree and specified parents.</p></td></tr><tr><td><p>git update-ref</p></td><td><p>Update a reference using Git's reference transaction mechanism.</p></td></tr><tr><td><p>git rev-parse</p></td><td><p>Resolve revision expressions and inspect repository properties.</p></td></tr><tr><td><p>git rev-list</p></td><td><p>Traverse commit ancestry and optionally list reachable objects.</p></td></tr></tbody></table>

## 4. Relating Ordinary Operations to Internal Concepts

<table><tbody><tr><th><p>Porcelain operation</p></th><th><p>Conceptual plumbing equivalents / building blocks</p></th></tr><tr><td><p>git add file.txt</p></td><td><p>Hash/store content, then update the index entry (hash-object, update-index).</p></td></tr><tr><td><p>git commit</p></td><td><p>Construct a tree, construct a commit, then advance a reference (write-tree, commit-tree, update-ref).</p></td></tr><tr><td><p>git status</p></td><td><p>Compare HEAD, index and working files (diff-index, diff-files, ls-files).</p></td></tr><tr><td><p>git log</p></td><td><p>Walk commit ancestry and format selected commits (rev-list, cat-file).</p></td></tr></tbody></table>

These are conceptual decompositions, not complete replacements. Porcelain also handles validation, hooks, configuration, messages, conflict states, reflogs and other operation-specific behavior.

## 5. Practical Example — Inspecting a Commit

In a repository with at least one commit, use the ordinary commands first, then inspect the same data at a lower level.

```bash
git status
git log -1 --oneline
git show HEAD

# Inspect the stored representation.
git rev-parse HEAD
git cat-file -t HEAD
git cat-file -p HEAD
git ls-tree HEAD
git ls-files --stage
```

The commit points to a root tree; the tree names its entries, and the index records the prepared paths and object IDs. The next three Deep Dive pages develop this relationship in detail.

## 6. Practical Example — Constructing a Commit

Use only a new disposable practice repository for this demonstration. The commands use a POSIX shell (such as Git Bash) and a local example identity. No remote is needed.

```bash
git init -b main plumbing-lab
cd plumbing-lab
git config --local user.name "Lab User"
git config --local user.email "lab@example.com"
printf 'hello\n' > note.txt

# Store a blob and register it in the index.
blob=$(git hash-object -w note.txt)
git update-index --add --cacheinfo "100644,$blob,note.txt"

# Create a root tree, then a root commit (no parent).
tree=$(git write-tree)
commit=$(printf 'Initial snapshot\n' | git commit-tree "$tree")

# Make the commit reachable from the current branch.
git update-ref refs/heads/main "$commit"
git log -1 --oneline
git status
```

hash-object writes content but does not stage a path. update-index binds a mode and blob ID to a path. write-tree creates a snapshot tree; commit-tree creates an object but does not move the branch. update-ref publishes that object to the local reference. Since the working file matches the index and commit, status should be clean in this simple lab.

This is an educational reconstruction of a root commit, not a recommendation to replace git commit in a project. Plumbing commands can bypass normal porcelain-level safeguards and hooks.

## 7. Using Git in Automation

Prefer documented machine-readable output rather than parsing messages intended for humans. For example, git status --porcelain=v1 is an explicitly stable output format even though status itself is a porcelain command. Use -z where documented for path lists that may contain unusual characters.

```bash
git status --porcelain=v1 -z
git ls-files -z
git rev-parse --verify HEAD
```

Check exit codes and distinguish missing refs from empty output. Use read-only plumbing for diagnostics before changing objects, the index or references.

Next: [Anatomy of .git](/en/study/git-anatomy-of-git), [Git Object Model](/en/study/git-object-model), [Exploring Git Objects](/en/study/git-exploring-git-objects).

**References:** [Pro Git — Plumbing and Porcelain](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain); [Git command classification](https://git-scm.com/docs/git); [git-status](https://git-scm.com/docs/git-status).
