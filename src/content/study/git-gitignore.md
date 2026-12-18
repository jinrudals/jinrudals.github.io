---
title: .gitignore
date: 2026-12-17
summary: Untracked 파일을 Git의 일반 탐색과 stage에서 제외하는 .gitignore 규칙을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 3
draft: false
---

## 1. .gitignore란?

`.gitignore` 파일은 보통 version 관리에서 제외할 untracked 파일을 Git에 알려 주는 경로 pattern을 담습니다. Build output, cache, editor 전용 파일, 로컬 설정 등이 흔한 예입니다. 팀이 같은 규칙을 공유하도록 보통 repository에 commit합니다.

## 2. Pattern Syntax

```
# Build output
/build/
*.log
**/__pycache__/

# 설명용 예시는 유지
local-*.env
!local-example.env

# 내용은 무시하되 placeholder는 유지
artifacts/*
!artifacts/.gitkeep
```

| Pattern | 의미 |
| --- | --- |
| `*.log` | 이 `.gitignore` 아래 어느 단계에서든 `.log`로 끝나는 이름과 일치 |
| `/build/` | 규칙 파일이 있는 directory 바로 아래의 build directory와 일치 |
| `cache/` | 적용 가능한 단계에 있는 `cache` 이름의 directory와 일치 |
| `**/temp/*.txt` | 모든 깊이의 temp directory 바로 아래 `.txt` 파일과 일치 |
| `!example.log` | Parent directory가 제외되지 않았다면 ignore 규칙을 해제 |
| `# comment` | 주석. 처음의 `#` 또는 `!`를 문자 그대로 매칭하려면 escape |

끝에 slash가 있으면 directory만 대상으로 합니다. 중간 또는 처음의 slash는 pattern을 해당 규칙 파일이 있는 directory 기준으로 만듭니다. Git은 regular expression이 아니라 glob과 유사한 방식으로 매칭합니다. 제외된 directory는 Git이 보통 탐색하지 않으므로, parent가 계속 제외된 상태에서는 부정 pattern으로 하위 파일만 다시 포함시킬 수 없습니다.

## 3. Ignore 규칙 위치와 우선순위

| 위치 | 범위 |
| --- | --- |
| `.gitignore` | 공유되는 project 또는 하위 directory 규칙 |
| `.git/info/exclude` | Commit되지 않는 repository 하나의 로컬 규칙 |
| `core.excludesFile` | 보통 editor와 OS artifact에 적용하는 사용자 단위 ignore file |

이 파일 기반 source에서는 project `.gitignore` 규칙이 repository local exclude보다 우선하고, local exclude는 global exclude보다 우선합니다. 같은 우선순위에서는 마지막으로 적용되는 pattern이 이깁니다. 중첩된 `.gitignore`는 상위 directory 규칙을 덮어쓸 수 있습니다. 일부 명령은 더 높은 우선순위의 command-line exclude pattern도 지원합니다.

## 4. 이미 추적 중인 파일은?

**추적 중인 파일을 `.gitignore`에 추가해도 Git의 추적이 중단되지는 않습니다.** Index에 이미 들어 있는 경로의 변경은 계속 감지합니다. 파일을 로컬에 남기면서 다음 snapshot부터 제거하려면 Index에서 제거하도록 stage하고 ignore 규칙과 함께 commit하세요.

```bash
# 먼저 .gitignore에 generated.log를 추가합니다.
git rm --cached -- generated.log
git add .gitignore
git diff --staged
git commit -m "Stop tracking generated log"
```

Directory에는 신중히 고른 경로로 recursive form을 사용하세요. Ignore 규칙 하나를 바꾸려고 Index 전체를 지웠다 다시 추가하지 마세요. 최신 snapshot에서 파일을 제거해도 과거 version은 삭제되지 않습니다. 협업자가 제거 commit을 가져오면 이전에 추적하던 파일이 삭제될 수 있으므로 공유 설정 변경은 조율하세요.

## 5. 문제 해결

```bash
git status --ignored
git check-ignore -v -- build/output.bin
git check-ignore -v --no-index -- generated.log
git ls-files -- generated.log
```

`check-ignore -v`는 어떤 규칙이 적용됐는지 표시합니다. `--no-index`는 이미 추적 중인 경로에 pattern이 어떻게 적용되는지 조사할 때 유용합니다. `git add -f`로 ignored 파일을 의도적으로 stage할 수 있지만 먼저 적절한지 검토하세요.

## 6. 중요 고려 사항

`.gitignore`는 접근 제어도 보안 경계도 아닙니다. Password, API key, credential을 commit하지 마세요. Credential이 이미 commit되었다면 파일을 단순히 ignore하는 것만으로는 부족합니다. 신속히 교체하거나 폐기하고 프로젝트의 사고 대응 절차를 따르세요.

Git은 보통 빈 directory를 추적하지 않습니다. `.gitkeep`은 이름을 정하는 관례일 뿐 Git의 특별한 기능이 아닙니다. 추적 파일이 처리되는 방식을 제어하려면 경로 제외 목적의 ignore가 아니라 [.gitattributes](/study/git-gitattributes)를 사용하세요.

**참고 문서:** [gitignore](https://git-scm.com/docs/gitignore), [git-check-ignore](https://git-scm.com/docs/git-check-ignore).
