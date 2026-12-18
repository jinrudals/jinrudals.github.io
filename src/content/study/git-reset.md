---
title: Reset
date: 2026-12-17
summary: Reset mode에 따라 commit reference, Index, Working Directory가 어떻게 바뀌는지 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 4
draft: false
---

## 1. Reset이란?

Reset은 현재 commit reference를 바꾸고 선택한 mode에 따라 Staging Area와 Working Directory를 지정한 commit 상태에 맞게 업데이트하는 작업입니다. Commit 기반 reset은 revert와 달리 변경을 되돌리는 새 commit을 만들지 않습니다.

```
변경 전:
A --- B --- C --- D (feature / HEAD)

feature를 C로 reset한 뒤:
A --- B --- C (feature / HEAD) --- D

D는 feature에서 도달 가능한 이력에 더 이상 포함되지 않습니다.
```

HEAD가 branch에 연결되어 있다면 reset은 branch reference를 이동시키고 HEAD는 계속 그 branch에 연결된 상태입니다. HEAD가 detached라면 HEAD가 직접 가리키는 commit을 변경합니다. 기존 commit object를 수정하지는 않습니다. Reset 대상은 이전 commit뿐 아니라 유효한 모든 target commit이 될 수 있습니다.

Git에는 HEAD를 이동하지 않고 Staging Area의 선택한 항목만 업데이트하는 path 기반 reset도 있습니다. 이 차이는 3절에서 설명합니다.

## 2. Reset을 사용하는 이유

- **로컬 Commit 되돌리기:** 현재 branch를 뒤로 이동하면서 변경 내용은 이후 수정이나 재commit을 위해 보존합니다.

- **공개 전 Commit 재구성:** 관련된 여러 commit을 하나로 합치거나 변경 사항을 여러 논리적 commit으로 나눕니다.

- **변경 Unstage:** Working Directory의 파일을 잃지 않고 다음 commit에서 제외합니다.

- **기준 상태로 복귀:** 현재 로컬 변경이 더 이상 필요하지 않을 때 로컬 branch, Staging Area, 추적 중인 Working Directory 파일을 의도적으로 알려진 commit과 동기화합니다.

Reset은 주로 로컬 개발 이력을 관리할 때 유용합니다. 이미 공유 branch에 통합된 변경이라면 공개 이력을 보존하는 [Revert](/study/git-revert)가 보통 더 적절합니다.

## 3. Reset 방법

### 3.1. Commit 기반 Reset

```bash
git reset <mode> <commit>
```

Target에는 commit ID, branch 이름, tag, revision expression을 사용할 수 있습니다. 예를 들어 `HEAD~1`은 현재 commit의 첫 번째 parent를 뜻합니다. Target을 생략하면 Git은 HEAD를 사용합니다. Mode를 생략하면 `--mixed`가 기본값입니다.

Reset mode를 고르기 전에 현재 상태와 target을 확인하세요.

```bash
git status
git log --oneline --graph --decorate
git show HEAD~1
```

예를 들어 가장 최근 로컬 commit을 취소하면서 내용을 Staging Area에 유지하려면 다음처럼 합니다.

```bash
git reset --soft HEAD~1
```

각 mode의 자세한 효과는 4절에서 설명합니다. Commit 기반 reset은 remote repository에 접속하거나 업데이트하지 않습니다.

### 3.2. Path 기반 Reset

```bash
git reset HEAD -- config.txt
# HEAD를 source로 사용할 때의 축약형:
git reset -- config.txt
```

이 명령은 HEAD에서 선택한 파일의 항목을 Index로 복사해 변경을 unstage합니다. 현재 branch와 Working Directory의 파일은 그대로 둡니다. Double dash는 revision 인자와 file path를 구분합니다.

```bash
git restore --staged -- config.txt
```

일반적인 unstage 작업에는 현대적인 `restore` 명령이 의도를 더 명확하게 표현합니다. Commit 기반 reset의 mode는 4절에서 설명합니다. Path 기반 reset과 혼동하지 마세요.

