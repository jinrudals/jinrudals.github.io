---
title: Subtree
date: 2026-12-17
summary: 다른 repository의 내용을 parent 안의 일반 파일로 통합하는 Subtree 사용법을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 3
draft: false
---

## 1. Subtree란?

Subtree는 다른 repository의 내용을 parent repository의 directory에 일반 추적 파일로 통합합니다. `git subtree` utility는 선택한 directory prefix 아래에서 이력을 가져오고, 업데이트하고, 내보내는 작업을 제공합니다.

```
External library repository
  parser.c
  parser.h
      |
      | git subtree add / pull
      v
Parent repository
  src/
  libraries/parser/
    parser.c
    parser.h
```

Submodule과 달리 parent snapshot에 실제 파일이 들어 있습니다. Clone과 checkout option에 특별한 조건이 없다면 parent를 일반적으로 clone해서 해당 추적 내용을 가져올 수 있습니다. 별도 child checkout은 필요하지 않습니다.

## 2. Subtree를 사용하는 이유

- Parent를 clone하자마자 사용할 수 있어야 하는 dependency를 포함합니다.

- 외부 프로젝트의 특정 directory를 동기화하면서 로컬 변경도 허용합니다.

- 별도 submodule 초기화 절차나 고정된 child repository를 fetch하는 runtime 요구 사항을 피합니다.

대신 parent가 내용 사본을 소유하며 가져온 이력과 동기화 conflict가 누적될 수 있습니다.

## 3. Git Subtree 사용 방법

설치된 Git 배포판에서 `git subtree` utility를 사용할 수 있는지 확인하세요. 예시는 `main` branch가 있는 library repository, clean한 parent Working Tree, 전용 prefix를 가정합니다. 로컬 통합 branch에서 실행하고 결과 commit을 검토하세요.

### 3.1. Dependency 가져오기

```bash
git remote add parser <library-repository-url>
git subtree add --prefix=libraries/parser parser main --squash
```

최초로 가져올 때 prefix가 이미 존재하면 안 됩니다. Utility가 `libraries/parser` 아래에 dependency를 추가하고 통합을 기록합니다. 선택적인 `--squash`는 upstream commit 이력 전체를 imported ancestry로 만드는 대신 요약된 이력을 만듭니다. Import한 파일 내용 자체를 버리는 것은 아닙니다.

### 3.2. 가져온 내용 업데이트

```bash
git subtree pull --prefix=libraries/parser parser main --squash
```

이 명령은 새 upstream version을 prefix에 fetch하고 통합합니다. 필요하면 conflict를 해결하고 dependency 차이를 검토한 뒤 integration test를 실행하고 publish하세요. 통제된 dependency version이 필요하다면 움직이는 branch 대신 검증된 tag나 revision을 선택하세요. Import와 update에서 squash 정책을 일관되게 사용합니다.

### 3.3. 로컬 변경 Export

```bash
git subtree split --prefix=libraries/parser -b parser-export
git log --oneline parser-export
```

Split은 prefix에 집중된 synthetic history를 만들어 그 내용을 repository root에 둡니다. Library repository에 변경을 제안하기 전에 확인하세요. Destination이 기여를 허용한다면 검토한 export를 PR/MR용 전용 branch로 push할 수 있습니다.

```bash
git push parser parser-export:refs/heads/contribution/parser-fix
```

이 예시에는 해당 remote에 contribution branch를 만들 권한이 필요합니다. `git subtree push`는 split과 push를 함께 수행할 수 있습니다. Upstream protected branch에 직접 push하지 마세요.

## 4. 전체 이력과 Squashed Import

| Mode | 효과 | 고려 사항 |
| --- | --- | --- |
| `--squash` 없음 | Upstream 이력을 parent graph에 통합합니다. | 상세한 upstream ancestry를 남기지만 이력이 크고 복잡해질 수 있습니다. |
| `--squash` 사용 | 요약된 이력으로 가져온 변경을 표현합니다. | Import 이력은 단순하지만 parent 안에서 upstream ancestry를 세밀하게 추적하기 어렵습니다. |

Squash import도 Git 이력과 일반 추적 blob을 만듭니다. 가져온 파일 자체가 크다면 repository 크기가 줄어든다는 보장은 없습니다.

## 5. Subtree와 Submodule 비교

| 구분 | Submodule | Subtree |
| --- | --- | --- |
| Parent에 저장되는 내용 | Child commit을 가리키는 gitlink와 `.gitmodules` | 일반 추적 파일 |
| Clone | Child repository를 별도로 초기화 | 일반 checkout으로 파일을 가져옴 |
| Dependency 이력 | 독립된 child repository | 가져온 이력, 선택적으로 요약 |
| 접근 권한 | 필요한 object를 얻으려면 child 접근 권한 필요 | Parent 사용자도 가져온 내용에 접근 가능 |
| Update | 변경된 child commit reference를 stage | Prefix 아래의 변경을 통합 |
| Upstream 기여 | Child repository 안에서 commit 및 push | Prefix 이력을 split 또는 export |

독립적인 repository 경계와 정확한 dependency reference가 중요하면 submodule을 사용하세요. Parent를 self-contained 상태로 clone하는 것이 더 중요하고 dependency 복사가 허용된다면 subtree를 고려하세요.

## 6. 중요 고려 사항

Subtree는 live link가 아니라 사본입니다. 의도적으로 통합하기 전에는 upstream 변경이 반영되지 않습니다. Upstream URL, 가져온 revision, license, 로컬 수정 사항을 기록하세요. 가져온 내용은 parent repository의 접근 권한을 따르므로 import 전에 license와 조직의 권한 정책을 확인해야 합니다.

가능하면 subtree 전용 변경을 관련 없는 parent 변경과 분리하세요. 그래야 export와 update를 검토하기 쉽습니다. 로컬 수정이 upstream 변경과 겹치면 일반 merge에서도 conflict가 발생할 수 있습니다.

관련 문서: [Submodule](/study/git-submodule), [Commit Convention](/study/git-commit-conventions).

**참고 문서:** [git subtree manual (Git project)](https://github.com/git/git/blob/master/contrib/subtree/git-subtree.adoc), [Pro Git — Advanced Merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging).
