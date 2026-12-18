---
title: ".gitignore"
date: 2026-12-17
summary: "Notes on the concepts and practical use of .gitignore in Git."
tags: [git, version-control]
series: git
part: misc
order: 3
draft: false
---
## 1. What is .gitignore?

A .gitignore file contains path patterns that tell Git which untracked files should normally remain outside version control. Typical examples are build output, caches, editor-specific files and local configuration. It is usually committed so that the team shares the same rules.

## 2. Pattern Syntax

```
# Build output
/build/
*.log
**/__pycache__/

# Keep a documented example
local-*.env
!local-example.env

# Ignore contents, but retain one placeholder
artifacts/*
!artifacts/.gitkeep
```

<table><tbody><tr><th><p>Pattern</p></th><th><p>Meaning</p></th></tr><tr><td><p>*.log</p></td><td><p>Match names ending in .log at any level below this .gitignore.</p></td></tr><tr><td><p>/build/</p></td><td><p>Match the build directory directly under the directory containing the rule file.</p></td></tr><tr><td><p>cache/</p></td><td><p>Match directories named cache at applicable levels.</p></td></tr><tr><td><p>**/temp/*.txt</p></td><td><p>Match .txt files immediately inside temp directories at any depth.</p></td></tr><tr><td><p>!example.log</p></td><td><p>Negate a matching ignore rule when the parent directory is not excluded.</p></td></tr><tr><td><p># comment</p></td><td><p>Comment; escape a leading # or ! to match it literally.</p></td></tr></tbody></table>

A slash at the end restricts matching to directories. A slash in the middle or at the beginning makes a pattern relative to the directory containing the rule file. Git uses glob-like matching rather than regular expressions. Git does not normally traverse an excluded directory, so a negated child rule cannot rescue a file whose parent remains excluded.

## 3. Ignore Rule Locations and Precedence

<table><tbody><tr><th><p>Location</p></th><th><p>Scope</p></th></tr><tr><td><p>.gitignore</p></td><td><p>Shared project or subdirectory rules.</p></td></tr><tr><td><p>.git/info/exclude</p></td><td><p>Local rules for one repository, not committed.</p></td></tr><tr><td><p>core.excludesFile</p></td><td><p>User-level ignore file, often for editor and OS artifacts.</p></td></tr></tbody></table>

For these file-based sources, project .gitignore rules take precedence over repository-local excludes, which take precedence over global excludes. Within the same precedence level, the last applicable pattern wins; nested .gitignore files can override rules from ancestor directories. Some commands also accept higher-priority command-line exclude patterns.

## 4. What If a File Is Already Tracked?

**Adding a tracked file to .gitignore does not stop Git from tracking it.** Git continues to detect changes to paths already in the index. If a file should be removed from future snapshots but kept locally, stage its removal from the index and commit the corresponding ignore rule.

```bash
# Add generated.log to .gitignore first.
git rm --cached -- generated.log
git add .gitignore
git diff --staged
git commit -m "Stop tracking generated log"
```

For a directory, use the recursive form with a carefully selected path. Do not remove and re-add the entire index merely to update one ignore rule. Removing a file from the latest snapshot does not delete its older versions. Collaborators updating to the removal commit may have their previously tracked copy removed, so coordinate shared configuration changes.

## 5. Troubleshooting

```bash
git status --ignored
git check-ignore -v -- build/output.bin
git check-ignore -v --no-index -- generated.log
git ls-files -- generated.log
```

check-ignore -v identifies the responsible rule. The --no-index form is useful for investigating a pattern against a path that is already tracked. An ignored file can be intentionally staged with git add -f, but review whether that is appropriate first.

## 6. Important Considerations

.gitignore is neither access control nor a security boundary. Do not commit passwords, API keys or other credentials. If a credential was committed, rotate or revoke it promptly and follow the project's incident process; merely ignoring the file is insufficient.

Git does not normally track empty directories. A placeholder such as .gitkeep is a naming convention, not a special Git feature. Use [.gitattributes](/en/study/git-gitattributes) to control how tracked files are processed, rather than to exclude paths.

**References:** [gitignore](https://git-scm.com/docs/gitignore); [git-check-ignore](https://git-scm.com/docs/git-check-ignore).
