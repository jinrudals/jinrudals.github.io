---
title: "Basic Operations"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Basic Operations in Git."
tags: [git, version-control]
series: git
part: basic-operations
order: 1
draft: false
---
This page introduces a basic development cycle using Git. The first part explains commands that perform development operations; the second part introduces commands that inspect the repository and can be used throughout the workflow.

## 1. Basic Development Workflow

Clone → Create and Switch Branch → Modify Files → Stage Changes → Commit → Fetch and Integrate → Push

### 1.1. Initialization

To understand what cloning does, first consider how a local repository can be initialized and connected to an existing remote repository. The following example assumes that the remote repository already has a branch named main.

**Step 1 — Initialize a local repository**

```bash
git init <directory>
cd <directory>
```

Git initializes a repository by creating the .git metadata directory. The target directory may already contain files; initialization does not automatically track them. When no directory is specified, Git initializes the current directory.

**Step 2 — Register a remote repository**

```bash
git remote add origin <remote-url>
```

This registers the remote URL under the name origin. It does not download any commits. Origin is a conventional remote name, not a reserved keyword.

**Step 3 — Fetch the remote history**

```bash
git fetch origin
```

Git downloads the required objects and updates remote-tracking references, such as origin/main. It does not check out the downloaded files or integrate them into a local branch.

**Step 4 — Create a local branch that tracks the remote branch**

```bash
git branch --track main origin/main
```

This creates a local branch at the commit referenced by origin/main and configures its upstream relationship.

**Step 5 — Switch to the local branch**

```bash
git switch main
```

HEAD becomes attached to the local main branch, and Git populates the working directory from the selected commit.

**Shortcut — Clone**

```bash
git clone <remote-url> <directory>
cd <directory>
```

In a typical clone, Git initializes the local repository, registers origin, fetches history, and creates and checks out a local branch tracking the remote's default branch. The preceding steps illustrate the conceptual operations, rather than an exact implementation of clone.

### 1.2. Working with Branches

Before modifying files, create a dedicated branch from the current commit so the work can be developed independently.

**Create a local branch**

```bash
git branch feature/example
```

This creates a branch reference without switching to it.

**Switch to the branch**

```bash
git switch feature/example
```

HEAD becomes attached to the target branch, which will advance when a new commit is created.

**Shortcut — Create and switch**

```bash
git switch -c feature/example
# Traditional equivalent:
# git checkout -b feature/example
```

Use the shortcut instead of the preceding two commands, not after creating the same branch.

**Why switch instead of checkout?** The traditional checkout command handles several different operations, including switching branches and restoring files. Git 2.23 introduced switch for branch switching and restore for file restoration, making the intent of each operation clearer. Checkout is still supported.

### 1.3. Preparing Changes

Modify the project files in the working directory. Before creating a commit, explicitly prepare the contents that should be included in the next snapshot.

```bash
git add <file>
git add .
```

git add records the current contents of selected files in the staging area (also called the index). git add . stages changes under the current directory, including tracked file deletions. Use it carefully when multiple unrelated changes are present.

```bash
git rm <file>
```

git rm removes a tracked file from the working directory and stages its removal. The deletion becomes part of the recorded history when committed.

See [Three Areas of Git](/en/study/git-three-areas-of-git)  for the relationship between the working directory, staging area, and HEAD. Ignore rules will be covered separately in the gitignore page.

### 1.4. Creating a Commit

```bash
git commit -m "Describe the change"
# Or open the configured editor:
# git commit
```

Git creates a commit from the staging area, not directly from all files in the working directory. The new commit records a snapshot, parent information, author and committer metadata, and a commit message. On an attached HEAD, the current branch advances to the new commit.

The commit is local until it is pushed. Review staged changes before committing using the inspection commands in Section 2.

### 1.5. Fetching and Integrating Changes

Other developers may have pushed commits to the same remote branch while you were working. Fetch before integrating or publishing changes to an existing shared branch.

```bash
git fetch origin
```

Fetch updates the locally stored information about the remote without changing the current local branch or working directory.

```bash
git merge --ff-only origin/<target-branch>
```

For a local branch that tracks the corresponding remote branch, this integrates the remote history if it can be fast-forwarded (or is already integrated). If the histories have diverged, the command stops rather than automatically creating a merge commit. Choose an appropriate integration method according to the team workflow.

**Shortcut — Pull**

```bash
git pull --ff-only
```

Pull fetches and integrates changes in one operation. With an upstream configured, the remote and branch are selected automatically. The integration behavior of plain git pull depends on options and configuration; --ff-only explicitly requires fast-forward integration. For a new local branch that does not yet exist remotely, proceed to the first push instead.

See [Merge](/en/study/git-merge) for fast-forward merges, merge commits, and conflicts.

### 1.6. Publishing Changes

```bash
git push origin <local-branch>:<remote-branch>
```

Push transfers the required Git objects and requests an update to the specified remote branch. The colon separates the source and destination references. The operation may be rejected if the update is not permitted or is not a fast-forward.

**First push — Set the upstream branch**

```bash
git push -u origin feature/example
```

This publishes the local feature/example branch to a remote branch of the same name and configures its upstream relationship when the push succeeds.

**Subsequent pushes**

```bash
git push
```

With the upstream configured and the usual default push settings, Git can determine the destination without explicit arguments. Changes to protected branches may need to be submitted through a Pull Request rather than pushed directly.

---

## 2. Inspecting the Repository

These commands inspect the current state or recorded history and can be used at any stage of the development workflow. They do not create commits, switch branches, or publish changes.

### 2.1. Working State — status

```bash
git status
git status -sb
```

Shows the current branch, staged and unstaged changes, untracked files, and upstream status when configured. The -sb option provides a concise summary including branch information.

### 2.2. Reviewing Changes — diff

```bash
git diff
git diff --staged
git diff HEAD
```

- git diff: compares the working directory with the staging area (unstaged tracked changes).

- git diff --staged: compares the staging area with HEAD (changes prepared for the next commit).

- git diff HEAD: compares the working directory's tracked content with the current commit, including staged and unstaged changes. Requires an existing commit.

Untracked files are not included in these ordinary diff outputs.

### 2.3. Inspecting Commit History — log and show

```bash
git log
git log --oneline --graph --decorate --all
git show <commit-id>
```

git log lists commit history. The combined options provide a compact graph showing the relationships between commits and references. git show displays information about a selected commit, normally including its patch; without an argument it shows HEAD.

### 2.4. Inspecting Branches — branch

```bash
git branch
git branch -a
git branch -vv
```

Without a branch name, git branch lists local branches and identifies the current branch. -a also includes remote-tracking branches. -vv displays additional information, including the upstream relationship and ahead/behind information based on locally known references.

### 2.5. Inspecting Remotes — remote

```bash
git remote -v
```

Lists the configured remote names and their fetch and push URLs. It does not contact the remote server to verify connectivity.
