---
title: Git LFS
date: 2026-12-17
summary: Git history에 큰 파일의 내용 대신 pointer를 저장하는 Git LFS 동작을 정리합니다.
tags: [git, version-control]
series: git
part: repository-management
order: 1
draft: false
---

## 1. Git LFS란?

Git Large File Storage (LFS)는 일반 Git 이력에서 저장하거나 전송하기 부담스러운 파일을 version 관리하는 Git extension입니다. Commit된 Git snapshot에는 작은 pointer를 두고 실제 파일 내용은 별도의 LFS object store에서 관리합니다.

```
일반 Git:
Commit -> Tree -> Blob (실제 binary 내용)

Git LFS:
Commit -> Tree -> Blob (작은 pointer)
                       |
                       | object ID (SHA-256)
                       v
                  LFS object store (실제 내용)
```

파일 경로는 계속 version 관리됩니다. 각 commit의 pointer는 파일의 최신 version이 아니라 정확한 content version을 식별합니다.

## 2. Git LFS를 사용하는 이유

Git은 binary file을 기본적으로 저장할 수 있습니다. 하지만 큰 binary asset을 반복해서 변경하면 도달 가능한 object 이력을 clone하고 유지 관리하는 비용이 커질 수 있습니다. Git의 packfile 및 delta compression이 도움이 되기도 하지만, 압축된 media나 binary 설계 결과물은 text보다 재사용 가능한 중복 내용이 적을 수 있습니다.

- Image, design file, 필수 binary input처럼 큰 asset 전체 이력을 일반 Git blob에 넣지 않고 version 관리합니다.

- 현재 checkout에 필요하지 않은 과거 binary version의 초기 전송량을 줄입니다.

- 정확한 asset version을 재현할 수 있는 reference를 보존합니다.

LFS는 artifact repository를 대신하지 않습니다. Source control 의미가 필요하지 않고 보존 또는 배포만 필요한 생성 build output은 artifact store에서 관리하는 편이 나을 수 있습니다. LFS도 storage, network bandwidth, local cache 공간을 사용합니다.

## 3. LFS 동작 방식

### 3.1. Pointer와 실제 내용

```
version https://git-lfs.github.com/spec/v1
oid sha256:<64-hex-character-content-hash>
size 104857600
```

이 pointer 예시는 100 MiB object를 설명합니다. 실제 pointer를 만들 때는 자리 표시자를 실제 digest로 바꿔야 합니다. Commit된 Git blob에는 pointer가 들어가고 Working file에는 보통 원래 binary data가 들어갑니다.

### 3.2. Content Filter와 전송

```
Working file -> clean filter -> LFS cache + Git index의 pointer
Git commit   -> pointer 기록
Git push     -> LFS upload + 일반 Git reference 업데이트
Checkout     -> smudge/process filter -> 실제 Working file
```

Git LFS는 filter와 pre-push hook을 설정합니다. 보통 Git이 pointer를 가리키는 reference를 publish하기 전에 client가 필요한 LFS object를 업로드합니다. Checkout할 때 client는 cache나 LFS endpoint에서 필요한 object를 가져옵니다. Endpoint는 hosting service 또는 별도의 승인된 service에서 제공할 수 있습니다. Git과 LFS 양쪽 모두 접근 설정이 필요합니다.

## 4. Git LFS 사용 방법

### 4.1. 설치 및 파일 유형 추적

```bash
git lfs version
git lfs install
git lfs track "*.psd"
git add .gitattributes
git add assets/layout.psd
git commit -m "Add layout asset with LFS"
git push origin feature
```

이 예시는 기존 feature branch, 필요한 asset, branch를 publish할 권한이 있다고 가정합니다. `track`은 `.gitattributes`에 경로 규칙을 기록하므로 다른 협업자도 같은 정책을 받도록 해당 파일을 stage하고 commit해야 합니다.

```
*.psd filter=lfs diff=lfs merge=lfs -text
```

Attribute 동작은 [.gitattributes](/study/git-gitattributes)를 참고하세요. 각 contributor와 CI agent에는 동작하는 LFS client와 endpoint 접근 권한이 필요합니다.

### 4.2. Clone 및 확인

```bash
git clone <repository-url>
cd <repository-directory>
git lfs pull
git lfs ls-files
git lfs status
git lfs env
```

LFS 설정이 되어 있다면 일반 clone에서 checkout된 LFS asset은 보통 실제 파일로 준비됩니다. Working file에 pointer만 있다면 client 설치, credential, endpoint 연결, object 존재 여부를 확인하세요. `git lfs pull`은 현재 reference에 필요한 내용을 받아 checkout합니다. `git lfs fetch`만 실행하면 object를 다운로드하지만 파일은 materialize하지 않습니다.

### 4.3. 큰 Asset이 필요 없는 CI Job

```bash
GIT_LFS_SKIP_SMUDGE=1 git clone <repository-url>
cd <repository-directory>
git lfs pull --include="assets/required/**"
```

이 POSIX shell 예시는 자동 payload 다운로드를 미룬 뒤 필요한 asset만 선택합니다. 남은 pointer 파일을 사용할 수 있는 binary input처럼 취급해서는 안 됩니다. Include/exclude 정책과 cache 재사용 방식을 명시적으로 정하세요.

## 5. 기존 대용량 파일과 Migration

LFS tracking pattern을 추가해도 기존 Git blob이 소급해서 바뀌지는 않습니다. 이미 추적 중인 일치 경로는 clean한 Working Tree에서 새 filter 정책으로 다시 stage하고, commit 전에 staged pointer를 확인하세요.

```bash
git lfs track "*.psd"
git add .gitattributes
git add --renormalize -- assets/
git diff --staged --stat
```

과거 이력을 migration하는 것은 별도 작업입니다. 먼저 `git lfs migrate info`로 repository를 조사하세요. Import mode를 사용하면 선택한 이력을 다시 써 기존 blob을 LFS pointer로 바꿀 수 있습니다. 모든 reference를 대상으로 하는 migration은 commit ID와 공개 이력에 큰 영향을 줍니다. 독립 backup에서 계획하고 모든 필수 object를 검증한 다음, 이력을 다시 쓴 reference를 publish하기 전에 관리자 및 협업자와 조율하세요. 이전 Git object가 다른 clone이나 server retention storage에 남아 있을 수도 있습니다.

## 6. 중요 고려 사항

Server 지원, object size 제한, storage와 bandwidth quota, 인증, backup, 보존 정책을 확인하세요. Git만 backup하면 LFS payload가 빠질 수 있습니다. Source tag를 재현하려면 해당 LFS object가 계속 제공되어야 합니다. 의미 있는 merge가 불가능한 asset은 지원되는 LFS file locking으로 편집자 간 충돌을 조정할 수 있지만, lock 정책과 client 적용은 server에 따라 달라집니다.

LFS는 선택한 파일 내용의 표현 방식을 바꿉니다. [Shallow Clone](/study/git-shallow-clone), [Partial Clone](/study/git-partial-clone), [Sparse Checkout](/study/git-sparse-checkout)과는 다른 기능입니다.

**참고 문서:** [Git LFS](https://git-lfs.com/), [git-lfs-migrate](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-migrate.adoc), [Git LFS FAQ](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-faq.adoc).
