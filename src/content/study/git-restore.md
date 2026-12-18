---
title: Restore
date: 2026-12-17
summary: Restore의 source와 destination을 구분하고 파일 상태를 복원하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 5
draft: false
---

## 1. Restore란?

Restore는 선택한 파일의 내용을 지정한 source에서 가져와 Working Directory, Staging Area(Index), 또는 두 곳 모두에 복사하는 작업입니다. 현재 branch reference를 이동하거나 commit을 만들지 않습니다.

> **Info:** **Prerequisite:** 진행하기 전에 [Git의 세 영역](/study/git-three-areas-of-git)을 읽으세요. Restore는 각 영역 사이에서 파일 내용을 옮기는 작업으로 이해하는 것이 가장 쉽습니다.

```
A --- B --- C --- D (feature / HEAD)

C에서 파일을 복원한 뒤:
A --- B --- C --- D (feature / HEAD)

Branch는 여전히 D를 가리킵니다.
선택한 파일의 로컬 내용만 바뀝니다.
```

Git 2.23에서 branch 전환과 파일 복원 역할을 분리하기 위해 `restore` 명령이 도입되었습니다. `switch`는 branch 전환을, `restore`는 파일 내용을 담당합니다.

## 2. Restore를 사용하는 이유

- **원하지 않는 로컬 수정 취소:** 다른 파일은 건드리지 않고 추적 중인 파일을 staged 버전으로 되돌립니다.

- **변경 Unstage:** 현재 Working Directory 내용은 유지하면서 다음 commit에 넣을 파일 변경을 Staging Area에서 제거합니다.

- **이전 버전 가져오기:** branch를 전환하지 않고 과거 commit이나 다른 branch에서 선택한 파일을 복사합니다.

- **삭제한 추적 파일 복구:** Index나 기존 commit에서 파일 내용을 복원합니다.

- **Conflict 해결 보조:** 의도한 해결 방식이 한쪽 파일 버전을 사용하는 것일 때 해당 버전을 가져옵니다.

Branch를 바꿀 때 항상 stash해야 하는 것은 아닙니다. 로컬 변경과 충돌하지 않으면 Git이 그대로 유지할 수 있습니다. 변경 사항이 branch 전환을 방해하거나 clean한 시작 상태가 필요할 때 stash가 유용합니다.

## 3. Restore 방법

### 3.1. Source와 Destination

```bash
git restore [--source=<tree>] [--staged] [--worktree] -- <path>
```

세 가지를 결정합니다. 어떤 파일을 복원할지, 어느 곳에서 내용을 가져올지, 어떤 로컬 영역을 업데이트할지입니다. 대상 경로는 `--` 뒤에 씁니다. Source에는 commit ID, branch, tag, revision expression을 지정할 수 있습니다.

| 명령 | Source | Destination |
| --- | --- | --- |
| `git restore -- file` | Index | Working Directory |
| `git restore --staged -- file` | HEAD | Index |
| `git restore --staged --worktree -- file` | HEAD | Index와 Working Directory |
| `git restore --source=HEAD~1 -- file` | 이전 commit | Working Directory |
| `git restore --source=HEAD~1 --staged -- file` | 이전 commit | Index |
| `git restore --source=HEAD~1 --staged --worktree -- file` | 이전 commit | Index와 Working Directory |

Source를 지정하지 않으면 `--staged`가 있을 때 HEAD를 사용하고, 없을 때는 Index를 사용합니다. Destination option을 둘 다 생략하면 Working Directory만 업데이트합니다. 모든 경우에 branch reference는 그대로입니다.

### 3.2. Unstaged 변경 취소

HEAD에는 `value = 10`, Index에는 `value = 20`, Working Directory에는 `value = 30`이 있는 파일을 가정합니다. Unstaged 변경만 취소하려면 Index에서 Working Directory로 파일을 복원합니다.

```bash
git status
git diff -- config.txt
# unstaged 수정이 필요 없는지 확인한 뒤:
git restore -- config.txt
```

```
                     변경 전    변경 후
HEAD snapshot           10  -->   10
Staging Area            20  -->   20
Working Directory       30  -->   20

Index -----> Working Directory
```

