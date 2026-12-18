---
title: Git Merge
date: 2026-12-17
summary: Merge 방식과 conflict 해결, 이력에 결과를 기록하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: merge
order: 1
draft: false
---

## 1. Merge란?

Merge는 한 개발 흐름의 변경 사항을 다른 흐름에 통합하는 과정입니다. Git에서는 merge 방식에 따라 commit 이력이나 commit의 내용을 결합합니다. 반드시 새 commit을 만드는 것은 아닙니다.

개발자가 feature branch 작업을 마치고 `main`에 통합하려 한다고 가정해 봅시다. 현재 checkout된 branch가 target이고, `git merge`에 전달하는 branch가 source입니다.

```bash
git switch main
git merge feature
```

Target branch(`main`)가 업데이트됩니다. Merge로 source branch(`feature`)가 이동하거나 삭제되지는 않습니다. 이 명령은 로컬 repository에서 동작합니다. 결과를 공유하려면 별도로 push해야 하며, repository 권한에 따라 제한될 수 있습니다. 다음 예시에서 A, B, C 등은 commit을 나타냅니다.

## 2. Three-way Merge

두 branch의 이력이 갈라졌다면 최신 snapshot만 비교해서는 각 개발자가 무엇을 변경했는지 알 수 없습니다. Git은 보통 다음 세 버전을 사용하는 three-way merge를 수행합니다.

- **Base:** 두 이력의 공통 조상(merge base).

- **Ours:** 현재 target branch의 commit (HEAD).

- **Theirs:** merge할 source branch의 commit.

```
        C (main / HEAD, ours)
       /
A --- B (base)
       \\
        D (feature, theirs)
```

Git은 B에서 C로의 변경과 B에서 D로의 변경을 파악한 뒤 일관된 결과로 결합하려고 시도합니다. 이력이 더 복잡하면 여러 merge base를 고려해야 할 수 있습니다.

**예시 — 같은 파일의 서로 다른 부분 변경**

<table><tbody><tr><th><p>Base (B)</p></th><th><p>Ours (C)</p></th><th><p>Theirs (D)</p></th><th><p>Merge 결과</p></th></tr><tr><td><p>timeout = 10</p><p>retries = 3</p></td><td><p>timeout = 20</p><p>retries = 3</p></td><td><p>timeout = 10</p><p>retries = 5</p></td><td><p>timeout = 20</p><p>retries = 5</p></td></tr></tbody></table>

각 쪽이 파일의 서로 다른 부분을 수정했습니다. 겹치지 않는 텍스트 변경은 보통 Git이 자동으로 결합할 수 있습니다. 텍스트 merge가 성공해도 결과 소프트웨어가 올바르게 동작한다는 보장은 없습니다. 통합된 코드는 계속 review하고 테스트해야 합니다.

## 3. Fast-forward Merge

Target branch의 현재 commit이 source commit의 조상이라면 fast-forward가 가능합니다. 조정해야 할 이력 분기가 없으므로, Git은 target branch reference만 앞으로 이동해 기존 commit을 통합할 수 있습니다.

```
변경 전:
A --- B --- C --- D (feature)
      ^
      main (HEAD)

변경 후:
A --- B --- C --- D (main / HEAD, feature)
```

```bash
git switch main
git merge --ff-only feature
```

새 commit은 만들어지지 않고 기존 commit ID도 그대로 유지됩니다. 이력이 갈라져 있으면 `--ff-only`가 작업을 거부합니다. Source가 이미 target의 조상이라면 새로 통합할 내용이 없습니다.

## 4. Merge Commit

Source와 target의 이력이 갈라졌다면 일반 merge는 merge base를 사용해 변경 사항을 결합합니다. Merge가 성공하면 Git은 보통 두 branch를 병합한 새 merge commit을 기록하며, 이 commit에는 parent가 두 개 있습니다.

