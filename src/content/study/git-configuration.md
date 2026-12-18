---
title: Git Configuration
date: 2026-12-17
summary: Git 설정의 scope와 공통 설정을 확인하고 관리하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 5
draft: false
---

## 1. Git Configuration이란?

Git configuration은 identity metadata, 명령 default, remote 정의, 로컬 tool 통합을 제어합니다. 설정은 `user.name`, `remote.origin.url`처럼 section, 선택적 subsection, key 이름을 사용합니다. 모든 설정이 같은 scope에 저장되지는 않습니다.

## 2. Configuration Scope

| Scope | 일반적인 저장 위치 | 목적 |
| --- | --- | --- |
| System (`--system`) | Platform에 따라 다른 system Git configuration | Machine 전체 default |
| Global (`--global`) | `~/.gitconfig` 또는 XDG 사용자 설정 | 현재 사용자 default |
| Local (`--local`) | 보통 `.git/config`인 repository 설정 | Repository 전용 설정 |
| Worktree (`--worktree`) | 활성화된 경우 worktree 전용 설정 | Linked Working Tree에 대한 override |
| Command (`-c`) | 명령 실행 인자 | 한 명령에서만 적용하는 임시 override |

일반적인 단일 값 설정에서는 구체적인 scope가 넓은 scope를 보통 덮어씁니다. 순서는 system, global, local, worktree, command입니다. 일부 key는 여러 값을 가지며 include file은 값을 읽는 위치에 영향을 줍니다. 경로는 OS와 설치 방식에 따라 달라집니다.

## 3. 설정 읽기와 쓰기

```bash
git config --global user.name "Example Developer"
git config --global user.email "developer@example.com"
git config --local user.email "work@example.com"
git config --get user.email
git config --list --show-origin --show-scope
```

예시는 사용자 전체에 적용되는 identity를 설정한 뒤 repository 전용 email을 설정합니다. 이 repository에서 유효한 값은 local 설정입니다. Commit identity는 metadata이지 remote 인증이나 실제 신원의 증명이 아닙니다.

```bash
git config --local --unset user.email
git -c core.pager=cat log --oneline -5
```

Local 값을 해제하면 다른 scope에서 상속한 값이 적용될 수 있습니다. `-c` 예시는 configuration file을 쓰지 않고 한 번의 실행에만 pager를 바꿉니다.

## 4. 자주 쓰는 Configuration

| Key | 목적 / 예시 |
| --- | --- |
| `user.name` / `user.email` | Commit author와 committer identity default |
| `init.defaultBranch` | 새 repository의 초기 branch default (예: `main`) |
| `core.editor` | Commit message와 다른 Git 편집 작업에 사용할 editor |
| `core.autocrlf` | 로컬 text line-ending 변환 정책 |
| `pull.rebase` | 기본 pull 동작에서 merge 대신 rebase를 사용할지 결정 |
| `pull.ff` | Pull의 fast-forward 정책 |
| `push.default` | 명시적 refspec 없는 push에서 업데이트할 대상을 선택 |
| `fetch.prune` | Fetch 중 오래된 remote-tracking reference 제거 |
| `core.excludesFile` | 사용자 단위 ignore pattern |
| `core.hooksPath` | Git hook directory |

```bash
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
git config --local pull.ff only
```

Editor 예시는 VS Code 명령이 PATH에서 사용 가능하다고 가정합니다. Pull 및 push 정책은 팀 workflow에 따라 선택하세요. 이는 예시이지 필수 default가 아닙니다.

## 5. Remote 및 Tracking Configuration

```
[remote "origin"]
    url = https://example.com/team/project.git
    fetch = +refs/heads/*:refs/remotes/origin/*
[branch "main"]
    remote = origin
    merge = refs/heads/main
```

일반적인 clone은 remote를 설정하고 default local branch의 upstream도 보통 지정합니다. Remote URL은 repository를 식별하고 fetch refspec은 reference를 매핑합니다. Branch tracking 설정은 pull 같은 작업에서 사용하는 upstream을 정합니다.

```bash
git remote -v
git branch -vv
git config --get-all remote.origin.fetch
git config --get branch.main.remote
git config --get branch.main.merge
```

Reference mapping의 세부 내용은 [Refspec](/study/git-refspec)을 참고하세요.

## 6. 공유 정책과 로컬 선호 설정

Repository의 local `.git/config`는 보통 project 내용으로 clone되지 않습니다. 공유 경로 규칙에는 commit된 [.gitattributes](/study/git-gitattributes)와 [.gitignore](/study/git-gitignore)를 사용하고, 강제할 수 있는 협업 정책에는 CI와 repository protection을 사용하세요.

인증 credential은 plaintext로 공유 configuration에 저장하지 말고 승인된 credential helper나 SSH key 관리 방식을 사용하세요. Remote URL이나 helper 설정에 민감한 내용이 들어 있을 수 있으므로 configuration 출력을 공유할 때 주의합니다. Certificate verification을 유지하고 신뢰 문제는 승인된 certificate나 관리자 안내에 따라 해결하세요.

## 7. 문제 해결

```bash
git config --show-origin --show-scope --list
git config --get-all core.hooksPath
git help config
```

설정을 바꾸기 전에 실제 적용 값과 그 출처를 확인하세요. Conditional include 규칙을 사용하면 project directory에 따라 identity나 default를 달리 적용할 수 있습니다.

**참고 문서:** [git-config](https://git-scm.com/docs/git-config), [Pro Git — Git Configuration](https://git-scm.com/book/en/v2/Customizing-Git-Git-Configuration).
