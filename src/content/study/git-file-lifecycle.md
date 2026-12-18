---
title: File Lifecycle
date: 2026-12-17
summary: 파일이 Git에서 추적되고 stage되어 commit 이력에 기록되는 과정을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 2
draft: false
---

## 1. File Lifecycle이란?

File lifecycle은 경로가 추적 대상이 되고, 로컬 변경이 stage된 뒤, commit 이력에 들어가는 과정을 설명합니다. 먼저 [Git의 세 영역](/study/git-three-areas-of-git)을 읽으세요. 파일 상태는 해당 영역들을 서로 비교해 결정합니다.

## 2. Tracked와 Untracked 파일

Tracked file은 현재 상태의 Index나 commit 이력을 통해 Git이 알고 있는 경로입니다. Untracked file은 Working Directory에는 있지만 현재 Index에 없고, 현재 snapshot 변경으로 stage되지 않은 경로입니다. Ignored file은 일반적인 탐색과 stage에서 제외되는 untracked 경로입니다.

| 상태 | 의미 |
| --- | --- |
| Untracked | 아직 Git에 추가하지 않은 새 경로 |
| Unmodified | Working file과 Index 내용이 HEAD와 일치 |
| Modified (unstaged) | Working file이 Index 항목과 다름 |
| Staged | Index 항목이 HEAD와 다름. 다음 commit을 위해 준비됨 |
| Unmerged | Index에 해결되지 않은 conflict 항목이 있음 |

Modified와 staged는 서로 배타적이지 않습니다. Staged file을 다시 편집하면 staged와 unstaged 변경이 모두 남습니다.

## 3. Lifecycle 전환

```
Untracked ---- git add ----> Staged (new file)
                                  |
                              git commit
                                  v
Unmodified ---- edit ------> Modified
     ^                            |
     |                         git add
     |                            v
     +------- git commit ------ Staged

Staged -- git restore --staged --> unstaged change
Modified -- git restore --> index version (edit 취소)
```

이 전환은 clean한 시작 상태를 기준으로 단순화한 것입니다. `git add`는 현재 version을 capture하고 commit은 Index를 기록합니다. Index에서 복원한다고 반드시 HEAD로 돌아가는 것은 아닙니다.

## 4. Git Status 읽기

```bash
git status
git status --short
```

| Short status | 해석 |
| --- | --- |
| `??` | Untracked 경로 |
| `A ` | 새 파일이 staged됨 |
| ` M` | 추적 파일이 Working Tree에서만 수정됨 |
| `M ` | 수정이 staged됨 |
| `MM` | 수정이 staged된 뒤 unstaged 편집이 추가됨 |
| `D ` | 삭제가 staged됨 |
| ` D` | Working file이 삭제되었지만 삭제는 stage되지 않음 |
| `UU` | 양쪽이 수정한 경로에 conflict가 남음 |
| `!!` | `--ignored`와 함께 표시될 때 ignored 경로 |

일반적인 short format에서 첫 번째 열은 Index 변경, 두 번째 열은 Working Tree 변경을 나타냅니다. Conflict code는 별도 의미를 가지며 공백도 중요합니다.

## 5. Add, Modify, Rename, Delete

### 5.1. 추가 또는 편집

```bash
git add new-file.txt
git add --patch config.txt
git diff --staged
git commit -m "Add configuration"
```

한 파일에 관련 없는 변경이 섞여 있다면 patch staging이 유용합니다.

### 5.2. Rename 또는 삭제

```bash
git mv old-name.txt new-name.txt
# 또는 관련 없는 추적 파일 삭제:
git rm obsolete.txt
git status
```

`git mv`는 Working Tree에서 파일을 이동하고 Index를 업데이트합니다. Git은 삭제 및 추가된 내용을 비교해 rename을 추론할 수도 있습니다. Rename은 별도로 저장되는 commit 작업이 아닙니다. `git rm`은 보통 추적 경로를 Index와 Working Tree 양쪽에서 제거합니다. 일반 파일시스템에서 파일을 삭제했다면 `git add -u`로 삭제를 stage할 수도 있습니다.

### 5.3. 파일은 유지하고 추적만 중단

```bash
git rm --cached -- generated.log
```

이 명령은 Working file은 남겨 두고 repository snapshot에서 제거하도록 stage합니다. 파일을 계속 untracked로 두어야 한다면 적절한 ignore pattern을 추가하세요. 제거를 commit하기 전에 검토합니다. 과거 commit version까지 삭제하는 것은 아닙니다.

## 6. 실전 진단

```bash
git status --short
git diff
git diff --staged
git ls-files -- config.txt
git status --ignored
```

Restore나 reset을 적용하기 전에 알맞은 비교 명령을 사용하세요. [.gitignore](/study/git-gitignore), [Restore](/study/git-restore), [Reset](/study/git-reset)을 참고하세요.

**참고 문서:** [Pro Git — Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository), [git-status](https://git-scm.com/docs/git-status).