```
변경 전:
A --- B --- C (main / HEAD)
       \\
        D --- E (feature)

변경 후:
A --- B --- C ----- M (main / HEAD)
       \\           /
        D -------- E (feature)

M의 parent는 C와 E입니다.
```

```bash
git switch main
git merge feature
```

Merge commit은 결과 프로젝트 snapshot을 담고 두 이력 사이의 관계를 보존합니다. Conflict가 생기면 Git은 merge commit을 만들기 전에 멈춥니다.

**Merge 동작 제어**

<table><tbody><tr><th><p>Option</p></th><th><p>동작</p></th></tr><tr><td><p><code>--ff</code></p></td><td><p>가능하면 fast-forward하고, 불가능하면 merge commit을 생성합니다. 별도 설정이 없을 때 branch merge에서 일반적으로 사용하는 기본 동작입니다.</p></td></tr><tr><td><p><code>--ff-only</code></p></td><td><p>Fast-forward 또는 이미 통합된 이력만 허용하고, 이력이 갈라져 있으면 거부합니다.</p></td></tr><tr><td><p><code>--no-ff</code></p></td><td><p>Fast-forward가 가능해도 merge commit을 만듭니다(이미 최신 상태인 경우 제외). Feature 통합 지점을 명시적으로 남길 수 있습니다.</p></td></tr></tbody></table>

```bash
git merge --no-ff feature
```

## 5. Merge Conflict

텍스트 파일에서 Git은 보통 merge base를 기준으로 내용 영역의 변경을 비교해 결합합니다. 같은 파일을 수정했다고 해서 반드시 conflict가 발생하는 것은 아닙니다. 변경 영역이 겹치지 않으면 결합할 수 있고, 같은 내용으로 수정한 경우도 문제없이 merge될 수 있습니다. Git이 일관된 결과를 자동으로 결정할 수 없을 때, 예를 들어 같은 영역에 서로 호환되지 않는 변경이 있을 때 conflict가 발생합니다. 삭제, 이름 변경, binary file도 conflict의 원인이 될 수 있습니다.

**예시 — 두 branch에서 같은 설정 변경**

<table><tbody><tr><th><p>Base</p></th><th><p>Ours (main)</p></th><th><p>Theirs (feature)</p></th></tr><tr><td><p>timeout = 10</p></td><td><p>timeout = 20</p></td><td><p>timeout = 30</p></td></tr></tbody></table>

일반적인 텍스트 conflict에서 Git은 working file에 conflict marker를 기록합니다.

```
<<<<<<< HEAD
timeout = 20
=======
timeout = 30
>>>>>>> feature
```

첫 번째 영역은 현재 branch의 버전이고 두 번째는 들어오는 branch의 버전입니다. 어느 쪽이 최신인지를 기준으로 고르는 것이 아니라, 의도한 소프트웨어 동작에 따라 올바른 결과를 결정해야 합니다.

### 5.1. Conflict 수동 해결

1. `git status`로 conflict가 난 파일을 확인합니다.

2. 파일을 편집해 원하는 최종 내용을 만들고 모든 conflict marker를 제거합니다.

3. 결과를 검토한 뒤 `git add`로 해결된 파일을 표시합니다(삭제가 의도한 해결 방식이라면 `git rm`을 사용합니다).

4. 모든 conflict를 해결하면 staged 결과를 검토하고, 관련 테스트를 실행한 뒤 merge를 마무리합니다.

```bash
git status
git diff
# config.txt를 편집하고 conflict를 해결합니다.
git add config.txt
git diff --staged
git merge --continue
```

일반적인 pending merge에서 모든 conflict를 해결한 뒤 `git commit`을 실행해도 merge를 완료할 수 있습니다.

### 5.2. Ours 또는 Theirs 선택

Conflict가 난 파일 전체를 한쪽 버전으로 유지하는 것이 올바른 해결이라면 다음 방법을 사용할 수 있습니다. 일반적인 merge에서 ours는 현재 target branch, theirs는 들어오는 source branch를 뜻합니다.