## 4. Reset Mode의 차이

> **Info:** **Prerequisite:** reset을 이해하기 전에 [Git의 세 영역](/study/git-three-areas-of-git)을 읽으세요. `reset`을 이해하려면 Working Directory, Staging Area(Index), HEAD가 가리키는 snapshot의 차이를 알아야 합니다.

세 가지 주요 reset mode는 target commit의 상태를 각 영역에 어디까지 반영하는지 다릅니다.

<table><tbody><tr><th><p>Mode</p></th><th><p>HEAD / 현재 Branch</p></th><th><p>Staging Area (Index)</p></th><th><p>Working Directory</p></th></tr><tr><td><p><code>--soft</code></p></td><td><p>Target으로 설정</p></td><td><p>변경 없음</p></td><td><p>변경 없음</p></td></tr><tr><td><p><code>--mixed</code> (기본값)</p></td><td><p>Target으로 설정</p></td><td><p>Target과 일치</p></td><td><p>변경 없음</p></td></tr><tr><td><p><code>--hard</code></p></td><td><p>Target으로 설정</p></td><td><p>Target과 일치</p></td><td><p>추적 파일은 Target과 일치; 로컬 변경은 손실될 수 있음</p></td></tr></tbody></table>

HEAD는 별도로 물리 저장된 프로젝트 파일 복사본이 아니라 reference입니다. 다음 예시에서 HEAD 열은 현재 reference가 가리키는 commit의 파일 내용을 나타냅니다.

### 4.1. `--soft`

현재 commit reference만 바뀝니다. Staging Area와 Working Directory는 이전 내용을 그대로 유지합니다.

```bash
git reset --soft HEAD~1
```

```
                   변경 전      변경 후
HEAD snapshot         D    -->   C
Staging Area          D    -->   D
Working Directory     D    -->   D

결과: C에 대한 D의 변경이 staged 상태로 남습니다.
```

Reset 전에 repository가 clean했다고 가정하면 기존 commit D의 변경 사항이 다시 commit할 준비가 된 상태입니다. 기존 commit을 대체하되 내용을 유지하고 싶을 때 사용합니다. 예를 들어 공개하지 않은 여러 commit을 공통 시작점으로 soft reset한 뒤 새 commit 하나로 합칠 수 있습니다.

### 4.2. `--mixed` (기본값)

현재 commit reference와 Staging Area를 target으로 업데이트합니다. Working Directory의 기존 내용은 유지합니다.

```bash
git reset --mixed HEAD~1
# 같은 동작:
git reset HEAD~1
```

```
                   변경 전      변경 후
HEAD snapshot         D    -->   C
Staging Area          D    -->   C
Working Directory     D    -->   D

결과: D와 C의 차이가 working file에 남습니다.
```

Clean한 repository에서 실행했다면 기존 commit의 변경은 unstaged 상태가 됩니다. D에서 새로 추가한 파일은 untracked가 될 수 있습니다. Commit을 취소하고 내용을 검토하거나 수정하거나 일부만 다시 stage할 때 유용합니다.

### 4.3. `--hard`

현재 commit reference, Staging Area, 추적 중인 Working Directory 파일을 모두 지정한 commit으로 reset합니다.

> **Note:** **Warning:** 이 작업은 미커밋 변경을 영구적으로 버릴 수 있습니다. 실행하기 전에 `git status`를 확인하고 보존해야 하는 작업은 따로 저장하세요. 다음 예시는 임시 연습 repository에서만 사용하기 위한 독립적인 예입니다.

```bash
git reset --hard HEAD~1
```

```
                   변경 전      변경 후
HEAD snapshot         D    -->   C
Staging Area          D    -->   C
Working Directory     D    -->   C

결과: 추적 중인 내용이 C와 일치합니다.
```

일반적인 untracked 파일은 보통 삭제되지 않습니다. 다만 target의 tracked path를 기록하는 데 방해되는 untracked 파일이나 directory는 덮어쓰거나 제거될 수 있습니다. Hard reset은 untracked 파일을 정리하는 일반 명령이 아닙니다.

