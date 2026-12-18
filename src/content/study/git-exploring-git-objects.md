---
title: Exploring Git Objects
date: 2026-12-17
summary: Working directory, index, reference와 immutable Git object의 관계를 직접 확인합니다.
tags: [git, version-control]
series: git
part: deep-dive
order: 4
draft: false
---

## 1. 실습 목적

이 실습에서는 Working Directory, index, reference, immutable Git object의 관계를 연결해 봅니다. `git log`와 `git show`만 사용하는 대신 명령이 보여 주는 data structure를 직접 확인합니다.

선행 문서: [Porcelain vs. Plumbing](/study/git-porcelain-vs-plumbing), [Anatomy of .git](/study/git-anatomy-of-git), [Git Object Model](/study/git-object-model), [Three Areas of Git](/study/git-three-areas-of-git).

## 2. 연습 Repository 준비

새 임시 directory와 Git Bash on Windows 같은 POSIX shell을 사용하세요. 예시는 일관된 blob ID를 위해 local identity를 설정하고 SHA-1을 명시적으로 선택합니다. Remote repository는 필요하지 않습니다. Commit과 tree ID는 실습에서 생성되는 실제 metadata와 content에 따라 달라집니다.

```bash
git init --object-format=sha1 -b main object-lab
cd object-lab
git config --local user.name "Lab User"
git config --local user.email "lab@example.com"
git config --local commit.gpgsign false
git config --local core.autocrlf false
mkdir src
printf 'hello\n' > note.txt
printf 'value=10\n' > src/config.txt
git add note.txt src/config.txt
git commit -m "Initial snapshot"
```

이 예시는 content를 변경하거나 작업을 막는 custom filter, hook, 기타 local policy가 없는 새 repository를 가정합니다.

## 3. Reference에서 파일 내용까지 따라가기

### 3.1. Reference 해석

```bash
git symbolic-ref HEAD
git rev-parse HEAD
git show-ref --heads
```

```
HEAD -> refs/heads/main -> <commit-id>
```

Symbolic reference는 `main`을 가리키며 `rev-parse`는 현재 commit ID로 해석합니다. Branch 이름 자체는 commit object 안에 저장되지 않습니다.

### 3.2. Commit 확인

```bash
git cat-file -t HEAD
git cat-file -s HEAD
git cat-file -p HEAD
```

```
commit

Illustrative commit contents:
tree <root-tree-id>
author Lab User <lab@example.com> ...
committer Lab User <lab@example.com> ...

Initial snapshot
```

Root commit에는 parent가 없습니다. Type과 size 명령은 logical object를 설명합니다. Size는 압축 전 payload의 byte 단위 크기이며 disk에서 차지하는 공간이 아닙니다.

### 3.3. Tree 탐색

```bash
git rev-parse 'HEAD^{tree}'
git cat-file -p 'HEAD^{tree}'
git ls-tree HEAD
git ls-tree -r HEAD
git ls-tree HEAD:src
```

```
100644 blob ce013625030ba8dba906f756967f9e9ca394464a    note.txt
040000 tree <src-tree-id>                               src
```

목록은 root entry를 보여 주며 `-r`은 child tree를 탐색합니다. `note.txt`의 ID는 SHA-1 repository에서 `printf`가 생성한 정확히 6 byte의 값입니다. 다른 object ID는 의도적으로 placeholder로 표시했습니다.

### 3.4. Blob 확인

```bash
git rev-parse HEAD:note.txt
git cat-file -t HEAD:note.txt
git cat-file -s HEAD:note.txt
git cat-file -p HEAD:note.txt
```

```
Expected type: blob
Expected size: 6
Expected content: hello
```

Size에는 마지막 newline이 포함됩니다. 파일명은 blob content의 일부가 아니라 tree entry에 저장됩니다.

## 4. Staging Area 탐색

Configuration file을 수정해 한 버전을 stage한 다음 다시 수정합니다. 이제 세 영역에 서로 다른 값이 있어야 합니다.

```bash
printf 'value=20\n' > src/config.txt
git add src/config.txt
printf 'value=30\n' > src/config.txt
git status --short
git ls-files --stage -- src/config.txt
```

```
Expected status:
MM src/config.txt

Index listing structure:
100644 <staged-blob-id> 0    src/config.txt
```

Index 목록의 stage 0은 일반적인 resolved entry를 뜻합니다. Conflict에서는 해당 버전이 있는 경우 stage 1, 2, 3이 base, ours, theirs를 각각 나타낼 수 있습니다.

