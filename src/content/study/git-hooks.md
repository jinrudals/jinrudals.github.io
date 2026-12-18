---
title: Git Hooks
date: 2026-12-17
summary: Git 작업의 지정된 시점에 실행되는 Hook의 역할과 운영상 주의점을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 9
draft: false
---

## 1. Git Hook이란?

Git hook은 작업의 지정된 시점에 Git이 실행하는 프로그램입니다. Hook은 검사 수행, metadata 준비, 후속 작업 시작을 자동화할 수 있습니다. 별도의 version-control 명령이라기보다 event 기반 extension point입니다.

```
Git 작업 -> Pre-event hook -> 작업 수행 -> Post-event hook
                   |
                   +-- Hook이 거부를 지원하면 작업 거부 가능
```

Hook마다 인자, 입력, exit status의 의미가 다릅니다. 모든 hook이 작업을 막을 수 있는 것은 아닙니다. Post-event hook은 보통 관련 변경이 이미 발생한 뒤 실행됩니다.

## 2. Client-side Hook

| Hook | 실행 시점 | 일반적인 목적 |
| --- | --- | --- |
| `pre-commit` | Commit 생성 전 | 빠른 format, lint, staged 변경 validation |
| `prepare-commit-msg` | Commit message 편집 전 준비 단계 | 기본 message metadata 채우기 또는 조정 |
| `commit-msg` | Commit message 검증 중 | Message 형식 강제 |
| `post-commit` | Commit 이후 | 로컬 tool에 알리거나 metadata 갱신 |
| `pre-push` | Push 업데이트 전송 전 | 선택한 로컬 검사 실행 |
| `post-checkout` | 관련 checkout/switch 작업 이후 | 로컬 환경이나 생성 상태 갱신 |

Client hook은 contributor 환경에서 실행됩니다. 피드백을 빠르게 할 수 있지만 모든 client에서 조직 정책을 독립적으로 강제하지는 못합니다.

## 3. Server-side Hook

| Hook | 범위 | 일반적인 목적 |
| --- | --- | --- |
| `pre-receive` | Reference 업데이트 전에 receive 작업 전체에 한 번 실행 | 제안된 push 전체를 승인 또는 거부 |
| `update` | 업데이트하는 각 reference마다 실행 | 개별 reference 업데이트 검증 |
| `post-receive` | Reference 업데이트가 성공한 뒤 실행 | Notification 또는 downstream 통합 시작 |

Server hook은 받는 Git server에서 적용됩니다. Hosted platform은 임의의 custom server hook을 허용하지 않을 수 있으며 대신 protected branch, push rule, webhook, CI 통합 검사를 제공할 수 있습니다. 제공 여부는 hosting 환경과 요금제에 따라 달라집니다.

## 4. 간단한 Local Hook 만들기

Git은 전통적으로 repository의 hooks directory(일반 clone에서는 보통 `.git/hooks`)에서 hook을 찾습니다. Hook은 인식되는 event 파일명을 사용해야 하며 OS가 요구하는 경우 실행 권한도 있어야 합니다. `.sample`로 끝나는 예시 파일은 활성 hook이 아닙니다.

공유 가능한 예시로 `.githooks`라는 project directory에 검토된 `pre-commit` script를 만듭니다. 다음 POSIX shell hook은 staged diff의 whitespace 오류를 확인하고 Git이 문제를 감지하면 실패로 종료합니다.

```bash
#!/bin/sh
# .githooks/pre-commit
git diff --cached --check
exit $?
```

```bash
chmod +x .githooks/pre-commit
git config --local core.hooksPath .githooks
# 연습 repository에서 예시 변경을 stage하고 commit해 테스트합니다.
```

이 예시는 POSIX shell을 사용하고 Windows에서는 Git Bash처럼 적절한 환경을 가정합니다. 경로 설정은 default 대신 custom hook directory를 선택합니다. 활성화하기 전에 script와 효과를 이해하고 확인하세요.

## 5. Hook 배포

Default `.git/hooks` 내용과 local `core.hooksPath` 설정은 일반적으로 clone으로 전송되지 않습니다. 팀은 승인된 script를 일반 project directory에 commit하고 명시적인 setup 단계를 안내하거나 승인된 hook manager를 사용할 수 있습니다.

```bash
git config --show-origin --get core.hooksPath
git config --local core.hooksPath .githooks
```

첫 명령은 설정 위치를 확인하고 두 번째는 검토된 hook directory를 선택하는 setup 예시입니다. 신뢰할 수 없는 repository의 script를 자동 실행하지 마세요. Hook 프로그램은 Git process의 권한으로 실행되므로 불필요한 credential, network 접근, 파괴적인 작업을 피해야 합니다.

## 6. Hook, Webhook, CI

| Mechanism | 실행 위치 | 역할 |
| --- | --- | --- |
| Client hook | 개발자 컴퓨터 | 빠른 로컬 피드백과 편의 |
| Server hook | 받는 Git server | 지원되는 경우 authoritative한 receive-time 정책 적용 |
| Webhook | Hosting service가 endpoint에 event 전송 | Repository 또는 review event를 외부 service에 알림 |
| CI pipeline | Build/test infrastructure | 반복 가능한 검증과 publish할 품질 근거 |
| Branch protection / merge check | Hosting platform | Protected reference 업데이트 또는 merge 허용 여부 결정 |

```
Developer commit -> pre-commit / commit-msg
Developer push   -> pre-push
Remote 수신      -> server policy / receive hook
Repository event -> webhook -> CI pipeline
PR/MR merge      -> 승인 + 필수 검사
```

Webhook은 Git hook이 아닙니다. 보통 hosting platform이 관리하는 HTTP notification입니다. Event가 수신되었다고 downstream 검사가 성공한 것은 아닙니다. 필수 검사는 적절한 integration 정책으로 평가해야 합니다.

## 7. 중요 고려 사항

일부 client-side 검사는 건너뛸 수 있고 local hook 설정은 contributor마다 다를 수 있습니다. 모든 client가 같은 hook을 실행한다고 가정하지 말고 필수 commit convention과 품질 기준은 신뢰할 수 있는 server 또는 CI 정책으로 강제하세요. Hook은 빠르고 결정적이며 명확하게 문서화해야 합니다. 도입 전에 연습 repository에서 script를 테스트하고 유용한 오류 출력을 제공하세요.

관련 문서: [Commit Convention](/study/git-commit-conventions), [Branch Protection](/study/git-branch-protection), [Configuration](/study/git-configuration).

**참고 문서:** [githooks](https://git-scm.com/docs/githooks), [Pro Git — Git Hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks).
