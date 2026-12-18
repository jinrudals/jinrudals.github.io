---
title: "Submodule"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Submodule in Git."
tags: [git, version-control]
series: git
part: repository-management
order: 2
draft: false
---
## 1. What is a Submodule?

A Git submodule embeds a reference to another Git repository at a path in a parent repository (the superproject). The superproject records an exact child commit ID rather than copying the child's source files into its own tree.

```
Superproject
  src/
  .gitmodules
  libraries/parser/  -> gitlink -> child commit C2

Child repository:
C1 --- C2 --- C3 (main)
       ^
       recorded dependency version
```

The child repository retains independent history, branches and access controls. The parent records a gitlink tree entry with mode 160000 and a commit ID; the .gitmodules file describes the module's path and repository URL.

## 2. Why Submodule?

- Reuse independently maintained libraries or components across projects.

- Pin each product revision to an exact compatible dependency revision.

- Preserve separate release cycles, access permissions and ownership boundaries.

This is useful when a product must integrate several independently versioned repositories. A submodule is not a package manager and does not automatically resolve dependency versions or compatibility.

## 3. How to Use Submodules

### 3.1. Add a module

```bash
git submodule add <library-repository-url> libraries/parser
git status
git diff --staged --submodule
git commit -m "Add parser dependency"
```

```
[submodule "libraries/parser"]
    path = libraries/parser
    url = <library-repository-url>
```

The example .gitmodules file is tracked in the parent. The initial gitlink selects the child commit checked out by the add operation. Publish the parent change through the normal collaboration workflow.

### 3.2. Clone a repository containing submodules

```bash
git clone --recurse-submodules <superproject-url>
# For an existing clone:
git submodule update --init --recursive
```

Initialization sets up local module configuration; update obtains and checks out the recorded child commits. Recursive initialization also handles nested submodules. A plain clone may leave submodule working directories unpopulated.

### 3.3. Inspect the pinned versions

```bash
git submodule status --recursive
git ls-tree HEAD libraries/parser
git diff --submodule=log
```

A leading plus in submodule status indicates the checked-out child revision differs from the parent's index. A leading minus indicates an uninitialized module; U indicates a conflict. Inspect the child repository independently with git -C libraries/parser status.

### 3.4. Update a dependency intentionally

```bash
git -C libraries/parser fetch origin
git -C libraries/parser switch --detach <approved-child-commit-id>
git add libraries/parser
git diff --staged --submodule=log
git commit -m "Update parser dependency"
```

The parent commit records the new gitlink. Simply fetching the child's latest branch does not change the pinned dependency in the parent. git submodule update --remote can select the configured remote branch tip instead of the pinned revision, but the parent must still stage and commit the new gitlink. Use an explicit approved revision for reproducible releases.

### 3.5. Develop inside a submodule

The normal update procedure often checks out a detached HEAD in the child repository. Before making changes intended for publication, create or switch to a suitable child branch.

```bash
git -C libraries/parser switch -c feature/parser-fix
# Edit and commit within the child repository.
git -C libraries/parser push -u origin feature/parser-fix
# After the child commit is published and approved:
git add libraries/parser
git commit -m "Use updated parser revision"
```

Publish the child commit first and ensure it remains reachable to authorized consumers. A parent commit that refers to an inaccessible child commit cannot be checked out reliably by other developers. git push --recurse-submodules=check can help check publication.

## 4. Synchronization and CI

```bash
git pull --ff-only
git submodule sync --recursive
git submodule update --init --recursive
```

Sync updates local submodule URLs from .gitmodules when repository locations change. Update then aligns child checkouts with the parent-selected revisions. For CI, initialize recursively and build the recorded commits rather than updating dependencies to arbitrary latest branch tips. Configure credentials for each required repository and validate access before building.

## 5. Removing a Submodule

Removing a module is a parent repository change. First check the child for uncommitted or unpublished work and preserve it. In a clean practice repository, the following ordinary removal stages the gitlink and associated .gitmodules change; inspect the result before committing.

```bash
git rm -- libraries/parser
git status
git diff --staged
```

Deinitialization is different: git submodule deinit removes the local checkout/registration without removing the recorded dependency from parent history. Git may retain module metadata under its internal modules directory after removal. Do not manually erase that storage if it contains work not preserved elsewhere.

## 6. Important Considerations

A gitlink conflict means the two parent histories selected incompatible child revisions. Inspect both revisions in the child repository, choose or create a compatible revision there, publish it if necessary, and stage the resulting gitlink in the parent before continuing the original merge or rebase.

Submodule complexity increases with nesting, separate access permissions, unavailable child commits and multiple repositories that must change together. Consider [Subtree](/en/study/git-subtree) when the desired dependency should be stored as ordinary files in the parent repository.

**References:** [gitsubmodules](https://git-scm.com/docs/gitsubmodules); [git-submodule](https://git-scm.com/docs/git-submodule); [Pro Git — Submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules).
