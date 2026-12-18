---
title: Forking Workflow
date: 2026-12-17
summary: 별도 hosted repository에서 작업하고 upstream에 변경을 제안하는 Forking Workflow를 정리합니다.
tags: [git, version-control]
series: git
part: workflows
order: 5
draft: false
---

## 1. Forking Workflow란?

Forking Workflow는 contributor가 별도 hosted repository(fork)에 변경을 publish하고 원본 repository(upstream)에 통합을 제안하는 협업 model입니다. Upstream을 읽을 수는 있지만 직접 쓸 권한이 없는 contributor에게 특히 유용합니다.

Fork는 hosting platform의 개념이고 clone은 로컬 Git repository를 만드는 작업입니다. 둘 다 같은 commit 이력을 가질 수 있지만 fork는 별도의 remote reference와 접근 제어를 가집니다.

## 2. Repository 구조

```
Original repository (upstream)
    main  <--------------------- PR / MR
      |                              |
      | fetch                        |
      v                              |
Local clone <------ push/fetch ----> Personal fork (origin)
      |
      +-- local feature branch
```

| Repository / Reference | 역할 |
| --- | --- |
| `upstream` | Maintainer가 관리하는 canonical remote |
| `origin` | 이 예시에서 contributor의 fork. Contributor가 쓸 수 있음 |
| Local repository | 편집, commit, 동기화를 위한 작업 공간 |
| PR/MR | Fork branch에서 upstream target branch로 보내는 review 요청 |

`origin`과 `upstream`은 관례적인 remote 이름일 뿐 예약어가 아닙니다. Forking은 repository 소유권과 권한 model을 정하고, 각 repository 안에서 branch를 어떻게 구성하는지는 별도 branching workflow로 정할 수 있습니다.

## 3. 일반적인 Workflow

### 3.1. Fork 생성 및 Clone

Upstream 정책이 허용하면 hosting platform에서 fork를 만듭니다. 원본이 아니라 fork를 clone한 뒤 원본 repository를 별도의 remote로 등록합니다. 아래 URL은 예시 자리 표시자입니다.

```bash
git clone <fork-url>
cd <repository-directory>
git remote add upstream <upstream-url>
git remote -v
git fetch upstream
```

### 3.2. 기여 변경 생성 및 Publish

```bash
git switch -c feature/parser upstream/main
# 변경 사항을 구현하고 stage한 뒤 commit합니다.
git push -u origin feature/parser
```

Fork의 `feature/parser`를 source로, upstream의 `main`을 target으로 PR/MR을 엽니다. Upstream maintainer가 프로젝트 정책에 따라 review하고 변경을 통합합니다. 이후 fork branch에 push하면 보통 열린 요청도 업데이트됩니다.

### 3.3. Fork 최신 상태 유지

```bash
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
```

이 방법은 fork의 local `main`에 독립 commit이 없고 upstream `main`을 그대로 반영한다고 가정합니다. Fast-forward가 실패하면 이력이 갈라진 것이므로 동기화 방법을 선택하기 전에 이력을 확인하세요. 새로운 기여를 준비하기 전에 remote-tracking reference를 업데이트합니다.

### 3.4. 기존 기여 변경

```bash
git fetch upstream
git switch feature/parser
git rebase upstream/main
```

이미 publish한 feature branch를 rebase하면 이력이 다시 작성됩니다. Branch를 공유하는 사람과 먼저 조율하고, 허용되는 상황에서만 적절한 경우 lease로 보호되는 push로 업데이트하세요. 프로젝트가 merge commit을 허용한다면 `upstream/main`을 기여 branch에 merge할 수도 있습니다. [Rebase](/study/git-rebase)를 참고하세요.

## 4. 장점과 Trade-off

| 장점 | Trade-off |
| --- | --- |
| Contributor가 canonical repository의 쓰기 권한 없이 기여할 수 있습니다. | Repository와 remote 동기화가 추가됩니다. |
| Maintainer가 review를 통해 통합을 제어합니다. | Fork가 오래되거나 branch 관리가 중복될 수 있습니다. |
| 기여자마다 독립된 작업 공간이 있습니다. | Repository 간 CI와 권한 경계를 주의해야 합니다. |

## 5. 중요 고려 사항

Fork가 반드시 비공개이거나 격리된 것은 아닙니다. Hosting platform은 visibility를 제한하거나 fork network 안에서 데이터를 공유할 수 있습니다. 조직 정책과 접근 model이 허용하지 않는다면 secret이나 proprietary code를 fork에 넣지 마세요.

Fork에서 제출한 코드는 review를 마치기 전까지 신뢰할 수 없는 것으로 취급합니다. 기여 코드를 실행하는 CI가 해당 코드에 privileged credential, deployment 접근 권한, write token을 노출하지 않도록 하세요. 검증과 권한이 필요한 release 작업을 분리합니다.

Repository 쓰기 권한이 있는 내부 팀은 review 규칙을 적용한 동일 repository 내 feature branch를 더 선호할 수 있습니다. Forking은 오픈 소스나 조직 간 협업에서 유용하지만 PR/MR에 필수는 아닙니다.

관련 문서: [Pull Request / Merge Request](/study/git-pull-request-merge-request), [Branch Protection](/study/git-branch-protection).

**참고 문서:** [GitHub Docs — Forks](https://docs.github.com/en/pull-requests/reference/forks), [Syncing a fork](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/syncing-a-fork), [Atlassian — Forking Workflow](https://www.atlassian.com/git/tutorials/comparing-workflows/forking-workflow).
