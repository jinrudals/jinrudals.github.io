---
title: Git Flow
date: 2026-12-17
summary: Feature 개발, release 준비, production hotfix를 분리하는 Git Flow를 정리합니다.
tags: [git, version-control]
series: git
part: workflows
order: 1
draft: false
---

## 1. Git Flow란?

Git Flow는 feature 개발, release 준비, 긴급 production 수정을 관리하기 위해 Vincent Driessen이 2010년 1월 소개한 branching model입니다. 장기간 유지하는 두 branch와 여러 임시 branch 범주를 사용해 계속되는 개발 기준선과 production release 이력을 분리합니다. 원래 model은 `master`를 사용했으며 이 글에서는 `main`을 사용합니다.

## 2. Branch 구조

| Branch | 생성 기준 | 통합 대상 | 목적 |
| --- | --- | --- | --- |
| `main` | 초기 기준선 | — | 배포된 production version과 release tag |
| `develop` | 처음에는 `main` | — | 다음 release를 위한 통합 기준선 |
| `feature/*` | `develop` | `develop` | 개별 기능 개발 |
| `release/*` | `develop` | `main`과 `develop` | 안정화, version 변경, 최종 검증 |
| `hotfix/*` | `main` 또는 관련 release 기준선 | `main`과 `develop` | 배포된 version의 긴급 수정 |

```
main       A -------------------- R (v1.1.0) ------ H (v1.1.1)
            \                    /                /
develop      B --- C --- D -----+---- E ---------+ (next release)
              \       /  \     /                /
feature        F --- G    S---T (release/1.1)    X (hotfix)

개념적인 branch 흐름. 일반적인 lifecycle은 아래를 참고하세요.
```

그림은 각 branch의 역할을 보여 주며 완전한 실제 commit graph는 아닙니다. Release와 hotfix 변경은 계속 진행 중인 개발 흐름에도 반영해야 합니다.

## 3. 일반적인 개발 및 Release Lifecycle

### 3.1. Feature 개발

```bash
git fetch origin
git switch -c feature/parser origin/develop
# Feature를 구현하고 테스트한 다음 변경 사항을 stage하고 commit합니다.
git push -u origin feature/parser
```

`feature/parser`에서 `develop`으로 PR/MR을 엽니다. 통합 후 더 이상 필요하지 않으면 임시 feature branch를 삭제합니다. 다른 feature는 독립적으로 계속 개발합니다.

### 3.2. Release 준비

```bash
git fetch origin
git switch -c release/1.1 origin/develop
# Release 안정화와 version 업데이트를 수행합니다.
git push -u origin release/1.1
```

`develop`에서 새 feature 개발을 계속하는 동안 release branch의 작업은 안정화와 release 준비로 제한합니다. 검증과 release 승인이 끝나면 release branch를 `main`에 통합하고 production commit에 release tag를 만듭니다. 임시 release branch를 정리하기 전에 해당 수정 사항을 `develop`에도 통합합니다.

```
develop -> release/1.1 -> main -> tag v1.1.0
               |
               +----------> develop (release 수정 사항)
```

### 3.3. 배포된 Version Hotfix

```bash
git fetch origin
git switch -c hotfix/1.1.1 origin/main
# Production 수정 사항을 구현하고 테스트합니다.
git push -u origin hotfix/1.1.1
```

수정 사항을 `main`에 통합하고 해당 patch release tag를 만든 뒤 `develop`에도 전달합니다. 활성 release branch가 있다면 그곳에도 수정 사항이 반영되었는지 확인하세요. 원래 model에서는 release branch가 이후 `develop`에 통합될 예정이므로 즉시 `develop`에 반영하지 않고 해당 release branch에 먼저 통합하는 것도 허용합니다.

명령 예시는 source branch를 로컬에서 준비하고 publish하는 과정을 보여 줍니다. Protected shared branch에는 로컬 merge를 직접 push하지 말고 승인된 PR/MR 절차로 통합하세요.

## 4. 장점과 Trade-off

| 장점 | Trade-off |
| --- | --- |
| 개발과 release 안정화를 분리합니다. | 여러 통합 경로와 branch 정책을 유지해야 합니다. |
| Release와 hotfix 책임이 명확합니다. | 통합이 늦어지면 conflict와 이력 분기가 늘어날 수 있습니다. |
| 계획된 version별 release 주기에 적합합니다. | 자주 배포하는 서비스에는 overhead가 큽니다. |

## 5. Git Flow를 사용하는 경우

예정된 안정화 기간, 별도 관리되는 release, version별 배포 제품이 있는 경우 이 model을 고려할 수 있습니다. 여러 version을 장기간 지원하려면 명시적인 maintenance branch와 backport 정책을 정해야 합니다. 전통적인 임시 release branch만으로 완전한 LTS 전략이 만들어지는 것은 아닙니다.

Driessen은 2020년 3월 회고에서 continuous delivery에는 더 단순한 방식을 권하면서도 version별 software에는 Git Flow가 적합할 수 있다고 설명했습니다. 유명하다는 이유만으로 선택하지 마세요.

관련 문서: [GitHub Flow](/study/git-github-flow), [GitLab Flow](/study/git-gitlab-flow), [Trunk-based Development](/study/git-trunk-based-development).

**참고 문서:** [Vincent Driessen — A successful Git branching model (2010; 2020 회고)](https://nvie.com/posts/a-successful-git-branching-model/).
