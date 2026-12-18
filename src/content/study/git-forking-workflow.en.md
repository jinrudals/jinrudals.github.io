---
title: "Forking Workflow"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Forking Workflow in Git."
tags: [git, version-control]
series: git
part: workflows
order: 5
draft: false
---
## 1. What is the Forking Workflow?

The Forking Workflow is a collaboration model in which a contributor publishes changes to a separate hosted repository (a fork) and proposes integration into the original repository (upstream). It is especially useful when contributors have read access but do not have direct write access to the upstream repository.

A fork is a hosting-platform concept, whereas clone creates a local Git repository. Both can contain the same commit history, but a fork has its own remote references and access controls.

## 2. Repository Structure

```
Original repository (upstream)
    main  <--------------------- PR / MR
      |                              |
      | fetch                        |
      v                              |
Local clone <------ push/fetch ----> Personal fork (origin)
      |
      +-- local feature branch
```

<table><tbody><tr><th><p>Repository / reference</p></th><th><p>Role</p></th></tr><tr><td><p>upstream</p></td><td><p>Canonical remote, controlled by maintainers.</p></td></tr><tr><td><p>origin</p></td><td><p>Contributor's fork in this example; writable by contributor.</p></td></tr><tr><td><p>Local repository</p></td><td><p>Workspace for editing, commits and synchronization.</p></td></tr><tr><td><p>PR/MR</p></td><td><p>Review request from a fork branch to an upstream target branch.</p></td></tr></tbody></table>

origin and upstream are conventional remote names, not reserved keywords. Forking defines the repository ownership and permission model, while another branching workflow can define how branches are organized within each repository.

## 3. Typical Workflow

### 3.1. Create the fork and clone it

Use the hosting platform to create a fork if upstream policy permits it. Clone the fork rather than the original repository, then register the original repository as another remote. The URLs below are placeholders.

```bash
git clone <fork-url>
cd <repository-directory>
git remote add upstream <upstream-url>
git remote -v
git fetch upstream
```

### 3.2. Create and publish a contribution

```bash
git switch -c feature/parser upstream/main
# Implement, stage and commit changes.
git push -u origin feature/parser
```

Open a PR/MR with the fork's feature/parser as the source and upstream's main as the target. Upstream maintainers review and integrate the change according to project policy. Subsequent pushes to the fork branch normally update the request.

### 3.3. Keep the fork up to date

```bash
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

This assumes the fork's local main is a mirror of upstream main without independent commits. A failed fast-forward indicates divergence; inspect the histories before choosing a synchronization method. Update remote-tracking references before preparing new contributions.

### 3.4. Update an existing contribution

```bash
git fetch upstream
git switch feature/parser
git rebase upstream/main
```

Rebasing an already published feature branch rewrites its history. Coordinate with anyone sharing the branch and, only where permitted and appropriate, update it with a lease-protected push. Alternatively merge upstream/main into the contribution branch if the project permits merge commits. See [Rebase](/en/study/git-rebase).

## 4. Advantages and Trade-offs

<table><tbody><tr><th><p>Advantages</p></th><th><p>Trade-offs</p></th></tr><tr><td><p>Contributors need not have write access to the canonical repository.</p></td><td><p>Additional repository and remote synchronization.</p></td></tr><tr><td><p>Maintainers control integration through review.</p></td><td><p>Potentially stale forks and duplicated branch management.</p></td></tr><tr><td><p>Independent contribution workspaces.</p></td><td><p>Cross-repository CI and permission boundaries need attention.</p></td></tr></tbody></table>

## 5. Important Considerations

A fork is not necessarily private or isolated. Hosting platforms may impose visibility restrictions or share data within a fork network. Do not put secrets or proprietary code in a fork unless the organization's policy and access model permit it.

Treat code submitted from forks as untrusted until reviewed. CI that runs contributed code should not expose privileged credentials, deployment access or write tokens to that code. Separate validation from privileged release operations.

Internal teams with appropriate repository write permissions may prefer same-repository feature branches protected by review rules. Forking is often useful for open-source or cross-organization collaboration, but it is not required for a PR/MR.

Related: [Pull Request / Merge Request](/en/study/git-pull-request-merge-request), [Branch Protection](/en/study/git-branch-protection).

**References:** [GitHub Docs — Forks](https://docs.github.com/en/pull-requests/reference/forks); [Syncing a fork](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/syncing-a-fork); [Atlassian — Forking Workflow](https://www.atlassian.com/git/tutorials/comparing-workflows/forking-workflow).
