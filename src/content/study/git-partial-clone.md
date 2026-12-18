---
title: Partial Clone
date: 2026-12-17
summary: Object filter로 필요한 Git object를 나중에 가져오는 Partial Clone을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 5
draft: false
---

## 1. Partial Clone이란?

Partial clone은 object filter를 지정해 원래 도달 가능한 object 일부를 초기 전송에서 생략하여 만드는 Git repository입니다. 생략된 object가 필요해지면 설정된 promisor remote에서 가져올 수 있습니다.

```
선택한 이력의 일반 Clone:
Commits + Trees + Blobs -> Local object database

Blobless partial clone (초기 filter 전송):
Commits + Trees        -> Local object database
Blobs                  -> 필요할 때 가져옴
```

Commit은 tree를 통해 snapshot을 가리키고, tree는 directory를 설명하며 blob이나 다른 tree를 참조합니다. Partial clone은 그 자체로 shallow commit 이력 boundary를 만들지 않으면서 초기 object 전송량을 줄입니다. 일반 checkout에는 생략된 blob 일부가 곧바로 필요하므로, checkout을 포함한 blobless clone이 blob을 하나도 갖지 않는 repository라는 뜻은 아닙니다.

## 2. Partial Clone을 사용하는 이유

- 이력 기반 분석에 필요한 ancestry는 유지하면서 과거 파일 내용의 초기 다운로드를 피합니다.

- binary file이 많거나 자주 바뀌는 대형·장기 repository의 초기 비용을 줄입니다.

- 지연된 object 가져오기를 sparse checkout과 결합해 개발 또는 build 작업에 필요한 부분만 준비합니다.

나중에 workload가 누락 object를 얼마나 접근하느냐에 따라 이점이 달라집니다. 이력을 넓게 비교하거나 조사하는 명령은 상당한 추가 전송을 유발할 수 있습니다.

## 3. Partial Clone 동작 방식

### 3.1. Object Filter

| Filter | 초기 선택 |
| --- | --- |
| `blob:none` | Filter 전송에서 blob object를 제외하고 commit과 tree는 유지합니다. |
| `blob:limit=1m` | 지정한 크기 이상인 blob을 제외합니다. |
| `tree:0` | Filter 전송에서 tree와 blob을 제외하고 commit을 유지합니다. |

이는 흔한 filter 예시이며 모든 server가 모든 filter를 지원한다고 보장하지 않습니다. 초기 checkout이나 이후 작업에서 생략된 object를 가져올 수 있습니다. Tree filtering은 더 공격적이며 path 기반 명령에서도 tree를 추가로 조회할 수 있습니다.

### 3.2. Promisor Remote

Promisor remote는 filter로 의도적으로 생략한 object를 제공할 것으로 기대되는 설정된 source입니다. Git은 이러한 예상된 누락과 일반적인 repository 손상을 구분합니다. 작업에 누락 object가 필요하면 Git이 필요할 때 fetch할 수 있습니다.

```
명령이 Blob X 필요
      |
      v
Local object database -- 누락 --> Promisor remote
      ^                                |
      +----------- X fetch -------------+
```

## 4. Partial Clone 사용 방법

### 4.1. Blobless Clone

```bash
git clone --filter=blob:none <repository-url>
cd <repository-directory>
git log --oneline -10
```

초기 checkout에서 선택한 revision에 필요한 blob을 가져옵니다. 단순한 이력 탐색은 이미 있는 commit만으로 가능할 수 있지만, 과거 파일을 출력하거나 patch를 만들 때 누락된 blob이 필요할 수 있습니다.

### 4.2. 초기 Checkout 미루기

```bash
git clone --filter=blob:none --no-checkout <repository-url>
cd <repository-directory>
git log --oneline -10
```

Working Tree를 바로 materialize하지 않습니다. 파일을 채우기 전에 적절한 checkout을 선택하거나 sparse checkout을 활성화하세요.

### 4.3. Sparse Checkout과 결합

```bash
git clone --filter=blob:none --sparse <repository-url>
cd <repository-directory>
git sparse-checkout set components/parser shared
```

Filter는 초기 object 전송을 줄이고 sparse checkout은 Working Tree에 필요한 파일을 제한합니다. 기본 cone 규칙에서는 repository root 파일과 선택한 directory의 일부 ancestor directory 파일도 포함됩니다. [Sparse Checkout](/study/git-sparse-checkout)을 참고하세요.

### 4.4. 설정 확인

```bash
git config --get remote.origin.promisor
git config --get remote.origin.partialclonefilter
git count-objects -vH
```

이 명령은 일반적인 promisor 설정과 로컬 object storage를 확인합니다. 설정 값이 없거나 clone 크기가 예상과 다르면 server 지원 여부와 실제 전송 내용을 확인하세요. 지원하지 않는 일부 server는 warning을 표시하고 일반 object를 전송할 수 있습니다.

## 5. 중요 고려 사항

Partial clone에는 적절한 client와 server 지원이 필요합니다. Diff, checkout, blame, merge 등의 작업 중 누락 object를 fetch할 수 있습니다. Offline 또는 네트워크 제한 환경에서는 필요한 object가 로컬에 없을 때 작업이 실패할 수 있습니다. 실제 workload를 테스트하고 필요한 내용을 미리 준비하거나 offline 실행에 충분한 clone을 사용하세요.

Filter 설정을 끄는 것만으로 이전에 생략한 object가 다시 다운로드되지는 않습니다. 독립적으로 완전한 repository가 필요하다면 complete source에서 새로 filter 없이 clone하는 것이 간단한 방법입니다. Partial clone을 backup할 때는 누락 object와 원본 접근을 고려해야 합니다.

Partial clone은 Git object에 적용되며 외부 LFS 내용에는 적용되지 않습니다. LFS와 submodule 전송은 별도로 계획해야 합니다.

## 6. Shallow Clone, Partial Clone, Sparse Checkout 비교

| Mechanism | 제한하는 항목 | 계속 사용할 수 있는 항목 |
| --- | --- | --- |
| Shallow Clone | 다운로드하는 commit ancestry | 최근 snapshot. 과거 이력에는 deepen이 필요합니다. |
| Partial Clone | 처음 다운로드하는 Git object | 선택한 reference의 이력. 누락 object는 필요할 때 가져옵니다. |
| Sparse Checkout | Working Tree에 materialize하는 추적 경로 | Clone option에 따라 repository 이력과 object가 유지됩니다. |

이력 깊이는 [Shallow Clone](/study/git-shallow-clone), Working Directory 경로 선택은 [Sparse Checkout](/study/git-sparse-checkout)을 참고하세요.

**참고 문서:** [Git — Partial Clone design](https://git-scm.com/docs/partial-clone), [git-clone](https://git-scm.com/docs/git-clone), [git-rev-list object filters](https://git-scm.com/docs/git-rev-list).
