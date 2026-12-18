---
title: GitHub Flow
date: 2026-12-17
summary: 하나의 공유 기본 branch와 Pull Request 중심의 GitHub Flow를 정리합니다.
tags: [git, version-control]
series: git
part: workflows
order: 2
draft: false
---

## 1. GitHub Flow란?

GitHub Flow는 하나의 공유 default branch와 제안된 변경을 위한 임시 branch를 중심으로 하는 가벼운 branching workflow입니다. Contributor는 별도 branch에서 개발하고 Pull Request로 변경을 검토한 뒤 승인된 작업을 default branch에 통합합니다.

별도의 `develop` branch나 release마다 전용 release branch를 만들 필요는 없습니다. 다른 Git hosting platform에서도 동등한 review 기능을 사용해 구현할 수 있습니다.

## 2. Branch 구조

| Branch | 수명 | 목적 |
| --- | --- | --- |
| `main` | 장기간 유지 | 공유되는 통합 기준선 |
| `feature/*`, `fix/*` | 임시 | 통합 전에 검토하는 개별 변경 |

```
main      A ------ B ------ M ------ N
           \               /        /
feature     C ---- D -----+        /
                   fix branch E --+

M과 N은 통합을 나타냅니다. 실제 commit graph는 선택한 merge 전략에 따라 달라집니다.
```

## 3. 일반적인 Workflow

```bash
git switch main
git pull --ff-only
git switch -c feature/parser-validation
# 변경 사항을 구현하고 stage한 뒤 commit합니다.
git push -u origin feature/parser-validation
```

`feature/parser-validation`에서 `main`으로 PR을 엽니다. 변경 사항을 설명하고 관련 issue를 연결하며 test 근거를 제공합니다. 초기 논의를 위해 draft request를 사용할 수도 있습니다.

```
Branch 생성 -> Commit -> Push -> PR 열기
     -> Review + CI -> 피드백 반영
     -> Merge -> Branch 삭제
```

검토 수정은 같은 source branch에 push합니다. 통합 전에 conflict를 해결하고 적절한 후보 revision을 검증하세요. 다른 작업이 의존하지 않는다면 역할을 마친 source branch를 삭제합니다.

Bug fix도 같은 절차를 따릅니다. 긴급 수정에는 신속 승인 절차를 적용할 수 있지만 Git Flow의 특수한 hotfix branch lifecycle이 필요한 것은 아닙니다.

명령 예시는 source branch를 로컬에서 준비하고 publish하는 과정을 보여 줍니다. Protected shared branch에는 로컬 merge를 직접 push하지 말고 승인된 PR/MR 절차로 통합하세요.

## 4. Release와 Deployment

Default branch를 배포 가능한 상태로 유지하고 변경 사항을 자주 통합한다면 GitHub Flow가 잘 맞습니다. 통합 후 artifact 생성과 deployment를 실행하거나, 절차가 지원된다면 merge 전에 후보를 검증하고 배포할 수도 있습니다. GitHub Flow가 모든 merge 후 production 배포를 의무화하는 것은 아닙니다.

Release tag, immutable artifact, environment 승인 규칙을 사용하면 통합된 source와 production에서 실제 실행 중인 version을 구분할 수 있습니다. CI는 변경과 공유 기준선과의 호환성을 모두 검증해야 합니다.

## 5. 장점과 Trade-off

| 장점 | Trade-off |
| --- | --- |
| Branch 역할이 적고 review 과정이 단순합니다. | 신뢰할 수 있는 통합 및 검증 절차가 필요합니다. |
| 작고 독립적인 변경을 쉽게 검토할 수 있습니다. | 크거나 오래 유지되는 feature branch는 갈라질 수 있습니다. |
| 자주 delivery하는 방식을 지원합니다. | 여러 version을 유지하려면 별도 release 정책이 필요합니다. |

## 6. GitHub Flow를 사용하는 경우

Web service, 내부 도구, 단순한 PR 기반 협업 모델을 원하는 팀에 적합한 출발점입니다. Tag와 artifact를 사용해 승인된 `main` commit을 주기적으로 release할 수도 있습니다. Branch가 오래 열려 있다면, default branch가 하나라는 이유만으로 trunk-based development에서 기대하는 잦은 통합이 자동으로 이루어지지는 않습니다.

관련 문서: [Pull Request / Merge Request](/study/git-pull-request-merge-request), [Branch Protection](/study/git-branch-protection), [Trunk-based Development](/study/git-trunk-based-development).

**참고 문서:** [GitHub Docs — GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow).
