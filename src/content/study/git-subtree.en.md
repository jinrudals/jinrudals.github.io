---
title: "Subtree"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Subtree in Git."
tags: [git, version-control]
series: git
part: repository-management
order: 3
draft: false
---
## 1. What is a Subtree?

A subtree integrates the contents of another repository into a directory of the parent repository as ordinary tracked files. The git subtree utility provides operations for importing, updating and exporting history under a selected directory prefix.

```
External library repository
  parser.c
  parser.h
      |
      | git subtree add / pull
      v
Parent repository
  src/
  libraries/parser/
    parser.c
    parser.h
```

Unlike a submodule, the parent snapshot contains the actual files. A normal clone of the parent includes those tracked contents, subject to its clone and checkout options. No separate child checkout is required.

## 2. Why Subtree?

- Vendor a dependency that should be available immediately after cloning the parent.

- Keep a defined directory synchronized with an external project while allowing local changes.

- Avoid a separate submodule initialization step or a runtime requirement to fetch a pinned child repository.

The trade-off is that the parent owns a copy of the contents and can accumulate imported history and synchronization conflicts.

## 3. How to Use Git Subtree

Check that the git subtree utility is available in the installed Git distribution. The examples use a library repository with a main branch, a clean parent working tree and a dedicated prefix. Run them on a local integration branch and review the resulting commits.

### 3.1. Import a dependency

```bash
git remote add parser <library-repository-url>
git subtree add --prefix=libraries/parser parser main --squash
```

The prefix must not already exist for this initial import. The utility adds the dependency under libraries/parser and records the integration. The optional --squash summarizes the imported source history rather than making the entire upstream commit history part of the imported ancestry. It does not discard the imported file contents.

### 3.2. Update the imported contents

```bash
git subtree pull --prefix=libraries/parser parser main --squash
```

This fetches and integrates a new upstream version into the prefix. Resolve conflicts as needed, review the dependency delta and run integration tests before publishing. Prefer selecting a verified tag or revision instead of a moving branch when a controlled dependency version is required. Keep the squash policy consistent across imports and updates.

### 3.3. Export local changes

```bash
git subtree split --prefix=libraries/parser -b parser-export
git log --oneline parser-export
```

Split creates a synthetic history focused on the prefix, with its contents at the repository root. Inspect it before proposing changes to the library repository. If the destination permits contributions, a reviewed export can be pushed to a dedicated branch for a PR/MR.

```bash
git push parser parser-export:refs/heads/contribution/parser-fix
```

This example requires permission to create a contribution branch on that remote. git subtree push offers a combined split-and-push operation. Do not push directly to an upstream protected branch.

## 4. Full History vs. Squashed Import

<table><tbody><tr><th><p>Mode</p></th><th><p>Effect</p></th><th><p>Considerations</p></th></tr><tr><td><p>Without --squash</p></td><td><p>Integrate upstream history into the parent graph.</p></td><td><p>More detailed upstream ancestry, potentially a larger and more complex history.</p></td></tr><tr><td><p>With --squash</p></td><td><p>Represent imported updates through summarized history.</p></td><td><p>Simpler imported history, but less granular upstream ancestry within the parent.</p></td></tr></tbody></table>

Squashed imports still create Git history and ordinary tracked blobs. They are not a guarantee of a small repository if the imported files themselves are large.

## 5. Subtree vs. Submodule

<table><tbody><tr><th><p>Aspect</p></th><th><p>Submodule</p></th><th><p>Subtree</p></th></tr><tr><td><p>Stored in parent</p></td><td><p>Gitlink to child commit + .gitmodules.</p></td><td><p>Ordinary tracked files.</p></td></tr><tr><td><p>Clone</p></td><td><p>Initialize child repository separately.</p></td><td><p>Files present through normal checkout.</p></td></tr><tr><td><p>Dependency history</p></td><td><p>Independent child repository.</p></td><td><p>Imported history, optionally summarized.</p></td></tr><tr><td><p>Access</p></td><td><p>Consumers need child access to obtain missing objects.</p></td><td><p>Consumers of parent can read imported content.</p></td></tr><tr><td><p>Update</p></td><td><p>Stage a changed child commit reference.</p></td><td><p>Integrate changes under a prefix.</p></td></tr><tr><td><p>Upstream contribution</p></td><td><p>Commit and push inside child repository.</p></td><td><p>Split or export the prefix history.</p></td></tr></tbody></table>

Use a submodule when independent repository boundaries and exact dependency references are central. Consider a subtree when a self-contained checkout is more important and copying the dependency into the parent is permitted.

## 6. Important Considerations

A subtree is a copy, not a live link. Upstream changes are not reflected until intentionally integrated. Maintain a record of the upstream URL, imported revision, license and local modifications. Imported contents inherit access to the parent repository, so check licensing and organizational permissions before importing.

Keep subtree-only changes separate from unrelated parent changes when possible; that makes exports and updates easier to review. An ordinary merge may encounter conflicts if local modifications overlap upstream changes.

Related: [Submodule](/en/study/git-submodule), [Commit Conventions](/en/study/git-commit-conventions).

**References:** [git subtree manual (Git project)](https://github.com/git/git/blob/master/contrib/subtree/git-subtree.adoc); [Pro Git — Advanced Merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging).