### 4.4. 각 영역의 내용이 서로 다른 경우 비교

이미 로컬 변경이 stage되었거나 수정된 경우에도 차이를 이해할 수 있도록, reset 직전 추적 중인 설정 파일의 각 영역에 다음과 같이 서로 다른 내용이 있다고 가정합니다.

<table><tbody><tr><th><p>상태</p></th><th><p>HEAD snapshot</p></th><th><p>Index</p></th><th><p>Working file</p></th></tr><tr><td><p>Reset 전</p></td><td><p>value = 20</p></td><td><p>value = 30</p></td><td><p>value = 40</p></td></tr><tr><td><p>--soft 후</p></td><td><p>value = 10</p></td><td><p>value = 30</p></td><td><p>value = 40</p></td></tr><tr><td><p>--mixed 후</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td><td><p>value = 40</p></td></tr><tr><td><p>--hard 후</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td><td><p>value = 10</p></td></tr></tbody></table>

세 행 모두 같은 원래 상태를 기준으로 하며 target commit에는 `value = 10`이 들어 있다고 가정합니다. 각 행은 연속 작업이 아니라 서로 다른 대안입니다. Soft reset은 staged와 unstaged 차이를 유지하고, mixed reset은 Working Directory 내용을 유지하면서 Index를 바꾸며, hard reset은 두 영역을 모두 덮어씁니다.

### 4.5. 추가 Mode

Git은 일부 로컬 수정 사항을 보존해야 하는 특수한 경우를 위해 `--merge`와 `--keep`도 제공합니다. 두 mode 모두 요청한 reset이 로컬 변경과 충돌하면 진행을 거부할 수 있습니다. 입문 단계에서는 세 가지 주요 mode에 집중하고 추가 mode는 사용 전에 공식 reference를 확인하세요.

## 5. 중요 고려 사항

### 5.1. Reset은 Revert가 아닙니다

```
원래 상태:
A --- B --- C --- D (main)

C로 Reset:
A --- B --- C (main) --- D

D를 Revert:
A --- B --- C --- D --- R (main)
```

Reset은 branch reference를 이동해 도달 가능한 이력을 바꿉니다. Revert는 원래 이력을 유지하면서 선택한 변경을 취소하는 새 commit을 추가합니다. 공유 remote branch를 함부로 reset하고 덮어쓰지 마세요. 허용된 이력 재작성도 협업자와 조율해야 합니다.

### 5.2. Reset은 Restore가 아닙니다

Commit 기반 reset은 현재 branch reference를 이동할 수 있습니다. Restore는 branch를 이동하지 않고 Working Directory 및/또는 Staging Area에서 선택한 파일 내용을 업데이트합니다. 파일 단위 수정이나 일반적인 unstage에는 `restore`가 의도를 더 분명하게 나타내는 경우가 많습니다.

### 5.3. 이전에 참조하던 Commit 복구

Branch reference를 이동해도 이전 commit object가 즉시 삭제되지는 않습니다. Git은 최근의 로컬 reference 이동을 reflog에 기록합니다. 이전 commit 상태를 보존해야 한다면 branch를 바꾸기 전에 backup reference를 만드세요.

```bash
git branch backup-before-reset
git reflog
```

이미 reset했다면 reflog에서 이전 commit을 찾고 검증한 다음 해당 commit을 가리키는 새 branch를 만듭니다.

```bash
git branch recovered-work <old-commit-id>
```

Backup branch는 commit된 이력을 보존할 뿐 미커밋 파일 변경은 보존하지 않습니다. Reflog entry와 unreachable object는 만료될 수 있으며, commit하지 않은 Working Directory 변경을 reflog로 안정적으로 복구할 수는 없습니다. 자세한 내용은 [Reflog](/study/git-reflog)를 참고하세요.

**참고 문서:** [git-reset 문서](https://git-scm.com/docs/git-reset), [Pro Git — Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified).
