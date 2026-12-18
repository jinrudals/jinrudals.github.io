---
title: ".gitattributes"
date: 2026-12-17
summary: "Notes on the concepts and practical use of .gitattributes in Git."
tags: [git, version-control]
series: git
part: misc
order: 4
draft: false
---
## 1. What is .gitattributes?

A .gitattributes file associates attributes with paths. These attributes control how Git treats file contents during operations such as adding, checking out, comparing and merging files. Unlike .gitignore, attributes do not decide whether a file is tracked.

```
Path pattern -> Attributes -> Git operation behavior
```

## 2. Attribute Syntax

```
# path-pattern attribute-list
*.txt text
*.sh text eol=lf
*.bat text eol=crlf
*.png binary
```

<table><tbody><tr><th><p>Syntax</p></th><th><p>Meaning</p></th></tr><tr><td><p>attribute</p></td><td><p>Set the attribute.</p></td></tr><tr><td><p>-attribute</p></td><td><p>Unset the attribute.</p></td></tr><tr><td><p>attribute=value</p></td><td><p>Assign a specific value.</p></td></tr><tr><td><p>!attribute</p></td><td><p>Return the attribute to the unspecified state.</p></td></tr></tbody></table>

Rules are evaluated per attribute. Later matching rules at the same level can override earlier ones. Nested .gitattributes files can override ancestor rules; .git/info/attributes has the highest priority among attribute files. User and system rules can provide lower-priority defaults.

Patterns resemble .gitignore patterns, but negative path patterns are not permitted and a directory pattern does not recursively match its contents. Use dir/** for that purpose.

## 3. Text and Line Endings

Windows commonly uses CRLF line endings while Unix-like systems use LF. Without a consistent policy, line-ending differences may create unnecessary changes or prevent scripts from working correctly. Git can normalize text files to LF in the index and choose the required representation when writing them into the working tree.

```
* text=auto
*.sh text eol=lf
*.py text eol=lf
*.bat text eol=crlf
*.png -text
```

<table><tbody><tr><th><p>Attribute</p></th><th><p>Behavior</p></th></tr><tr><td><p>text=auto</p></td><td><p>Let Git detect text files for normalization.</p></td></tr><tr><td><p>text</p></td><td><p>Treat the path as text and normalize line endings.</p></td></tr><tr><td><p>-text</p></td><td><p>Disable text line-ending normalization.</p></td></tr><tr><td><p>eol=lf</p></td><td><p>Use LF for the working-tree representation of normalized text.</p></td></tr><tr><td><p>eol=crlf</p></td><td><p>Use CRLF for the working-tree representation of normalized text.</p></td></tr></tbody></table>

```
Windows working tree (CRLF)
           | git add (text normalization)
           v
Index / committed blob (LF)
           | checkout (eol policy)
           v
Working tree (LF or CRLF)
```

Explicit per-path attributes help keep behavior consistent across developers with different core.autocrlf settings. See [Configuration](/en/study/git-configuration).

## 4. Binary Files, Diff and Merge

<table><tbody><tr><th><p>Attribute</p></th><th><p>Typical purpose</p></th></tr><tr><td><p>-diff</p></td><td><p>Prevent ordinary textual diff display for a path.</p></td></tr><tr><td><p>diff=driver</p></td><td><p>Select a named diff driver configured separately.</p></td></tr><tr><td><p>merge=driver</p></td><td><p>Select a named merge driver configured separately.</p></td></tr><tr><td><p>binary</p></td><td><p>Built-in macro that unsets diff, merge and text.</p></td></tr><tr><td><p>filter=driver</p></td><td><p>Select a configured content transformation, such as Git LFS.</p></td></tr></tbody></table>

```
*.png binary
*.pdf binary
*.psd filter=lfs diff=lfs merge=lfs -text
```

The final rule illustrates typical Git LFS attributes. The attributes alone do not install Git LFS or configure a custom driver. Use git lfs track and the relevant client setup; see [LFS](/en/study/git-lfs). Binary handling does not guarantee conflict-free merges.

## 5. Introducing Attributes to an Existing Repository

Adding an attribute file does not rewrite existing commits. To update already tracked content under a new normalization policy, perform a dedicated, reviewed change from a clean working state.

```bash
git status
# Create or edit .gitattributes.
git add .gitattributes
git add --renormalize .
git diff --staged --stat
git diff --staged
# Commit only after reviewing the normalization changes.
```

Keep normalization separate from functional changes. Confirm that tools and build scripts accept the selected line endings before integrating.

## 6. Inspect and Troubleshoot

```bash
git check-attr -a -- scripts/build.sh
git check-attr text eol -- scripts/build.sh
git ls-files --eol -- scripts/build.sh
```

The first commands show effective attributes; ls-files --eol helps compare the index and working-file line endings.

## 7. .gitattributes vs. .gitignore vs. Configuration

<table><tbody><tr><th><p>Mechanism</p></th><th><p>Purpose</p></th></tr><tr><td><p>.gitignore</p></td><td><p>Which untracked paths should normally remain outside Git.</p></td></tr><tr><td><p>.gitattributes</p></td><td><p>How matching paths are processed by Git.</p></td></tr><tr><td><p>git config</p></td><td><p>Repository, user or system settings, including custom driver definitions.</p></td></tr></tbody></table>

Commit shared path rules and document any local tools or driver configuration that contributors must install. Review executable filters before enabling them.

**References:** [gitattributes](https://git-scm.com/docs/gitattributes); [git-check-attr](https://git-scm.com/docs/git-check-attr).
