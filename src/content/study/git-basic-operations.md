---
title: Git 기본 작업
date: 2026-12-17
summary: 일상적인 Git 개발 흐름과 repository 점검 명령을 정리합니다.
tags: [git, version-control]
series: git
part: basic-operations
order: 1
draft: false
---

이 글에서는 Git을 사용하는 기본 개발 흐름을 소개합니다. 첫 부분에서는 개발 작업을 수행하는 명령을 설명하고, 두 번째 부분에서는 workflow 전반에서 사용할 수 있는 repository 확인 명령을 다룹니다.

## 1. 기본 개발 Workflow

Clone → Branch 생성 및 전환 → 파일 수정 → 변경 사항 Stage → Commit → Fetch 및 통합 → Push

### 1.1. 초기화

Clone이 무엇을 하는지 이해하기 위해 먼저 로컬 repository를 초기화하고 기존 remote repository에 연결하는 방법을 살펴봅니다. 다음 예시는 remote repository에 `main` branch가 이미 있다고 가정합니다.

**1단계 — 로컬 repository 초기화**

```bash
git init <directory>
cd <directory>
```

Git은 `.git` metadata directory를 만들어 repository를 초기화합니다. 대상 directory에 파일이 이미 있어도 초기화만으로 해당 파일이 추적되지는 않습니다. directory를 지정하지 않으면 현재 directory를 초기화합니다.

**2단계 — Remote Repository 등록**

```bash
git remote add origin <remote-url>
```

이 명령은 remote URL을 `origin`이라는 이름으로 등록합니다. commit을 다운로드하지는 않습니다. `origin`은 관례적인 remote 이름일 뿐 예약어가 아닙니다.

**3단계 — Remote 이력 가져오기**

```bash
git fetch origin
```

Git은 필요한 object를 다운로드하고 `origin/main` 같은 remote-tracking reference를 업데이트합니다. 다운로드한 파일을 checkout하거나 로컬 branch에 통합하지는 않습니다.

**4단계 — Remote Branch를 추적하는 Local Branch 생성**

```bash
git branch --track main origin/main
```

`origin/main`이 가리키는 commit에서 local branch를 만들고 upstream 관계를 설정합니다.

**5단계 — Local Branch로 전환**

```bash
git switch main
```

HEAD가 local `main` branch에 연결되고, Git은 선택한 commit의 파일로 working directory를 구성합니다.

**간편한 방법 — Clone**

```bash
git clone <remote-url> <directory>
cd <directory>
```

일반적인 clone에서는 Git이 로컬 repository를 초기화하고, `origin`을 등록하고, 이력을 가져온 뒤 remote의 default branch를 추적하는 local branch를 만들어 checkout합니다. 앞서 나열한 단계는 clone의 개념적 동작을 설명한 것이며, 실제 구현 순서를 정확히 나타내지는 않습니다.

### 1.2. Branch 사용

파일을 수정하기 전에 현재 commit에서 전용 branch를 만들어 작업을 분리합니다.

**Local Branch 생성**

```bash
git branch feature/example
```

branch reference를 만들지만 해당 branch로 전환하지는 않습니다.

**Branch 전환**

```bash
git switch feature/example
```

HEAD가 대상 branch에 연결됩니다. 새 commit을 만들면 이 branch가 앞으로 이동합니다.

**간편한 방법 — 생성과 전환**

```bash
git switch -c feature/example
# 전통적인 방식:
# git checkout -b feature/example
```

이 명령은 앞의 두 명령 대신 사용합니다. 이미 같은 branch를 만든 뒤 다시 실행하는 명령은 아닙니다.

**`checkout` 대신 `switch`를 쓰는 이유는?** 전통적인 `checkout`은 branch 전환과 파일 복원 등 서로 다른 작업을 모두 처리합니다. Git 2.23에서는 branch 전환용 `switch`와 파일 복원용 `restore`가 추가되어 각 명령의 의도를 더 명확하게 표현할 수 있습니다. `checkout`도 계속 지원됩니다.

### 1.3. 변경 사항 준비

Working Directory에서 프로젝트 파일을 수정합니다. Commit을 만들기 전에 다음 snapshot에 포함할 내용을 명시적으로 준비해야 합니다.

```bash
git add <file>
git add .
```

`git add`는 선택한 파일의 현재 내용을 Staging Area(또는 Index)에 기록합니다. `git add .`는 현재 directory 아래의 변경 사항을 stage하며, 추적 중인 파일의 삭제도 포함합니다. 서로 관련 없는 변경이 함께 있을 때는 주의해서 사용하세요.

```bash
git rm <file>
```

`git rm`은 추적 중인 파일을 Working Directory에서 삭제하고 그 삭제를 stage합니다. Commit해야 삭제가 이력에 기록됩니다.

Working Directory, Staging Area, HEAD의 관계는 [Git의 세 영역](/study/git-three-areas-of-git)을 참고하세요. Ignore 규칙은 [.gitignore](/study/git-gitignore)에서 별도로 다룹니다.

### 1.4. Commit 생성

```bash
git commit -m "Describe the change"
# 설정된 editor를 열려면:
# git commit
```

