---
title: Cherry-pick
date: 2026-12-17
summary: 선택한 commit의 변경 사항만 다른 branch에 적용하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 2
draft: false
---

## 1. Cherry-pick이란?

Cherry-pick은 선택한 commit이 도입한 변경 사항을 현재 checkout된 branch에 적용하는 작업입니다. 개발 흐름 전체를 통합하는 merge와 달리, source branch 전체를 통합하지 않고 개별 변경 사항을 선택할 수 있습니다.

```
변경 전:
A --- B --- C --- D (main / HEAD)
       \
        E --- F --- G (feature)

F를 main에 cherry-pick한 뒤:
A --- B --- C --- D --- F' (main / HEAD)
       \
        E --- F --- G (feature)
```

이 예시에서 Git은 F가 parent E에 비해 도입한 변경을 파악하고, 현재 상태 D에 적용한 뒤 보통 새 commit F'를 만듭니다. 원래 commit F와 source branch는 그대로 남습니다.

F'의 parent는 E가 아니라 D이므로, 적용된 변경이 같더라도 commit ID는 달라집니다. E와 G가 도입한 변경은 자동으로 포함되지 않으며, 변경을 cherry-pick했다고 F가 `main`의 조상이 되는 것도 아닙니다.

Cherry-pick은 [Rebase](/study/git-rebase)와 마찬가지로 변경 사항을 다시 적용한다는 일반적인 개념을 사용합니다. Rebase는 보통 일련의 commit을 새 base 위에서 재구성하고, cherry-pick은 현재 branch에 적용할 commit을 명시적으로 선택합니다.

## 2. Cherry-pick을 사용하는 이유

- **Bug fix Backport:** main 개발 branch의 특정 수정 사항을 오래된 maintenance 또는 release branch에 적용하되, 최신 feature는 가져오지 않습니다.

- **Hotfix 전파:** 필요한 경우 release branch에서 만든 수정 사항을 다른 개발 또는 release branch에도 적용합니다.

- **독립적인 변경 재사용:** 관련 없는 작업 전체를 통합하지 않고 다른 branch의 유용한 commit을 가져옵니다.

- **Branch 선택 실수 수정:** 잘못된 branch에서 만든 commit을 의도한 branch에 복사합니다. Cherry-pick은 원래 commit을 제거하지 않으며, 원본을 처리하는 것은 별도 작업입니다.

**예시 — Bug fix Backport**

```
A --- B --- C --- D --- E (main)
       \          ^
        R1 --- R2 | (release/1.0)
                  |
                  D: bug fix

D를 backport한 뒤:
A --- B --- C --- D --- E (main)
       \
        R1 --- R2 --- D' (release/1.0)
```

Maintenance branch에는 D가 도입한 수정 사항만 들어오며 C나 E의 변경이 자동으로 포함되지는 않습니다. Release branch를 안정적으로 유지하고 선택한 변경만 적용해야 할 때 유용합니다.

## 3. Cherry-pick 방법

### 3.1. 단일 Commit 적용

적용할 commit을 찾고 변경 사항을 검토한 뒤 destination branch로 전환합니다. Working Tree는 clean한 상태에서 시작하세요.

```bash
git fetch origin
git log --oneline origin/main
git show <commit-id>
git switch release/1.0
git cherry-pick <commit-id>
```

현재 checkout된 branch가 destination입니다. 인자는 source commit을 지정하며 destination branch를 지정하는 것이 아닙니다. Git은 보통 원래 commit의 author 정보와 message를 사용하고 새로운 committer 정보를 기록해 새 commit을 만듭니다. Push하기 전에 결과를 검토하고 테스트하세요.

### 3.2. 여러 Commit 적용

여러 commit ID를 명시적으로 전달할 수 있습니다. 변경 사항이 서로 의존한다면 prerequisite commit부터 의도한 순서대로 적용합니다.

```bash
git cherry-pick <commit-1> <commit-2> <commit-3>
```

연속된 선형 구간이라면 revision range를 사용할 수도 있습니다.

```
A --- B --- C --- D --- E (source)
            [-------]
            C, D, E
```

```bash
git cherry-pick B..E
```

여기서 B와 E는 실제 commit ID 또는 reference를 나타내는 기호입니다. 이 단순한 선형 이력에서 `B..E`는 B를 제외한 C, D, E를 선택합니다. 이력이 선형이 아니라면 revision range가 추가 commit을 선택할 수 있으므로 적용 전에 범위를 확인하세요.

### 3.3. 유용한 Option

<table><tbody><tr><th><p>Option</p></th><th><p>목적</p></th></tr><tr><td><p><code>-x</code></p></td><td><p>Conflict 없이 cherry-pick한 경우 새 commit message에 원래 commit ID를 기록합니다. 공개 branch 사이의 backport를 추적할 때 유용하며 conflict가 생기면 reference를 확인하세요.</p></td></tr><tr><td><p><code>-n</code> / <code>--no-commit</code></p></td><td><p>자동으로 commit을 만들지 않고 Working Tree와 Index에 변경 사항을 적용합니다. Commit 전에 검토·수정하거나 관련 변경을 합칠 수 있습니다.</p></td></tr></tbody></table>

