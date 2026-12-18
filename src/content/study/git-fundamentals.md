---
title: Git 기초
date: 2026-12-17
summary: Git의 기초 개념과 핵심 원리를 정리합니다.
tags: [git, version-control]
series: git
part: fundamentals
order: 1
draft: false
---

## 1. Git이란?

- **정의:** Git은 파일의 변경 사항을 추적하고 버전 이력을 보존하며, 여러 개발자가 한 프로젝트에서 함께 작업할 수 있게 해 주는 무료 오픈 소스 Distributed Version Control System (DVCS)입니다.

  - Linux kernel 개발을 지원하기 위해 Linus Torvalds가 2005년에 만들었습니다.

  - Linux kernel 커뮤니티가 BitKeeper를 무료로 사용할 수 없게 되자, 대규모 분산 개발에 적합한 대안으로 Git이 개발되었습니다.

  - 최초의 Git commit은 2005년 4월 7일에 만들어졌습니다. [Git의 간략한 역사](https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git)와 [Git 20주년 기념 Linus Torvalds 인터뷰](https://github.blog/open-source/git/git-turns-20-a-qa-with-linus-torvalds/)를 참고하세요.

- **이름의 유래:** Git은 공식적인 약어가 아닙니다. [README](https://github.com/git/git/blob/master/README.md)에는 여러 가지 농담 섞인 풀이가 나옵니다.

  - 흔한 UNIX 명령과 겹치지 않고 짧고 발음하기 쉬운 이름.

  - “Global Information Tracker” — Git이 잘 동작할 때.

  - “Goddamn idiotic truckload of sh*t” — 문제가 생겼을 때.

- **업계 채택:** Git은 여러 소프트웨어 엔지니어링 분야에서 소스 코드 버전 관리의 사실상 표준입니다.

  - 자동차·임베디드 소프트웨어(ECU 소프트웨어와 firmware), 반도체 개발(RTL과 검증 script), 웹·모바일 애플리케이션, cloud infrastructure와 DevOps, AI/ML 개발 등에 사용됩니다.

  - [2022 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2022/#section-version-control-version-control-systems)에 따르면 응답자 93.87%(71,379명), 전문 개발자 응답자 96.65%(53,374명)가 Git을 사용한다고 답했습니다. SVN은 각각 5.18%, 5.96%였습니다. 복수 선택이 가능했습니다.

  - AI 지원 개발이 늘어나는 가운데, Git은 사람과 AI 도구가 만든 변경 사항을 검토하고 추적하며 통합하는 데에도 여전히 중요합니다.

- **Git과 GitHub, GitLab, Bitbucket의 차이:** Git은 버전 관리 도구 자체이고, GitHub·GitLab·Bitbucket은 Git repository를 호스팅하고 협업 기능을 제공하는 플랫폼입니다.

  - Git은 네트워크가 연결되지 않은 로컬 컴퓨터에서도 이 플랫폼들과 독립적으로 사용할 수 있습니다.

  - 호스팅 플랫폼은 repository 공유, Pull Request/Merge Request, code review, 접근 제어, CI/CD 통합 등의 기능을 추가로 제공합니다.

---

## 2. Git의 주요 특징

- **분산 시스템 (Distributed Architecture)**

  - Centralized Version Control System (CVCS)과 달리, Git은 대부분의 버전 관리 작업에 중앙 서버를 필요로 하지 않습니다. 일반적인 clone에는 프로젝트 파일과 전체 버전 이력이 로컬 repository에 들어 있습니다.

  - 팀에서는 관례에 따라 공유 remote repository를 Single Source of Truth (SSOT)로 지정하는 경우가 많습니다. 하지만 Git 자체가 하나의 중앙 repository를 요구하는 것은 아닙니다.

  - 개발자는 네트워크 연결 없이도 로컬에서 commit을 만들고, 이력을 확인하고, branch를 만들고, 버전을 비교할 수 있습니다.

  - 로컬 commit은 다른 개발자와 자동으로 공유되지 않습니다. push와 fetch 같은 작업을 통해 remote repository와 변경 사항을 명시적으로 주고받습니다.

  - 중앙 서버를 사용할 수 없더라도 개발자는 로컬 작업을 계속하고 연결이 복구된 뒤 변경 사항을 동기화할 수 있습니다.

- **Snapshot 기반 버전 관리**

  - Git은 각 파일의 이력을 독립된 버전으로 다루는 대신, 각 commit을 특정 시점의 추적 대상 프로젝트 전체 snapshot으로 표현합니다.

  - 예를 들어 프로젝트에 A, B, C 세 파일이 있고 B만 바뀌더라도 다음 commit은 변경된 B만이 아니라 A, 업데이트된 B, C를 포함한 프로젝트 전체 상태를 나타냅니다.

  - Git은 모든 commit마다 파일 전체를 물리적으로 복제하지 않습니다. 변경되지 않은 파일 내용은 기존 object를 재사용하므로 snapshot 기반 버전 관리가 효율적입니다.

  - 따라서 각 commit은 일관된 프로젝트 상태를 나타내며, 나중에 확인하거나 다른 버전과 비교하거나 checkout할 수 있습니다. 여러 소스 파일, 설정 파일, build script 사이의 호환성을 유지해야 할 때 특히 유용합니다.

- **가벼운 Branch**

  - Git branch는 commit을 가리키며 이동할 수 있는 reference입니다. branch를 만든다고 프로젝트나 이력 전체를 복사하지 않습니다.

  - branch 생성은 빠르고 추가 저장 공간도 거의 필요하지 않습니다. branch를 전환하면 working directory가 선택한 branch의 상태에 맞게 바뀝니다.

  - 개발자는 main 개발 branch에 바로 영향을 주지 않고 새 기능, bug fix, 실험, release 유지 보수를 위한 독립 branch를 만들 수 있습니다.

  - 작업이 준비되면 merge를 통해 다른 branch에 통합할 수 있습니다. 이 덕분에 branch 기반 개발과 병렬 협업이 현실적으로 가능해집니다.

- **비선형 이력**

  - Git 이력은 단일한 시간순 버전 목록이 아니라 commit의 Directed Acyclic Graph (DAG)로 표현됩니다.

  - 각 commit은 parent commit을 기록합니다. 하나의 parent에서 여러 commit이 만들어질 수 있으므로, 공통 버전에서 개발 흐름이 갈라질 수 있습니다.

  - 서로 독립적으로 진행된 개발 흐름은 나중에 통합할 수 있습니다. Merge commit은 여러 parent를 가질 수 있어 병합된 이력 간의 관계를 보존합니다.

  - 예를 들어 두 개발자가 같은 시작 commit에서 각각 기능 구현과 bug fix를 진행한 뒤, 두 변경을 main branch에 통합할 수 있습니다.

  - 가벼운 branch 덕분에 독립 개발 비용이 낮고, 비선형 이력 덕분에 Git은 개발 흐름이 갈라지고 합쳐지는 과정을 표현할 수 있습니다.

- **데이터 무결성**

  - Git은 파일 내용, directory tree, commit을 포함한 저장 object를 식별할 때 암호화 hash를 사용합니다. 기존 repository 대부분은 SHA-1을 사용하며 Git은 SHA-256 repository도 지원합니다.

  - Commit ID는 프로젝트 tree reference, parent commit, metadata, message 등 commit 내용으로부터 계산됩니다.

  - 일반적인 Git 작업에서 object 내용이 바뀌면 hash도 달라집니다. 이력을 다시 만들면서 과거 commit을 변경하면 parent commit을 참조하는 후속 commit의 ID도 바뀝니다.

  - 이를 통해 Git은 저장 object의 일관성을 확인하고 손상되거나 예상하지 못한 내용 변경을 감지할 수 있습니다. 다만 hash 기반 무결성만으로 작성자를 인증하거나 승인된 이력 변경을 막을 수는 없습니다.

---

## 3. Git의 주요 개념

### 3.1. Repository

Repository는 프로젝트의 commit 이력, object, branch와 tag 같은 reference를 저장하는 곳입니다. 프로젝트는 서로 변경 사항을 주고받는 여러 repository를 가질 수 있습니다.

- **Remote Repository**

  - 다른 repository에서 접근하는 repository로, 보통 Bitbucket 같은 플랫폼에서 호스팅합니다. 공유 remote repository는 팀의 Single Source of Truth 역할을 하는 경우가 많습니다. 중요한 공유 branch 변경은 합의된 review와 승인 절차로 관리해야 합니다. 다른 개발자가 이미 의존하고 있을 수 있으므로 공개된 이력을 가볍게 다시 쓰면 안 됩니다.

- **Local Repository**

  - 개발자의 로컬 컴퓨터에 있는 repository로, 보통 remote를 clone해서 만듭니다. 개발자는 commit, branch 생성, 아직 공개하지 않은 이력 재구성을 독립적으로 수행할 수 있습니다. 명시적으로 push하기 전까지는 remote repository에 영향을 주지 않습니다. 변경 사항을 공유하기 전에는 remote branch의 이력과 팀의 협업 정책을 고려해야 합니다.

- **Forked Repository**

  - Fork는 호스팅 플랫폼에서 기존 repository를 바탕으로 만든 별도의 repository입니다. 특히 기여자가 원본 repository에 branch를 push할 권한이 없는 오픈 소스 프로젝트에서 흔히 사용됩니다. 기여자는 처음에는 원본 프로젝트의 이력을 공유하는 fork에서 독립적으로 작업할 수 있습니다. 원본 repository는 보통 upstream repository라고 부릅니다. 변경 사항은 대개 프로젝트의 review와 권한 규칙에 따라 Pull Request (PR) 또는 Merge Request (MR)로 upstream에 제안합니다. Fork는 호스팅 플랫폼의 개념이지 별도의 Git object type은 아닙니다.

### 3.2. Branch

Branch는 commit을 가리키며 이동할 수 있는 이름 있는 reference입니다. 현재 checkout된 branch에서 새 commit을 만들면 branch가 해당 commit으로 이동합니다. 다음 개념은 remote 플랫폼에서 관리하는 branch와 로컬 repository에서 사용할 수 있는 reference를 구분합니다.

**Remote Repository 관점 (Branch 관리)**

- **Shared / Protected Branch**

  - 여러 개발자가 함께 사용하며 중요한 개발 또는 release 흐름을 나타내는 branch입니다. Protected branch에는 직접 push, force push, 삭제 제한처럼 호스팅 플랫폼에서 설정한 규칙이 적용됩니다. 일반적으로는 직접 push하지 않고 승인된 PR/MR을 통해 변경 사항을 통합합니다. Shared와 protected는 연관된 개념이지만, shared branch라고 해서 반드시 protected인 것은 아닙니다.

- **Non-protected / Personal Branch**

  - 개인 작업, feature, bug fix, 실험에 주로 사용하는 branch입니다. 필요한 권한이 있으면 remote repository에 만들고 업데이트를 push할 수 있습니다. 보호되지 않은 branch라고 해서 비공개인 것은 아닙니다. repository 접근 권한이 있는 다른 사용자도 볼 수 있고 변경할 수 있습니다. Personal branch도 팀이 합의한 정책을 따라야 합니다.

- **Default Branch**

  - repository 설정에서 기본 branch로 지정한 branch입니다(보통 `main` 또는 `master`). clone할 때 처음 checkout되는 branch이며 호스팅 플랫폼에서 PR/MR의 기본 대상이 되는 경우가 많습니다. 흔히 shared이고 protected이지만, 이는 서로 별개의 설정입니다.

**Local Repository 관점 (Branch Reference)**

- **Remote-tracking Branch (예: `origin/main`)**

  - remote repository에 있는 branch의 마지막으로 확인된 상태를 나타내는 로컬 reference입니다. fetch나 성공한 push처럼 Git이 해당 remote와 통신할 때 보통 업데이트됩니다. remote branch의 현재 실제 상태와 다를 수 있습니다. 일반적으로 개발자는 이 reference에 직접 commit하지 않고 local branch에서 작업합니다.

- **Local Branch (예: `main`)**

  - 로컬 repository에서 관리하는 이동 가능한 reference입니다. 개발자는 이를 checkout하고 commit을 만들며 remote branch와 독립적으로 이동시킬 수 있습니다. Local branch는 upstream branch를 추적하도록 설정할 수 있습니다(예: `main`이 `origin/main`을 추적). 이 관계를 통해 Git은 로컬 branch가 얼마나 앞서거나 뒤처졌는지 알려 주고 pull 같은 작업의 기본값을 정할 수 있습니다. Tracking만으로 두 branch가 자동 동기화되지는 않습니다.

### 3.3. Commit

Commit은 추적 중인 프로젝트의 기록된 한 버전을 나타냅니다. 개발 과정의 특정 시점에서 프로젝트 snapshot을 식별하고 이전 버전과의 관계를 기록합니다.

- **Commit ID:** commit 내용을 기반으로 해당 commit을 식별하는 hash.

- **Tree:** 추적 대상 프로젝트 snapshot을 가리키는 reference.

- **Parent commit:** 앞선 commit을 가리키는 reference. 최초 commit에는 parent가 없고, 일반 commit에는 보통 하나, merge commit에는 여러 개의 parent가 있습니다.

- **Metadata:** 변경 목적을 설명하는 commit message, author와 committer 정보, timestamp.

- Commit은 immutable object입니다. 내용, message, parent를 변경하면 기존 object를 제자리에서 수정하는 것이 아니라 다른 ID를 가진 새 commit이 만들어집니다.

### 3.4. HEAD Pointer

HEAD는 로컬 repository에서 현재 checkout된 위치를 가리키는 특별한 reference입니다. 현재 commit을 결정하며, branch에 연결된 상태라면 새 commit이 만들어질 때 어느 branch가 이동할지도 결정합니다.

HEAD는 branch를 간접적으로 가리키거나 commit을 직접 가리킬 수 있습니다.

- **Attached HEAD:** HEAD가 local branch를 가리킵니다(예: `HEAD → main → Commit C`). 새 commit을 만들면 branch가 이동하고 HEAD는 계속 해당 branch를 가리킵니다.

- **Detached HEAD:** HEAD가 branch가 아니라 특정 commit을 직접 가리킵니다(예: `HEAD → Commit B`). 이전 버전을 확인하거나 테스트할 때 유용합니다. 이 상태에서도 새 commit을 만들 수 있지만, 나중에 필요하다면 보존할 branch를 만들어야 합니다.
