---
title: Shallow Clone
date: 2026-12-17
summary: Shallow Clone이 commit 이력의 범위를 제한하는 방식과 주의점을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 4
draft: false
---

## 1. Shallow Clone이란?

Shallow clone은 처음 다운로드하는 commit 이력이 얼마나 과거까지 이어지는지 제한합니다. Git은 shallow boundary를 기록하고, 해당 경계의 commit object에 parent ID가 남아 있더라도 그 경계를 넘어 parent를 탐색할 수 없는 것으로 취급합니다.

```
Remote 이력:
A --- B --- C --- D --- E (main)

Depth 2로 Shallow Clone:
                  D --- E (main)
                  ^
                  shallow boundary
```

그림은 선형 이력을 가정합니다. Merge가 있다면 depth 값이 전체 commit object 수와 정확히 일치한다고 보장할 수 없습니다. 별도로 Partial Clone filter를 사용하지 않는 한 Git은 포함된 snapshot을 표현하는 데 필요한 object는 가져옵니다.

## 2. Shallow Clone을 사용하는 이유

- 최근 source revision만 필요한 build 또는 test job의 초기 전송량을 줄입니다.

- 단기 CI agent의 로컬 저장 공간과 준비 시간을 줄입니다.

- 작업에 필요하지 않은 수년치 이력을 다운로드하지 않습니다.

Shallow clone은 현재 추적 중인 snapshot 크기를 줄이지 않습니다. 현재 asset이 매우 큰 repository라면 여전히 많은 데이터가 전송될 수 있습니다. Git LFS payload와 submodule 이력에는 별도의 가져오기 규칙이 있습니다.

## 3. Shallow Clone 사용 방법

### 3.1. Depth 제한을 두고 Clone

```bash
git clone --depth 1 --branch main <repository-url>
cd <repository-directory>
git log --oneline
git rev-parse --is-shallow-repository
```

`--depth` option은 `--no-single-branch`를 지정하지 않으면 `--single-branch`도 의미합니다. 이후 기본 fetch는 보통 설정된 branch 선택을 따릅니다. `--branch`로 tag를 선택할 수도 있으며, 이 경우 HEAD는 detached 상태가 됩니다.

### 3.2. 다른 Shallow Boundary 선택

| Option | 목적 |
| --- | --- |
| `--depth N` | 선택한 tip에서부터 이력 깊이를 제한합니다. |
| `--shallow-since=<date>` | 시간 기준을 두고 이력을 요청합니다. |
| `--shallow-exclude=<ref>` | 지정한 reference에서 도달 가능한 ancestry를 제외합니다. |

Server와 Git version이 지원하는 범위에서 이 option들은 shallow boundary를 조절하는 대안입니다. Depth를 날짜 수나 파일 version 개수로 해석하지 마세요.

### 3.3. 이력 확장

```bash
git fetch --deepen=50 origin
# 대안: 선택한 remote tip부터 depth 100을 요청합니다.
git fetch --depth=100 origin
```

`--deepen`은 기존 boundary에서 상대적인 양만큼 확장하고, `--depth`는 fetch한 tip을 기준으로 절대 깊이를 설정합니다. 모든 branch나 tag를 사용할 수 있게 되었다고 가정하지 말고 결과 이력을 확인하세요.

### 3.4. 일반 Repository로 변환

```bash
git fetch --unshallow origin
git rev-parse --is-shallow-repository
```

Source repository에 전체 이력이 있다면 `--unshallow`는 가져온 이력의 shallow 제한을 제거합니다. Single-branch fetch refspec을 자동 확장하거나 별도의 Partial Clone filter를 제거하지는 않습니다. 필요하면 추가 branch나 tag를 명시적으로 fetch하세요.

## 4. CI/CD 고려 사항

| 작업 | Shallow Clone 적합성 |
| --- | --- |
| 지정한 revision build 또는 unit test | 필요한 input이 모두 있으면 대체로 적합 |
| Target 기준 PR/MR 변경 분석 | 후보와 target 이력 및 merge base가 모두 필요할 수 있음 |
| `git describe`를 이용한 version 계산 | 더 오래된 commit과 tag가 필요할 수 있음 |
| Changelog, blame, bisect, 과거 이력 분석 | 대체로 더 많은 이력이 필요 |
| 오래된 branch 사이 merge 또는 rebase | 공통 조상을 찾기 위해 history 확장이 필요할 수 있음 |

예를 들어 변경 파일을 검사하는 PR/MR job은 target branch나 merge base가 로컬에 있다고 가정해서는 안 됩니다. 필요한 reference와 충분한 이력을 fetch하거나 해당 job에는 전체 이력을 checkout하세요. Depth-one checkout은 build 최적화에는 좋을 수 있지만 모든 pipeline의 기본값으로 적절하지 않을 수 있습니다.

## 5. Submodule과 Local Repository

```bash
git clone --depth 1 --recurse-submodules --shallow-submodules <repository-url>
```

`--shallow-submodules` option은 child clone도 shallow하게 요청합니다. Parent와 child repository는 각자 독립적인 이력 boundary를 가집니다. 고정된 child commit을 가져올 수 있는지 확인하세요. Shallow child clone에는 추가 fetch가 필요할 수 있습니다. Local filesystem clone은 local-copy 최적화에서 depth를 무시할 수 있습니다. 관리되는 연습 예시에서는 `file://` 같은 적절한 transport를 사용하세요.

## 6. Shallow Clone, Partial Clone, Sparse Checkout 비교

| Mechanism | 제한하는 항목 | 계속 사용할 수 있는 항목 |
| --- | --- | --- |
| Shallow Clone | 다운로드하는 commit ancestry | 최근 snapshot. 과거 이력에는 deepen이 필요합니다. |
| Partial Clone | 처음 다운로드하는 Git object | 선택한 reference의 이력. 누락 object는 필요할 때 가져옵니다. |
| Sparse Checkout | Working Tree에 materialize하는 추적 경로 | Clone option에 따라 repository 이력과 object가 유지됩니다. |

이 방식들은 서로 다른 차원을 다루며 지원되는 경우 함께 사용할 수 있습니다. [Partial Clone](/study/git-partial-clone)과 [Sparse Checkout](/study/git-sparse-checkout)을 참고하세요.

**참고 문서:** [git-clone](https://git-scm.com/docs/git-clone), [git-fetch](https://git-scm.com/docs/git-fetch).