Staged 버전은 유지됩니다. 이는 반드시 최신 commit으로 되돌린다는 뜻이 아닙니다. Index에 파일의 더 새로운 버전이 있을 수 있습니다.

### 3.3. 변경 Unstage

```bash
git restore --staged -- config.txt
```

```
                     변경 전    변경 후
HEAD snapshot           10  -->   10
Staging Area            20  -->   10
Working Directory       30  -->   30

HEAD -----> Index
```

Git은 Index 항목을 commit된 버전으로 바꿉니다. Working file에는 여전히 30이 있으므로 변경을 다시 검토하고 stage할 수 있습니다. 이는 경로를 지정한 `git reset HEAD -- config.txt`와 같습니다.

### 3.4. Staging Area와 Working Directory 모두 복원

> **Note:** **Warning:** 두 영역을 모두 복원하면 staged 및 unstaged 변경을 버릴 수 있습니다. `git diff`와 `git diff --staged`를 확인하고 필요한 작업은 보존하세요. 다음 예시는 로컬 변경이 의도적으로 불필요한 경우에만 사용합니다.

```bash
git restore --source=HEAD --staged --worktree -- config.txt
```

```
                     변경 전    변경 후
HEAD snapshot           10  -->   10
Staging Area            20  -->   10
Working Directory       30  -->   10

HEAD -----> Index
     \----> Working Directory
```

두 로컬 영역의 내용은 현재 commit과 일치하게 됩니다. Commit 기반 hard reset과 달리 이 명령은 파일 하나를 대상으로 할 수 있으며 현재 commit reference를 바꾸지 않습니다. 3.2~3.4절의 예시는 같은 초기 상태에서 각각 따로 실행하는 대안입니다.

### 3.5. 다른 Commit이나 Branch에서 복원

다른 commit snapshot에서 선택한 파일을 가져오려면 source를 명시합니다.

```bash
git restore --source=HEAD~1 -- config.txt
# 대안: 로컬에 알려진 remote branch에서 파일을 가져옵니다.
git restore --source=origin/main -- config.txt
```

선택한 Working file만 복원됩니다. HEAD와 Index는 그대로입니다. 가져온 버전을 새 commit에 포함하려면 결과를 검토하고 stage한 뒤 일반적인 방식으로 commit하세요. 두 번째 예시는 로컬 remote-tracking reference를 사용하므로 fetch로 업데이트해야 할 수 있습니다.

### 3.6. 삭제된 파일 복원

추적 중인 파일을 Working Directory에서 실수로 삭제했지만 Index 항목은 남아 있다면 Index에서 복구할 수 있습니다.

```bash
git restore -- config.txt
```

삭제를 이미 stage했다면 해당 파일이 들어 있는 commit을 source로 선택하고, 적절한 경우 두 destination을 모두 지정합니다.

```bash
git restore --source=HEAD --staged --worktree -- config.txt
```

### 3.7. 선택한 변경을 대화형으로 복원

```bash
git restore --patch -- config.txt
```

Patch mode에서는 파일 전체를 바꾸는 대신 변경 묶음(hunk)을 개별 선택할 수 있습니다. 대화형 선택 내용을 주의해서 확인하세요. 기본적으로 Index에서 선택한 Working Tree 변경을 복원하며 source와 destination option에 따라 동작이 달라질 수 있습니다.

## 4. Restore와 Conflict

Merge, Rebase, Cherry-pick, Revert와 달리 일반적인 Restore는 갈라진 이력을 결합하려고 하지 않습니다. 선택한 로컬 내용을 교체하므로 보통 merge conflict를 만들지는 않습니다. 다만 다른 작업에서 해결되지 않은 항목이 Index에 이미 들어 있다면 이에 영향을 받을 수 있습니다.

### 4.1. 기존 Conflict에서 한쪽 선택

Unmerged file을 Index에서 Working Directory로 복원할 때 의도한 쪽을 명시적으로 선택합니다.

```bash
# 방법 A: ours 전체 버전을 복원합니다.
git restore --ours -- config.txt

# 또는 방법 B: theirs 전체 버전을 복원합니다.
git restore --theirs -- config.txt
```

