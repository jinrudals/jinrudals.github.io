---
title: "Revision Syntax"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Revision Syntax in Git."
tags: [git, version-control]
series: git
part: misc
order: 7
draft: false
---
## 1. What is Revision Syntax?

Git revision syntax is a notation for identifying objects, selecting commits and describing sets of commits. Instead of remembering a full object ID, developers can refer to branches, tags, parent relationships and earlier reference values. Commands interpret revision arguments according to their own purpose; a commit selector, a commit range and a pathspec are not interchangeable.

## 2. Identifying a Single Revision

<table><tbody><tr><th><p>Expression</p></th><th><p>Meaning</p></th></tr><tr><td><p>Full or unique abbreviated object ID</p></td><td><p>Identify an object by its hash.</p></td></tr><tr><td><p><code>main</code></p></td><td><p>The local branch tip, assuming no ambiguous name.</p></td></tr><tr><td><p><code>origin/main</code></p></td><td><p>The locally stored remote-tracking reference.</p></td></tr><tr><td><p><code>v1.0.0</code></p></td><td><p>A tag; commit-oriented commands generally resolve it to a commit.</p></td></tr><tr><td><p><code>HEAD</code> / <code>@</code></p></td><td><p>The currently checked-out commit, if one exists.</p></td></tr><tr><td><p><code>refs/heads/main</code></p></td><td><p>Fully qualified local branch reference.</p></td></tr><tr><td><p><code>@&#123;upstream&#125;</code> / <code>@&#123;u&#125;</code></p></td><td><p>The current branch's configured upstream.</p></td></tr></tbody></table>

```bash
git show HEAD
git rev-parse --verify main
git rev-parse --verify 'v1.0.0^{commit}'
```

A fully qualified name avoids collisions between a tag and branch with the same short name. Remote-tracking references represent the last locally recorded remote state, not necessarily the remote's current state.

## 3. Parent and Ancestor Syntax

```
A --- B --- C ----- M --- D (HEAD / main)
       \           /
        E -------- F (feature)

M^1 = C     M^2 = F
M~1 = C     M~2 = B
```

<table><tbody><tr><th><p>Expression</p></th><th><p>Result in the diagram</p></th></tr><tr><td><p>HEAD^ or HEAD~1</p></td><td><p>M, the first parent of D.</p></td></tr><tr><td><p>HEAD~2</p></td><td><p>C, reached through two first-parent steps.</p></td></tr><tr><td><p>M^1</p></td><td><p>C, first parent of M.</p></td></tr><tr><td><p>M^2</p></td><td><p>F, second parent of M.</p></td></tr><tr><td><p>M~2</p></td><td><p>B, two first-parent steps from M.</p></td></tr><tr><td><p>HEAD~1^2</p></td><td><p>F, the second parent of M.</p></td></tr></tbody></table>

The caret selects a particular parent; the tilde follows the first-parent chain a specified number of times. M^2 is not the same as M~2. This distinction is important for merge commits and the -m option used by [Revert](/en/study/git-revert). The letters in the diagram represent actual object IDs or references.

## 4. Reflog Selectors

<table><tbody><tr><th><p>Expression</p></th><th><p>Meaning</p></th></tr><tr><td><p>HEAD@&#123;1&#125;</p></td><td><p>The previous recorded HEAD value.</p></td></tr><tr><td><p>main@&#123;1&#125;</p></td><td><p>The previous recorded value of main.</p></td></tr><tr><td><p>main@&#123;yesterday&#125;</p></td><td><p>The branch value recorded around the requested past time, subject to available reflog history.</p></td></tr><tr><td><p>@&#123;-1&#125;</p></td><td><p>The previously checked-out branch or commit.</p></td></tr></tbody></table>

Reflog selectors follow local reference history, not parent relationships. HEAD@&#123;1&#125; and HEAD~1 may identify completely different commits. See [Reflog](/en/study/git-reflog). Quote expressions in shells that interpret braces, carets or other special characters.

## 5. Revision Ranges

```
           C --- D (main)
          /
A ------- B
          \
           E --- F (feature)
```

Reachability means following a commit's parent links, including the starting commit itself. For history-walking commands such as git log, ranges describe sets based on reachability.

<table><tbody><tr><th><p>Expression</p></th><th><p>Commit set in the diagram</p></th></tr><tr><td><p>main..feature</p></td><td><p>E, F: reachable from feature but not main.</p></td></tr><tr><td><p>feature..main</p></td><td><p>C, D: reachable from main but not feature.</p></td></tr><tr><td><p>main...feature</p></td><td><p>C, D, E, F: reachable from either side, excluding shared ancestry.</p></td></tr><tr><td><p>^main feature</p></td><td><p>Equivalent commit-set selection to main..feature.</p></td></tr></tbody></table>

```bash
git log --oneline main..feature
git log --left-right --oneline main...feature
git merge-base main feature
```

A range is not necessarily a contiguous interval: in a non-linear history it can include commits from multiple paths. Inspect the selected commits before applying a range to an operation such as cherry-pick.

## 6. Revision Syntax in git diff

Unlike git log, git diff generally compares two endpoints rather than enumerating a set of commits.

<table><tbody><tr><th><p>Command</p></th><th><p>Comparison</p></th></tr><tr><td><p>git diff main feature</p></td><td><p>Snapshot of main versus snapshot of feature.</p></td></tr><tr><td><p>git diff main..feature</p></td><td><p>Same endpoint comparison in git diff.</p></td></tr><tr><td><p>git diff main...feature</p></td><td><p>Merge base of main and feature versus feature.</p></td></tr></tbody></table>

Triple-dot diff is asymmetric. Reversing its arguments changes which branch tip is compared against the merge base. This form is useful when inspecting the change introduced on a feature branch.

## 7. Object and Path Selectors

<table><tbody><tr><th><p>Expression</p></th><th><p>Meaning</p></th></tr><tr><td><p>v1.0.0^&#123;&#125;</p></td><td><p>Peel an annotated tag recursively to its non-tag target.</p></td></tr><tr><td><p>HEAD^&#123;tree&#125;</p></td><td><p>Root tree of the current commit.</p></td></tr><tr><td><p>HEAD:config.txt</p></td><td><p>Object associated with config.txt in the committed snapshot.</p></td></tr><tr><td><p><code>:config.txt</code></p></td><td><p>The normal index entry for config.txt, if present.</p></td></tr></tbody></table>

```bash
git show HEAD:config.txt
git show HEAD -- config.txt
git diff HEAD -- config.txt
```

The first command shows the committed file contents. The second shows the commit and its changes restricted to the selected path. The third compares the current commit with working contents for that path. The double dash separates revisions/options from path arguments and helps prevent ambiguity.

**References:** [gitrevisions](https://git-scm.com/docs/gitrevisions); [git-diff](https://git-scm.com/docs/git-diff); [git-rev-parse](https://git-scm.com/docs/git-rev-parse).
