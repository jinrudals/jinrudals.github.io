---
title: Porcelain vs. Plumbing
date: 2026-12-17
summary: Git의 high-level 명령인 Porcelain과 low-level 명령인 Plumbing의 역할과 관계를 살펴봅니다.
tags: [git, version-control]
series: git
part: deep-dive
order: 1
draft: false
---

## 1. Porcelain과 Plumbing이란?

Git은 content-addressed object database와 reference 관리 시스템 위에 version-control interface를 제공한다고 볼 수 있습니다. Git 문서는 high-level 명령을 Porcelain, low-level 명령을 Plumbing으로 구분합니다.

```
Developer / CI / GUI
          |
          v
Porcelain: add, commit, switch, merge, log, status
          |
          v
Internal operations / Plumbing interfaces
          |
          v
Objects, index, references, working tree
```

이 명칭은 서로 독립된 두 Git 설치를 뜻하는 게 아니라 의도된 abstraction level을 나타냅니다. High-level 명령은 Plumbing 명령과 같은 개념을 구현하는 internal function을 사용할 수 있으며, 반드시 해당 명령을 child process로 실행하는 것은 아닙니다.

## 2. Porcelain 명령

Porcelain 명령은 개발 의도를 표현하고 여러 내부 단계를 관리하며, 일반적으로 사람이 읽기 편한 출력을 제공합니다.

| 명령 | 사용자 수준의 의도 |
| --- | --- |
| `git add` | 다음 commit을 위해 파일 내용을 준비 |
| `git commit` | 준비된 snapshot 기록 |
| `git switch` | checkout된 branch 또는 commit 변경 |
| `git status` | 현재 작업 상태 요약 |
| `git log` | Commit 이력 탐색 |
| `git merge` / `git rebase` | 개발 이력 통합 또는 재구성 |
| `git fetch` / `git push` | 선택한 데이터와 reference 동기화 |

## 3. Plumbing 명령

Plumbing 명령은 Git의 기반 데이터에 대한 작은 단위의 작업을 제공합니다. 학습, 진단, script, 대체 Git interface를 만들 때 유용합니다.

| 명령 | 내부 작업 |
| --- | --- |
| `git hash-object` | Object ID 계산 및 선택적으로 object 저장 |
| `git cat-file` | Object type, size, content 확인 |
| `git ls-files` | Index entry 및 선택한 Working Tree 경로 확인 |
| `git ls-tree` | Tree object의 entry 나열 |
| `git update-index` | Index entry 조작 |
| `git write-tree` | Index에서 tree 생성 |
| `git commit-tree` | Tree와 지정된 parent로 commit object 생성 |
| `git update-ref` | Git의 reference transaction mechanism으로 reference 업데이트 |
| `git rev-parse` | Revision expression 해석 및 repository 속성 확인 |
| `git rev-list` | Commit ancestry 탐색 및 선택적으로 도달 가능한 object 나열 |

## 4. 일반 작업과 내부 개념 연결

| Porcelain 작업 | 개념상 대응하는 Plumbing building block |
| --- | --- |
| `git add file.txt` | Content hash/저장 후 index entry 업데이트 (`hash-object`, `update-index`) |
| `git commit` | Tree 생성, commit 생성, reference 이동 (`write-tree`, `commit-tree`, `update-ref`) |
| `git status` | HEAD, index, Working file 비교 (`diff-index`, `diff-files`, `ls-files`) |
| `git log` | Commit ancestry 탐색 및 선택한 commit 출력 (`rev-list`, `cat-file`) |

이는 개념적인 분해이지 완전한 대체 절차가 아닙니다. Porcelain은 validation, hook, configuration, message, conflict state, reflog 및 작업별 동작도 처리합니다.

## 5. 실전 예시 — Commit 살펴보기

Commit이 하나 이상 있는 repository에서 일반 명령을 사용한 뒤 같은 데이터를 낮은 level에서 확인합니다.

```bash
git status
git log -1 --oneline
git show HEAD

# 저장된 표현 확인
git rev-parse HEAD
git cat-file -t HEAD
git cat-file -p HEAD
git ls-tree HEAD
git ls-files --stage
```

Commit은 root tree를 가리키고, tree는 entry 이름을 기록하며, index는 준비된 경로와 object ID를 기록합니다. 다음 세 Deep Dive 문서에서 이 관계를 자세히 살펴봅니다.

## 6. 실전 예시 — Commit 구성하기

이 예시는 새 임시 연습 repository에서만 실행하세요. POSIX shell(예: Git Bash)과 local example identity를 사용하며 remote는 필요하지 않습니다.

```bash
git init -b main plumbing-lab
cd plumbing-lab
git config --local user.name "Lab User"
git config --local user.email "lab@example.com"
printf 'hello\n' > note.txt

# Blob을 저장하고 index에 등록
blob=$(git hash-object -w note.txt)
git update-index --add --cacheinfo "100644,$blob,note.txt"

# Root tree를 만든 다음 parent 없는 root commit 생성
tree=$(git write-tree)
commit=$(printf 'Initial snapshot\n' | git commit-tree "$tree")

# 현재 branch에서 commit에 도달할 수 있도록 설정
git update-ref refs/heads/main "$commit"
git log -1 --oneline
git status
```

`hash-object`는 content를 저장하지만 경로를 stage하지 않습니다. `update-index`는 mode와 blob ID를 경로에 연결합니다. `write-tree`는 snapshot tree를 만들고 `commit-tree`는 object를 생성하지만 branch를 이동시키지는 않습니다. `update-ref`가 그 object를 local reference에 연결합니다. 이 단순한 실습에서는 Working file이 index 및 commit과 일치하므로 status가 clean이어야 합니다.

이 과정은 root commit을 교육 목적으로 재구성한 것이며 project에서 `git commit`을 대체하라고 권장하는 방법이 아닙니다. Plumbing 명령은 일반적인 Porcelain 수준의 safeguard와 hook을 우회할 수 있습니다.

## 7. Automation에서 Git 사용

사람을 위한 message를 parsing하기보다 문서화된 machine-readable output을 우선 사용하세요. 예를 들어 `git status --porcelain=v1`은 status 자체가 Porcelain 명령이지만 명시적으로 안정적인 output format을 제공합니다. 특수 문자가 포함될 수 있는 경로 목록에는 문서화된 `-z`를 사용하세요.

```bash
git status --porcelain=v1 -z
git ls-files -z
git rev-parse --verify HEAD
```

Exit code를 확인하고 없는 reference와 빈 출력을 구분하세요. Object, index, reference를 변경하기 전에 read-only Plumbing으로 진단하세요.

다음: [Anatomy of .git](/study/git-anatomy-of-git), [Git Object Model](/study/git-object-model), [Exploring Git Objects](/study/git-exploring-git-objects).

**참고 문서:** [Pro Git — Plumbing and Porcelain](https://git-scm.com/book/en/v2/Git-Internals-Plumbing-and-Porcelain), [Git command classification](https://git-scm.com/docs/git), [git-status](https://git-scm.com/docs/git-status).