두 명령은 대안입니다. Conflict hunk 하나만 가져오는 것이 아니라 선택한 쪽의 사용 가능한 Index 버전을 가져옵니다. 일반 merge에서 ours는 현재 branch, theirs는 들어오는 branch를 뜻합니다. Rebase에서는 [Rebase](/study/git-rebase)에서 설명한 것처럼 의미가 반대로 보일 수 있습니다. Conflict 종류에 따라 두 파일 버전 중 하나가 없을 수도 있습니다.

선택한 내용을 검토한 뒤 파일을 해결된 상태로 표시하고 원래 conflict를 만든 작업을 계속합니다.

```bash
git add config.txt
# 예: 진행 중인 merge를 해결하는 경우
git merge --continue
```

Restore 자체에는 continue나 abort sequence가 없습니다. 계속 진행할 명령은 merge, rebase, cherry-pick, revert 중 어떤 작업이 진행 중인지에 따라 다릅니다.

### 4.2. Conflict Marker 다시 만들기

```bash
git restore --merge -- config.txt
```

Index에 unmerged entry가 남아 있으면 이 명령으로 conflict가 표시된 Working file을 다시 만들 수 있습니다. 이미 파일에 적용한 수동 해결 편집은 덮어씁니다. 해당 편집이 필요 없는 경우에만 사용하세요. `--ours`, `--theirs`, `--merge`는 Index에서 복원할 때 사용하는 option이며, 명시적으로 지정한 commit source에는 적용되지 않습니다.

## 5. 중요 고려 사항

### 5.1. Restore는 로컬 변경을 버릴 수 있습니다

Restore는 반대 patch나 backup이 아니라 내용을 교체하는 작업입니다. 특히 directory나 repository 전체처럼 넓은 pathspec을 사용할 때는 staged 및 unstaged 변경을 먼저 확인하세요. Restore로 덮어쓴 미커밋 파일 수정은 reflog로 안정적으로 복구할 수 없습니다.

선택한 source에 추적 경로가 없으면 기본 restore 동작에 따라 source와 일치하도록 해당 경로를 삭제할 수 있습니다. Git이 기록한 적 없는 임의의 untracked 파일을 가져오는 일반적인 도구도 아닙니다.

### 5.2. Restore, Reset, Revert 비교

| 작업 | 현재 Reference 이동? | Commit 생성? | 주요 목적 |
| --- | --- | --- | --- |
| Restore | 아니요 | 아니요 | 선택한 로컬 파일 내용을 교체합니다. |
| Commit 기반 Reset | Target이 다르면 이동 | 아니요 | 현재 commit reference를 바꾸고 Index와 Working Directory를 선택적으로 동기화합니다. |
| Path 기반 Reset | 아니요 | 아니요 | 선택한 Index 항목을 교체합니다. |
| Revert | 새 commit으로 이동 | 보통 생성 | 기존 commit을 다시 쓰지 않고 반대 변경을 기록합니다. |

각 작업의 동작 방식은 [Reset](/study/git-reset)과 [Revert](/study/git-revert)를 참고하세요.

### 5.3. Restore와 기존 Checkout 비교

기존 `checkout` 명령은 branch 전환과 파일 복원 형식을 모두 가집니다. 현대 Git은 두 의도를 분리합니다.

| 기존 명령 | 현대적인 명령 | 의도 |
| --- | --- | --- |
| `git checkout main` | `git switch main` | Branch 전환 |
| `git checkout -- file` | `git restore -- file` | Index 버전을 Working Directory에 복사 |
| `git checkout HEAD -- file` | `git restore --source=HEAD --staged --worktree -- file` | HEAD에서 기존 추적 파일을 두 로컬 영역 모두에 복원 |

마지막 비교는 선택한 파일이 HEAD에 존재한다고 가정합니다. Source에 없는 경로를 처리할 때 checkout과 restore의 기본 overlay 동작은 서로 다릅니다.

**참고 문서:** [git-restore 문서](https://git-scm.com/docs/git-restore).
