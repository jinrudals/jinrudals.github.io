---
title: Rebase
date: 2026-12-17
summary: Rebase로 commit 이력을 새 base 위에 다시 구성하는 방법과 주의점을 정리합니다.
tags: [git, version-control]
series: git
part: advanced-operations
order: 1
draft: false
---

## 1. Rebase란?

Rebase는 일련의 commit을 다른 base commit 위에 다시 적용하는 작업입니다. Merge commit으로 두 개발 흐름을 합치는 대신, 선택된 개발 이력을 새 base 위에서 재구성합니다.

Commit B에서 만들어진 feature branch를 작업하는 동안 `main`이 D까지 진행되었다고 가정해 봅시다.

```
변경 전:
A --- B --- C --- D (main)
       \
        E --- F (feature / HEAD)

feature를 main 위로 rebase한 뒤:
A --- B --- C --- D (main)
                   \
                    E' --- F' (feature / HEAD)
```

개념적으로 Git은 E와 F가 도입한 변경 사항을 파악하고, D에서 시작해 그 변경을 순서대로 다시 적용합니다. E'와 F'는 원래 commit을 다른 위치로 옮긴 것이 아니라 새로 만들어진 commit입니다. Parent reference가 바뀌므로 commit ID도 달라집니다. `main` branch 자체는 이동하지 않습니다.

이 예시는 `main`에 이미 포함된 변경이 없는 단순한 선형 feature 이력을 가정합니다. Git은 중복되거나 비어 있는 commit을 생략할 수 있으며, 일반적인 rebase는 merge commit을 기본적으로 보존하지 않습니다.

## 2. Rebase를 사용하는 이유

Rebase는 독립적으로 개발 중인 branch를 의도한 target branch의 최신 상태로 갱신하면서 결과 이력을 선형으로 유지할 때 흔히 사용합니다.

```
시작 상태:
A --- B --- C --- D (main)
       \
        E --- F (feature)

main을 feature에 merge:
A --- B --- C --- D (main)
       \           \
        E --- F --- M (feature)

feature를 main 위로 rebase:
A --- B --- C --- D (main)
                   \
                    E' --- F' (feature)
```

- **최신 Base에서 작업:** 개발을 계속하거나 review를 요청하기 전에 현재 target branch를 통합합니다.

- **선형 이력 유지:** 비공개 feature branch를 동기화하기 위해서만 생기는 merge commit을 피할 수 있습니다.

- **통합할 변경 준비:** 갱신된 target을 기준으로 feature commit을 더 쉽게 review할 수 있으며, target이 다시 진행되지 않았다면 fast-forward merge도 가능합니다.

항상 merge보다 rebase가 나은 것은 아닙니다. Merge는 기존 commit ID를 보존하고 이력이 합쳐진 방식을 기록합니다. Rebase는 이력을 재구성합니다. 어느 쪽을 선택할지는 commit 공유 여부와 팀의 branch 전략에 따라 달라집니다.

## 3. Rebase 방법

Working Tree를 clean하게 만들고 다시 적용할 commit이 있는 branch로 전환합니다. 일반적인 사용법에서 `rebase`의 인자는 덮어쓸 branch가 아니라 upstream/base를 지정합니다.

```bash
git switch feature
git fetch origin
git rebase origin/main
```

이 예시에서 fetch는 로컬 repository의 `origin/main`을 갱신하고, 이후 rebase가 feature branch에서 선택한 commit을 그 reference 위에 다시 적용합니다. Remote repository를 변경하지는 않습니다. 결과 이력을 확인하고 관련 테스트를 실행한 뒤 publish하세요.

```bash
git status
git log --oneline --graph --decorate --all
```

Local `main` branch가 이미 최신이면 `git rebase main`도 같은 개념의 작업을 수행하는 방법입니다.

## 4. Rebase Conflict

[Merge](/study/git-merge)에서 설명했듯이, Git이 서로 호환되지 않는 변경을 자동으로 조정할 수 없으면 conflict가 발생합니다. Rebase 중 Git은 선택된 commit을 하나씩 적용합니다. 다시 적용하는 commit마다 별도의 conflict가 생길 수 있으므로 여러 번 멈출 수 있습니다.

```
D --- E' (다시 적용 성공)
       \
        F' (아직 생성되지 않음: F 적용 중 conflict 발생)
```

### 4.1. 해결 후 계속 진행

```bash
git status
# conflict 파일을 편집하고 결과를 검토합니다.
git add <file>
git rebase --continue
```

이후 commit에서 conflict가 다시 생기면 같은 과정을 반복합니다. Git이 commit message를 편집할 editor를 열 수도 있습니다. 일반 merge와 달리 rebase를 마무리하기 위해 별도의 merge commit을 만들지 않습니다.

<table><tbody><tr><th><p>명령</p></th><th><p>목적</p></th></tr><tr><td><p><code>git rebase --continue</code></p></td><td><p>해결한 파일을 stage한 뒤 rebase를 계속합니다.</p></td></tr><tr><td><p><code>git rebase --abort</code></p></td><td><p>진행 중인 rebase를 취소하고 원래 branch 상태로 돌아갑니다.</p></td></tr><tr><td><p><code>git rebase --skip</code></p></td><td><p>현재 다시 적용 중인 commit을 생략하고 진행합니다. 해당 변경이 의도적으로 불필요한 경우에만 사용합니다.</p></td></tr></tbody></table>

### 4.2. Rebase 중 Ours와 Theirs

일반 merge에서 ours는 checkout된 target branch, theirs는 들어오는 branch를 가리킵니다. 일반적인 rebase conflict에서는 ours가 새 base와 그 위에 이미 다시 적용된 commit을 가리키고, theirs는 현재 다시 적용 중인 원래 commit을 가리킵니다. 그래서 feature 개발자 관점에서는 label의 의미가 반대로 보일 수 있습니다.

