---
title: Git의 세 영역
date: 2026-12-17
summary: Working Directory, Index, commit이 변경을 나누어 다루는 방식을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 1
draft: false
---

## 1. Working Directory, Staging Area, Commit Area

Git은 편집 중인 파일, 다음 commit을 위해 준비한 내용, 이미 commit된 내용을 분리합니다. 이 세 가지 개념 영역을 이해하면 파일 편집, stage, commit이 각각 별도 작업인 이유를 알 수 있습니다.

```
Working Directory       Staging Area (Index)       Local Repository
  편집 가능한 파일 --add--> 준비한 snapshot --commit--> commit object
                                                           ^
                                                           HEAD
```

| 영역 | 의미 | 예시 |
| --- | --- | --- |
| Working Directory (Working Tree) | 편집, build, test할 수 있는 파일 | 현재 `config.txt` 내용은 `value = 30` |
| Staging Area (Index) | 다음 commit에 기록할 snapshot을 나타내는 항목 | `config.txt`의 `value = 20`이 stage됨 |
| Commit Area (Local Repository) | 저장된 commit과 snapshot. 비교할 때는 HEAD가 가리키는 commit을 사용 | HEAD의 `config.txt`에는 `value = 10`이 있음 |

Commit Area는 설명을 위한 용어이지, 편집 가능한 파일 사본을 별도로 보관하는 Git directory가 아닙니다. HEAD는 현재 commit을 식별합니다. Branch에 연결되었으면 그 commit을 가리키는 branch를 통해 HEAD가 연결됩니다. Local repository에는 이전 object와 reference도 들어 있습니다.

## 2. 영역을 분리하는 이유

Index를 Working Directory와 분리하면 어떤 변경을 commit에 넣을지 정확히 선택할 수 있습니다. Working Tree에 서로 관련 없는 수정이 함께 있어도 하나의 일관된 변경만 stage할 수 있습니다. 이는 [Commit Convention](/study/git-commit-conventions)을 적용하는 데 도움이 됩니다.

## 3. 세 영역을 지나는 파일

Clean한 repository에 추적 중인 `config.txt`가 있고 내용이 `value = 10`이라고 가정합니다. 파일을 20으로 수정하고 그 버전을 stage한 다음, 다시 stage하지 않고 30으로 수정합니다.

| 작업 | HEAD snapshot | Index | Working Directory |
| --- | --- | --- | --- |
| 처음 clean한 상태 | 10 | 10 | 10 |
| 파일을 20으로 수정 | 10 | 10 | 20 |
| `git add config.txt` | 10 | 20 | 20 |
| 파일을 30으로 수정 | 10 | 20 | 30 |
| `git commit` | 20 | 20 | 30 |
| `git add config.txt` | 20 | 30 | 30 |
| `git commit` | 30 | 30 | 30 |

첫 commit은 30이 아니라 20을 기록합니다. `git add`는 실행한 시점의 파일 내용을 capture합니다. 이후 편집이 stage된 버전을 자동으로 바꾸지는 않습니다. Git은 보통 수정된 파일 목록이 아니라 Index 전체를 기준으로 commit을 만듭니다.

## 4. 세 영역 비교

| 명령 | 비교 대상 |
| --- | --- |
| `git status` | Staged, unstaged, untracked 변경 요약 |
| `git diff` | Index와 Working Directory (추적 파일의 unstaged 변경) |
| `git diff --staged` | HEAD와 Index (staged 변경) |
| `git diff HEAD` | HEAD와 Working Tree (추적 내용의 전체 차이) |

```
HEAD ---------> Index ---------> Working Directory
      diff --staged      diff
  |____________________________________^
                  diff HEAD
```

Untracked 파일은 일반 `git diff` 출력에 보통 표시되지 않습니다. `git status`로 확인하세요.

## 5. 각 작업의 효과

| 작업 | 주요 효과 |
| --- | --- |
| `git add` / `git rm` | Index에 추가, 변경, 삭제를 준비합니다. `git rm`은 보통 Working file도 삭제합니다. |
| `git commit` | Index에서 commit을 만들고 현재 reference를 이동합니다. |
| `git restore` | 선택한 파일 내용을 Index, Working Tree 또는 두 곳에 복사합니다. |
| `git reset` | 현재 reference를 이동하고 다른 영역을 선택적으로 동기화하거나 Index 항목을 수정합니다. |
| `git stash` | 로컬 변경을 임시 저장하고 선택한 로컬 상태를 clean하게 만듭니다. |

각 작업의 정확한 규칙은 [Restore](/study/git-restore), [Reset](/study/git-reset), [Stash](/study/git-stash)를 참고하세요.

## 6. Local Repository와 Remote Repository

```
Working Directory -> Index -> Local Commit History
                                   |
                                   | git push
                                   v
                              Remote Repository
```

Remote repository는 로컬의 네 번째 영역이 아닙니다. Commit은 이력을 로컬에 저장하고 push는 remote reference 업데이트를 요청합니다. Fetch는 object를 다운로드하고 설정된 reference를 업데이트하지만 현재 Working Tree를 자동으로 변경하지는 않습니다.

관련 문서: [File Lifecycle](/study/git-file-lifecycle), [Git 기본 작업](/study/git-basic-operations).

**참고 문서:** [Pro Git — What is Git?](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F), [Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified).
