---
title: Stash
date: 2026-12-17
summary: 미완성 로컬 변경을 임시 저장하고 다른 작업 후 복원하는 Stash 사용법을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 6
draft: false
---

## 1. Stash란?

Stash는 미커밋 변경을 로컬 repository에 임시 저장해 다른 작업을 한 다음 나중에 다시 적용하는 기능입니다. 기본 동작은 추적 파일의 staged 및 unstaged 변경을 모두 기록하고 Index와 추적 중인 Working file을 HEAD 상태로 복원합니다.

> **Info:** **Prerequisite:** Stash가 Working Directory, Staging Area, 현재 commit에 어떤 영향을 주는지 이해하려면 [Git의 세 영역](/study/git-three-areas-of-git)을 먼저 읽으세요.

```
git stash push 전:
HEAD snapshot       = A
Staging Area        = B (staged 변경)
Working Directory   = C (추가 unstaged 변경)

git stash push 후:
HEAD snapshot       = A
Staging Area        = A
Working Directory   = A (추적 파일)
Stash entry         = 저장된 Index B와 Working State C
```

현재 branch와 HEAD는 그대로입니다. Git 내부적으로 stash가 commit object를 사용하더라도 현재 branch 이력에 일반 commit을 추가하지 않습니다. Stash entry는 특정 branch와 무관하게 로컬에 저장되며, 호환되는 경우 다른 branch에도 적용할 수 있습니다.

## 2. Stash를 사용하는 이유

- **미완성 작업 중단:** 변경을 미완성 상태로 commit하지 않고 임시 보관한 뒤 다른 branch에서 긴급 bug를 처리합니다.

- **통합 준비:** 로컬 추적 변경을 정리한 뒤 pull, merge, rebase를 수행하고 작업을 다시 적용합니다.

- **미커밋 작업 이동:** 잘못된 branch에서 만든 변경을 저장한 뒤 의도한 branch에 적용합니다.

- **임시 실험:** commit된 버전을 확인하거나 테스트하는 동안 로컬 변경을 잠시 보관합니다.

Branch 전환 때 항상 stash가 필요한 것은 아닙니다. Git은 호환되는 로컬 변경을 유지할 수 있습니다. 변경이 전환을 방해하거나 clean한 시작 상태가 필요할 때 stash를 사용하면 좋습니다.

## 3. Stash 방법

### 3.1. 로컬 변경 저장

```bash
git status
git stash push -m "WIP: configuration parser"
git status
```

Message는 저장한 작업을 식별합니다. Option 없이 `git stash`를 실행하면 `git stash push`의 축약형입니다. 일반적인 동작은 추적 파일의 staged 및 unstaged 변경을 포함하지만 untracked 또는 ignored 파일은 포함하지 않습니다.

| Option | 동작 |
| --- | --- |
| `git stash push` | 추적 파일의 staged 및 unstaged 변경을 저장합니다. |
| `git stash push -u` / `--include-untracked` | Untracked 파일도 저장하지만 ignored 파일은 제외합니다. |
| `git stash push -a` / `--all` | Untracked 및 ignored 파일도 저장합니다. 생성 파일, 로컬 설정, 민감한 파일이 포함될 수 있으므로 주의해서 확인하세요. |
| `git stash push --keep-index` | 이미 staged한 변경은 남겨 두고 저장합니다. 예를 들어 staged 부분만 따로 테스트할 때 사용할 수 있습니다. |
| `git stash push --patch` | Working Tree 변경 묶음을 대화형으로 골라 저장합니다. |

Working Tree 전체가 아니라 특정 경로의 변경을 stash하려면 다음처럼 합니다.

```bash
git stash push -m "WIP: config changes" -- config.txt
```

### 3.2. 저장한 변경 확인

```bash
git stash list
```

목록은 최신 entry부터 오래된 순서로 표시됩니다. 숫자로 된 위치는 현재 stash 목록에서의 순서입니다.

```
stash@{0}: On feature: WIP: configuration parser
stash@{1}: On main: WIP: update documentation
```

```bash
git stash show "stash@{0}"
git stash show -p "stash@{0}"
```

첫 명령은 변경을 요약하고 `-p`는 patch를 표시합니다. 저장한 untracked 내용도 보려면 `stash show`에 `-u`를 사용하세요. Brace나 특수 문자를 해석하는 shell에서는 stash reference를 따옴표로 감싸는 편이 좋습니다.

### 3.3. 저장한 변경 복원 — Apply와 Pop

```bash
git stash apply "stash@{0}"
```

Apply는 저장한 변경을 현재 작업 상태에 다시 적용하지만 stash entry는 남겨 둡니다. 저장된 복사본을 삭제하기 전에 결과를 검토해야 할 때 유용합니다.

```bash
git stash pop "stash@{0}"
```

Pop은 변경을 적용하고 성공하면 entry를 제거합니다. 적용 중 conflict가 나면 entry를 유지합니다. Entry를 지정하지 않으면 두 명령 모두 최신 stash를 기본으로 사용합니다. 두 명령은 대안입니다. 같은 변경을 적용한 뒤 동일한 상태에 다시 pop하지 마세요.

```
                 Apply              Pop
Stash entry      유지               성공 시 제거
Working changes  다시 적용           다시 적용
Branch / HEAD    변경 없음           변경 없음
```

### 3.4. 원래 Staging 상태 복원

일반 `apply` 또는 `pop`은 원래 staged와 unstaged 변경의 구분을 항상 복원하지는 않습니다. `--index`를 사용하면 Git이 Working Tree 변경뿐 아니라 저장한 Index 상태도 복원하도록 요청합니다.

