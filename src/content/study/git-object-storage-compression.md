---
title: Object Storage & Compression
date: 2026-12-17
summary: Git object의 logical model과 loose object, packfile의 physical storage 차이를 설명합니다.
tags: [git, version-control]
series: git
part: deep-dive
order: 5
draft: false
---

## 1. Logical Object와 Physical Storage

Git은 immutable commit, tree, blob, tag object graph로 전체 snapshot을 논리적으로 저장합니다. Physical object storage는 별개의 문제입니다. Git은 object를 개별 압축하거나 delta 표현을 포함해 packfile로 묶을 수 있습니다.

```
Logical object graph                   Physical storage
Commit -> Tree -> Blob B1       -->   loose object or packed entry
              \-> Blob B2       -->   compressed full object or delta

Object ID와 snapshot의 의미는 그대로 유지됩니다.
```

먼저 [Git Object Model](/study/git-object-model)을 읽으세요. Object가 physical하게 delta로 표현되더라도 commit은 논리적으로 patch가 아닙니다.

## 2. Loose Object

새 object는 loose object로 기록되는 경우가 많습니다. 일반 filesystem object store에서 loose object는 zlib으로 압축하고 object ID를 파일명으로 사용합니다. 처음 두 hexadecimal digit은 directory prefix가 됩니다.

```
SHA-1 object ID:
ce013625030ba8dba906f756967f9e9ca394464a

Loose object path (if stored loose):
.git/objects/ce/013625030ba8dba906f756967f9e9ca394464a
```

압축 전 표현에는 type, payload 길이, NUL separator, payload가 포함됩니다. Object ID는 compressed byte가 아니라 canonical 표현을 기준으로 계산됩니다. Object가 pack에 있거나 다른 object store에서 제공되면 해당 경로에 파일이 없을 수 있습니다.

```bash
git cat-file -t HEAD
git cat-file -s HEAD
git count-objects -vH
```

`cat-file`은 Git의 object lookup layer를 통해 읽으므로 object가 loose인지 packed인지와 관계없이 작동합니다.

## 3. Packfile

Packfile은 여러 object를 compact binary 표현으로 저장합니다. Git은 fetch, clone, push에서 흔히 pack을 사용하며 maintenance 중 local pack을 생성하거나 재구성합니다.

```
.git/objects/pack/
  pack-<id>.pack   # compressed object entries
  pack-<id>.idx    # object lookup index
  ...
```

| 구성 요소 | 목적 |
| --- | --- |
| `.pack` | 전체 압축 entry 및/또는 delta entry 저장 |
| `.idx` | 대응하는 pack 내 위치와 object ID 매핑 |
| Multi-pack index (선택) | 여러 pack에서 효율적인 lookup 지원 |
| Bitmap (선택) | 일부 reachability 및 전송 계산 가속 |

Pack index는 staging index(`.git/index`)와 다릅니다. Pack index는 object lookup을 위한 것이고 staging index는 다음 snapshot을 위해 준비된 경로를 나타냅니다.

## 4. Compression과 Delta Encoding

### 4.1. 동일한 Content — Object 재사용

```
Commit C1 -> Blob X
Commit C2 -> Blob X
Commit C3 -> Blob X
```

저장된 content가 동일하면 반복해서 같은 object ID를 참조할 수 있습니다. 이 deduplication은 logical content-addressed model의 속성이며 packfile delta compression에 의존하지 않습니다.

### 4.2. 비슷한 Content — Delta 표현

```
Blob X = version 1 (full logical contents)
Blob Y = version 2 (full logical contents)

Possible pack representation:
Base object X + delta instructions -> reconstruct Y
```

Delta는 base의 일부 범위를 복사하고 새 byte를 삽입하는 instruction으로 target을 재구성합니다. Pack format은 offset 기반과 object ID 기반 delta reference를 지원합니다. Git은 entry data를 zlib으로도 압축합니다. 선택된 base는 storage 최적화일 뿐 직전 commit의 blob일 필요는 없습니다. 여러 delta가 chain을 구성할 수 있습니다.

| 개념 | 절약하거나 줄이는 대상 |
| --- | --- |
| Object 재사용 | 동일한 canonical content를 별도 object로 저장하지 않음 |
| Compression | Object 또는 delta 표현에 필요한 byte 감소 |
| Delta encoding | 비슷한 object를 base와 재구성 instruction으로 표현 |

Git은 완전한 target object를 재구성하고 ID를 검증할 수 있습니다. Repacking 과정에서 logical object ID나 commit 이력을 바꾸지 않고 다른 delta base나 encoding을 선택할 수 있습니다.

## 5. 실전 실습 — Packing 관찰

Production repository가 아니라 새 임시 repository를 사용하세요. 다음 POSIX shell 명령은 비슷한 text file의 여러 version을 만들어 pack storage가 loose-object storage와 어떻게 달라질 수 있는지 보여 줍니다. 정확한 결과는 Git version, 설정, 데이터, packing heuristic에 따라 달라집니다.

