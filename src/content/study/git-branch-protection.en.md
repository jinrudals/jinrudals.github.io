---
title: "Branch Protection"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Branch Protection in Git."
tags: [git, version-control]
series: git
part: collaboration
order: 3
draft: false
---
## 1. What is Branch Protection?

Branch protection is a set of policies enforced by a repository server or hosting platform to control updates to important references. A protected branch is not a special type of Git branch object; it is an ordinary branch governed by additional server-side rules.

For example, main and release/* may have different policies from feature/* branches. A developer can normally commit or reset a local branch independently, but the server can refuse the corresponding push.

## 2. Why Protect a Branch?

- Prevent accidental changes to the shared integration or release baseline.

- Require peer review and automated verification before integration.

- Reduce the risk of destructive reference updates, such as unauthorized force pushes or deletion.

- Provide traceable, consistent acceptance criteria for contributors.

## 3. Common Protection Rules

<table><tbody><tr><th><p>Rule</p></th><th><p>Purpose</p></th></tr><tr><td><p>Restrict direct pushes</p></td><td><p>Require changes to enter through a PR/MR or authorized integration mechanism.</p></td></tr><tr><td><p>Required reviews</p></td><td><p>Require approval from designated reviewers or code owners.</p></td></tr><tr><td><p>Required CI checks</p></td><td><p>Require a successful build, test or other quality signal for the appropriate revision.</p></td></tr><tr><td><p>Resolve discussions</p></td><td><p>Require review concerns or tasks to be addressed before merging.</p></td></tr><tr><td><p>Restrict force pushes and deletion</p></td><td><p>Preserve shared references and prevent unauthorized history rewriting.</p></td></tr><tr><td><p>Merge strategy / signed commits</p></td><td><p>Apply history or authenticity policies where supported.</p></td></tr></tbody></table>

Protection rules may match an exact branch or a pattern. Access to push and access to merge can be separate permissions. A default branch is not automatically equivalent to a protected branch in every configuration.

## 4. Example — Protected Main Branch

```
Developer pushes feature branch
          |
          v
PR/MR -> Review + CI / quality checks
          |
          v
Policy evaluation
   |                 |
   Pass              Fail
   |                 |
   v                 v
Merge into main     Block integration
```

An illustrative policy is: changes must enter main through a request, an independent reviewer must approve, required build and test results must pass, and direct or force pushes by ordinary contributors are prohibited. Release branches may additionally require approval from a release owner.

CI/CD integration can publish a status for the candidate revision. The repository platform checks that status as part of the merge decision. If an external CI system is used, ensure it reports against the correct revision and that the status comes from a trusted integration. A stale or incorrectly scoped status must not count as current evidence.

## 5. Platform Terminology

<table><tbody><tr><th><p>Platform</p></th><th><p>Relevant concepts</p></th></tr><tr><td><p>GitHub</p></td><td><p>Protected branches, rulesets, required reviews and status checks.</p></td></tr><tr><td><p>GitLab</p></td><td><p>Protected branches / branch rules, merge permissions, approval rules and pipeline requirements.</p></td></tr><tr><td><p>Bitbucket Cloud</p></td><td><p>Branch restrictions, write/merge permissions and merge checks.</p></td></tr></tbody></table>

The exact permissions, settings, bypass mechanisms and availability depend on the product, plan and configuration. For example, some checks can be advisory rather than mandatory. Consult the applicable platform documentation and verify actual enforcement with a test request.

## 6. Important Considerations

Protection is most effective when combined with least-privilege permissions, fast reliable CI and a clear escalation path. Review administrator and service-account bypass rights. Define exceptional changes through an auditable process rather than routinely bypassing the rules.

Branch protection governs repository updates, not deployment authorization. Release approvals and environment controls may still be necessary. Apply rules to tags separately where supported if release references also need protection.

Related: [Pull Request / Merge Request](/en/study/git-pull-request-merge-request), [Commit Conventions](/en/study/git-commit-conventions).

**References:** [GitHub — About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches); [GitLab — Protected branches](https://docs.gitlab.com/user/project/repository/branches/protected/); [Bitbucket Cloud — Merge checks](https://support.atlassian.com/bitbucket-cloud/docs/suggest-or-require-checks-before-a-merge/).
