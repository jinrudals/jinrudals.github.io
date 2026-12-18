---
title: Revert
date: 2026-12-17
summary: Commit 이력을 유지하면서 기존 변경을 되돌리는 Revert 사용법을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 3
draft: false
---

## 1. Revert란?

Revert는 기존 commit이 도입한 변경을 취소하는 변경 사항을 새 commit으로 기록하는 작업입니다. 원래 commit을 제거하거나 branch를 뒤로 이동시키지는 않습니다.

```
변경 전:
A --- B --- C --- D (main / HEAD)

C를 revert한 뒤:
A --- B --- C --- D --- R (main / HEAD)

R: C가 도입한 변경을 되돌립니다.
```

Git은 C와 parent B의 차이를 확인하고, 현재 프로젝트 상태 D에 반대 변경을 적용하려고 시도합니다. 새 commit R은 그 결과 snapshot을 기록합니다. D에서 추가된 변경은 되돌리기 작업과 양립하는 한 유지됩니다.

예를 들어 B에 `timeout = 10`이 있고 C가 이를 20으로 바꾸었으며, D는 관련 없는 설정을 수정했다고 합시다. C를 revert하면 `timeout`은 10으로 돌아가고 D가 도입한 다른 변경은 유지됩니다.

Revert는 [Cherry-pick](/study/git-cherry-pick)의 반대 개념입니다. Cherry-pick은 선택한 변경을 다시 적용하고, revert는 그 변경의 반대 내용을 적용합니다.

## 2. Revert를 사용하는 이유

- **문제가 있는 변경 취소:** 이후의 독립적인 개발 내용을 버리지 않고 regression을 도입한 commit을 되돌립니다.

- **공유 이력 보존:** 이미 push되었거나 공유 branch에 통합된 변경을 기존 commit ID를 다시 쓰지 않고 수정합니다.

- **추적 가능성 유지:** 원래 구현과 되돌리기로 결정한 사실을 모두 기록합니다.

- **Feature 통합 되돌리기:** 현재 branch에서 feature를 제거해야 할 때 merge로 들어온 내용을 되돌립니다.

공유 branch에서는 보통 branch protection 규칙에 따라 일반적인 fast-forward push 또는 Pull Request로 revert를 publish할 수 있습니다. 대개 force push는 필요하지 않습니다.

## 3. Revert 방법

### 3.1. 단일 Commit Revert

Working Tree를 clean하게 만들고 destination branch를 선택한 뒤 변경을 되돌리기 전에 commit을 확인합니다.

```bash
git switch main
git log --oneline
git show <commit-id>
git revert <commit-id>
```

Git은 보통 새 commit message를 입력할 editor를 엽니다. 원래 commit reference를 남기고 변경을 되돌리는 이유를 설명하세요. 결과 commit을 검토하고 프로젝트를 테스트합니다.

```bash
git show HEAD
```

가장 최근 commit을 되돌리려면 `git revert HEAD`를 사용합니다. HEAD를 삭제하는 것이 아니라 새 commit을 만듭니다.

### 3.2. 여러 Commit Revert

여러 commit을 revert할 수 있습니다. 변경 사항이 서로 의존한다면 최신 의존 변경부터 취소한 뒤 prerequisite를 되돌리는 것이 일반적으로 합리적입니다.

```
A --- B --- C --- D (main)

C와 D를 되돌릴 때:
A --- B --- C --- D --- R_D --- R_C (main)
```

```bash
git revert <commit-D> <commit-C>
```

Git은 보통 선택한 각 commit에 대해 별도의 되돌리기 commit을 만듭니다. 변경들이 서로 독립적이라면 다른 순서도 가능할 수 있습니다.

### 3.3. 유용한 Option

<table><tbody><tr><th><p>Option</p></th><th><p>목적</p></th></tr><tr><td><p><code>--no-edit</code></p></td><td><p>생성되는 revert message를 사용하고 editor는 열지 않습니다.</p></td></tr><tr><td><p><code>-n</code> / <code>--no-commit</code></p></td><td><p>자동으로 commit하지 않고 Working Directory와 Index에 되돌리기 내용을 준비합니다. Commit 전에 관련 변경을 검토하거나 합칠 수 있습니다.</p></td></tr></tbody></table>

