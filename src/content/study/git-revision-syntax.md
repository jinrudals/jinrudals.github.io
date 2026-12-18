---
title: Revision Syntax
date: 2026-12-17
summary: Object와 commit을 식별하고 이력 범위를 표현하는 Git Revision Syntax를 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 7
draft: false
---

## 1. Revision Syntax란?

Git revision syntax는 object를 식별하고 commit을 선택하며 commit 집합을 표현하는 표기법입니다. 전체 object ID를 외우는 대신 branch, tag, parent 관계, 이전 reference 값을 사용할 수 있습니다. 명령은 각자의 목적에 따라 revision 인자를 해석합니다. Commit 선택자, commit range, pathspec은 서로 바꿔 쓸 수 없습니다.

## 2. 단일 Revision 식별

| Expression | 의미 |
| --- | --- |
| 전체 또는 유일한 축약 object ID | Hash로 object 식별 |
| `main` | 모호한 이름이 없다고 가정할 때 local branch 끝 |
| `origin/main` | 로컬에 저장된 remote-tracking reference |
| `v1.0.0` | Tag. Commit을 대상으로 하는 명령은 보통 commit으로 해석 |
| `HEAD` / `@` | 현재 checkout된 commit이 있는 경우 해당 commit |
| `refs/heads/main` | 완전한 local branch reference |
| `@{upstream}` / `@{u}` | 현재 branch에 설정된 upstream |

```bash
git show HEAD
git rev-parse --verify main
git rev-parse --verify 'v1.0.0^{commit}'
```

완전한 reference 이름을 쓰면 같은 짧은 이름의 tag와 branch가 충돌하는 문제를 피할 수 있습니다. Remote-tracking reference는 로컬에 마지막으로 기록된 remote 상태를 나타내며 remote의 현재 상태와 다를 수 있습니다.

## 3. Parent와 Ancestor Syntax

```
A --- B --- C ----- M --- D (HEAD / main)
       \           /
        E -------- F (feature)

M^1 = C     M^2 = F
M~1 = C     M~2 = B
```

| Expression | 그림에서 가리키는 결과 |
| --- | --- |
| `HEAD^` 또는 `HEAD~1` | D의 첫 번째 parent인 M |
| `HEAD~2` | 첫 번째 parent 방향으로 두 단계 이동한 C |
| `M^1` | M의 첫 번째 parent인 C |
| `M^2` | M의 두 번째 parent인 F |
| `M~2` | M에서 첫 번째 parent 방향으로 두 단계 이동한 B |
| `HEAD~1^2` | M의 두 번째 parent인 F |

Caret(`^`)은 특정 parent를 선택하고 tilde(`~`)는 첫 번째 parent chain을 지정한 횟수만큼 따라갑니다. `M^2`와 `M~2`는 다릅니다. Merge commit과 [Revert](/study/git-revert)의 `-m` option에서 중요한 차이입니다. 그림의 문자는 실제 object ID나 reference를 나타냅니다.

## 4. Reflog Selector

| Expression | 의미 |
| --- | --- |
| `HEAD@{1}` | 이전에 기록된 HEAD 값 |
| `main@{1}` | 이전에 기록된 main 값 |
| `main@{yesterday}` | Reflog 이력이 남아 있는 범위에서 요청한 과거 시점의 branch 값 |
| `@{-1}` | 이전에 checkout했던 branch 또는 commit |

Reflog selector는 parent 관계가 아니라 로컬 reference 이력을 따릅니다. `HEAD@{1}`과 `HEAD~1`은 전혀 다른 commit일 수 있습니다. [Reflog](/study/git-reflog)를 참고하세요. Brace, caret, 기타 특수 문자를 해석하는 shell에서는 expression을 따옴표로 감싸세요.

## 5. Revision Range

```
           C --- D (main)
          /
A ------- B
          \
           E --- F (feature)
```

Reachability는 시작 commit 자체를 포함해 parent link를 따라 도달 가능한지를 뜻합니다. `git log` 같은 이력 탐색 명령의 range는 도달 가능성을 기준으로 commit 집합을 표현합니다.

| Expression | 그림에서 선택되는 Commit 집합 |
| --- | --- |
| `main..feature` | `feature`에서 도달 가능하지만 `main`에서는 도달 불가능한 E, F |
| `feature..main` | `main`에서 도달 가능하지만 `feature`에서는 도달 불가능한 C, D |
| `main...feature` | 공통 ancestry를 제외하고 어느 한쪽에서 도달 가능한 C, D, E, F |
| `^main feature` | `main..feature`와 같은 commit 집합 선택 |

```bash
git log --oneline main..feature
git log --left-right --oneline main...feature
git merge-base main feature
```

비선형 이력에서 range는 연속된 구간이 아닐 수 있으며 여러 경로의 commit을 포함할 수 있습니다. Cherry-pick 같은 작업에 range를 적용하기 전에 선택된 commit을 확인하세요.

## 6. git diff에서의 Revision Syntax

`git log`와 달리 `git diff`는 보통 commit 집합을 나열하지 않고 두 endpoint를 비교합니다.

| 명령 | 비교 |
| --- | --- |
| `git diff main feature` | `main` snapshot과 `feature` snapshot |
| `git diff main..feature` | `git diff`에서는 같은 endpoint 비교 |
| `git diff main...feature` | `main`과 `feature`의 merge base 대 `feature` |

Triple-dot diff는 비대칭입니다. 인자 순서를 바꾸면 merge base와 비교하는 branch 끝도 달라집니다. Feature branch에서 도입한 변경을 확인할 때 유용합니다.

## 7. Object와 Path Selector

| Expression | 의미 |
| --- | --- |
| `v1.0.0^{}` | Annotated tag를 tag가 아닌 target까지 재귀적으로 peel |
| `HEAD^{tree}` | 현재 commit의 root tree |
| `HEAD:config.txt` | Commit snapshot에서 `config.txt`와 연결된 object |
| `:config.txt` | 존재하는 경우 `config.txt`의 일반 Index entry |

```bash
git show HEAD:config.txt
git show HEAD -- config.txt
git diff HEAD -- config.txt
```

첫 명령은 commit된 파일 내용을 보여 줍니다. 두 번째는 선택 경로에 한정해 commit과 변경 내용을 표시합니다. 세 번째는 해당 경로에 대해 현재 commit과 Working Tree 내용을 비교합니다. Double dash는 revision/option과 경로 인자를 분리해 모호함을 줄입니다.

**참고 문서:** [gitrevisions](https://git-scm.com/docs/gitrevisions), [git-diff](https://git-scm.com/docs/git-diff), [git-rev-parse](https://git-scm.com/docs/git-rev-parse).
