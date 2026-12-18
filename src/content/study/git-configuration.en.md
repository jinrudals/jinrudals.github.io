---
title: "Configuration"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Configuration in Git."
tags: [git, version-control]
series: git
part: misc
order: 5
draft: false
---
## 1. What is Git Configuration?

Git configuration controls identity metadata, command defaults, remote definitions and integration with local tools. Settings use section, optional subsection and key names, such as user.name or remote.origin.url. They are not all stored at the same scope.

## 2. Configuration Scopes

<table><tbody><tr><th><p>Scope</p></th><th><p>Typical storage</p></th><th><p>Purpose</p></th></tr><tr><td><p>System (--system)</p></td><td><p>System Git configuration; platform dependent.</p></td><td><p>Machine-wide defaults.</p></td></tr><tr><td><p>Global (--global)</p></td><td><p>~/.gitconfig or XDG user configuration.</p></td><td><p>Defaults for the current user.</p></td></tr><tr><td><p>Local (--local)</p></td><td><p>Repository configuration, typically .git/config.</p></td><td><p>Settings specific to the repository.</p></td></tr><tr><td><p>Worktree (--worktree)</p></td><td><p>Worktree-specific configuration when enabled.</p></td><td><p>Overrides for a linked working tree.</p></td></tr><tr><td><p>Command (-c)</p></td><td><p>Command invocation.</p></td><td><p>Temporary override for one command.</p></td></tr></tbody></table>

For ordinary single-valued settings, more specific scopes generally override less specific ones: system, global, local, worktree, then command. Some keys are multi-valued, and include files affect where values are read. Paths vary by operating system and installation.

## 3. Read and Write Settings

```bash
git config --global user.name "Example Developer"
git config --global user.email "developer@example.com"
git config --local user.email "work@example.com"
git config --get user.email
git config --list --show-origin --show-scope
```

The example sets a user-wide identity and then a repository-specific email. The effective value in this repository is the local one. Commit identity is metadata, not remote authentication or proof of identity.

```bash
git config --local --unset user.email
git -c core.pager=cat log --oneline -5
```

Unsetting a local value can expose a value inherited from another scope. The -c example changes the pager for one invocation without writing a configuration file.

## 4. Common Configuration

<table><tbody><tr><th><p>Key</p></th><th><p>Purpose / example</p></th></tr><tr><td><p>user.name / user.email</p></td><td><p>Commit author and committer identity defaults.</p></td></tr><tr><td><p>init.defaultBranch</p></td><td><p>Default initial branch for newly initialized repositories (e.g. main).</p></td></tr><tr><td><p>core.editor</p></td><td><p>Editor for commit messages and other Git editing tasks.</p></td></tr><tr><td><p>core.autocrlf</p></td><td><p>Local text line-ending conversion policy.</p></td></tr><tr><td><p>pull.rebase</p></td><td><p>Whether pull uses rebase rather than merge by default.</p></td></tr><tr><td><p>pull.ff</p></td><td><p>Fast-forward policy for pull.</p></td></tr><tr><td><p>push.default</p></td><td><p>Select what a push without an explicit refspec updates.</p></td></tr><tr><td><p>fetch.prune</p></td><td><p>Prune stale configured remote-tracking references during fetch.</p></td></tr><tr><td><p>core.excludesFile</p></td><td><p>User-level ignore patterns.</p></td></tr><tr><td><p>core.hooksPath</p></td><td><p>Directory for Git hooks.</p></td></tr></tbody></table>

```bash
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
git config --local pull.ff only
```

The editor example assumes the VS Code command is available on PATH. Choose pull and push policies according to the team's workflow; these settings are examples, not mandatory defaults.

## 5. Remote and Tracking Configuration

```
[remote "origin"]
    url = https://example.com/team/project.git
    fetch = +refs/heads/*:refs/remotes/origin/*
[branch "main"]
    remote = origin
    merge = refs/heads/main
```

A normal clone configures a remote and usually establishes an upstream for the default local branch. The remote URL identifies the repository; the fetch refspec maps references, and branch tracking settings identify the upstream used by operations such as pull.

```bash
git remote -v
git branch -vv
git config --get-all remote.origin.fetch
git config --get branch.main.remote
git config --get branch.main.merge
```

See [Refspec](/en/study/git-refspec) for details on reference mapping.

## 6. Shared Policy vs. Local Preference

A repository's local .git/config is not normally cloned as project content. Use committed files such as [.gitattributes](/en/study/git-gitattributes) and [.gitignore](/en/study/git-gitignore) for shared path rules, and use CI and repository protection for enforceable collaboration policies.

Authentication credentials should be managed through approved credential helpers or SSH key management, not stored as plaintext in shared configuration. Be careful when sharing configuration output because remote URLs and helper settings may contain sensitive information. Keep certificate verification enabled and resolve trust problems through approved certificates or administrator guidance.

## 7. Troubleshooting

```bash
git config --show-origin --show-scope --list
git config --get-all core.hooksPath
git help config
```

Identify the effective value and its origin before changing a setting. Conditional include rules can be useful for choosing different identities or defaults for different project directories.

**References:** [git-config](https://git-scm.com/docs/git-config); [Pro Git — Git Configuration](https://git-scm.com/book/en/v2/Customizing-Git-Git-Configuration).