```bash
# 방법 A: 현재 branch 버전을 유지합니다.
git restore --ours -- config.txt

# 또는 방법 B: 들어오는 branch 버전을 유지합니다.
git restore --theirs -- config.txt

# 선택한 결과를 해결된 상태로 표시합니다.
git add config.txt
```

**주의:** 이 옵션은 개별 conflict 영역만이 아니라 conflict 파일의 전체 버전을 선택합니다. 다른 쪽의 유용한 변경 사항을 버릴 수 있으므로 commit 전에 결과를 검토하세요. Rebase 중에는 ours와 theirs의 의미가 반대로 보일 수 있으며, 이는 [Rebase](/study/git-rebase)에서 설명합니다.

### 5.3. 진행 중인 Merge 취소

```bash
git merge --abort
```

진행 중인 일반 merge를 완료하지 않기로 했다면 이 명령을 사용합니다. Git은 merge 전 상태로 되돌리려고 시도합니다. 기존 미커밋 변경은 복구하기 어려울 수 있으므로 clean working tree에서 merge를 시작하세요. 이미 commit된 merge를 되돌리는 작업과 abort는 다릅니다.

## 6. Squash Merge

Squash merge는 source branch의 개별 commit을 target의 조상 이력으로 기록하는 대신, source branch의 변경 사항을 하나의 새로운 일반 commit으로 통합합니다.

```
변경 전:
A --- B --- C (main / HEAD)
       \\
        D --- E --- F (feature)

Squash 후 commit:
A --- B --- C --- S (main / HEAD)
       \\
        D --- E --- F (feature)

S에는 통합된 결과가 들어 있지만 parent는 C 하나뿐입니다.
```

```bash
git switch main
git merge --squash feature
git status
git diff --staged
git commit -m "Implement feature"
```

일반 merge와 달리 `--squash`는 merge한 내용을 working directory와 index에 준비하지만 commit을 만들거나 두 번째 parent를 기록하지 않습니다. 이후 commit은 staged 결과를 parent 하나를 가진 commit으로 기록합니다. Conflict가 생기면 `git commit` 전에 파일을 해결하고 stage해야 합니다.

이 방식은 feature branch에 개발 중간 commit이 많을 때 target 이력을 간결하게 유지할 수 있습니다. 하지만 원래 source commit을 merge된 조상으로 기록하지는 않습니다. Source branch가 유지되는 동안 원래 이력은 그 branch에 남습니다. 수명이 긴 source branch를 반복해서 squash-merge하면 나중에 변경 사항을 통합하기가 복잡해질 수 있습니다.

## 7. 방식 비교

<table><tbody><tr><th><p>방식</p></th><th><p>새 commit?</p></th><th><p>Source 이력을 조상으로 기록?</p></th><th><p>주요 목적</p></th></tr><tr><td><p>Fast-forward</p></td><td><p>아니요</p></td><td><p>예</p></td><td><p>기존의 선형 이력을 따라 target을 이동합니다.</p></td></tr><tr><td><p>Merge commit</p></td><td><p>예 (보통 parent 2개)</p></td><td><p>예</p></td><td><p>갈라진 개발 이력과 통합 지점을 보존합니다.</p></td></tr><tr><td><p>Squash merge</p></td><td><p>예, git commit 이후 (parent 1개)</p></td><td><p>아니요, squash 작업 자체로는 기록하지 않습니다.</p></td><td><p>Feature 변경 사항을 하나의 논리적인 commit으로 기록합니다.</p></td></tr></tbody></table>

Three-way merge는 Git이 통합 결과를 계산하는 방법을 설명합니다. Fast-forward, merge commit, squash는 통합 결과를 commit 이력에 기록하는 방식을 설명합니다. Merge conflict는 별도의 이력 전략이 아니라 해결이 필요한 상태입니다.

**참고 문서:** [git-merge 문서](https://git-scm.com/docs/git-merge), [git-restore 문서](https://git-scm.com/docs/git-restore).
