---
title: Sparse Checkout
date: 2026-12-17
summary: Repository 전체 중 선택한 경로만 Working Tree에 materialize하는 Sparse Checkout을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 6
draft: false
---

## 1. Sparse Checkout이란?

Sparse checkout은 Working Directory에 채워 넣는 추적 경로를 제한합니다. 큰 repository에 component가 많지만 개발자나 job이 일부만 작업할 때 유용합니다.

```
Repository snapshot:
project/
  README.md
  components/
    parser/
    renderer/
    network/
  shared/
  docs/

Sparse Working Tree (parser와 shared 선택):
project/
  README.md
  components/
    parser/
  shared/

선택하지 않은 추적 내용도 repository의 일부입니다.
```

그림은 directory 구조를 단순화했습니다. Cone mode에서는 repository root에 직접 있는 파일과 선택한 directory의 ancestor directory에 있는 파일도 포함됩니다. Sparse checkout은 Working Tree 표현을 바꾸지만 commit snapshot이나 다른 경로를 읽을 권한을 변경하지 않습니다.

## 2. Sparse Checkout을 사용하는 이유

- Monorepo의 관련 없는 component를 채우지 않고 제한된 영역에서 작업합니다.

- Filesystem 사용량과 Working Tree 탐색 비용을 줄입니다.

- Partial clone과 결합해 특정 작업에 필요하지 않은 파일 내용을 다운로드하지 않습니다.

Sparse checkout만으로는 일반적인 clone의 초기 Git object 전송량을 보통 줄이지 않습니다. 주로 materialize된 Working Tree 크기를 줄입니다.

## 3. Sparse Checkout 사용 방법

### 3.1. Sparse Clone으로 시작

```bash
git clone --sparse <repository-url>
cd <repository-directory>
git sparse-checkout set components/parser shared
git sparse-checkout list
```

Sparse clone은 처음에 top-level 파일만 checkout합니다. `set` 명령은 선택된 directory 목록을 교체합니다. 현재 Git은 non-cone mode를 명시하지 않으면 보통 cone mode를 사용합니다.

### 3.2. 기존 Repository에서 활성화

```bash
git sparse-checkout set --cone components/parser shared
```

Sparse checkout을 활성화하고 지정한 directory를 선택합니다. 설정을 바꾸기 전에 `git status`를 확인하고 중요한 로컬 변경을 보존하세요. 수정되었거나 conflict 상태인 경로는 조용히 폐기되지 않고 materialize된 채 남을 수 있습니다.

### 3.3. 선택 범위 확장 또는 변경

```bash
git sparse-checkout add components/network
git sparse-checkout list
# 선택 목록 교체:
git sparse-checkout set components/renderer shared
```

`add`는 현재 선택을 확장하고 `set`은 교체합니다. Merge 같은 작업이 선택 영역 밖의 파일을 임시로 materialize하면 먼저 conflict를 해결하고 로컬 수정 사항을 처리한 뒤 `reapply`로 sparse 상태를 복구합니다.

```bash
git sparse-checkout reapply
```

### 3.4. Working Tree 전체 복원

```bash
git sparse-checkout disable
```

`disable`은 Working Tree를 일반 checkout 상태로 되돌립니다. Repository가 partial이기도 하다면 추가 경로를 채우면서 다운로드가 발생할 수 있습니다.

## 4. Cone Mode와 Non-cone Mode

| Mode | 선택 방식 | 고려 사항 |
| --- | --- | --- |
| Cone (권장) | Directory를 선택하고 내용과 필요한 ancestor-level 파일을 포함합니다. | 규칙이 단순하고 성능이 좋으며 sparse-index 최적화와 호환됩니다. |
| Non-cone | `.gitignore` pattern과 유사한 규칙을 사용합니다. | 임의 경로 매칭은 더 표현력이 있지만 느리거나 다른 명령과 함께 쓸 때 예측하기 어려울 수 있습니다. |

Component 단위 작업에는 일반적으로 cone mode를 권장합니다. 임의의 path pattern이 꼭 필요한 경우에만 non-cone mode를 사용하세요. Sparse pattern이 해당 파일을 untracked 또는 ignored 상태로 만드는 것은 아닙니다.

## 5. Index와 Commit 동작

Git은 보통 Index의 skip-worktree 정보를 사용해 제외된 추적 경로를 materialize하지 않습니다. 선택적인 sparse index는 일부 제외 directory를 간결하게 표현해 Index 크기와 작업 비용을 더 줄일 수 있습니다. 활성화하기 전에 이전 Git client와 외부 도구의 호환성을 확인하세요.

```bash
git sparse-checkout set --cone --sparse-index components/parser shared
git status
```

제외된 파일이 없다고 해서 staged deletion이 자동으로 만들어지지는 않습니다. 일반 commit은 변경되지 않은 제외 경로를 포함해 전체 snapshot을 설명합니다. 일부 명령은 선택 범위 밖의 편집을 제한하거나 conflict 처리를 위해 경로를 임시 materialize할 수 있으므로 결과 Index를 검토하세요.

## 6. Partial Clone과 결합

```bash
git clone --filter=blob:none --sparse <repository-url>
cd <repository-directory>
git sparse-checkout set components/parser shared
```

이 조합은 commit ancestry를 유지하고 많은 blob 다운로드를 미루며 선택한 component 경로만 materialize합니다. Build에는 주요 component 외에도 shared header, script, configuration, transitive dependency가 필요할 수 있습니다. Directory 이름만 보고 선택하지 말고 실제 build input을 기준으로 범위를 정하세요.

## 7. Shallow Clone, Partial Clone, Sparse Checkout 비교

| Mechanism | 제한하는 항목 | 계속 사용할 수 있는 항목 |
| --- | --- | --- |
| Shallow Clone | 다운로드하는 commit ancestry | 최근 snapshot. 과거 이력에는 deepen이 필요합니다. |
| Partial Clone | 처음 다운로드하는 Git object | 선택한 reference의 이력. 누락 object는 필요할 때 가져옵니다. |
| Sparse Checkout | Working Tree에 materialize하는 추적 경로 | Clone option에 따라 repository 이력과 object가 유지됩니다. |

[Shallow Clone](/study/git-shallow-clone)과 [Partial Clone](/study/git-partial-clone)을 참고하세요.

## 8. 중요 고려 사항

Sparse checkout은 access control, 별도 repository, branch, submodule의 대체재가 아닙니다. Repository에는 sparse 선택 밖의 경로도 그대로 포함되어 있고, 권한이 있는 사용자는 보통 선택 범위를 확장할 수 있습니다. 민감한 내용은 적절한 repository 경계와 접근 정책으로 보호하세요.

CI job은 필요한 input을 명시적으로 선택하고 build tool이 sparse layout을 지원하는지 확인해야 합니다. 전체 filesystem tree를 기대하는 도구라면 full Working Tree가 더 안정적일 수 있습니다. 효과를 평가할 때는 로컬 object storage와 Working Tree 크기를 따로 측정하세요.

**참고 문서:** [git-sparse-checkout](https://git-scm.com/docs/git-sparse-checkout), [Sparse checkout technical documentation](https://git-scm.com/docs/sparse-checkout), [git-clone](https://git-scm.com/docs/git-clone).
