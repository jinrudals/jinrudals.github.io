---
title: Submodule
date: 2026-12-17
summary: Parent repository에서 다른 repository의 정확한 commit을 참조하는 Submodule을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 2
draft: false
---

## 1. Submodule이란?

Git submodule은 다른 Git repository를 parent repository(superproject)의 특정 경로에 연결합니다. Superproject는 child의 소스 파일을 복사하는 대신 정확한 child commit ID를 기록합니다.

```
Superproject
  src/
  .gitmodules
  libraries/parser/  -> gitlink -> child commit C2

Child repository:
C1 --- C2 --- C3 (main)
       ^
       기록된 dependency version
```

Child repository는 독립 이력, branch, 접근 제어를 유지합니다. Parent는 mode 160000과 commit ID를 가진 gitlink tree entry를 기록하고 `.gitmodules` 파일에 module의 경로와 repository URL을 정의합니다.

## 2. Submodule을 사용하는 이유

- 여러 프로젝트에서 독립적으로 유지 관리되는 library나 component를 재사용합니다.

- 각 제품 revision이 호환되는 정확한 dependency revision을 고정하도록 합니다.

- 별도 release 주기, 접근 권한, 소유권 경계를 유지합니다.

서로 독립적으로 version 관리되는 여러 repository를 하나의 제품에서 통합해야 할 때 유용합니다. Submodule은 package manager가 아니며 dependency version이나 호환성을 자동으로 해결하지 않습니다.

## 3. Submodule 사용 방법

### 3.1. Module 추가

```bash
git submodule add <library-repository-url> libraries/parser
git status
git diff --staged --submodule
git commit -m "Add parser dependency"
```

```ini
[submodule "libraries/parser"]
    path = libraries/parser
    url = <library-repository-url>
```

예시의 `.gitmodules` 파일은 parent에서 추적합니다. 최초 gitlink는 add 작업에서 checkout한 child commit을 선택합니다. 일반적인 협업 workflow로 parent 변경을 publish하세요.

### 3.2. Submodule이 있는 Repository Clone

```bash
git clone --recurse-submodules <superproject-url>
# 이미 clone한 경우:
git submodule update --init --recursive
```

초기화는 로컬 module 설정을 준비하고 update는 기록된 child commit을 가져와 checkout합니다. Recursive 초기화는 중첩된 submodule도 처리합니다. 일반 clone만 하면 submodule Working Directory가 채워지지 않을 수 있습니다.

### 3.3. 고정된 Version 확인

```bash
git submodule status --recursive
git ls-tree HEAD libraries/parser
git diff --submodule=log
```

Submodule status 앞의 `+`는 checkout된 child revision이 parent의 Index에 기록된 것과 다르다는 뜻입니다. `-`는 초기화되지 않았음을, `U`는 conflict를 나타냅니다. `git -C libraries/parser status`로 child repository를 따로 확인하세요.

### 3.4. 의도적으로 Dependency 업데이트

```bash
git -C libraries/parser fetch origin
git -C libraries/parser switch --detach <approved-child-commit-id>
git add libraries/parser
git diff --staged --submodule=log
git commit -m "Update parser dependency"
```

Parent commit은 새 gitlink를 기록합니다. Child의 최신 branch를 fetch하는 것만으로 parent에 고정된 dependency는 바뀌지 않습니다. `git submodule update --remote`는 고정된 revision 대신 설정된 remote branch의 끝을 선택할 수 있지만, 새 gitlink는 여전히 parent에서 stage하고 commit해야 합니다. 재현 가능한 release에는 승인된 revision을 명시적으로 사용하세요.

### 3.5. Submodule 내부 개발

일반적인 update 절차는 child repository를 detached HEAD로 checkout할 때가 많습니다. Publish할 변경을 만들기 전에 적절한 child branch를 생성하거나 전환하세요.

```bash
git -C libraries/parser switch -c feature/parser-fix
# Child repository 안에서 파일을 수정하고 commit합니다.
git -C libraries/parser push -u origin feature/parser-fix
# Child commit이 publish되고 승인된 뒤:
git add libraries/parser
git commit -m "Use updated parser revision"
```

Child commit을 먼저 publish하고 권한이 있는 사용자들이 계속 접근할 수 있는지 확인하세요. 다른 개발자가 접근할 수 없는 child commit을 가리키는 parent commit은 안정적으로 checkout할 수 없습니다. `git push --recurse-submodules=check`가 publish 여부를 확인하는 데 도움이 될 수 있습니다.

## 4. 동기화와 CI

```bash
git pull --ff-only
git submodule sync --recursive
git submodule update --init --recursive
```

Repository 위치가 바뀌면 `sync`가 `.gitmodules`에서 로컬 submodule URL을 업데이트합니다. 이어지는 update는 child checkout을 parent가 선택한 revision에 맞춥니다. CI는 dependency를 임의의 최신 branch 끝으로 업데이트하지 말고 재귀적으로 초기화해 기록된 commit을 build해야 합니다. 각 필수 repository에 필요한 credential을 설정하고 build 전에 접근을 확인하세요.

## 5. Submodule 제거

Module 제거는 parent repository의 변경입니다. 먼저 child에 미커밋 또는 publish하지 않은 작업이 있는지 확인하고 보존하세요. Clean한 연습 repository에서 다음 일반 제거는 gitlink와 관련 `.gitmodules` 변경을 stage합니다. Commit 전에 결과를 검토하세요.

```bash
git rm -- libraries/parser
git status
git diff --staged
```

Deinitialization은 다른 작업입니다. `git submodule deinit`은 로컬 checkout과 등록 정보를 제거하지만 parent 이력에서 기록된 dependency를 제거하지는 않습니다. 제거 후 Git은 내부 modules directory에 module metadata를 남길 수 있습니다. 보존되지 않은 작업이 그곳에 있다면 수동으로 지우지 마세요.

## 6. 중요 고려 사항

Gitlink conflict는 두 parent 이력이 서로 호환되지 않는 child revision을 선택했음을 뜻합니다. Child repository에서 양쪽 revision을 확인하고 호환되는 revision을 선택하거나 새로 만드세요. 필요하다면 publish한 뒤 parent에서 새 gitlink를 stage하고 원래 merge 또는 rebase를 계속합니다.

중첩, 별도 접근 권한, 사용할 수 없는 child commit, 함께 변경되어야 하는 여러 repository 때문에 Submodule의 복잡성이 커질 수 있습니다. Dependency를 parent 안의 일반 파일로 저장하려면 [Subtree](/study/git-subtree)를 고려하세요.

**참고 문서:** [gitsubmodules](https://git-scm.com/docs/gitsubmodules), [git-submodule](https://git-scm.com/docs/git-submodule), [Pro Git — Submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules).
