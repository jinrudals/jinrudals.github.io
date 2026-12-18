---
title: Pull Request / Merge Request
date: 2026-12-17
summary: Pull Request와 Merge Request를 통한 변경 검토와 통합 흐름을 정리합니다.
tags: [git, version-control]
series: git
part: collaboration
order: 2
draft: false
---

## 1. Pull Request

Pull Request (PR)는 source branch의 변경을 target branch에 통합해 달라는 요청이며, discussion, review, validation 과정을 함께 제공합니다. Repository hosting platform의 기능이며 Git 핵심 명령은 아닙니다.

이름은 오픈 소스의 fork-and-pull 모델에서 특히 직관적입니다. Contributor는 자신의 fork에 변경 사항을 publish할 수 있지만 upstream repository에 쓰기 권한이 없을 수 있습니다. 이때 upstream maintainer에게 변경을 가져가 달라고 요청합니다. Pull Request에 반드시 fork가 필요한 것은 아니며 같은 repository 안의 branch로도 만들 수 있습니다.

```
Upstream repository: main (target)
          ^
          | Pull Request: 변경 사항을 통합해 주세요
          |
Contributor fork: feature/fix (source)
```

## 2. Merge Request

GitLab에서 사용하는 용어인 Merge Request (MR)는 통합 관점에서 같은 일반 협업 방식을 설명합니다. GitHub와 Bitbucket은 Pull Request라는 용어를 사용합니다. Platform별 기능과 권한은 다를 수 있지만 두 개념 모두 제안된 변경을 통합 전에 검토할 수 있게 합니다.

| 용어 | 의미 |
| --- | --- |
| Source / head branch | 제안된 변경이 들어 있는 branch |
| Target / base branch | 변경을 반영할 branch |
| Author | 변경을 제안한 사람 |
| Reviewer | 구현, 위험, 근거를 평가하는 사람 |
| Approver / maintainer | 변경을 승인하거나 통합할 권한을 가진 사람 또는 절차 |

## 3. PR / MR을 사용하는 이유

- 중요한 branch를 수정하기 전에 review 경계를 둡니다.

- 변경 목적, 코드, issue link, 결정 사항, 테스트 결과를 한 곳에서 공유합니다.

- 후보 변경에 대해 자동 build, test, 품질 검사를 실행합니다.

- 추적 가능하도록 승인과 통합 결정을 기록합니다.

PR/MR은 단순히 `git merge`를 실행해 달라는 요청이 아닙니다. Git 작업 주변에 협업과 governance 계층을 제공합니다.

## 4. 일반적인 Lifecycle

```
Source branch 생성
    -> 변경을 commit하고 push
    -> PR/MR 열기 (source -> target)
    -> 자동 검사 + review
    -> 피드백 반영 후 업데이트 push
    -> 필수 승인/검사 통과
    -> Merge 또는 닫기
    -> 선택적으로 source branch 삭제
```

```bash
git switch main
git pull --ff-only
git switch -c feature/parser-validation
# 파일을 수정하고 로컬 테스트를 실행합니다.
git add -- config.txt
git commit -m "Validate parser configuration"
git push -u origin feature/parser-validation
```

Hosting platform에서 `feature/parser-validation`을 source, `main`을 target으로 지정해 요청을 엽니다. Platform별 integration이 별도로 제공되지 않는 한 CLI push만으로 PR이 생성되지는 않습니다. 이후 source branch에 push하면 일반적으로 열린 요청도 업데이트됩니다.

### 4.1. 요청에 포함할 내용

- 의미 있는 제목과 변경 이유.

- 구현 범위와 호환성 위험.

- 해당하는 경우 연결된 요구 사항, issue, work item.

- Test 근거, 알려진 제한 사항, reviewer를 위한 안내.

### 4.2. Review와 CI

Source branch의 build가 성공했다고 최신 target과 결합한 결과도 동작한다고 단정할 수는 없습니다. 지원되는 경우 후보 merge 결과를 검증하고, 관련 입력이 바뀌면 검사를 다시 실행하세요. 업데이트 후 필수 승인을 다시 받아야 할 수도 있습니다. [Branch Protection](/study/git-branch-protection)을 참고하세요.

## 5. 통합 전략

| 전략 | 결과 |
| --- | --- |
| Merge commit | 보통 source commit을 유지하고 이력이 갈라졌다면 통합 commit을 만듭니다. |
| Fast-forward | 가능한 경우 merge commit 없이 target을 source 끝으로 이동합니다. |
| Squash merge | 결합한 변경을 담는 일반 commit 하나를 만듭니다. 원래 source commit이 target의 조상으로 기록되지는 않을 수 있습니다. |
| Rebase and merge | 선택한 commit을 target 위에 다시 적용해 선형 이력을 통합합니다. 정확한 platform 동작은 다를 수 있습니다. |

[Merge](/study/git-merge)와 [Rebase](/study/git-rebase)를 참고하세요. 사용 가능한 전략과 명칭은 platform마다 다릅니다. 요청을 아무것도 통합하지 않고 닫을 수도 있습니다.

## 6. 중요 고려 사항

제안 결과를 통합하려면 먼저 merge conflict를 해결해야 합니다. 팀 정책에 따라 merge 또는 rebase로 source branch를 업데이트하는 것이 한 가지 해결 방법입니다. 승인이 모든 요구 사항을 충족했다는 증거는 아니며, CI 통과도 review를 대신하지 않습니다.

Merge된 요청이 production 배포까지 성공했다는 뜻은 아닙니다. 자동화된 경우에도 integration, artifact publication, release 승인, deployment는 별개의 단계입니다.

**참고 문서:** [GitHub — Pull requests](https://docs.github.com/en/pull-requests/reference/pull-requests), [GitLab — Merge requests](https://docs.gitlab.com/user/project/merge_requests/), [Bitbucket — Create a pull request](https://support.atlassian.com/bitbucket-cloud/docs/create-a-pull-request/).
