---
title: "GitLab Flow"
date: 2026-12-17
summary: "Notes on the concepts and practical use of GitLab Flow in Git."
tags: [git, version-control]
series: git
part: workflows
order: 3
draft: false
---
## 1. What is GitLab Flow?

GitLab Flow is a family of branching approaches that combines feature branches and merge requests with explicit release or deployment needs. It keeps main as the primary development integration line and introduces additional branches when the product's delivery model requires them.

It is not a single fixed branch topology. The following variants describe the classic GitLab Flow patterns. They are not requirements imposed by GitLab itself.

## 2. Branch Structure and Variants

<table><tbody><tr><th><p>Variant</p></th><th><p>Long-lived branches</p></th><th><p>Intended use</p></th></tr><tr><td><p>Main-based flow</p></td><td><p>main</p></td><td><p>Simple integration and delivery.</p></td></tr><tr><td><p>Production / environment branches</p></td><td><p>main plus production, or staging and production</p></td><td><p>Controlled promotion of source between stages.</p></td></tr><tr><td><p>Release branches</p></td><td><p>main plus maintained stable version branches</p></td><td><p>Parallel support for multiple released versions.</p></td></tr></tbody></table>

## 3. Typical Feature Development

```bash
git switch main
git pull --ff-only
git switch -c feature/parser
# Implement, stage and commit changes.
git push -u origin feature/parser
```

Open an MR targeting main. Run required verification and complete code review. After integration, the change can be promoted or backported according to the selected variant.

The command examples illustrate local preparation and publication of a source branch. Integration into protected shared branches should be performed through the authorized PR/MR process rather than by directly pushing a local merge.

## 4. Environment Branches

```
feature/* -> main -> staging -> production
               |        |           |
               CI     validation   deployment approval
```

In a branch-per-environment implementation, each downstream branch represents the source selected for its environment. Promote a validated change toward production through controlled integration. Avoid unrelated development directly on staging or production, because it can cause the branch histories to diverge.

For example, approve a main-to-staging MR, deploy and validate the staging candidate, and then approve a staging-to-production MR. Ensure the deployed revision corresponds to the approved revision. If a production emergency requires a direct fix, propagate that change back to the development baseline.

Environment branches are optional. Many modern delivery systems instead promote the same immutable artifact between environments while tracking the source commit and deployment metadata, avoiding unnecessary branch divergence.

## 5. Release Branches

```
main        A --- B --- C --- D --- E (ongoing development)
                  \           |
release/1.x       R ---------- F (backported fix from D)
                       tag v1.0.0 / v1.0.1 as appropriate
```

Create a stable branch when a version needs independent maintenance. Prefer integrating compatible fixes into main first and then backporting them to the relevant release branches. This reduces the chance that fixes in older versions are forgotten in future versions.

```bash
git fetch origin
git switch -c backport/parser origin/release/1.x
git cherry-pick -x <fix-commit-id>
# Review and test against the older release.
git push -u origin backport/parser
```

Open an MR targeting release/1.x. A release-specific adaptation may be required if the older version does not contain the same dependencies. See [Cherry-pick](/en/study/git-cherry-pick).

## 6. Advantages and Trade-offs

<table><tbody><tr><th><p>Advantages</p></th><th><p>Trade-offs</p></th></tr><tr><td><p>Separates ordinary integration from controlled promotion or maintenance.</p></td><td><p>Additional long-lived branches can diverge.</p></td></tr><tr><td><p>Flexible for deployment gates and supported versions.</p></td><td><p>Needs explicit direction of changes and backport ownership.</p></td></tr><tr><td><p>Works with MR-based quality checks.</p></td><td><p>Branch movement is not proof of a successful deployment.</p></td></tr></tbody></table>

## 7. When to Use GitLab Flow

Consider environment branches only when they provide real value for promotion governance. Consider release branches when multiple versions must receive fixes independently. The model can be implemented on GitHub or Bitbucket as well as GitLab.

Unlike Git Flow, the classic GitLab Flow approach does not require a permanent develop branch. Unlike a minimal GitHub Flow, it explicitly accommodates additional environment or maintenance references where needed.

**References:** [GitLab Docs — Branching strategies](https://docs.gitlab.com/user/project/repository/branches/strategies/); [GitLab Flow — historical documentation](https://gitlab.com/gitlab-org/gitlab/-/blob/14ec5e3cbda873888ee1ce37c01af8c60fb2069e/doc/topics/gitlab_flow.md).