```bash
git cat-file -p HEAD:src/config.txt
git cat-file -p :src/config.txt
cat src/config.txt
```

| 영역 | 예상 값 | 확인 명령 |
| --- | --- | --- |
| HEAD snapshot | 10 | `git cat-file -p HEAD:src/config.txt` |
| Index | 20 | `git cat-file -p :src/config.txt` |
| Working Tree | 30 | `cat src/config.txt` |

```bash
git diff --staged
git diff
git commit -m "Set configuration to 20"
git cat-file -p HEAD:src/config.txt
git status --short
```

Working file은 30이어도 commit에는 staged version인 20이 들어갑니다. 남은 Working Tree 변경은 unstaged 상태로 표시됩니다. 원한다면 별도로 stage하고 commit하세요.

## 5. Object 재사용 살펴보기

두 commit에서 변경되지 않은 파일의 blob ID를 비교하고 root tree와 변경된 configuration blob ID도 비교합니다.

```bash
git rev-parse HEAD~1:note.txt HEAD:note.txt
git rev-parse HEAD~1:src/config.txt HEAD:src/config.txt
git rev-parse 'HEAD~1^{tree}' 'HEAD^{tree}'
```

| 비교 대상 | 예상 결과 |
| --- | --- |
| `note.txt` blob ID | 동일. 저장된 파일 byte가 같음 |
| `src/config.txt` blob ID | 다름. 10과 20의 content가 다름 |
| Root tree ID | 다름. Child tree가 변경됨 |
| Commit ID | 다름. Snapshot 및 parent 관계가 달라짐 |

경로와 무관한 content identity를 확인하려면 `note.txt`를 다른 이름으로 복사해 stage합니다.

```bash
cp note.txt duplicate.txt
git add duplicate.txt
git ls-files --stage -- note.txt duplicate.txt
```

두 index entry가 경로는 다르지만 같은 blob ID를 가리켜야 합니다. 파일명만 달라졌다고 object가 중복 생성되지는 않습니다.

## 6. Annotated Tag와 Lightweight Tag 확인

```bash
git tag lab-light HEAD~1
git tag -a lab-annotated HEAD -m "Second lab snapshot"
git cat-file -t lab-light
git cat-file -t lab-annotated
git cat-file -p lab-annotated
git rev-parse 'lab-annotated^{}' HEAD
```

Lightweight reference는 commit을 직접 가리킵니다. Annotated reference는 tag object를 가리키며 peel하면 target commit이 나옵니다. 마지막 두 ID는 일치해야 합니다.

## 7. Object 열거와 Reachability 확인

```bash
git rev-list --objects --all
git count-objects -vH
git fsck --full
```

`rev-list --objects --all`은 tag를 포함해 선택된 reference에서 도달 가능한 object를 나열합니다. 저장소에 존재할 수 있는 모든 object를 보여 주는 목록은 아닙니다. Index와 unreachable object에 추가 데이터가 있을 수 있습니다. `count-objects`는 저장소 통계를 보고하고 `fsck`는 연결성과 유효성을 검사합니다. 이 연습 repository에서 unreachable object가 보고되어도 반드시 corruption을 뜻하는 것은 아닙니다.

## 8. 명령 Reference

| 명령 | 용도 |
| --- | --- |
| `git cat-file -t` / `-s` / `-p` | Object type / logical payload size / content 확인 |
| `git ls-tree -r HEAD` | Commit된 snapshot의 tracked 경로 탐색 |
| `git ls-files --stage` | Staged 경로, mode, object ID, stage 확인 |
| `git hash-object` | 파일 또는 byte stream의 ID 계산 |
| `git rev-parse` | Object expression 해석 |
| `git rev-list --objects --all` | Reference에서 도달 가능한 object 탐색 |
| `git count-objects -vH` | Physical object storage 요약 |
| `git fsck --full` | Object 무결성과 연결성 확인 |

추가 object selector는 [Revision Syntax](/study/git-revision-syntax)를 참고하세요. [Object Storage & Compression](/study/git-object-storage-compression)에서는 같은 logical object의 physical representation이 어떻게 달라지는지 살펴봅니다.

**참고 문서:** [git-cat-file](https://git-scm.com/docs/git-cat-file), [git-ls-files](https://git-scm.com/docs/git-ls-files), [git-ls-tree](https://git-scm.com/docs/git-ls-tree), [git-rev-list](https://git-scm.com/docs/git-rev-list), [git-fsck](https://git-scm.com/docs/git-fsck).
