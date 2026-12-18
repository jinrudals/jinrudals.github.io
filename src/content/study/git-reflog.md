---
title: Reflog
date: 2026-12-17
summary: Reflog에서 과거 reference 상태를 찾아 commit을 복구하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 7
draft: false
---

## 1. Reflog란?

Reflog(Reference Log)는 로컬 repository에서 Git reference의 변경을 기록합니다. Commit 이력이 parent를 통해 commit들이 어떻게 연결되는지 설명한다면, reflog는 HEAD나 local branch 같은 reference가 시간에 따라 어떻게 바뀌었는지 보여 줍니다.

Commit, merge, rebase, reset 같은 작업은 branch reference를 업데이트할 수 있습니다. HEAD reflog에는 branch 전환도 기록됩니다. 과거 commit ID를 사용하면 현재 branch에서 더 이상 도달할 수 없는 commit도 찾을 수 있습니다.

```
Reset 전:
A --- B --- C --- D (feature / HEAD)

B로 reset한 뒤:
A --- B --- C --- D
      ^
      feature / HEAD

feature에서 보이는 commit 이력: A, B
HEAD reflog (최신순): B, D, ...
```

Reset은 reference를 이동할 뿐 commit object C와 D를 즉시 삭제하지 않습니다. Object가 남아 있는 동안 reflog entry로 D를 찾을 수 있습니다.

### 1.1. Commit 이력과 Reference 이력 비교

| 구분 | `git log` | `git reflog` |
| --- | --- | --- |
| 정보 | 선택한 시작 reference에서 도달 가능한 commit ancestry | 로컬 reference의 기록된 업데이트 |
| 구조 | Commit graph (DAG) | Reference 업데이트 sequence, 보통 최신순 표시 |
| Branch 전환 | 전환 행위 자체는 기록하지 않음 | HEAD reflog에 기록 |
| 공유 | Fetch와 push로 commit 이력을 주고받을 수 있음 | 로컬에만 있으며 일반 fetch나 push로 공유하지 않음 |

## 2. Reflog를 사용하는 이유

- **Reset 후 Commit 복구:** 과거에 branch 끝에 있던 commit을 찾습니다.

- **이력 재작성 확인:** Rebase나 `commit --amend` 전 branch 끝이 어디였는지 찾습니다.

- **Detached HEAD 작업 복구:** branch에 연결되지 않은 상태에서 만든 commit을 찾아 보존용 branch를 만듭니다.

- **로컬 작업 조사:** 현재 branch 상태가 예상과 다를 때 최근 reference 이동을 확인합니다.

이 상황에서 reflog는 주로 내용을 확인하는 도구입니다. 복구는 reflog에서 찾은 commit과 branch 생성, switch, cherry-pick 같은 작업을 사용해 진행합니다.

## 3. Reflog 사용 방법

### 3.1. Reference 이력 확인

```bash
git reflog
# 같은 동작:
git reflog show HEAD

# 특정 branch 확인:
git reflog show feature

# 사용 가능한 모든 reference의 reflog 확인:
git reflog show --all
```

HEAD reflog에는 branch 사이 이동이 포함됩니다. Branch 자체의 reflog는 해당 reflog가 존재하는 경우 branch 끝의 변경을 추적하는 데 도움이 됩니다.

출력 예시(축약한 commit ID):

```
b222222 HEAD@{0}: reset: moving to HEAD~2
d444444 HEAD@{1}: commit: Update documentation
c333333 HEAD@{2}: commit: Add configuration parser
b222222 HEAD@{3}: checkout: moving from main to feature
```

각 행은 기록된 작업 후 reference가 가리키는 값을 보여 줍니다. 이 예시에서는 branch를 D에서 B로 reset했습니다. 현재 branch가 D에 도달하지 않더라도 D를 가리키는 entry는 남아 있습니다.

### 3.2. Reflog Revision Syntax 이해

| Expression | 의미 |
| --- | --- |
| `HEAD@{0}` | 가장 최근에 기록된 HEAD 값 |
| `HEAD@{1}` | Reflog에서 바로 이전 HEAD 값 |
| `feature@{1}` | feature branch의 바로 이전 기록 값 |
| `feature@{yesterday}` | 관련 이력이 남아 있다면 지정한 시점에 로컬에서 기록된 branch 값 |
| `HEAD~1` | 현재 commit의 첫 번째 parent. Reference 이동이 아니라 commit ancestry를 따라감 |

```bash
git reflog --date=iso
git show "HEAD@{1}"
git show "feature@{yesterday}"
```

Brace를 shell이 해석하지 않도록 reflog expression을 따옴표로 감싸세요. 새 entry가 추가되면 reflog 위치가 바뀔 수 있습니다. 원하는 commit을 찾은 뒤에는 검증된 commit ID를 사용해 복구하세요. 관련 표기법은 [Revision Syntax](/study/git-revision-syntax)를 참고하세요.

## 4. Reflog로 Commit 복구

### 4.1. 실수로 Reset한 뒤 복구

