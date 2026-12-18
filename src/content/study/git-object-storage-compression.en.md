---
title: "Object Storage & Compression"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Object Storage & Compression in Git."
tags: [git, version-control]
series: git
part: deep-dive
order: 5
draft: false
---
## 1. Logical Objects vs. Physical Storage

Git logically stores complete snapshots as a graph of immutable commits, trees, blobs and tag objects. Physical object storage is a separate concern: Git can compress objects individually or combine them into packfiles, including delta representations of similar objects.

```
Logical object graph                   Physical storage
Commit -> Tree -> Blob B1       -->   loose object or packed entry
              \-> Blob B2       -->   compressed full object or delta

Object IDs and snapshot semantics remain unchanged.
```

Read [Git Object Model](/en/study/git-object-model) first. A commit is not logically a patch, even when some objects are physically represented as deltas.

## 2. Loose Objects

New objects are often written as loose objects. In the normal filesystem object store, a loose object is compressed with zlib and stored using its object ID as the filename, with the first two hexadecimal digits used as a directory prefix.

```
SHA-1 object ID:
ce013625030ba8dba906f756967f9e9ca394464a

Loose object path (if stored loose):
.git/objects/ce/013625030ba8dba906f756967f9e9ca394464a
```

The uncompressed representation contains the type, payload length, a NUL separator and the payload. The object ID is calculated from that canonical representation, not from the compressed bytes. The corresponding file may be absent when the object is packed or obtained from another object store.

```bash
git cat-file -t HEAD
git cat-file -s HEAD
git count-objects -vH
```

cat-file reads through Git's object lookup layer, so it works regardless of whether the object is loose or packed.

## 3. Packfiles

A packfile stores a collection of objects in a compact binary representation. Git commonly uses packs during fetch, clone and push, and creates or reorganizes local packs during maintenance.

```
.git/objects/pack/
  pack-<id>.pack   # compressed object entries
  pack-<id>.idx    # object lookup index
  ...
```

<table><tbody><tr><th><p>Component</p></th><th><p>Purpose</p></th></tr><tr><td><p>.pack</p></td><td><p>Contains full compressed entries and/or delta entries.</p></td></tr><tr><td><p>.idx</p></td><td><p>Maps object IDs to locations in the corresponding pack.</p></td></tr><tr><td><p>Multi-pack index (optional)</p></td><td><p>Supports efficient lookup across multiple packs.</p></td></tr><tr><td><p>Bitmap (optional)</p></td><td><p>Accelerates some reachability and transfer calculations.</p></td></tr></tbody></table>

The pack index is different from the staging index (.git/index). Pack indexes concern object lookup; the staging index represents prepared paths for the next snapshot.

## 4. Compression and Delta Encoding

### 4.1. Identical content — object reuse

```
Commit C1 -> Blob X
Commit C2 -> Blob X
Commit C3 -> Blob X
```

If stored contents are identical, the same object ID can be referenced repeatedly. This deduplication is a property of the logical content-addressed model, not dependent on packfile delta compression.

### 4.2. Similar content — delta representation

```
Blob X = version 1 (full logical contents)
Blob Y = version 2 (full logical contents)

Possible pack representation:
Base object X + delta instructions -> reconstruct Y
```

A delta contains instructions to copy ranges from the base and insert new bytes to reconstruct the target. The pack format supports offset-based and object-ID-based delta references. Git also compresses entry data with zlib. The chosen base is a storage optimization; it does not have to be the blob in the previous commit. Multiple deltas can form a chain.

<table><tbody><tr><th><p>Concept</p></th><th><p>What is saved or reduced?</p></th></tr><tr><td><p>Object reuse</p></td><td><p>Avoid storing distinct objects for identical canonical content.</p></td></tr><tr><td><p>Compression</p></td><td><p>Reduce the bytes needed to represent an object or delta.</p></td></tr><tr><td><p>Delta encoding</p></td><td><p>Represent similar objects using a base and reconstruction instructions.</p></td></tr></tbody></table>

Git can reconstruct a complete target object and verify its ID. Repacking can choose different delta bases or encodings without changing any logical object ID or commit history.

## 5. Practical Exercise — Observe Packing

Use a new disposable repository, not a production repository. These POSIX-shell commands create several versions of a similar text file to illustrate how pack storage may differ from loose-object storage. The exact results depend on Git version, settings, data and packing heuristics.

```bash
git init -b main packing-lab
cd packing-lab
git config --local user.name "Lab User"
git config --local user.email "lab@example.com"
git config --local commit.gpgsign false
git config --local gc.auto 0

# Generate a sample text file and commit several similar versions.
awk 'BEGIN {for (i=1;i<=5000;i++) printf "record %06d: sample configuration\n", i}' > data.txt
git add data.txt
git commit -m "Initial dataset"
for version in 2 3 4; do
  printf 'revision=%s\n' "$version" >> data.txt
  git add data.txt
  git commit -m "Update dataset to version $version"
done
```