```bash
git revert --no-commit <commit-id>
git diff --staged
git commit -m "Revert configuration change"
```

이는 일반적인 revert 명령을 실행한 뒤 같은 commit을 다시 되돌리는 단계가 아니라 대안 작업입니다.

## 4. Revert Conflict

원래 commit 이후에 추가된 변경과 되돌리기 작업이 충돌할 수 있습니다. 예를 들어 B에서 `timeout`을 10으로 설정하고 C에서 20으로, D에서 30으로 변경했다면 D 위에서 C를 revert할 때 개발자가 최종 값을 결정해야 할 수 있습니다. Git은 최신 값 30을 10으로 바꾸는 것이 옳다고 가정할 수 없습니다.

```bash
git status
# conflict 파일을 해결하고 결과를 검토합니다.
git add <file>
git revert --continue
```

<table><tbody><tr><th><p>명령</p></th><th><p>목적</p></th></tr><tr><td><p><code>git revert --continue</code></p></td><td><p>Conflict를 해결하고 stage한 뒤 계속 진행합니다.</p></td></tr><tr><td><p><code>git revert --abort</code></p></td><td><p>진행 중인 되돌리기 sequence를 취소하고 시작 상태로 복원합니다.</p></td></tr><tr><td><p><code>git revert --skip</code></p></td><td><p>현재 되돌리기를 생략하고 선택된 다음 commit이 있으면 계속 처리합니다.</p></td></tr></tbody></table>

일반적인 conflict 원칙은 [Merge](/study/git-merge)를 참고하세요. 양쪽 중 하나를 무조건 선택하지 말고 의도한 반대 변경이 무엇인지 검토해야 합니다.

## 5. 중요 고려 사항

### 5.1. Revert는 과거 Snapshot 전체를 복원하지 않습니다

이력 `A — B — C — D`에서 C를 revert해도 프로젝트가 반드시 B와 완전히 같아지는 것은 아닙니다. 현재 상태를 기준으로 C가 도입한 변경만 되돌리려고 합니다. 다른 변경은 남을 수 있고, conflict는 직접 해결해야 할 수 있습니다.

### 5.2. Commit 의존성

후속 commit이 되돌리려는 commit의 동작에 의존할 수 있습니다. 예를 들어 API 추가를 revert하면 이후 호출자가 필요한 함수를 더 이상 사용할 수 없게 됩니다. 텍스트 변경이 문제없이 되돌아가도 build 실패나 잘못된 동작이 생길 수 있습니다. 의존 변경을 확인하고 테스트를 실행하세요.

### 5.3. Revert를 다시 Revert하기

Revert commit도 일반 commit입니다. 원래 변경을 다시 도입해야 한다면, 변경이 여전히 적용 가능한 경우 되돌리기 commit을 다시 revert해 효과를 복원할 수 있습니다.

```
A --- B --- C --- D --- R --- U (main)
                       |     |
                       |     R을 되돌림 (C의 변경을 다시 도입)
                       C를 되돌림
```

```bash
git revert <revert-commit-id>
```

이 명령은 새 commit을 만들며 이전 revert를 지우지 않습니다. 현재 코드를 검토하고 변경을 다시 도입하는 이유를 설명하세요.

### 5.4. Revert, Reset, Restore 비교

<table><tbody><tr><th><p>작업</p></th><th><p>목적</p></th><th><p>일반적인 효과</p></th></tr><tr><td><p>Revert</p></td><td><p>이력을 유지하면서 commit 변경을 되돌립니다.</p></td><td><p>새로운 되돌리기 commit을 추가합니다.</p></td></tr><tr><td><p>Reset</p></td><td><p>현재 reference를 이동하거나 Index를 초기화합니다.</p></td><td><p>Commit 기반 reset은 branch를 이동하고 로컬 파일 상태를 변경할 수 있습니다.</p></td></tr><tr><td><p>Restore</p></td><td><p>선택한 파일 내용을 복원합니다.</p></td><td><p>Branch를 이동하지 않고 Working Directory 및/또는 Index를 업데이트합니다.</p></td></tr></tbody></table>

