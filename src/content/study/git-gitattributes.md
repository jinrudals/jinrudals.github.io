---
title: .gitattributes
date: 2026-12-17
summary: Path에 attribute를 지정해 Git이 파일을 처리하는 방식을 제어하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 4
draft: false
---

## 1. .gitattributes란?

`.gitattributes` 파일은 경로에 attribute를 연결합니다. 해당 attribute는 파일을 add, checkout, 비교, merge하는 작업에서 Git이 내용을 처리하는 방식을 제어합니다. `.gitignore`와 달리 attribute는 파일의 추적 여부를 결정하지 않습니다.

```
Path pattern -> Attributes -> Git 작업 동작
```

## 2. Attribute Syntax

```
# path-pattern attribute-list
*.txt text
*.sh text eol=lf
*.bat text eol=crlf
*.png binary
```

| Syntax | 의미 |
| --- | --- |
| `attribute` | Attribute를 설정 |
| `-attribute` | Attribute를 해제 |
| `attribute=value` | 특정 값을 할당 |
| `!attribute` | Attribute를 지정되지 않은 상태로 되돌림 |

규칙은 attribute별로 평가됩니다. 같은 단계에서 나중에 일치하는 규칙이 이전 규칙을 덮어쓸 수 있습니다. 중첩된 `.gitattributes`는 상위 규칙을 덮어쓸 수 있고, `.git/info/attributes`는 attribute file 중 가장 높은 우선순위를 가집니다. 사용자 및 system 규칙은 더 낮은 우선순위의 default를 제공할 수 있습니다.

Pattern은 `.gitignore`와 유사하지만 부정 경로 pattern은 허용되지 않고 directory pattern이 하위 내용을 재귀적으로 매칭하지도 않습니다. 하위 전체에는 `dir/**`를 사용하세요.

## 3. Text와 Line Ending

Windows에서는 CRLF, Unix 계열에서는 LF line ending을 흔히 사용합니다. 일관된 정책이 없으면 불필요한 변경이 생기거나 script가 올바르게 동작하지 않을 수 있습니다. Git은 Index에서는 text file을 LF로 normalize하고 Working Tree에 쓸 때 필요한 표현 방식을 선택할 수 있습니다.

```
* text=auto
*.sh text eol=lf
*.py text eol=lf
*.bat text eol=crlf
*.png -text
```

| Attribute | 동작 |
| --- | --- |
| `text=auto` | Git이 normalize할 text file을 감지하도록 함 |
| `text` | 경로를 text로 처리하고 line ending을 normalize |
| `-text` | Text line-ending normalization을 비활성화 |
| `eol=lf` | Normalize된 text의 Working Tree 표현에 LF 사용 |
| `eol=crlf` | Normalize된 text의 Working Tree 표현에 CRLF 사용 |

```
Windows Working Tree (CRLF)
           | git add (text normalization)
           v
Index / committed blob (LF)
           | checkout (eol policy)
           v
Working Tree (LF 또는 CRLF)
```

경로별 attribute를 명시하면 서로 다른 `core.autocrlf` 설정을 가진 개발자 사이에서도 동작을 일관되게 할 수 있습니다. [Configuration](/study/git-configuration)을 참고하세요.

## 4. Binary File, Diff, Merge

| Attribute | 일반적인 목적 |
| --- | --- |
| `-diff` | 해당 경로에 일반 text diff 표시를 막음 |
| `diff=driver` | 별도로 설정된 이름 있는 diff driver 선택 |
| `merge=driver` | 별도로 설정된 이름 있는 merge driver 선택 |
| `binary` | `diff`, `merge`, `text`를 해제하는 내장 macro |
| `filter=driver` | Git LFS 같은 설정된 content transformation 선택 |

```
*.png binary
*.pdf binary
*.psd filter=lfs diff=lfs merge=lfs -text
```

마지막 규칙은 일반적인 Git LFS attribute 예시입니다. Attribute만으로 Git LFS가 설치되거나 custom driver가 설정되지는 않습니다. `git lfs track`과 관련 client 설정을 사용하세요. [Git LFS](/study/git-lfs)를 참고하세요. Binary 처리만으로 conflict 없는 merge가 보장되는 것도 아닙니다.

## 5. 기존 Repository에 Attribute 도입

Attribute file을 추가해도 기존 commit은 다시 작성되지 않습니다. 새 normalization 정책으로 이미 추적 중인 내용을 변경하려면 clean한 상태에서 별도로 검토할 변경으로 진행합니다.

```bash
git status
# .gitattributes를 만들거나 수정합니다.
git add .gitattributes
git add --renormalize .
git diff --staged --stat
git diff --staged
# normalization 변경을 검토한 뒤에만 commit합니다.
```

Normalization은 기능 변경과 분리하세요. 통합 전에 tool과 build script가 선택한 line ending을 허용하는지 확인합니다.

## 6. 확인 및 문제 해결

```bash
git check-attr -a -- scripts/build.sh
git check-attr text eol -- scripts/build.sh
git ls-files --eol -- scripts/build.sh
```

첫 명령들은 실제 적용되는 attribute를 표시하고, `ls-files --eol`은 Index와 Working file의 line ending을 비교하는 데 도움이 됩니다.

## 7. .gitattributes, .gitignore, Configuration 비교

| Mechanism | 목적 |
| --- | --- |
| `.gitignore` | 어떤 untracked 경로를 보통 Git 밖에 둘지 결정 |
| `.gitattributes` | 일치하는 경로를 Git이 처리하는 방식 |
| `git config` | Custom driver 정의를 포함한 repository, 사용자, system 설정 |

공유 경로 규칙은 commit하고 contributor가 설치해야 하는 로컬 tool이나 driver 설정은 문서화하세요. 실행 파일 filter를 활성화하기 전에 검토합니다.

**참고 문서:** [gitattributes](https://git-scm.com/docs/gitattributes), [git-check-attr](https://git-scm.com/docs/git-check-attr).
