---
title: Git Object Model
date: 2026-12-17
summary: Git의 content-addressed object 구조와 commit snapshot의 관계를 설명합니다.
tags: [git, version-control]
series: git
part: deep-dive
order: 3
draft: false
---

## 1. Content-addressed Object Database로서의 Git

Git은 object type과 size header를 포함한 canonical content의 hash로 immutable object를 식별합니다. Branch 같은 reference는 ID로 object를 가리킵니다. Git의 logical object model은 object를 disk에서 압축하거나 묶는 방식과 독립적입니다.

| Object type | 표현하는 내용 | 참조하는 대상 |
| --- | --- | --- |
| Blob | 저장된 파일 내용 | 없음 |
| Tree | Directory snapshot | Blob, subtree, gitlink |
| Commit | Version snapshot과 이력 metadata | Root tree와 0개 이상의 parent commit |
| Tag | Annotated tag object | Target object, 보통 commit |

```
refs/heads/main
      |
      v
Commit C2 --------parent------> Commit C1
      |                              |
    tree                           tree
      v                              v
Root Tree T2                   Root Tree T1
      |
      +--- README.md -> Blob B1
      +--- src/      -> Tree T3
                          |
                          +--- app.c -> Blob B2
```

Branch는 변경 가능한 reference이지 다섯 번째 object type이 아닙니다. Lightweight tag 역시 annotated tag object가 아니라 reference입니다.

## 2. Blob

Blob은 적용 가능한 clean filter와 normalization을 거친 뒤 Git에 기록된 파일 byte를 저장합니다. 파일명, directory, author, commit date는 포함하지 않습니다. 같은 object format에서 저장된 byte가 동일하면 같은 type의 object ID도 같습니다.

```bash
printf 'hello\n' | git hash-object --stdin
```

`-w`가 없으면 object를 삽입하지 않고 ID만 계산합니다. SHA-1 repository에서 정확히 이 6 byte를 사용한 결과는 `ce013625030ba8dba906f756967f9e9ca394464a`입니다. SHA-256 repository에서는 다른 object ID 형식을 사용합니다.

```
Canonical uncompressed input:
blob 6\0hello\n
Object ID = hash(type + space + decimal size + NUL + payload)
```

표기된 `\0`은 NUL byte 하나를, `\n`은 newline byte를 의미하며 저장 데이터의 문자 `\`와 `0`을 뜻하지 않습니다. Git repository는 설정과 호환성에 따라 SHA-1 또는 SHA-256 object format을 사용할 수 있습니다. Object ID는 무결성과 식별을 위한 방식이지 content가 승인되었거나 안전하다는 증거는 아닙니다.

## 3. Tree

Tree는 이름과 file mode를 object ID에 연결합니다. 하위 directory는 다른 tree object를 참조하므로 root tree는 전체 tracked snapshot을 재귀적으로 나타냅니다.

```
Example tree listing:
100644 blob <B1>  README.md
100755 blob <B2>  build.sh
040000 tree <T1>  src
160000 commit <C> libraries/parser
```

| Mode | 의미 |
| --- | --- |
| `100644` | 일반 non-executable file |
| `100755` | 일반 executable file |
| `120000` | Symbolic link. Blob에 target text 저장 |
| `040000` | 다른 tree로 표현된 directory |
| `160000` | Submodule commit을 참조하는 gitlink |

목록은 사람이 읽기 쉬운 표현이지 tree의 binary serialization이 아닙니다. Git은 모든 filesystem permission metadata가 아니라 관련 mode만 추적합니다. Gitlink는 외부 child commit ID를 기록하며 child commit object가 parent object database에 저장되어야 하는 것은 아닙니다.

## 4. Commit

Commit은 root tree, parent reference, author와 committer metadata, message를 기록합니다. Signature를 포함한 추가 header가 있을 수 있습니다. Object ID는 파일 snapshot만이 아니라 직렬화된 commit 전체 내용에 따라 결정됩니다.

```
tree <root-tree-id>
parent <parent-commit-id>
author Example User <user@example.com> <timestamp> <timezone>
committer Example User <user@example.com> <timestamp> <timezone>

Implement configuration parser
```

Commit 내용의 예시입니다. 첫 commit에는 parent가 없습니다. 일반적인 후속 commit은 parent가 하나입니다. Merge commit은 여러 parent를 가집니다. Parent 관계는 directed acyclic graph를 구성합니다.

두 commit이 같은 root tree를 가리켜도 parent, 날짜, message 또는 다른 metadata가 달라 ID가 달라질 수 있습니다. Rebase, cherry-pick, amend는 일부 또는 전체 파일 blob이 같더라도 새 commit을 만들 수 있습니다.

## 5. Annotated Tag

```
object <target-object-id>
type commit
tag v1.0.0
tagger Example User <user@example.com> <timestamp> <timezone>

Release version 1.0.0
```

Annotated tag object는 target과 release annotation을 기록하고 signature를 포함할 수 있습니다. `refs/tags` 아래의 reference가 object를 가리킵니다. 반면 lightweight tag는 target을 직접 참조합니다. [Tag](/study/git-tag)를 참고하세요.

## 6. Commit 사이의 Snapshot 재사용

```
Commit C1 -> Root Tree T1
               +-- README.md -> Blob B1
               +-- config.txt -> Blob B2

Commit C2 -> Root Tree T2
               +-- README.md -> Blob B1 (reused)
               +-- config.txt -> Blob B3 (changed)
```

Git은 논리적으로 전체 snapshot을 기록하면서 동일한 object를 재사용합니다. `config.txt`를 바꾸면 새 blob과 수정된 경로의 새 tree object가 생깁니다. 변경하지 않은 blob과 subtree는 재사용할 수 있습니다. 저장된 byte를 유지하는 rename은 tree의 경로만 달라지고 같은 blob을 재사용할 수 있습니다.

Git은 commit을 text patch chain으로 논리적으로 저장하지 않습니다. Snapshot을 비교해 차이를 계산합니다. Physical pack storage는 논리적 model을 바꾸지 않고 관련 object를 delta로 표현할 수 있습니다.

## 7. 앞서 다룬 작업의 Object Model 관점

| 작업 | Object model에서 일어나는 일 |
| --- | --- |
| Branch / tag | Reference 생성 또는 업데이트. Annotated tag는 추가로 object 생성 |
| Add | 필요한 blob 저장 및 index entry 업데이트 |
| Commit | Tree 생성/재사용, commit object 생성, 현재 reference 이동 |
| Merge | Multi-parent commit 생성 가능. Fast-forward에서는 reference만 이동 가능 |
| Rebase / cherry-pick | 변경을 재적용하고 보통 대체하거나 새 commit 생성 |
| Reset | Reference를 이동하고 선택적으로 local 영역 업데이트 |
| Revert | 역변경을 새 commit으로 기록 |
| Reflog | Local reference 이동 기록. Snapshot 이력 자체를 생성하지 않음 |

다음: [Exploring Git Objects](/study/git-exploring-git-objects)에서 이러한 관계를 직접 확인하고 [Object Storage & Compression](/study/git-object-storage-compression)에서 physical representation을 살펴보세요.

**참고 문서:** [gitdatamodel](https://git-scm.com/docs/gitdatamodel), [Pro Git — Git Objects](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects), [git-hash-object](https://git-scm.com/docs/git-hash-object).