자세한 내용은 [Reset](/study/git-reset)과 [Restore](/study/git-restore)를 참고하세요.

## 6. Merge Commit Revert

### 6.1. Mainline Parent 선택

Merge commit은 parent가 여러 개입니다. 일반 commit과 달리, mainline으로 삼을 parent를 먼저 선택하지 않으면 변경을 하나의 parent 기준으로 정의할 수 없습니다.

```
A --- B --- C ----- M --- D (main / HEAD)
       \           /
        E -------- F (feature)

M^1 = C (첫 번째 parent: 원래 main)
M^2 = F (두 번째 parent: feature)
```

일반적인 2-parent merge에서 첫 번째 parent는 merge 수행 시 checkout 상태였던 commit이고, 두 번째 parent는 들어온 branch의 끝입니다. Mainline을 고르기 전에 실제 parent 순서를 확인하세요.

```bash
git show --no-patch --pretty=raw <merge-commit-id>
git revert -m 1 <merge-commit-id>
```

`-m 1`은 반대 변경을 계산할 기준점으로 parent 1을 선택합니다. Git은 해당 parent와 merge 결과 사이의 차이를 되돌려 현재 상태에 적용합니다. Parent 1 자체를 되돌린다는 뜻은 아닙니다. `-m 2`를 선택하면 두 번째 parent 기준으로 다른 되돌리기 내용을 계산합니다.

```
Parent 1 기준으로 M을 revert한 뒤:
A --- B --- C ----- M --- D --- R (main)
       \           /
        E -------- F (feature)

R은 C를 기준으로 M이 도입한 변경을 되돌립니다.
```

### 6.2. Feature를 다시 Merge하면 어떻게 될까요?

**Merge를 revert해도 프로젝트 내용만 바뀌고 commit graph는 바뀌지 않습니다.** 원래 merge M은 그대로 남아 있고 E와 F는 여전히 `main`의 조상입니다. 따라서 Git은 해당 commit들이 이미 통합된 것으로 판단합니다.

```
A --- B --- C ----- M --- D --- R (main)
       \           /
        E -------- F --- G (feature)
```

Feature가 계속 F를 가리킨다면 다시 일반 merge를 시도해도 통합할 것이 없다고 표시됩니다. Feature가 G까지 진행되었다면, Git은 보통 R에서 제거된 변경을 자동으로 복원하지 않고 이미 merge된 commit 이후의 변경을 통합합니다.

### 6.3. Revert한 Feature 다시 도입

원래 feature commit 위에서 개발을 계속했고 feature를 다시 반영할 준비가 되었다면, 일반적인 방법 중 하나는 R을 먼저 되돌린 다음 추가 feature 변경을 merge하는 것입니다. 이렇게 하면 기존에 제거한 내용을 복원하고 이후 작업을 통합합니다.

```bash
git switch main
git revert <revert-commit-R>
git merge feature
```

```
A --- B --- C ----- M --- D --- R --- U --- N (main)
       \           /                       /
        E -------- F --------------------- G (feature)

U: R을 되돌림
N: 추가 feature 변경 통합
```

이전 변경을 복원해도 되고 후속 feature 작업이 원래 문제를 해결한 경우에만 적절합니다. 필요한 경우 review branch에서 작업하고 conflict를 해결한 뒤 통합 전에 테스트하세요. 원래 이력 위에서 수정하지 않고 feature를 독립 commit으로 다시 만들었다면 다른 통합 방법이 더 적절할 수 있습니다.

**참고 문서:** [git-revert 문서](https://git-scm.com/docs/git-revert), [Pro Git — Advanced Merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging).
