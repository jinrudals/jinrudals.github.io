---
title: Refspec
date: 2026-12-17
summary: Fetch와 push에서 reference를 선택하고 매핑하는 Refspec을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 8
draft: false
---

## 1. Refspec이란?

Refspec은 fetch와 push 같은 작업에서 reference를 선택하거나 매핑하는 방법을 설명합니다. Source reference 또는 object expression과 destination reference를 연결합니다. Revision syntax가 object나 commit 집합을 선택한다면, refspec은 repository 사이의 reference 전송과 업데이트를 설명합니다.

## 2. Reference 이름

| Reference | 의미 |
| --- | --- |
| `refs/heads/main` | 저장된 repository에서 `main`이라는 branch |
| `refs/remotes/origin/main` | `origin`의 `main`을 가리키는 local remote-tracking reference |
| `refs/tags/v1.0.0` | Tag reference |
| `HEAD` | 보통 checkout된 local branch를 가리키는 symbolic reference. Detached 상태에서는 commit을 직접 가리킴 |

```bash
git show-ref
git symbolic-ref HEAD
git ls-remote --heads origin
```

`symbolic-ref` 명령은 HEAD가 branch에 연결된 상태라고 가정합니다. `ls-remote`는 local tracking reference를 업데이트하지 않고 remote reference를 조회합니다.

## 3. 일반 형식

```
[+]<source>:<destination>
```

| 구성 요소 | 의미 |
| --- | --- |
| Source | 선택할 reference 또는 허용된 object expression |
| Destination | 받는 repository에서 업데이트할 reference |
| 선택적 `+` | Git과 server 정책이 허용하는 경우 일반적으로 거부되는 강제 업데이트를 허용 |

전송 방향에 따라 source와 destination의 의미가 달라집니다. Fetch는 remote에서 읽어 local reference를 기록합니다. Push는 local repository에서 읽어 remote reference 업데이트를 요청합니다. Wildcard mapping은 pattern의 양쪽에 `*` 하나씩 사용합니다.

## 4. Fetch Refspec

```
Remote repository (origin)       Local repository
refs/heads/main         ------> refs/remotes/origin/main
refs/heads/feature      ------> refs/remotes/origin/feature
```

일반 clone은 보통 다음 mapping을 설정합니다.

```
[remote "origin"]
    fetch = +refs/heads/*:refs/remotes/origin/*
```

```bash
git config --get-all remote.origin.fetch
git fetch origin
```

일치하는 각 remote branch 이름을 local remote-tracking namespace의 대응 경로에 매핑합니다. 앞의 plus는 remote branch가 되감겼을 때도 tracking할 수 있게 합니다. 이것만으로 local `main`이나 Working file이 이동하지는 않습니다.

### 4.1. 특정 Branch Fetch

```bash
git fetch origin refs/heads/main:refs/remotes/origin/main
```

이 명시적 mapping은 `origin`의 `main`을 지정된 tracking reference로 fetch합니다. `git fetch origin main` 같은 명령은 destination을 명시하지 않고 remote branch를 선택합니다. Git은 설정된 tracking mapping을 사용해 적용 가능한 local reference를 계속 업데이트할 수 있습니다. `FETCH_HEAD`에는 이후 작업에서 사용할 fetch 결과가 기록됩니다.

### 4.2. Fetch Mapping 제한

```
[remote "origin"]
    fetch = +refs/heads/release/*:refs/remotes/origin/release/*
```

이 예시는 release branch만 선택합니다. Caret(`^`)으로 시작하는 negative fetch refspec은 positive selection에서 일치하는 source reference를 제외할 수 있으며 destination을 지정하지 않습니다. 기존 설정을 좁히기 전에 확인하세요. 다른 tracking reference가 더 이상 업데이트되지 않을 수 있습니다. Prune은 해당 mapping을 기준으로 stale reference를 제거하며 local 개발 branch를 무차별적으로 삭제하지는 않습니다.

## 5. Push Refspec

```
Local repository                 Remote repository (origin)
refs/heads/feature      ------> refs/heads/feature
```

```bash
git push origin refs/heads/feature:refs/heads/feature
# 흔히 쓰는 축약형:
git push origin feature
```

Local branch를 다른 remote branch 이름으로 publish하려면 source-to-destination mapping을 명시합니다.

```bash
git push origin refs/heads/feature:refs/heads/review/parser
```

이 명령은 local `feature` 끝을 사용해 remote `review/parser`를 업데이트하도록 요청합니다. Local branch 이름을 바꾸지는 않습니다. 일반 branch push에는 fast-forward와 권한 요구 사항이 적용됩니다.

### 5.1. Upstream 설정

```bash
git push -u origin feature
git branch -vv
```

`-u` option은 push가 성공하면 branch의 tracking 정보를 설정합니다. 이후 push와 pull 동작은 tracking 설정, remote configuration, `push.default`에 따라 달라집니다. Upstream 자체는 refspec이 아닙니다.

### 5.2. 삭제와 강제 업데이트

Source가 비어 있고 push destination이 지정되면 해당 remote reference를 삭제합니다. 같은 작업을 더 명확하게 나타내려면 `--delete` option을 사용할 수 있습니다. 이 작업은 공유 상태를 변경하므로 권한이 있고 대상 branch나 tag를 확인한 뒤에만 실행하세요. Plus(`+`)는 강제 업데이트를 요청할 수 있지만 모든 server 정책을 우회하지는 않습니다. 허용된 이력 재작성에는 [Rebase](/study/git-rebase)에서 설명한 lease 보호 push가 일반적인 무조건 force push보다 낫습니다.

## 6. 실전 비교

| 작업 | Source | Destination / 효과 |
| --- | --- | --- |
| `git fetch origin` | 설정에서 선택한 remote branch | 설정된 local tracking reference를 업데이트 |
| `git pull` | Fetch와 통합 | 선택한 upstream을 현재 local branch에 통합 |
| `git push origin feature:review/parser` | Local `feature` | Remote `review/parser` branch를 업데이트 |
| `git push origin v1.0.0` | 모호하지 않은 이름인 경우 local tag | 대응하는 remote tag를 publish |

의도한 refspec과 함께 `git push --dry-run`을 사용하면 push 제안을 확인할 수 있습니다. Dry run이 모든 server-side 규칙의 승인을 보장하지는 않습니다. 공유 reference mapping을 바꾸기 전에 [Branch Protection](/study/git-branch-protection)과 [Configuration](/study/git-configuration)을 검토하세요.

**참고 문서:** [Pro Git — The Refspec](https://git-scm.com/book/en/v2/Git-Internals-The-Refspec), [git-fetch](https://git-scm.com/docs/git-fetch), [git-push](https://git-scm.com/docs/git-push).