```bash
git stash apply --index "stash@{0}"
# 대안:
git stash pop --index "stash@{0}"
```

예를 들어 stash 전에 HEAD의 값이 10, Index 값이 20, Working file 값이 30이었다면 원래 clean base에 `--index`로 적용할 때 이 세 값을 재현하려고 시도합니다. `--index`가 없으면 원래 staged 상태를 재현하지 않고 Working 변경만 복원할 수 있습니다. Conflict 때문에 Index를 복원할 수 없으면 작업이 실패할 수 있습니다.

### 3.5. 저장된 Entry 제거

Stash를 성공적으로 적용하고 복원된 작업을 확인한 뒤 저장된 entry를 명시적으로 제거할 수 있습니다.

```bash
git stash list
git stash drop "stash@{0}"
```

Drop하기 전에 원하는 entry인지 확인하세요. Stash가 추가되거나 삭제될 때 다른 entry의 번호는 바뀔 수 있습니다. `git stash clear`는 모든 stash entry를 제거하므로 더 이상 어떤 entry도 필요하지 않을 때만 사용하세요.

### 3.6. 실전 예시 — 개발 작업 중단

```bash
git switch feature
git status
git stash push -u -m "WIP: parser implementation"

git switch main
git switch -c hotfix/example
# Hotfix를 별도로 완료하고 테스트한 뒤 commit합니다.

git switch feature
git stash list
git stash apply --index "stash@{0}"
git status
# 저장된 entry를 drop하기 전에 복원된 변경을 검토합니다.
```

예시는 stash가 새 entry에 밀려나지 않았다고 가정합니다. 목록에서 message를 확인해 올바른 stash를 선택하세요. Feature branch의 미완성 작업은 일반 branch commit으로 기록하지 않은 채 이어서 할 수 있습니다.

## 4. Stash Conflict

Stash를 원래 base와 다른 작업 상태에 적용하면 conflict가 생길 수 있습니다. 예를 들어 stash 생성 후 branch에서 파일을 변경했고 해당 파일도 stash에 포함되어 있다면 Git은 최신 버전을 단순히 덮어쓰지 않고 변경을 조정해야 합니다.

```bash
git stash apply "stash@{0}"
git status
# conflict 파일을 직접 해결하고 결과를 검토합니다.
git add <file>
```

Conflict를 해결한 뒤에는 일반 개발을 계속하면 됩니다. `git stash --continue`나 `git stash --abort` 명령은 없습니다. Stash 적용은 완료해야 하는 pending merge commit을 만들지 않습니다. 복원한 작업이 준비되었을 때만 commit하세요.

Pop 중 conflict가 발생하면 stash가 자동으로 제거되지 않습니다. 해결 과정에서 필요한 변경을 모두 복구했는지 확인한 다음 entry를 수동으로 drop할 수 있습니다. 실패한 적용을 취소하려고 stash entry나 관련 없는 로컬 작업을 함부로 버리지 마세요.

### 4.1. 원래 Base에서 복구

Stash 생성 후 현재 branch가 크게 바뀌었다면 원래 base에 적용하는 편이 더 쉬울 수 있습니다. 다음 명령은 stash가 만들어진 commit에서 새 branch를 만들고 전환한 뒤 저장한 변경과 Index 상태를 적용합니다.

```bash
git stash branch recovered-work "stash@{0}"
```

적절한 clean 상태에서 실행하세요. Stash 목록 reference를 지정했고 적용이 성공하면 해당 entry를 drop합니다. 나중에 바뀐 base에서 생긴 차이를 해결하지 않고 작업을 복구하는 데 도움이 될 수 있습니다.

## 5. 중요 고려 사항

### 5.1. Stash는 로컬 임시 저장입니다

Stash entry는 로컬 repository에 속하며 일반 `git push`로 publish되지 않습니다. 일반 clone에도 포함되지 않습니다. Stash를 공유 checkpoint나 내구성 있는 backup으로 믿지 마세요. 오래 보존할 작업은 검토된 commit이 있는 개인 작업 branch에 두는 편이 낫습니다.

### 5.2. 실제로 저장되는 내용 확인

기본 동작은 untracked 및 ignored 파일을 포함하지 않습니다. Stash 전후에 `git status`를 확인해 실제 상태를 살펴보세요. Stash에 공개 branch에 들어 있지 않은 민감 정보가 포함될 수도 있습니다. Credential이나 다른 Secret을 Git object에 저장하지 마세요.

### 5.3. 확실하지 않으면 Apply 후 삭제

Destination이 원래 base와 다르거나 복구 결과를 확인해야 한다면 apply를 사용하세요. Drop하거나 clear한 stash object는 이후 garbage collection으로 제거될 수 있으며 복구를 보장할 수 없습니다.

### 5.4. Stash, Restore, Reset 비교

| 작업 | 주요 목적 | 현재 Branch에 미치는 영향 |
| --- | --- | --- |
| Stash | 미완성 로컬 작업을 임시 저장하고 나중에 다시 적용합니다. | 일반적인 push, apply, pop으로 branch를 이동하지 않습니다. |
| Restore | 선택한 source에서 로컬 파일 내용을 바꿉니다. | Branch를 이동하지 않습니다. |
| Reset | 현재 commit reference를 바꾸고 로컬 영역을 선택적으로 동기화하거나 Index 항목을 갱신합니다. | Commit 기반 reset은 branch를 이동할 수 있습니다. |

자세한 내용은 [Restore](/study/git-restore)와 [Reset](/study/git-reset)을 참고하세요.

**참고 문서:** [git-stash 문서](https://git-scm.com/docs/git-stash).