Feature가 이전에는 D를 가리켰지만 reset으로 B까지 이동했다고 가정해 봅시다. 현재 Working State를 덮어쓰지 않고 원래 commit 작업을 보존하는 것이 목적입니다.

```
현재 상태:
A --- B --- C --- D
      ^           ^
      feature     reflog에서 찾은 이전 끝

복구 branch 생성 후:
A --- B --- C --- D (recovered-work)
      ^
      feature
```

```bash
git reflog
# 이전 branch 끝을 찾아 확인합니다.
git show d444444
# 로컬 파일을 바꾸지 않고 새 reference를 만듭니다.
git branch recovered-work d444444
git log --oneline recovered-work
```

복구한 commit을 검증한 뒤 Working Tree 상태가 적절할 때 복구 branch로 전환하거나 선택한 변경을 의도한 branch에 통합합니다. 또다시 바로 파괴적인 reset을 하기보다는 먼저 복구 branch를 만드는 편이 낫습니다.

```bash
git switch recovered-work
```

위에 나온 예시 hash가 아니라 현재 repository에서 확인한 실제 commit ID를 사용하세요. 나중에 원래 branch를 이동시킬 계획이라면 target을 먼저 확인하고 추가 로컬 작업도 보존하세요. Reset mode별 효과는 [Reset](/study/git-reset)을 참고하세요.

### 4.2. Rebase 전 이력 복구

```
Rebase 전:
A --- B --- C --- D (main)
       \
        E --- F (feature)

Rebase 후:
A --- B --- C --- D (main)
       \           \
        E --- F     E' --- F' (feature)

F: 이전 끝, F': 새 끝
```

Rebase는 기존 commit을 새 object로 대체할 수 있습니다. Feature branch의 reflog에서 F를 찾아 해당 원래 끝을 가리키는 branch를 만듭니다.

```bash
git reflog show feature
git show <old-tip-commit-id>
git branch feature-before-rebase <old-tip-commit-id>
```

두 이력을 모두 보존하면 원래 branch 변경 여부를 결정하기 전에 서로 비교할 수 있습니다. Rebase가 아직 진행 중이고 취소해야 한다면 `git rebase --abort`를 사용하세요. [Rebase](/study/git-rebase)를 참고하세요.

### 4.3. Detached HEAD 상태에서 만든 Commit 복구

Detached HEAD에서 만든 commit은 자동으로 이름 있는 local branch에 연결되지 않습니다. 다른 곳으로 전환한 뒤 HEAD reflog에서 마지막 detached commit을 찾아 branch를 만듭니다.

```bash
git reflog
git show <detached-commit-id>
git branch recovered-detached <detached-commit-id>
```

HEAD reflog는 HEAD가 방문했던 삭제 branch의 commit을 찾는 데도 도움이 될 수 있습니다. Branch를 삭제하면 일반적으로 해당 branch 자체의 reflog도 제거되므로 다른 reference나 남아 있는 reflog가 필요할 수 있습니다.

## 5. 중요 고려 사항

### 5.1. Reflog는 로컬 정보입니다

같은 프로젝트를 clone한 repository들은 commit 이력이 같아도 reflog는 서로 다를 수 있습니다. 다시 clone해도 다른 repository의 reference 이력이 복제되지 않습니다. Remote branch가 덮어써졌다면 이전에 그 끝을 기록해 둔 개발자의 로컬 repository에 필요한 commit이 남아 있을 수 있습니다.

### 5.2. Reflog Entry와 Commit Object는 영구 보존되지 않습니다

Reflog 보존 기간은 설정할 수 있습니다. 일반적인 `gc.reflogExpire` 기본값은 90일이며, 현재 reference 끝에서 더 이상 도달할 수 없는 entry는 `gc.reflogExpireUnreachable`에 따라 기본적으로 30일 동안 보존됩니다. 이는 만료 설정이지 복구를 보장하는 기간은 아닙니다.

오래된 entry가 만료되고 object를 보호하는 reference가 없으면 garbage collection이 나중에 해당 object를 제거할 수 있습니다. 보존해야 하는 commit은 가능한 빨리 이름 있는 branch를 만드세요. 작업을 복구하는 동안 reflog 만료나 object prune을 실행하지 마세요.

### 5.3. Reflog는 모든 파일 수정을 기록하지 않습니다

Reflog는 reference 업데이트를 추적할 뿐 Working Directory나 Index의 각 변경 사항을 기록하지 않습니다. Restore나 hard reset으로 덮어쓴 미커밋 수정은 안정적으로 복구할 수 없습니다. 로컬 상태를 변경하기 전에 중요한 작업은 적절한 commit, stash 또는 별도 backup으로 저장하세요. Drop한 stash entry도 복구를 보장하지 않습니다.

> **Info:** **복구 원칙:** 이전 commit을 찾아 내용을 검증하고, 추가 작업을 하기 전에 새 reference로 보존하세요.

**참고 문서:** [git-reflog 문서](https://git-scm.com/docs/git-reflog), [gitrevisions 문서](https://git-scm.com/docs/gitrevisions).
