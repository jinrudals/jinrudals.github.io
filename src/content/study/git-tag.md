---
title: Git Tag
date: 2026-12-17
summary: 특정 Git object를 가리키는 tag를 만들고 release에 활용하는 방법을 정리합니다.
tags: [git, version-control]
series: git
part: misc
order: 6
draft: false
---

## 1. Tag란?

Tag는 보통 commit인 특정 Git object를 가리키는 이름 있는 reference입니다. Release version, milestone, 재현 가능한 build 기준선을 식별할 때 흔히 사용합니다. Branch와 달리 새 commit을 만들 때 tag가 자동으로 앞으로 이동하지는 않습니다.

```
A --- B --- C --- D --- E (main)
            ^          ^
          v1.0.0     v1.1.0
```

`main`이 이동해도 tag는 선택한 object를 계속 가리킵니다.

## 2. Lightweight와 Annotated Tag

| Type | 표현 방식 | 일반적인 용도 |
| --- | --- | --- |
| Lightweight tag | 보통 commit인 object를 직접 가리키는 reference | 임시 또는 단순한 로컬 marker |
| Annotated tag | Target, tagger 정보, 날짜, message가 든 tag object를 가리키는 reference | Version release와 주요 milestone |

```
Lightweight: refs/tags/v1.0.0 -> commit C
Annotated:   refs/tags/v1.1.0 -> tag object -> commit E
```

```bash
git tag checkpoint
# 대안: annotated release tag 생성
git tag -a v1.1.0 -m "Release version 1.1.0"
```

적절히 설정된 signing key를 사용하면 annotated tag에 암호학적 서명을 추가할 수도 있습니다. 서명만으로 release가 테스트를 통과했다고 보장되지는 않습니다. 별도의 검증과 신뢰 정책이 필요합니다.

## 3. Tag 생성, 확인, Publish

```bash
git tag -a v1.0.0 <commit-id> -m "Release version 1.0.0"
git tag --list
git show v1.0.0
git log -1 v1.0.0
```

Target을 지정하지 않으면 `git tag`는 보통 HEAD에 tag를 답니다. Release tag를 만들기 전에 대상 revision, build, test 근거가 맞는지 확인하세요.

```bash
git push origin v1.0.0
```

일반적인 branch push가 tag까지 push한다고 보장되지는 않습니다. 의도한 tag를 명시해 push하세요. `git push --tags`는 모든 로컬 tag를 publish하고, `--follow-tags`는 branch 업데이트와 함께 도달 가능한 annotated tag 중 누락된 것을 publish할 수 있습니다. 한 version만 의도했다면 release tag를 명시적으로 publish하는 편이 낫습니다.

```bash
git fetch origin --tags
git switch --detach v1.0.0
# 또는 maintenance branch 생성:
git switch -c maintenance/1.0 v1.0.0
```

두 `switch` 명령은 대안입니다. Tag를 직접 checkout하면 보통 HEAD가 detached됩니다. 새 commit을 이름 있는 개발 흐름에 포함하려면 branch를 만드세요.

## 4. Tag와 Release

**Annotated tag와 Release는 서로 다른 개념입니다.** Annotated tag는 metadata와 message가 있는 native Git object입니다. Release는 보통 Git tag와 연결된 추가 hosting-platform record로, release note, 다운로드 가능한 artifact, 기타 metadata를 포함할 수 있습니다. Platform 구현에 따라 Release가 lightweight tag나 annotated tag를 사용할 수 있습니다.

| 항목 | Git Tag | Platform Release |
| --- | --- | --- |
| 저장 | Git reference, 선택적으로 tag object 포함 | Tag와 연결된 hosting service metadata |
| 설명 | Annotated tag message | Rich formatting을 포함할 수 있는 release note |
| Artifact | Source revision을 식별하며 arbitrary release asset 모음은 기본 제공하지 않음 | Binary를 첨부하거나 build artifact를 연결할 수 있음 |
| 전송 | Git fetch/push | Platform UI 또는 API. 일반 Git clone으로 전송되지 않음 |

```
검증된 commit -> Git tag v1.0.0
                         |
                         v
                   Platform Release
                   - Release notes
                   - Binary / artifact link
                   - Build provenance
```

## 5. Version 관리와 CI/CD

프로젝트는 Semantic Versioning을 사용해 `v1.2.3` 같은 tag를 만들 수 있지만 Git 자체는 version 순서나 release 의미를 강제하지 않습니다. CI는 승인된 tag를 release trigger로 사용하고, 해당 source commit을 검증한 뒤 version이 지정된 artifact를 publish할 수 있습니다. Tag만으로 release나 deployment 성공이 증명되지는 않습니다.

## 6. 중요 고려 사항

Publish된 release tag는 immutable하게 취급해야 합니다. Tag를 이동하면 clone마다 같은 version을 다른 source revision으로 해석할 수 있습니다. Release 수정이 필요하면 새 version을 만들고 release 정책을 따르는 편이 좋습니다.

Local tag 삭제는 `git tag -d`로 할 수 있지만 remote tag 삭제는 별도 server 업데이트이며 제한될 수 있습니다. Tag를 제거해도 관련 commit이나 platform Release가 자동 삭제되지는 않습니다. 삭제 전에 권한과 downstream consumer를 확인하세요.

관련 문서: [Branch Protection](/study/git-branch-protection), [Commit Convention](/study/git-commit-conventions).

**참고 문서:** [git-tag](https://git-scm.com/docs/git-tag), [Pro Git — Tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging), [Semantic Versioning](https://semver.org/).
