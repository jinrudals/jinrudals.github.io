---
title: GitLab Flow
date: 2026-12-17
summary: Feature branch와 release·deployment 요구 사항을 결합하는 GitLab Flow를 정리합니다.
tags: [git, version-control]
series: git
part: workflows
order: 3
draft: false
---

## 1. GitLab Flow란?

GitLab Flow는 feature branch와 Merge Request를 release 또는 deployment 요구 사항과 결합하는 branching 방식의 모음입니다. `main`을 기본 개발 통합 흐름으로 두고 제품의 delivery model에 추가 branch가 필요한 경우 이를 더합니다.

하나의 고정된 branch 구조를 뜻하지 않습니다. 다음은 전통적인 GitLab Flow pattern이며 GitLab 자체가 강제하는 요구 사항은 아닙니다.

## 2. Branch 구조와 Variant

| Variant | 장기간 유지하는 Branch | 용도 |
| --- | --- | --- |
| Main 기반 흐름 | `main` | 단순한 통합과 delivery |
| Production / environment branch | `main`과 `production`, 또는 `staging`과 `production` | Stage 간 source를 통제된 방식으로 승격 |
| Release branch | `main`과 유지 관리되는 stable version branch | 여러 release version을 병렬로 지원 |

## 3. 일반적인 Feature 개발

```bash
git switch main
git pull --ff-only
git switch -c feature/parser
# 변경 사항을 구현하고 stage한 뒤 commit합니다.
git push -u origin feature/parser
```

`main`을 대상으로 MR을 열고 필수 검증을 실행한 뒤 code review를 완료합니다. 통합 후에는 선택한 variant에 따라 변경을 승격하거나 backport할 수 있습니다.

명령 예시는 source branch를 로컬에서 준비하고 publish하는 과정을 보여 줍니다. Protected shared branch에는 로컬 merge를 직접 push하지 말고 승인된 PR/MR 절차로 통합하세요.

## 4. Environment Branch

```
feature/* -> main -> staging -> production
               |        |           |
               CI     validation   deployment approval
```

Environment별 branch를 두는 방식에서는 각 downstream branch가 해당 environment에 배포할 source를 나타냅니다. 검증된 변경을 통제된 통합 절차로 production 쪽에 승격합니다. `staging`이나 `production`에서 무관한 개발을 직접 하면 branch 이력이 갈라질 수 있으므로 피하세요.

예를 들어 `main`에서 `staging`으로 보내는 MR을 승인하고 staging 후보를 배포·검증한 뒤, `staging`에서 `production`으로 가는 MR을 승인할 수 있습니다. 배포 revision이 승인된 revision과 일치하는지 확인하세요. Production 긴급 수정으로 직접 변경이 필요했다면 개발 기준선에도 해당 변경을 전달합니다.

Environment branch는 필수가 아닙니다. 현대적인 delivery system은 source commit과 deployment metadata를 추적하면서 동일한 immutable artifact를 여러 environment로 승격하기도 합니다. 이 방식은 불필요한 branch 분기를 피할 수 있습니다.

## 5. Release Branch

```
main        A --- B --- C --- D --- E (개발 계속)
                  \           |
release/1.x       R ---------- F (D의 수정 사항 backport)
                       tag v1.0.0 / v1.0.1 등
```

Version을 독립적으로 유지 관리해야 할 때 stable branch를 만듭니다. 호환되는 수정은 먼저 `main`에 통합한 뒤 관련 release branch에 backport하는 방식을 권장합니다. 그러면 이전 version에 적용한 수정이 향후 version에서 누락될 가능성이 줄어듭니다.

```bash
git fetch origin
git switch -c backport/parser origin/release/1.x
git cherry-pick -x <fix-commit-id>
# 이전 release 기준으로 검토하고 테스트합니다.
git push -u origin backport/parser
```

`release/1.x`를 대상으로 MR을 엽니다. 이전 version에 같은 의존성이 없다면 release 전용 수정이 필요할 수 있습니다. [Cherry-pick](/study/git-cherry-pick)을 참고하세요.

## 6. 장점과 Trade-off

| 장점 | Trade-off |
| --- | --- |
| 일반 통합과 통제된 승격 또는 유지 관리를 분리합니다. | 장기간 유지되는 branch가 늘어나면 서로 갈라질 수 있습니다. |
| Deployment gate와 지원 version 요구에 유연합니다. | 변경 방향과 backport 책임을 명확히 해야 합니다. |
| MR 기반 품질 검사를 사용할 수 있습니다. | Branch 이동만으로 deployment 성공이 증명되지는 않습니다. |

## 7. GitLab Flow를 사용하는 경우

승격 governance에 실질적인 도움이 될 때만 environment branch를 고려하세요. 여러 version에 각각 수정 사항을 반영해야 할 때는 release branch가 적합합니다. 이 model은 GitLab뿐 아니라 GitHub나 Bitbucket에서도 구현할 수 있습니다.

Git Flow와 달리 전통적인 GitLab Flow는 영구 `develop` branch를 요구하지 않습니다. 최소한의 GitHub Flow와 달리 필요에 따라 environment 또는 maintenance reference를 추가로 둡니다.

**참고 문서:** [GitLab Docs — Branching strategies](https://docs.gitlab.com/user/project/repository/branches/strategies/), [GitLab Flow — historical documentation](https://gitlab.com/gitlab-org/gitlab/-/blob/14ec5e3cbda873888ee1ce37c01af8c60fb2069e/doc/topics/gitlab_flow.md).
