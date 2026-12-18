---
title: Branch Protection
date: 2026-12-17
summary: 중요한 branch에 적용하는 repository server 정책과 보호 규칙을 정리합니다.
tags: [git, version-control]
series: git
part: collaboration
order: 3
draft: false
---

## 1. Branch Protection이란?

Branch protection은 중요한 reference 업데이트를 제어하기 위해 repository server나 hosting platform이 적용하는 정책입니다. Protected branch는 특별한 Git branch object type이 아니라 추가적인 server-side 규칙이 적용된 일반 branch입니다.

예를 들어 `main`과 `release/*`에는 `feature/*`와 다른 정책을 둘 수 있습니다. 개발자는 보통 로컬 branch에서 자유롭게 commit하거나 reset할 수 있지만, server는 해당 push를 거부할 수 있습니다.

## 2. Branch를 보호하는 이유

- 공유 통합 또는 release 기준선이 실수로 변경되는 것을 방지합니다.

- 통합 전에 동료 review와 자동 검증을 요구합니다.

- 권한 없는 force push나 삭제처럼 파괴적인 reference 업데이트의 위험을 줄입니다.

- Contributor에게 추적 가능하고 일관된 승인 기준을 제공합니다.

## 3. 일반적인 보호 규칙

| 규칙 | 목적 |
| --- | --- |
| 직접 Push 제한 | PR/MR 또는 허가된 통합 절차를 통해 변경하도록 합니다. |
| 필수 Review | 지정 reviewer 또는 code owner의 승인을 요구합니다. |
| 필수 CI 검사 | 적절한 revision에 대한 build, test 또는 품질 검사의 성공을 요구합니다. |
| Discussion 해결 | Merge 전에 review 의견이나 작업을 처리하도록 합니다. |
| Force Push와 삭제 제한 | 공유 reference를 보존하고 권한 없는 이력 재작성을 방지합니다. |
| Merge 전략 / Signed Commit | 지원되는 경우 이력 또는 진위성 정책을 적용합니다. |

보호 규칙은 정확한 branch 이름이나 pattern에 적용할 수 있습니다. Push 권한과 merge 권한은 별도일 수 있습니다. 모든 설정에서 default branch가 자동으로 protected branch와 같지는 않습니다.

## 4. 예시 — Protected Main Branch

```
개발자가 feature branch push
          |
          v
PR/MR -> Review + CI / 품질 검사
          |
          v
정책 평가
   |                 |
통과                실패
   |                 |
   v                 v
main에 Merge       통합 차단
```

예시 정책: 변경은 request를 통해 main에 들어와야 하고, 독립적인 reviewer가 승인해야 하며, 필수 build와 test 결과가 통과해야 합니다. 일반 contributor의 직접 push와 force push는 금지합니다. Release branch에는 release owner 승인도 추가할 수 있습니다.

CI/CD integration은 후보 revision의 상태를 publish할 수 있고 repository platform은 이를 merge 결정에 사용합니다. 외부 CI를 쓴다면 올바른 revision에 대해 status를 보고하고 신뢰된 integration에서 전달되는지 확인하세요. 오래되었거나 범위가 맞지 않는 status를 현재 근거로 인정해서는 안 됩니다.

## 5. Platform별 용어

| Platform | 관련 개념 |
| --- | --- |
| GitHub | Protected branch, ruleset, required review, status check |
| GitLab | Protected branch / branch rule, merge permission, approval rule, pipeline requirement |
| Bitbucket Cloud | Branch restriction, write/merge permission, merge check |

정확한 권한, 설정, 우회 방법, 기능 제공 여부는 제품, 요금제, 설정에 따라 달라집니다. 예를 들어 일부 check는 필수가 아니라 참고용일 수 있습니다. 해당 platform 문서를 확인하고 test request로 실제 적용 여부를 검증하세요.

## 6. 중요 고려 사항

Branch protection은 최소 권한 원칙, 빠르고 신뢰할 수 있는 CI, 명확한 escalation 절차와 함께 적용할 때 효과적입니다. Administrator와 service account의 우회 권한도 검토하세요. 규칙을 자주 우회하는 대신 예외 변경도 감사 가능한 절차로 정의합니다.

Branch protection은 repository 업데이트를 제어할 뿐 deployment 승인을 대신하지 않습니다. Release 승인이나 environment 제어가 여전히 필요할 수 있습니다. 지원되는 경우 release reference도 보호해야 한다면 tag에 별도 규칙을 적용하세요.

관련 문서: [Pull Request / Merge Request](/study/git-pull-request-merge-request), [Commit Convention](/study/git-commit-conventions).

**참고 문서:** [GitHub — About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [GitLab — Protected branches](https://docs.gitlab.com/user/project/repository/branches/protected/), [Bitbucket Cloud — Merge checks](https://support.atlassian.com/bitbucket-cloud/docs/suggest-or-require-checks-before-a-merge/).
