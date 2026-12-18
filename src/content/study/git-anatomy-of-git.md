---
title: Anatomy of .git
date: 2026-12-17
summary: .git directory의 주요 파일과 Git repository 내부 구조를 살펴봅니다.
tags: [git, version-control]
series: git
part: deep-dive
order: 2
draft: false
---

## 1. .git Directory란?

일반적인 non-bare repository에서 `.git` directory는 Git의 영속적인 repository 데이터와 local metadata를 담습니다. Working directory에는 편집 가능한 project file이 있습니다. Repository는 object database에서 commit된 snapshot을 재구성할 수 있으며, 각 버전을 별도의 Working Directory로 저장하지 않습니다.

```
project/
  src/
  README.md
  .git/
    HEAD
    config
    index
    objects/
      info/
      pack/
      ab/...
    refs/
      heads/
      remotes/
      tags/
    logs/
    hooks/
    info/
    packed-refs
```

일반적인 개발 이후의 files backend 구조를 예시로 보여 줍니다. 일부 경로는 필요할 때만 생성되며, 대체 reference 저장 방식, worktree, submodule은 실제 배치를 바꿀 수 있습니다.

## 2. 주요 파일과 Directory

| 경로 | 목적 |
| --- | --- |
| `HEAD` | 현재 checkout된 branch 또는 detached commit 식별 |
| `objects/` | Loose object와 packfile을 보관하는 content-addressed Git object database |
| `refs/heads/` | Files backend에서 loose local branch reference 저장 |
| `refs/remotes/` | Loose remote-tracking reference 저장 |
| `refs/tags/` | Loose tag reference 저장 |
| `packed-refs` | Files backend에서 reference를 압축해 저장 |
| `index` | 경로, mode, object ID, filesystem metadata를 포함하는 binary staging index |
| `config` | Repository-local configuration |
| `logs/` | Files backend에서 reflog가 활성화된 경우 reflog 기록 저장 |
| `hooks/` | Default hook directory |
| `info/exclude` | Local ignore rule |
| `shallow` | 해당하는 경우 shallow history 경계를 정의하는 commit ID |
| `modules/` | 해당하는 경우 absorb된 submodule의 Git directory |

## 3. HEAD, Branch, Reference

### 3.1. Attached HEAD

```
.git/HEAD:
ref: refs/heads/main

.git/refs/heads/main:
<commit-object-id>

HEAD -> refs/heads/main -> commit
```

일반적인 loose reference 예시에서 HEAD는 branch reference를 가리키고 branch는 commit ID를 저장합니다. Commit을 생성해 branch를 이동해도 HEAD는 같은 branch에 연결된 상태로 남습니다.

### 3.2. Detached HEAD

```
.git/HEAD:
<commit-object-id>

HEAD ------------------> commit
```

Detached 상태에서 HEAD는 commit을 직접 가리킵니다. 이동시킬 이름 있는 현재 branch가 없습니다. 이 상태에서 작업한 내용을 보존하려면 새 branch를 만들 수 있습니다.

### 3.3. Git으로 Reference 확인

```bash
git symbolic-ref HEAD
git rev-parse HEAD
git show-ref
git for-each-ref
```

`symbolic-ref`는 attached 상태에서 branch를 보고하며 detached 상태에서는 실패합니다. Reference가 pack되어 있거나 reftable처럼 다른 backend에 저장될 수 있으므로 `show-ref`와 `for-each-ref`가 `.git/refs`만 나열하는 것보다 신뢰할 수 있습니다. Reftable은 지원하는 Git version에서 사용할 수 있습니다.

## 4. Index와 Object Database

```
Working file -- git add --> Blob in objects/
                     |
                     +--> index entry: path + mode + blob ID

Index -- git commit --> Tree(s) --> Commit
                                  ^
                                  branch reference
```

Index는 복사된 파일을 담는 directory가 아닙니다. 준비된 entry를 설명하는 구조화된 binary file입니다. 파일 내용은 보통 blob object에 저장되며, conflict entry는 한 경로에 대해 여러 stage를 나타낼 수 있습니다. Tree는 commit된 directory snapshot을 표현합니다. [Three Areas of Git](/study/git-three-areas-of-git)과 [Git Object Model](/study/git-object-model)을 참고하세요.

```bash
git ls-files --stage
git ls-tree HEAD
git count-objects -vH
```

## 5. 임시 작업 상태

| 이름 / 경로 | 일반적인 역할 |
| --- | --- |
| `MERGE_HEAD` | Merge 중인 incoming commit |
| `CHERRY_PICK_HEAD` / `REVERT_HEAD` | 관련 작업이 중단되었을 때 처리 중이던 commit |
| `ORIG_HEAD` | 일부 이력 변경 작업에서 저장한 이전 HEAD |
| `FETCH_HEAD` | 가장 최근 fetch된 reference 정보 |
| `rebase-merge/` 또는 `rebase-apply/` | Backend에 따라 rebase 또는 연관 작업의 상태 저장 |

이 파일은 작업에 따라 생성되며 영구적인 audit log가 아닙니다. `git status`로 확인하고 임시 상태를 직접 삭제하는 대신 문서화된 continue 또는 abort 명령을 사용하세요. 과거 reference 이동은 [Reflog](/study/git-reflog)를 참고하세요.

## 6. Bare Repository, Worktree, Submodule

| 배치 | 차이 |
| --- | --- |
| 일반 clone | Working tree와 보통 `.git` directory가 있음 |
| Bare repository | 일반적인 checkout Working Tree 없이 root에 repository 데이터가 있음 |
| Linked worktree | `.git` text file이 worktree별 별도 Git directory를 가리킬 수 있으며 object와 여러 reference를 공유 |
| Submodule | `.git` text file이 superproject의 Git directory 안 module metadata를 가리키는 경우가 많음 |

```bash
git rev-parse --show-toplevel
git rev-parse --absolute-git-dir
git rev-parse --git-common-dir
git rev-parse --git-path index
git rev-parse --is-bare-repository
```

첫 명령은 Working Tree가 있다고 가정합니다. Automation에서는 `.git` 경로를 하드코딩하지 말고 Git을 통해 위치를 확인하세요. [Submodule](/study/git-submodule)을 참고하세요.

## 7. 중요 고려 사항

`.git`은 Git이 관리하는 database로 다루세요. Index, ref file, lock file, object를 직접 수정하면 consistency check를 우회하거나 이력 접근을 잃을 수 있습니다. 지원되는 명령을 사용하고 repository maintenance 전에 중요한 작업을 보존하세요. Working file만 복사한 것은 Git 이력의 backup이 아니며, Git만 backup해도 별도의 LFS payload나 child repository가 포함되지 않을 수 있습니다.

다음: [Git Object Model](/study/git-object-model), [Object Storage & Compression](/study/git-object-storage-compression).

**참고 문서:** [gitrepository-layout](https://git-scm.com/docs/gitrepository-layout), [git-rev-parse](https://git-scm.com/docs/git-rev-parse), [reftable](https://git-scm.com/docs/reftable).
