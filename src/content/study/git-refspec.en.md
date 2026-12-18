---
title: "Refspec"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Refspec in Git."
tags: [git, version-control]
series: git
part: misc
order: 8
draft: false
---
## 1. What is a Refspec?

A refspec describes how references are selected or mapped during operations such as fetch and push. It connects a source reference or object expression to a destination reference. Revision syntax selects objects or commit sets; refspecs primarily describe reference transfer and updates between repositories.

## 2. Reference Names

<table><tbody><tr><th><p>Reference</p></th><th><p>Meaning</p></th></tr><tr><td><p>refs/heads/main</p></td><td><p>A branch named main in the repository where it is stored.</p></td></tr><tr><td><p>refs/remotes/origin/main</p></td><td><p>A local remote-tracking reference for origin's main.</p></td></tr><tr><td><p>refs/tags/v1.0.0</p></td><td><p>A tag reference.</p></td></tr><tr><td><p>HEAD</p></td><td><p>Usually a symbolic reference to the checked-out local branch, or a direct commit reference when detached.</p></td></tr></tbody></table>

```bash
git show-ref
git symbolic-ref HEAD
git ls-remote --heads origin
```

The symbolic-ref command assumes HEAD is attached. ls-remote queries remote references without updating the local tracking references.

## 3. General Form

```
[+]<source>:<destination>
```

<table><tbody><tr><th><p>Component</p></th><th><p>Meaning</p></th></tr><tr><td><p>Source</p></td><td><p>Reference or allowed object expression to select.</p></td></tr><tr><td><p>Destination</p></td><td><p>Reference to update in the receiving repository.</p></td></tr><tr><td><p>Optional +</p></td><td><p>Permit an otherwise rejected forced update where Git and server policy allow it.</p></td></tr></tbody></table>

The meaning of source and destination depends on the direction of transfer. Fetch reads from the remote and writes local references; push reads from the local repository and requests updates to remote references. Wildcard mappings use one * in both sides of the pattern.

## 4. Fetch Refspec

```
Remote repository (origin)       Local repository
refs/heads/main         ------> refs/remotes/origin/main
refs/heads/feature      ------> refs/remotes/origin/feature
```

A normal clone commonly configures the following mapping:

```
[remote "origin"]
    fetch = +refs/heads/*:refs/remotes/origin/*
```

```bash
git config --get-all remote.origin.fetch
git fetch origin
```

Each matching remote branch name is mapped into the corresponding local remote-tracking namespace. The leading plus permits tracking a remote branch even when it has been rewound. This does not move the local branch main or update working files by itself.

### 4.1. Fetch a specific branch

```bash
git fetch origin refs/heads/main:refs/remotes/origin/main
```

This explicit mapping fetches origin's main into the named tracking reference. A command such as git fetch origin main selects the remote branch without an explicit destination; Git can still use configured tracking mappings to update the applicable local reference. FETCH_HEAD records fetched results for later operations.

### 4.2. Limit a fetch mapping

```
[remote "origin"]
    fetch = +refs/heads/release/*:refs/remotes/origin/release/*
```

This example selects release branches only. Negative fetch refspecs, prefixed by a caret, can exclude matching source references from positive selections; they do not specify destinations. Inspect existing configuration before narrowing it, because other tracking references may no longer be updated. Pruning removes stale references according to the applicable mapping; it does not indiscriminately delete local development branches.

## 5. Push Refspec

```
Local repository                 Remote repository (origin)
refs/heads/feature      ------> refs/heads/feature
```

```bash
git push origin refs/heads/feature:refs/heads/feature
# Common shorthand:
git push origin feature
```

To publish a local branch under a different remote branch name, use an explicit source-to-destination mapping.

```bash
git push origin refs/heads/feature:refs/heads/review/parser
```

The command requests a remote update to review/parser using the local feature tip. It does not rename the local branch. A normal push to a branch is subject to fast-forward and permission requirements.

### 5.1. Upstream configuration

```bash
git push -u origin feature
git branch -vv
```

The -u option sets tracking information for a successfully pushed branch. Later push and pull behavior depends on tracking settings, remote configuration and push.default; an upstream is not itself a refspec.

### 5.2. Deletion and forced updates

An empty source with a named push destination denotes deletion of that remote reference. The equivalent --delete option is easier to read. These operations modify shared state and should only be used with authorization, after checking the intended branch or tag. A leading plus can request a forced update, but it does not override all server policies. For a permitted history rewrite, the lease-protected push form discussed in [Rebase](/en/study/git-rebase) is generally preferable to an unconditional force.

## 6. Practical Comparison

<table><tbody><tr><th><p>Operation</p></th><th><p>Source</p></th><th><p>Destination / effect</p></th></tr><tr><td><p>git fetch origin</p></td><td><p>Remote branches selected by config.</p></td><td><p>Updates configured local tracking references.</p></td></tr><tr><td><p>git pull</p></td><td><p>Fetch plus integration.</p></td><td><p>Integrates the selected upstream into the current local branch.</p></td></tr><tr><td><p>git push origin feature:review/parser</p></td><td><p>Local feature.</p></td><td><p>Updates the remote review/parser branch.</p></td></tr><tr><td><p>git push origin v1.0.0</p></td><td><p>Local tag, assuming an unambiguous tag name.</p></td><td><p>Publishes corresponding remote tag.</p></td></tr></tbody></table>

Use git push --dry-run with the intended refspec to inspect a proposed push. A dry run does not guarantee acceptance by every server-side rule. Review [Branch Protection](/en/study/git-branch-protection) and [Configuration](/en/study/git-configuration) before changing shared reference mappings.

**References:** [Pro Git — The Refspec](https://git-scm.com/book/en/v2/Git-Internals-The-Refspec); [git-fetch](https://git-scm.com/docs/git-fetch); [git-push](https://git-scm.com/docs/git-push).
