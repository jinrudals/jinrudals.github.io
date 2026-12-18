---
title: "Commit Conventions"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Commit Conventions in Git."
tags: [git, version-control]
series: git
part: collaboration
order: 1
draft: false
---
A commit is a unit of version history. A commit convention establishes both what belongs in a commit and how its intention is communicated. Git does not require a particular message format; the team chooses its convention.

## 1. Atomic Commit

An atomic commit represents one coherent, independently understandable change. Its size is determined by its purpose, not by a fixed number of files or lines. The implementation and tests that establish the same behavior can belong in one commit.

<table><tbody><tr><th><p>Poor organization</p></th><th><p>Atomic organization</p></th></tr><tr><td><p>One commit: change parser, repair unrelated timeout, update unrelated documentation.</p></td><td><p>Three commits: add parser with its tests; fix timeout; update documentation.</p></td></tr><tr><td><p>Separate commits that leave a feature uncompilable between steps.</p></td><td><p>One coherent change, or several independently valid steps.</p></td></tr></tbody></table>

Atomic commits make review, regression diagnosis, cherry-pick and revert easier. Ideally, each retained commit builds and passes applicable checks. Avoid separating tightly coupled changes merely to make the commit small.

```bash
git status
git diff
git add --patch
git diff --staged
git commit -m "Validate parser input"
```

Use interactive staging to separate unrelated hunks, and [Rebase](/en/study/git-rebase) to organize unpublished commits when necessary. See also [Cherry-pick](/en/study/git-cherry-pick) and [Revert](/en/study/git-revert).

## 2. Traditional Commit Message Guidelines

Tim Pope's 2008 Git commit message guidance is an influential early example of a subject-and-body convention. The following are practical recommendations, not constraints imposed by Git.

- Use a short, imperative subject that states the intended change, ideally around 50 characters.

- Separate the subject and body with a blank line; wrap prose near 72 characters when practical.

- Explain the motivation and important consequences in the body instead of repeating the diff.

- Include issue references or other relevant metadata according to the project policy.

```
Reject invalid parser input

Return a validation error before attempting to decode an
incomplete record. This avoids treating missing fields as
valid configuration.

Refs: APP-123
```

The subject should be useful when viewed alone in git log --oneline. Avoid messages such as update, fix stuff, or changes.

## 3. Angular Commit Convention

The Angular project adopted structured commit messages to communicate the category and affected component of a change. This style influenced later machine-readable conventions. Angular's own contribution guide defines project-specific allowed types, scopes and body requirements; it is not a universal Git standard.

```
<type>(<scope>): <summary>

<body>

<footer>
```

<table><tbody><tr><th><p>Typical type</p></th><th><p>Intention</p></th></tr><tr><td><p>feat</p></td><td><p>Introduce functionality.</p></td></tr><tr><td><p>fix</p></td><td><p>Correct a defect.</p></td></tr><tr><td><p>docs</p></td><td><p>Change documentation.</p></td></tr><tr><td><p>refactor</p></td><td><p>Restructure implementation without intended behavior changes.</p></td></tr><tr><td><p>perf</p></td><td><p>Improve performance.</p></td></tr><tr><td><p>test</p></td><td><p>Change tests.</p></td></tr><tr><td><p>build / ci</p></td><td><p>Change build or integration infrastructure.</p></td></tr></tbody></table>

```
fix(parser): reject incomplete records

Validate required fields before decoding to avoid accepting
invalid configuration.

Refs: APP-123
```

This is an illustrative Angular-style message; a real project must use its permitted scopes and follow its own validation rules.

## 4. Conventional Commits

Conventional Commits 1.0.0 is a separate specification inspired by structured conventions such as Angular's. It defines a message grammar that supports automated interpretation while allowing projects to choose additional types.

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

<table><tbody><tr><th><p>Message category</p></th><th><p>Typical SemVer implication</p></th></tr><tr><td><p>fix</p></td><td><p>PATCH for a compatible bug fix.</p></td></tr><tr><td><p>feat</p></td><td><p>MINOR for compatible functionality.</p></td></tr><tr><td><p>Breaking change (any type)</p></td><td><p>MAJOR for an incompatible public API change.</p></td></tr><tr><td><p>Other types</p></td><td><p>No inherent version implication in the specification.</p></td></tr></tbody></table>

```
feat(config): support profile inheritance

fix(parser): reject incomplete records

feat(api)!: replace legacy configuration endpoint

BREAKING CHANGE: clients must use the new endpoint.
```

The examples are three separate messages. A breaking change can be signaled by an exclamation mark before the colon or a BREAKING CHANGE footer. Scope, body and other footers are optional under the general specification. Version automation still needs a release tool and project policy; a message does not change a version by itself.

### 4.1. Applying a Convention in a Team

Agree on the allowed types and scopes, issue references, language, and whether the policy applies to every commit or the final squash commit. Validate locally for fast feedback and in server-side checks or CI for enforcement. A local hook alone cannot guarantee that every contributor follows the policy.

A message linter validates syntax, not whether a commit is atomic, correctly categorized or sufficiently explained. Reviewers remain responsible for those judgments.

**References:** [Pro Git — Contributing to a Project (Tim Pope guidance)](https://git-scm.com/book/en/v2/Distributed-Git-Contributing-to-a-Project.html); [Angular commit message guidelines](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md); [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