```bash
# 원본 commit reference를 기록하며 backport:
git cherry-pick -x <commit-id>

# 대안: commit을 만들지 않고 변경 사항 적용:
git cherry-pick --no-commit <commit-id>
git diff --staged
git commit -m "Describe the applied change"
```

두 예시는 서로 대안인 작업입니다. 같은 commit을 두 번 적용하지 마세요.

## 4. Cherry-pick Conflict

선택한 commit의 변경을 destination branch에 자동으로 조정할 수 없으면 cherry-pick 중 conflict가 발생할 수 있습니다. 일반적인 parent 하나의 commit에 대해 Git은 source commit과 parent를 비교해 변경 사항을 파악하고, 필요하면 source parent를 base로 하는 three-way 비교를 통해 현재 상태에 적용합니다.

여러 commit을 적용하는 중에는 Rebase와 마찬가지로 여러 번 멈출 수 있습니다.

```bash
git status
# conflict 파일을 해결하고 결과를 검토합니다.
git add <file>
git cherry-pick --continue
```

<table><tbody><tr><th><p>명령</p></th><th><p>목적</p></th></tr><tr><td><p><code>git cherry-pick --continue</code></p></td><td><p>Conflict를 해결하고 stage한 뒤 작업을 계속합니다.</p></td></tr><tr><td><p><code>git cherry-pick --abort</code></p></td><td><p>진행 중인 작업을 취소하고 cherry-pick sequence를 시작하기 전 상태로 돌아갑니다.</p></td></tr><tr><td><p><code>git cherry-pick --skip</code></p></td><td><p>현재 commit을 생략하고 sequence를 계속합니다. 변경 사항을 생략하는 것이 의도된 경우에만 사용합니다.</p></td></tr></tbody></table>

일반적인 cherry-pick conflict에서 ours는 destination의 현재 상태(앞서 성공적으로 적용한 commit 포함), theirs는 선택한 source commit을 뜻합니다. 일반적인 conflict 개념은 [Merge](/study/git-merge)를 참고하세요.

## 5. 중요 고려 사항

### 5.1. Commit 의존성

Commit은 새 API, 설정 field, data structure처럼 앞선 commit의 변경에 의존할 수 있습니다. 원하는 commit만 선택하면 conflict가 발생하거나 변경이 문제없이 적용된 것처럼 보여도 build 또는 동작이 실패할 수 있습니다. 의존성을 검토하고 실제 destination branch를 대상으로 테스트하세요.

### 5.2. 중복 변경과 이력

Cherry-pick은 보통 원래 source commit과 parent 관계를 만들지 않고 새 commit을 생성합니다. 따라서 서로 다른 branch에 같은 변경이 다른 commit ID로 존재할 수 있습니다. 나중에 merge할 때 동일한 변경은 자동으로 조정될 수 있지만, 이후 수정 사항은 여전히 conflict를 일으킬 수 있습니다. 반복적인 cherry-pick은 명확한 branching 및 통합 전략을 대신하지 않습니다.

적절한 경우 `-x`를 사용하고 issue 또는 review reference를 남겨 release branch 사이의 동일한 수정 사항을 추적하세요. 변경이 이미 들어 있다면 cherry-pick이 empty 상태가 될 수 있으므로 skip할지 결정하기 전에 결과를 확인하세요.

### 5.3. Merge Commit Cherry-pick

Merge commit은 parent가 여러 개이므로 어떤 변경을 적용할지 결정하려면 Git에 mainline parent를 명시해야 합니다. `-m` option으로 parent를 번호로 선택합니다(1부터 시작). 잘못된 parent를 선택하면 의도하지 않은 변경이 적용될 수 있으므로 먼저 parent와 원하는 변경을 확인하세요.

### 5.4. Merge, Rebase, Cherry-pick 비교

<table><tbody><tr><th><p>작업</p></th><th><p>주요 목적</p></th><th><p>일반적인 이력 결과</p></th></tr><tr><td><p>Merge</p></td><td><p>개발 흐름 전체를 통합합니다.</p></td><td><p>일반 merge는 source 조상 이력을 보존합니다. Fast-forward 또는 merge commit으로 기록됩니다.</p></td></tr><tr><td><p>Rebase</p></td><td><p>개발 이력을 다른 base 위에 다시 적용합니다.</p></td><td><p>선택된 commit을 새 base 위에서 재구성합니다.</p></td></tr><tr><td><p>Cherry-pick</p></td><td><p>선택한 commit을 현재 branch에 적용합니다.</p></td><td><p>보통 source 이력 전체를 통합하지 않고 새 commit을 만듭니다.</p></td></tr></tbody></table>

**참고 문서:** [git-cherry-pick 문서](https://git-scm.com/docs/git-cherry-pick).
