---
title: "LFS"
date: 2026-12-17
summary: "Notes on the concepts and practical use of LFS in Git."
tags: [git, version-control]
series: git
part: repository-management
order: 1
draft: false
---
## 1. What is Git LFS?

Git Large File Storage (LFS) is a Git extension for versioning files whose contents are expensive to store and transfer in ordinary Git history. It keeps a small pointer in the committed Git snapshot and manages the corresponding file contents in a separate LFS object store.

```
Ordinary Git:
Commit -> Tree -> Blob (actual binary contents)

Git LFS:
Commit -> Tree -> Blob (small pointer)
                       |
                       | object ID (SHA-256)
                       v
                  LFS object store (actual contents)
```

The path remains version-controlled. Each committed pointer identifies an exact content version, not simply the latest version of a file.

## 2. Why Git LFS?

Git can store binary files natively. However, repeatedly changing large binary assets can make the reachable object history expensive to clone and maintain. Git's packfile compression and delta compression may help, but compressed media and binary design outputs often have less useful redundancy than text.

- Version large assets such as images, design files and required binary inputs without putting their complete historical payloads into ordinary Git blobs.

- Reduce the initial transfer of historical binary versions that are not needed for the current checkout.

- Preserve a reproducible reference to an exact asset version.

LFS is not a substitute for an artifact repository. Generated build outputs that need retention or distribution but not source-control semantics are often better managed by an artifact store. LFS still consumes storage, network bandwidth and local cache space.

## 3. How LFS Works

### 3.1. Pointer and actual content

```
version https://git-lfs.github.com/spec/v1
oid sha256:<64-hex-character-content-hash>
size 104857600
```

This illustrative pointer describes a 100 MiB object; the placeholder must be replaced by an actual digest in a real pointer. It is the pointer that appears in the committed Git blob, while the working file normally contains the original binary data.

### 3.2. Content filters and transfer

```
Working file -> clean filter -> LFS cache + pointer in Git index
Git commit   -> records the pointer
Git push     -> LFS upload + ordinary Git reference update
Checkout     -> smudge/process filter -> actual working file
```

Git LFS configures filters and a pre-push hook. The client normally uploads required LFS objects before Git publishes references to their pointers. On checkout, it obtains needed objects from its cache or the LFS endpoint. The endpoint may be provided by the hosting service or a separate approved service. Both Git and LFS access must be configured.

## 4. How to Use Git LFS

### 4.1. Set up and track a file type

```bash
git lfs version
git lfs install
git lfs track "*.psd"
git add .gitattributes
git add assets/layout.psd
git commit -m "Add layout asset with LFS"
git push origin feature
```

The example assumes an existing feature branch, the required asset, and permission to publish the branch. Track records a path rule in .gitattributes; stage and commit that file so collaborators receive the same policy.

```
*.psd filter=lfs diff=lfs merge=lfs -text
```

See [.gitattributes](/en/study/git-gitattributes) for attribute behavior. Each contributor or CI agent must have a working LFS client and appropriate endpoint access.

### 4.2. Clone and inspect

```bash
git clone <repository-url>
cd <repository-directory>
git lfs pull
git lfs ls-files
git lfs status
git lfs env
```

A normal clone with LFS configured ordinarily materializes the checked-out LFS assets. If a working file contains a pointer instead, check client installation, credentials, endpoint connectivity and object availability. git lfs pull fetches and checks out the needed current-ref content; git lfs fetch alone downloads objects without populating the files.

### 4.3. CI jobs that do not need large assets

```bash
GIT_LFS_SKIP_SMUDGE=1 git clone <repository-url>
cd <repository-directory>
git lfs pull --include="assets/required/**"
```

This POSIX-shell example defers automatic payload retrieval and then selects required assets. A job must not treat remaining pointer files as usable binary inputs. Include/exclude policies and cache reuse should be explicit.

## 5. Existing Large Files and Migration

Adding an LFS tracking pattern does not retroactively replace old Git blobs. For already tracked matching paths, re-stage under the new filter policy in a clean working tree and verify the staged pointer before committing.

```bash
git lfs track "*.psd"
git add .gitattributes
git add --renormalize -- assets/
git diff --staged --stat
```

Historical migration is a different operation. First inspect the repository with git lfs migrate info. The import mode can rewrite selected history so old blobs become LFS pointers; an all-ref migration has a broad impact on commit IDs and published history. Plan it on an independent backup, validate every required object and coordinate with administrators and collaborators before publishing rewritten refs. Old Git objects may remain in other clones or server retention storage.

## 6. Important Considerations

Check server support, object size limits, storage and bandwidth quotas, authentication, backup and retention. Git-only backups may omit LFS payloads. A source tag is reproducible only if the corresponding LFS objects remain available. For assets that cannot be merged meaningfully, supported LFS file locking can coordinate editors, but locking policies and client enforcement depend on the server.

LFS changes the representation of selected file contents. It is distinct from [Shallow Clone](/en/study/git-shallow-clone), [Partial Clone](/en/study/git-partial-clone) and [Sparse Checkout](/en/study/git-sparse-checkout).

**References:** [Git LFS](https://git-lfs.com/); [git-lfs-migrate](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-migrate.adoc); [Git LFS FAQ](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-faq.adoc).