Git은 Working Directory의 모든 파일이 아니라 Staging Area의 내용으로 commit을 만듭니다. 새 commit에는 snapshot, parent 정보, author와 committer metadata, 변경 목적을 설명하는 commit message가 기록됩니다. HEAD가 branch에 연결된 상태라면 현재 branch가 새 commit으로 이동합니다.

Commit은 push하기 전까지 로컬에만 있습니다. Commit하기 전에 2절의 확인 명령으로 stage된 변경 사항을 검토하세요.

### 1.5. 변경 사항 Fetch 및 통합

작업 중에 다른 개발자가 같은 remote branch에 commit을 push했을 수 있습니다. 기존 공유 branch에 변경 사항을 통합하거나 publish하기 전에 fetch합니다.

```bash
git fetch origin
```

Fetch는 remote에 관한 로컬 정보를 업데이트하지만 현재 local branch나 Working Directory를 변경하지 않습니다.

```bash
git merge --ff-only origin/<target-branch>
```

해당 remote branch를 추적하는 local branch에서 실행하면 fast-forward가 가능하거나 이미 통합된 경우에만 remote 이력을 반영합니다. 이력이 갈라져 있으면 자동으로 merge commit을 만들지 않고 중단합니다. 팀 workflow에 맞는 통합 방법을 선택하세요.

**간편한 방법 — Pull**

```bash
git pull --ff-only
```

Pull은 fetch와 통합을 한 번에 수행합니다. Upstream이 설정되어 있으면 remote와 branch가 자동으로 선택됩니다. `git pull`만 실행했을 때의 통합 방식은 옵션과 설정에 따라 달라집니다. `--ff-only`는 fast-forward 통합만 허용합니다. 아직 remote에 없는 새 local branch라면 최초 push 단계로 진행하세요.

Fast-forward merge, merge commit, conflict는 [Merge](/study/git-merge)에서 설명합니다.

### 1.6. 변경 사항 Publish

```bash
git push origin <local-branch>:<remote-branch>
```

Push는 필요한 Git object를 전송하고 지정한 remote branch를 업데이트하도록 요청합니다. 콜론(`:`)은 source와 destination reference를 구분합니다. 업데이트 권한이 없거나 fast-forward가 아닌 경우 작업이 거부될 수 있습니다.

**최초 Push — Upstream Branch 설정**

```bash
git push -u origin feature/example
```

Push가 성공하면 local `feature/example` branch를 같은 이름의 remote branch로 publish하고 upstream 관계를 설정합니다.

**이후 Push**

```bash
git push
```

Upstream이 설정되어 있고 일반적인 default push 설정을 사용하는 경우 Git은 인자 없이도 destination을 결정할 수 있습니다. Protected branch 변경은 직접 push하는 대신 Pull Request로 제출해야 할 수 있습니다.

---

## 2. Repository 확인

다음 명령은 현재 상태나 기록된 이력을 확인하며 개발 workflow의 어느 단계에서든 사용할 수 있습니다. Commit을 만들거나 branch를 전환하거나 변경 사항을 publish하지 않습니다.

### 2.1. 작업 상태 — `status`

```bash
git status
git status -sb
```

현재 branch, staged 및 unstaged 변경, untracked 파일, 설정된 경우 upstream 상태를 표시합니다. `-sb` 옵션은 branch 정보를 포함해 간결하게 보여 줍니다.

### 2.2. 변경 사항 검토 — `diff`

```bash
git diff
git diff --staged
git diff HEAD
```

- `git diff`: Working Directory와 Staging Area를 비교합니다(추적 중인 파일의 unstaged 변경).

- `git diff --staged`: Staging Area와 HEAD를 비교합니다(다음 commit에 포함할 준비가 된 변경).

- `git diff HEAD`: 추적 중인 파일의 Working Directory 내용과 현재 commit을 비교해 staged 및 unstaged 변경을 모두 보여 줍니다. 기존 commit이 있어야 합니다.

일반적인 `diff` 출력에는 untracked 파일이 포함되지 않습니다.

### 2.3. Commit 이력 확인 — `log`와 `show`

```bash
git log
git log --oneline --graph --decorate --all
git show <commit-id>
```

`git log`는 commit 이력을 나열합니다. 옵션을 함께 사용하면 commit과 reference의 관계를 간결한 graph로 볼 수 있습니다. `git show`는 선택한 commit의 정보를 표시하며 보통 patch도 포함합니다. 인자를 생략하면 HEAD를 표시합니다.

### 2.4. Branch 확인 — `branch`

```bash
git branch
git branch -a
git branch -vv
```

branch 이름을 지정하지 않으면 `git branch`는 local branch를 나열하고 현재 branch를 표시합니다. `-a`는 remote-tracking branch도 포함합니다. `-vv`는 upstream 관계와 로컬에 알려진 reference를 기준으로 한 ahead/behind 정보도 함께 표시합니다.

### 2.5. Remote 확인 — `remote`

```bash
git remote -v
```

설정된 remote 이름과 fetch 및 push URL을 나열합니다. 연결 가능 여부를 확인하기 위해 remote server에 접속하지는 않습니다.
