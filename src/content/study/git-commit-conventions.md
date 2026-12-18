---
title: Commit Convention
date: 2026-12-17
summary: 일관된 commit 단위와 message 형식으로 변경 의도를 전달하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: collaboration
order: 1
draft: false
---

Commit은 버전 이력의 한 단위입니다. Commit convention은 무엇을 하나의 commit에 담을지, 변경 의도를 어떤 방식으로 전달할지를 정합니다. Git은 특정 message 형식을 강제하지 않으며 팀이 convention을 선택합니다.

## 1. Atomic Commit

Atomic commit은 하나의 일관되고 독립적으로 이해할 수 있는 변경을 나타냅니다. 크기는 파일이나 줄 수가 아니라 목적에 따라 결정합니다. 같은 동작을 구현하고 테스트하는 변경은 하나의 commit에 포함될 수 있습니다.

| 좋지 않은 구성 | Atomic한 구성 |
| --- | --- |
| Parser 변경, 무관한 timeout 수정, 별도 documentation 업데이트를 commit 하나에 함께 넣음 | Parser와 테스트 추가, timeout 수정, documentation 업데이트를 각각 세 commit으로 나눔 |
| Feature가 중간 단계에서 compile되지 않도록 commit을 분리함 | 하나의 일관된 변경 또는 각각 독립적으로 유효한 여러 단계로 나눔 |

Atomic commit은 review, regression 원인 파악, cherry-pick, revert를 쉽게 합니다. 가능하면 보존할 각 commit은 build되고 적용 가능한 검사를 통과해야 합니다. Commit을 작게 만들겠다고 밀접하게 연결된 변경을 억지로 나누지는 마세요.

```bash
git status
git diff
git add --patch
git diff --staged
git commit -m "Validate parser input"
```

관련 없는 hunk를 나눌 때는 interactive staging을 사용하고, 필요한 경우 공개하지 않은 commit은 [Rebase](/study/git-rebase)로 정리합니다. [Cherry-pick](/study/git-cherry-pick)과 [Revert](/study/git-revert)도 참고하세요.

## 2. 전통적인 Commit Message 권장 사항

Tim Pope가 2008년에 제안한 Git commit message 안내는 subject와 body로 구성되는 convention의 영향력 있는 초기 사례입니다. 다음은 실용적인 권장 사항이며 Git이 강제하는 제약은 아닙니다.

- 짧고 명령형인 subject로 의도한 변경을 설명합니다. 가능하면 50자 안팎으로 작성합니다.

- Subject와 body 사이에 빈 줄을 두고, 가능하다면 설명 문장은 72자 안팎으로 줄바꿈합니다.

- Diff를 반복하기보다 변경 동기와 중요한 결과를 body에 설명합니다.

- 프로젝트 정책에 따라 issue reference나 기타 관련 metadata를 포함합니다.

```
Reject invalid parser input

Return a validation error before attempting to decode an
incomplete record. This avoids treating missing fields as
valid configuration.

Refs: APP-123
```

Subject는 `git log --oneline`에서 단독으로 봐도 의미가 있어야 합니다. `update`, `fix stuff`, `changes` 같은 message는 피하세요.

## 3. Angular Commit Convention

Angular 프로젝트는 변경 범주와 영향을 받는 component를 전달하는 구조화된 commit message를 도입했습니다. 이 방식은 이후 machine-readable convention에도 영향을 주었습니다. Angular의 contribution guide에는 프로젝트에서 허용하는 type, scope, body 요구 사항이 정의되어 있으며 모든 프로젝트에 적용되는 보편적 규칙은 아닙니다.

```
<type>(<scope>): <summary>

<body>

<footer>
```

| 일반적인 Type | 의도 |
| --- | --- |
| `feat` | 기능 추가 |
| `fix` | 결함 수정 |
| `docs` | Documentation 변경 |
| `refactor` | 의도한 동작 변경 없이 구현 구조 변경 |
| `perf` | 성능 개선 |
| `test` | Test 변경 |
| `build` / `ci` | Build 또는 integration infrastructure 변경 |

```
fix(parser): reject incomplete records

Validate required fields before decoding to avoid accepting
invalid configuration.

Refs: APP-123
```

Angular 스타일 message 예시입니다. 실제 프로젝트에서는 허용된 scope와 검증 규칙을 따라야 합니다.

## 4. Conventional Commits

Conventional Commits 1.0.0은 Angular와 같은 구조화된 convention에 영향을 받은 별도의 specification입니다. 자동으로 해석할 수 있는 message grammar를 정의하면서 프로젝트가 추가 type을 선택할 수 있도록 합니다.

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

| Message 범주 | 일반적인 SemVer 의미 |
| --- | --- |
| `fix` | 호환되는 bug fix에 대해 PATCH |
| `feat` | 호환되는 기능에 대해 MINOR |
| Breaking change (모든 type 가능) | 호환되지 않는 public API 변경에 대해 MAJOR |
| 기타 type | Specification 자체에는 고유한 version 의미가 없음 |

```
feat(config): support profile inheritance

fix(parser): reject incomplete records

feat(api)!: replace legacy configuration endpoint

BREAKING CHANGE: clients must use the new endpoint.
```

각각 별개의 message 예시입니다. Colon 앞의 느낌표 또는 `BREAKING CHANGE` footer로 breaking change를 표시할 수 있습니다. 일반 specification에서 scope, body, 기타 footer는 선택 사항입니다. Version 자동화에는 release tool과 프로젝트 정책이 따로 필요하며, message만으로 version이 바뀌지는 않습니다.

### 4.1. 팀에서 Convention 적용

허용할 type과 scope, issue reference, 작성 언어, 정책 적용 대상을 합의하세요. 모든 commit에 적용할지 마지막 squash commit에만 적용할지도 정합니다. 빠른 피드백을 위해 로컬에서 검사하고, 강제를 위해 server-side check 또는 CI에서도 검증하세요. Local hook만으로 모든 contributor의 정책 준수를 보장할 수는 없습니다.

Message linter는 문법을 검사할 뿐 commit이 atomic한지, 올바르게 분류했는지, 충분히 설명되었는지는 판단하지 않습니다. 그런 판단은 여전히 reviewer의 몫입니다.

**참고 문서:** [Pro Git — Contributing to a Project (Tim Pope 안내)](https://git-scm.com/book/en/v2/Distributed-Git-Contributing-to-a-Project.html), [Angular commit message guidelines](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md), [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).