### 5.1. Measure before packing

```bash
git count-objects -vH
git rev-parse HEAD
git rev-parse HEAD:data.txt
git cat-file -s HEAD:data.txt
du -sh .git/objects
```

Record the current commit ID, blob ID and storage statistics. count reports the number of loose objects, size their disk usage, in-pack the objects in packs, packs the pack count, and size-pack the pack storage reported by Git. Filesystem measurements and logical object sizes are different quantities.

### 5.2. Pack reachable objects

```bash
git repack -ad
git count-objects -vH
du -sh .git/objects
git rev-parse HEAD
git rev-parse HEAD:data.txt
git cat-file -s HEAD:data.txt
```

Repacking organizes objects into packs and removes redundant packs/loose copies as appropriate. The current commit ID, blob ID and logical payload size should be unchanged. Compare the measured storage rather than assuming a fixed compression ratio. Run this example only in the practice repository.

### 5.3. Inspect the pack

```bash
for idx in .git/objects/pack/*.idx; do
  git verify-pack -v "$idx"
done
```

The verbose output includes object IDs, types, logical sizes, packed entry sizes and offsets. Delta entries additionally report chain depth and base ID. A delta entry's stored-data size must not be confused with the fully reconstructed blob size; use cat-file -s to obtain the latter. The final summary groups objects by delta chain length. Delta selection is heuristic, so the example is not guaranteed to produce a particular chain or savings.

## 6. Reachability, Repacking and Garbage Collection

Objects are reachable when protected by references or other roots considered by Git. Moving a branch, deleting a tag or rewriting history does not immediately remove the formerly referenced objects. Reflog entries and the index may protect objects as well.

```
Branch / tag -> commit -> tree -> blob
                    |
                    +-> parent commit -> older snapshots

Unreferenced objects may remain in storage
until retention and maintenance allow removal.
```

<table><tbody><tr><th><p>Command</p></th><th><p>Purpose</p></th></tr><tr><td><p>git count-objects -vH</p></td><td><p>Report loose and packed storage statistics.</p></td></tr><tr><td><p>git repack</p></td><td><p>Reorganize object packs.</p></td></tr><tr><td><p>git gc</p></td><td><p>Perform repository housekeeping, including packing and eligible cleanup.</p></td></tr><tr><td><p>git maintenance</p></td><td><p>Run or schedule supported maintenance tasks.</p></td></tr><tr><td><p>git fsck</p></td><td><p>Check object validity and connectivity.</p></td></tr></tbody></table>

Repacking and garbage collection are not equivalent to deleting every object outside the current branch. Retention settings, reflogs, refs and maintenance policies matter. Avoid manual object deletion or aggressive pruning on a live shared repository, especially while other processes are writing. See [Reflog](/en/study/git-reflog) for recovery limitations.

## 7. Implications for Large Repositories

Deleting a large file from the current snapshot does not remove the versions reachable from older commits. Binary assets may compress or delta poorly depending on their format. LFS changes how selected file contents are represented; shallow clone limits ancestry; partial clone defers object transfer; sparse checkout limits working-tree materialization.

<table><tbody><tr><th><p>Problem</p></th><th><p>Relevant mechanism</p></th></tr><tr><td><p>Large versioned binary assets</p></td><td><p>Git LFS or an appropriate artifact storage policy.</p></td></tr><tr><td><p>Too much historical ancestry for a short-lived CI job</p></td><td><p>Shallow Clone.</p></td></tr><tr><td><p>Too much initial object transfer</p></td><td><p>Partial Clone.</p></td></tr><tr><td><p>Too many checked-out files</p></td><td><p>Sparse Checkout.</p></td></tr><tr><td><p>Many loose objects or inefficient pack layout</p></td><td><p>Repository maintenance.</p></td></tr></tbody></table>

These mechanisms solve different problems. For performance investigations, measure the object database, working tree, LFS cache and submodule storage separately. Do not promise that ordinary garbage collection will shrink every repository.

Related: [LFS](/en/study/git-lfs), [Shallow Clone](/en/study/git-shallow-clone), [Partial Clone](/en/study/git-partial-clone), [Sparse Checkout](/en/study/git-sparse-checkout).

**References:** [Pro Git — Packfiles](https://git-scm.com/book/en/v2/Git-Internals-Packfiles); [gitformat-pack](https://git-scm.com/docs/gitformat-pack); [git-verify-pack](https://git-scm.com/docs/git-verify-pack); [git-gc](https://git-scm.com/docs/git-gc); [git-count-objects](https://git-scm.com/docs/git-count-objects).
