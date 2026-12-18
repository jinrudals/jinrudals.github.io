---
title: Trunk-based Development
date: 2026-12-17
summary: 하나의 주요 개발 흐름에 작은 변경을 자주 통합하는 Trunk-based Development를 정리합니다.
tags: [git, version-control]
series: git
part: workflows
order: 4
draft: false
---

## 1. Trunk-based Development란?

Trunk-based Development (TBD)는 개발자들이 흔히 `main` 또는 `trunk`라고 부르는 하나의 주요 개발 흐름에서 협업하고 통합하는 branching 전략입니다. 장기간 독립 branch에 변경을 쌓아 두는 대신 작은 변경을 자주 통합합니다.

핵심은 branch를 없애거나 code review를 하지 않는 것이 아니라 통합 주기입니다. 적절한 제어가 있다면 작은 팀은 직접 commit할 수 있고, 큰 팀은 매우 짧게 유지하는 review branch와 자동화된 통합 queue를 사용할 수 있습니다.

## 2. Branch 구조

```
trunk     A --- B --- C --- D --- E --- F
           \   /       \   /     \   /
            x1          y1        z1

각 단기 branch는 빠르게 trunk로 돌아옵니다.
```

| Reference | 목적 |
| --- | --- |
| `main` / `trunk` | 활발한 개발을 위한 단일 통합 흐름 |
| Short-lived branch | Review와 검증을 기다리는 작은 변경 |
| Release tag / 선택적 release branch | Release 식별 또는 이전 version 유지 관리. 경쟁 개발 흐름으로 사용하지 않음 |

## 3. 일반적인 Workflow

```bash
git switch main
git pull --ff-only
git switch -c change/validate-parser
# 작고 독립적으로 유효한 변경을 구현합니다.
# 빠른 로컬 테스트를 실행하고 변경을 stage한 뒤 commit합니다.
git push -u origin change/validate-parser
```

신속한 review와 CI를 위해 변경을 제출하고 합의된 검사를 통과하면 바로 통합합니다. 최신 trunk에서 다음 작은 변경을 시작합니다. 흔히 적어도 매일 통합하는 것을 목표로 하며, 단기 branch가 몇 주짜리 통합 대기열이 되어서는 안 됩니다.

명령 예시는 source branch를 로컬에서 준비하고 publish하는 과정을 보여 줍니다. Protected shared branch에는 로컬 merge를 직접 push하지 말고 승인된 PR/MR 절차로 통합하세요.

## 4. 기술 Practices

| Practice | 목적 |
| --- | --- |
| Small batch | 통합, review, 결함 격리를 쉽게 관리합니다. |
| 빠른 CI 피드백 | 각 후보와 통합된 trunk를 build하고 테스트합니다. |
| Feature flag | 미완성 또는 선택 기능의 활성화와 코드 통합을 분리합니다. |
| Branch by abstraction | 구현을 점진적으로 대체할 수 있는 abstraction을 도입합니다. |
| Merge queue 또는 동등한 기능 | 여러 변경이 동시에 통합을 기다릴 때 순서대로 적용한 후보 결과를 검증합니다. |

예를 들어 하위 호환되는 parser interface를 먼저 도입하고, 비활성 feature flag 뒤에 대체 구현을 추가하고, test와 migration 단계를 통합한 뒤 검증 후 새 동작을 활성화할 수 있습니다. 각 중간 commit은 통합된 제품을 유효한 상태로 유지해야 합니다.

Feature flag에는 담당자, 관련 상태를 검증하는 test, 제거 계획이 필요합니다. 비활성 기능이라고 자동으로 안전한 것은 아닙니다. 의존성, 성능, 보안에 여전히 영향을 줄 수 있습니다.

## 5. Release 관리

검증된 trunk revision에서 release를 build하고 tag나 artifact version으로 식별할 수 있습니다. Release 안정화나 유지 관리에 release branch가 필요하다면 늦게 만들고 범위를 제한하세요. 일반적인 수정은 trunk에서 개발하고 적절한 경우 backport합니다. Release branch를 평상시 feature 개발을 위한 별도 흐름으로 사용하지 마세요.

## 6. 장점과 Trade-off

| 장점 | Trade-off |
| --- | --- |
| 조기 통합으로 호환성 문제를 더 빨리 발견합니다. | 작은 변경과 신속한 review를 규율 있게 수행해야 합니다. |
| 장기간 이력이 갈라지는 것을 줄입니다. | CI가 느리거나 불안정하면 잦은 통합이 막힐 수 있습니다. |
| Continuous Integration과 Delivery를 지원합니다. | 큰 변경은 점진적 architecture 기법이 필요할 수 있습니다. |

## 7. Trunk-based Development와 GitHub Flow 비교

두 model은 서로 겹치는 부분이 있습니다. GitHub Flow는 단순한 branch와 review lifecycle을 정의합니다. TBD는 하나의 공유 흐름에 작은 변경을 매우 자주 통합하는 점을 더 강조합니다. 빠른 통합을 적용하는 GitHub Flow 팀도 TBD를 실천할 수 있습니다. 반대로 default branch가 하나라는 이유만으로 장기 feature branch를 쓰는 팀이 TBD를 실천하는 것은 아닙니다.

**참고 문서:** [Trunk Based Development — Introduction](https://trunkbaseddevelopment.com/), [Short-lived feature branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/), [Atlassian — Trunk-based development](https://www.atlassian.com/continuous-delivery/continuous-integration/trunk-based-development).