```bash
git init -b main packing-lab
cd packing-lab
git config --local user.name "Lab User"
git config --local user.email "lab@example.com"
git config --local commit.gpgsign false
git config --local gc.auto 0

# Sample text file을 만들고 비슷한 여러 version을 commit합니다.
awk 'BEGIN {for (i=1;i<=5000;i++) printf "record %06d: sample configuration\n", i}' > data.txt
git add data.txt
git commit -m "Initial dataset"
for version in 2 3 4; do
  printf 'revision=%s\n' "$version" >> data.txt
  git add data.txt
  git commit -m "Update dataset to version $version"
done
```

### 5.1. Packing 전 측정

```bash
git count-objects -vH
git rev-parse HEAD
git rev-parse HEAD:data.txt
git cat-file -s HEAD:data.txt
du -sh .git/objects
```

현재 commit ID, blob ID, storage 통계를 기록하세요. `count`는 loose object 개수, `size`는 그 disk 사용량, `in-pack`은 pack 안 object 개수, `packs`는 pack 개수, `size-pack`은 Git이 보고하는 pack storage 크기입니다. Filesystem 측정값과 logical object size는 서로 다른 값입니다.

### 5.2. 도달 가능한 Object Packing

```bash
git repack -ad
git count-objects -vH
du -sh .git/objects
git rev-parse HEAD
git rev-parse HEAD:data.txt
git cat-file -s HEAD:data.txt
```

Repacking은 object를 pack으로 구성하고 상황에 따라 중복 pack 또는 loose copy를 제거합니다. 현재 commit ID, blob ID, logical payload size는 그대로여야 합니다. 고정된 compression ratio를 가정하지 말고 실제 storage를 비교하세요. 이 명령은 연습 repository에서만 실행하세요.

### 5.3. Pack 확인

```bash
for idx in .git/objects/pack/*.idx; do
  git verify-pack -v "$idx"
done
```

Verbose output에는 object ID, type, logical size, packed entry size, offset이 포함됩니다. Delta entry에는 chain depth와 base ID도 표시됩니다. Delta entry의 저장 data size를 완전히 재구성한 blob size와 혼동하지 마세요. 후자는 `cat-file -s`로 확인합니다. 마지막 요약은 delta chain 길이별로 object를 그룹화합니다. Delta 선택은 heuristic이므로 특정 chain이나 절감량이 보장되지 않습니다.

## 6. Reachability, Repacking, Garbage Collection

Git이 고려하는 reference 또는 기타 root로 보호되는 object는 reachable 상태입니다. Branch 이동, tag 삭제, 이력 재작성 직후 이전에 참조되던 object가 바로 제거되지는 않습니다. Reflog entry와 index도 object를 보호할 수 있습니다.

```
Branch / tag -> commit -> tree -> blob
                    |
                    +-> parent commit -> older snapshots

Unreferenced objects may remain in storage
until retention and maintenance allow removal.
```

| 명령 | 목적 |
| --- | --- |
| `git count-objects -vH` | Loose 및 packed storage 통계 보고 |
| `git repack` | Object pack 재구성 |
| `git gc` | Packing과 제거 가능한 정리를 포함한 repository housekeeping |
| `git maintenance` | 지원되는 maintenance 작업 실행 또는 예약 |
| `git fsck` | Object 유효성과 연결성 확인 |

Repacking과 garbage collection은 현재 branch 바깥의 모든 object를 삭제하는 것과 같지 않습니다. Retention 설정, reflog, reference, maintenance 정책이 중요합니다. 특히 다른 process가 쓰는 중인 live shared repository에서는 object를 직접 삭제하거나 aggressive pruning을 피하세요. Recovery의 한계는 [Reflog](/study/git-reflog)를 참고하세요.

## 7. 대규모 Repository에서의 의미

현재 snapshot에서 대용량 파일을 삭제해도 이전 commit에서 도달 가능한 version은 제거되지 않습니다. Binary asset은 format에 따라 압축이나 delta가 잘 되지 않을 수 있습니다. LFS는 선택된 파일 content의 표현 방식을 바꾸고, shallow clone은 ancestry를 제한하며, partial clone은 object 전송을 미루고, sparse checkout은 Working Tree materialization을 제한합니다.

| 문제 | 관련 mechanism |
| --- | --- |
| Version 관리되는 대용량 binary asset | Git LFS 또는 적절한 artifact storage 정책 |
| 짧게 실행되는 CI job에서 과도한 historical ancestry | Shallow Clone |
| 초기 object 전송량이 너무 많음 | Partial Clone |
| Checkout된 파일이 너무 많음 | Sparse Checkout |
| Loose object가 많거나 pack 배치가 비효율적 | Repository maintenance |

각 mechanism은 서로 다른 문제를 해결합니다. Performance를 조사할 때는 object database, Working Tree, LFS cache, submodule storage를 각각 측정하세요. 일반적인 garbage collection으로 모든 repository의 크기가 줄어든다고 보장할 수 없습니다.

관련 문서: [LFS](/study/git-lfs), [Shallow Clone](/study/git-shallow-clone), [Partial Clone](/study/git-partial-clone), [Sparse Checkout](/study/git-sparse-checkout).

**참고 문서:** [Pro Git — Packfiles](https://git-scm.com/book/en/v2/Git-Internals-Packfiles), [gitformat-pack](https://git-scm.com/docs/gitformat-pack), [git-verify-pack](https://git-scm.com/docs/git-verify-pack), [git-gc](https://git-scm.com/docs/git-gc), [git-count-objects](https://git-scm.com/docs/git-count-objects).