Ours가 항상 원래 feature branch를 뜻한다고 가정하지 말고 실제 내용을 확인하세요. Conflict 파일 전체에서 어느 한쪽을 선택하면 유용한 변경을 버릴 수 있습니다.

## 5. 중요 사항 — 이력 재작성

Commit ID는 parent reference를 포함한 commit 내용과 metadata에서 계산됩니다. Rebase로 대체 commit이 만들어지면 기존 commit을 참조하는 다른 개발자의 이력과 달라질 수 있습니다. 공유 branch나 protected branch를 다시 쓰기 전에는 협의하고 명시적인 허가를 받으세요.

Feature branch를 publish한 적이 없다면 최초 push를 하면 됩니다. 이미 publish했다면 다시 쓴 이력은 fast-forward가 아니라는 이유로 거부될 수 있습니다. 이력을 다시 쓸 권한이 있는 branch라면 remote 상태를 확인하고 협업자와 조율한 뒤, 무조건적인 force push 대신 lease로 보호되는 방식을 사용하세요.

```bash
git push --force-with-lease origin feature
```

Lease는 remote reference가 예상한 값과 일치하지 않으면 업데이트를 거부합니다. 그렇다고 협업 절차를 대신할 수는 없습니다. 일반적인 implicit lease는 로컬 remote-tracking 정보에 의존하며, background fetch가 이 정보를 업데이트할 수도 있습니다. Branch protection과 팀 workflow를 따르세요. 확실하지 않다면 공유 이력을 덮어쓰는 대신 새 branch를 publish하세요.

## 6. Interactive Rebase

Interactive rebase에서는 선택한 commit을 어떻게 다시 적용할지 직접 결정할 수 있습니다. Base 변경뿐 아니라 공유 전에 branch의 기존 이력을 정리할 때도 사용할 수 있습니다.

### 6.1. 수정할 Commit 선택

```bash
git rebase -i HEAD~3
```

단순한 선형 이력에서 `HEAD~3`은 HEAD에서 첫 번째 parent 방향으로 세 단계 뒤의 commit을 base로 선택합니다. 그 뒤의 세 commit이 편집 목록에 포함되고 base 자체는 제외됩니다.

Remote-tracking branch 위에서 feature commit을 정리하려면 다음처럼 할 수도 있습니다.

```bash
git rebase -i origin/main
```

### 6.2. Todo List 이해

Git은 설정된 sequence editor를 엽니다. 단순한 선형 이력에서는 commit이 오래된 것부터 나열되며, 이 순서대로 다시 적용됩니다. 아래 hash는 예시입니다.

```
pick a1b2c3d Add configuration parser
pick b2c3d4e Fix parser validation
pick c3d4e5f Update documentation
```

<table><tbody><tr><th><p>Action</p></th><th><p>목적</p></th></tr><tr><td><p><code>pick</code></p></td><td><p>Commit을 다시 적용합니다.</p></td></tr><tr><td><p><code>reword</code></p></td><td><p>Commit을 다시 적용하고 message를 편집합니다.</p></td></tr><tr><td><p><code>edit</code></p></td><td><p>Commit을 다시 적용한 뒤 멈춰서 내용이나 message를 변경할 수 있게 합니다.</p></td></tr><tr><td><p><code>squash</code></p></td><td><p>이 commit을 바로 앞 commit과 합치고 합쳐진 message를 편집합니다.</p></td></tr><tr><td><p><code>fixup</code></p></td><td><p>이 commit을 바로 앞 commit과 합칩니다. 보통 fixup commit의 message는 버립니다.</p></td></tr><tr><td><p><code>drop</code></p></td><td><p>재구성한 이력에서 commit을 제외합니다.</p></td></tr></tbody></table>

줄의 순서를 바꾸면 다시 적용하는 순서도 달라집니다. 한 commit이 다른 commit에 의존할 수 있으므로 주의하세요. Todo editor를 저장하고 닫으면 작업이 시작됩니다.

### 6.3. 예시 — 관련 Commit 합치기

Validation 수정이 configuration parser feature에 속하므로 같은 논리적 commit에 포함하려고 합니다. Todo list를 다음처럼 바꿉니다.

```
pick  a1b2c3d Add configuration parser
fixup b2c3d4e Fix parser validation
pick  c3d4e5f Update documentation
```

```
변경 전:
B --- E --- F --- G (feature)
      parser fix  docs

변경 후:
B --- H --- G' (feature)
      parser docs
      + fix
```

이제 parser와 수정 사항이 하나의 논리적 commit H로 표현되고 documentation은 분리된 상태로 남습니다. Documentation commit은 parent가 바뀌기 때문에 다시 만들어집니다. 합친 commit message에 두 message의 내용을 모두 반영하려면 `fixup` 대신 `squash`를 사용하세요.

### 6.4. 예시 — 기존 Commit 수정

Todo 항목을 `edit`으로 설정합니다. Git이 멈추면 필요한 변경을 하고 stage한 뒤 현재 commit을 amend하고 계속 진행합니다.

```bash
git add <file>
git commit --amend
git rebase --continue
```

Message만 변경할 때는 `reword`를 사용하세요. Interactive rebase 중 conflict가 생기면 앞에서 설명한 continue, abort, skip 작업을 그대로 적용할 수 있습니다.

이력을 편집한 뒤에는 결과를 확인하고 테스트하세요. Interactive rebase는 안전하게 다시 쓸 수 있는 비공개 branch 또는 개인 소유 branch에서 수행하는 것이 좋습니다.

**참고 문서:** [git-rebase](https://git-scm.com/docs/git-rebase), [git-push](https://git-scm.com/docs/git-push).
