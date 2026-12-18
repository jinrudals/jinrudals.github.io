---
title: "GitHub Flow"
date: 2026-12-17
summary: "Notes on the concepts and practical use of GitHub Flow in Git."
tags: [git, version-control]
series: git
part: workflows
order: 2
draft: false
---
## 1. What is GitHub Flow?

GitHub Flow is a lightweight branching workflow organized around one shared default branch and temporary branches for proposed changes. Contributors develop on separate branches, review changes through pull requests, and integrate approved work into the default branch.

The model does not require a separate develop branch or a dedicated release branch for each release. It can be implemented on other Git hosting platforms using their equivalent review features.

## 2. Branch Structure

<table><tbody><tr><th><p>Branch</p></th><th><p>Lifetime</p></th><th><p>Purpose</p></th></tr><tr><td><p>main</p></td><td><p>Long-lived</p></td><td><p>Shared, integrated baseline.</p></td></tr><tr><td><p>feature/*, fix/*</p></td><td><p>Temporary</p></td><td><p>One proposed change, reviewed before integration.</p></td></tr></tbody></table>

```
main      A ------ B ------ M ------ N
           \               /        /
feature     C ---- D -----+        /
                   fix branch E --+

M and N represent integrations; the actual commit graph
varies with the chosen merge strategy.
```

## 3. Typical Workflow

```bash
git switch main
git pull --ff-only
git switch -c feature/parser-validation
# Implement, stage and commit changes.
git push -u origin feature/parser-validation
```

Open a PR from feature/parser-validation to main. Describe the change, link relevant issues and provide test evidence. A draft request can be useful for early discussion.

```
Create branch -> Commit -> Push -> Open PR
     -> Review + CI -> Address feedback
     -> Merge -> Delete branch
```

Push review corrections to the same source branch. Resolve conflicts and validate the appropriate candidate revision before integration. Delete the source branch when it has served its purpose and no additional work depends on it.

A bug fix follows the same process as a feature. An emergency fix may use an expedited approval procedure, but it does not require the special hotfix branch lifecycle of Git Flow.

The command examples illustrate local preparation and publication of a source branch. Integration into protected shared branches should be performed through the authorized PR/MR process rather than by directly pushing a local merge.

## 4. Release and Deployment

GitHub Flow works well when the default branch is maintained in a releasable state and changes are integrated regularly. A team can trigger artifact creation and deployment after integration or validate and deploy a candidate before merging where its process supports that. GitHub Flow does not by itself mandate a production deployment for every merge.

Release tags, immutable artifacts and environment approval rules can distinguish integrated source from the version actually running in production. CI should verify both the change and its compatibility with the shared baseline.

## 5. Advantages and Trade-offs

<table><tbody><tr><th><p>Advantages</p></th><th><p>Trade-offs</p></th></tr><tr><td><p>Few branch roles and straightforward review.</p></td><td><p>Requires a reliable integration and validation process.</p></td></tr><tr><td><p>Small independent changes are easy to review.</p></td><td><p>Large or long-lived feature branches can diverge.</p></td></tr><tr><td><p>Supports frequent delivery.</p></td><td><p>Multiple maintained versions require an additional release policy.</p></td></tr></tbody></table>

## 6. When to Use GitHub Flow

It is a useful starting point for web services, internal tools and teams that want a simple PR-based collaboration model. A team can also release periodically from approved main commits using tags and artifacts. If branches remain open for a long time, the workflow does not automatically deliver the frequent integration expected in trunk-based development.

Related: [Pull Request / Merge Request](/en/study/git-pull-request-merge-request), [Branch Protection](/en/study/git-branch-protection), [Trunk-based Development](/en/study/git-trunk-based-development).

**References:** [GitHub Docs — GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow).
