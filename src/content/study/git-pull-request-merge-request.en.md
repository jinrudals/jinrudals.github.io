---
title: "Pull Request / Merge Request"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Pull Request / Merge Request in Git."
tags: [git, version-control]
series: git
part: collaboration
order: 2
draft: false
---
## 1. Pull Request

A Pull Request (PR) is a request to integrate changes from a source branch into a target branch, accompanied by discussion, review and validation. It is a repository-hosting platform feature, not a core Git command.

The name is particularly intuitive in the open-source fork-and-pull model: the contributor can publish changes to their own fork but may not have write permission in the upstream repository. The contributor asks the upstream maintainer to take those changes. A pull request does not require a fork; branches in the same repository can also be used.

```
Upstream repository: main (target)
          ^
          | Pull Request: please integrate my changes
          |
Contributor fork: feature/fix (source)
```

## 2. Merge Request

Merge Request (MR), the term used by GitLab, describes the same general collaboration mechanism from the integration perspective. GitHub and Bitbucket use Pull Request. Platform-specific features and permissions vary, but both concepts make a proposed change reviewable before integration.

<table><tbody><tr><th><p>Term</p></th><th><p>Meaning</p></th></tr><tr><td><p>Source / head branch</p></td><td><p>Branch containing proposed changes.</p></td></tr><tr><td><p>Target / base branch</p></td><td><p>Branch intended to receive changes.</p></td></tr><tr><td><p>Author</p></td><td><p>Person proposing the change.</p></td></tr><tr><td><p>Reviewer</p></td><td><p>Person assessing the implementation, risks and evidence.</p></td></tr><tr><td><p>Approver / maintainer</p></td><td><p>Authorized person or process that approves or integrates the change.</p></td></tr></tbody></table>

## 3. Why PR / MR?

- Create a review boundary before modifying an important branch.

- Share the purpose, code changes, issue links, decisions and test results in one place.

- Run automated builds, tests and quality checks against the candidate change.

- Record approval and integration decisions for traceability.

A PR/MR is not simply a request to run git merge. It provides a collaboration and governance layer around Git operations.

## 4. Typical Lifecycle

```
Create source branch
    -> Commit and push changes
    -> Open PR/MR (source -> target)
    -> Automated checks + review
    -> Address feedback and push updates
    -> Required approvals/checks pass
    -> Merge or close
    -> Optionally delete source branch
```

```bash
git switch main
git pull --ff-only
git switch -c feature/parser-validation
# Edit files and run local tests.
git add -- config.txt
git commit -m "Validate parser configuration"
git push -u origin feature/parser-validation
```

Open a request in the hosting platform, choosing feature/parser-validation as source and main as target. A CLI push alone does not create a PR unless a platform-specific integration explicitly does so. Subsequent pushes to the source branch generally update the open request.

### 4.1. What should a request contain?

- A meaningful title and the reason for the change.

- Scope of implementation and any compatibility risks.

- Linked requirement, issue or work item where applicable.

- Test evidence, known limitations and instructions for reviewers.

### 4.2. Review and CI

A successful source-branch build is not necessarily proof that the combined result will work with the latest target. Where supported, validate the candidate merge result and repeat checks when relevant inputs change. Required approvals may also need to be renewed after updates. See [Branch Protection](/en/study/git-branch-protection).

## 5. Integration Strategies

<table><tbody><tr><th><p>Strategy</p></th><th><p>Result</p></th></tr><tr><td><p>Merge commit</p></td><td><p>Normally retains source commits and creates an integration commit for divergent history.</p></td></tr><tr><td><p>Fast-forward</p></td><td><p>Moves target to the source tip without creating a merge commit, when possible.</p></td></tr><tr><td><p>Squash merge</p></td><td><p>Creates a single ordinary commit containing the combined change; original source commits are not necessarily target ancestors.</p></td></tr><tr><td><p>Rebase and merge</p></td><td><p>Replays selected commits onto the target and integrates the resulting linear history; exact platform behavior varies.</p></td></tr></tbody></table>

See [Merge](/en/study/git-merge) and [Rebase](/en/study/git-rebase). Available strategies and naming vary by platform. A request can be closed without integrating anything.

## 6. Important Considerations

A merge conflict must be resolved before the proposed result can be integrated. Updating the source branch by merge or rebase is one possible resolution strategy, subject to the team's policies. Approval is not proof that all requirements have been met, and passing CI is not a substitute for review.

Do not mistake a merged request for a successful production deployment. Integration, artifact publication, release approval and deployment are distinct events, even when automated.

**References:** [GitHub — Pull requests](https://docs.github.com/en/pull-requests/reference/pull-requests); [GitLab — Merge requests](https://docs.gitlab.com/user/project/merge_requests/); [Bitbucket — Create a pull request](https://support.atlassian.com/bitbucket-cloud/docs/create-a-pull-request/).
