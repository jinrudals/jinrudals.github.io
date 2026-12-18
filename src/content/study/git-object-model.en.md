---
title: "Git Object Model"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Git Object Model in Git."
tags: [git, version-control]
series: git
part: deep-dive
order: 3
draft: false
---
## 1. Git as a Content-addressed Object Database

Git identifies immutable objects by a hash of their canonical contents, including an object-type and size header. References such as branches identify objects by their IDs. Git's logical object model is independent of how the objects are compressed or packaged on disk.

<table><tbody><tr><th><p>Object type</p></th><th><p>Represents</p></th><th><p>Contains references to</p></th></tr><tr><td><p>Blob</p></td><td><p>Stored file contents.</p></td><td><p>None.</p></td></tr><tr><td><p>Tree</p></td><td><p>A directory snapshot.</p></td><td><p>Blobs, subtrees or gitlinks.</p></td></tr><tr><td><p>Commit</p></td><td><p>A version snapshot and its history metadata.</p></td><td><p>Root tree and zero or more parent commits.</p></td></tr><tr><td><p>Tag</p></td><td><p>An annotated tag object.</p></td><td><p>A target object, usually a commit.</p></td></tr></tbody></table>

```
refs/heads/main
      |
      v
Commit C2 --------parent------> Commit C1
      |                              |
    tree                           tree
      v                              v
Root Tree T2                   Root Tree T1
      |
      +--- README.md -> Blob B1
      +--- src/      -> Tree T3
                          |
                          +--- app.c -> Blob B2
```

The branch is a mutable reference, not a fifth object type. A lightweight tag is also a reference rather than an annotated tag object.

## 2. Blob

A blob stores the bytes of a file as recorded by Git, after applicable clean filters and normalization. It does not include the filename, directory, author or commit date. Identical stored bytes of the same type in the same object format yield the same object ID.

```bash
printf 'hello\n' | git hash-object --stdin
```

Without -w this computes the object ID without inserting the object. For a repository that uses SHA-1, the result for exactly these six bytes is ce013625030ba8dba906f756967f9e9ca394464a. A SHA-256 repository uses a different object ID format.

```
Canonical uncompressed input:
blob 6\0hello\n
Object ID = hash(type + space + decimal size + NUL + payload)
```

The notation \0 represents one NUL byte, and \n represents a newline byte; they are not literal backslash characters in the stored input. Git repositories can use SHA-1 or SHA-256 object formats, depending on configuration and compatibility. An object ID is an integrity and identity mechanism, not proof that the content is authorized or safe.

## 3. Tree

A tree binds names and file modes to object IDs. Subdirectories reference additional tree objects, so a root tree represents an entire tracked snapshot recursively.

```
Example tree listing:
100644 blob <B1>  README.md
100755 blob <B2>  build.sh
040000 tree <T1>  src
160000 commit <C> libraries/parser
```

<table><tbody><tr><th><p>Mode</p></th><th><p>Meaning</p></th></tr><tr><td><p>100644</p></td><td><p>Regular non-executable file.</p></td></tr><tr><td><p>100755</p></td><td><p>Regular executable file.</p></td></tr><tr><td><p>120000</p></td><td><p>Symbolic link; blob stores the target text.</p></td></tr><tr><td><p>040000</p></td><td><p>Directory represented by another tree.</p></td></tr><tr><td><p>160000</p></td><td><p>Gitlink referring to a submodule commit.</p></td></tr></tbody></table>

The listing is a human-readable representation, not the binary serialization of a tree. Git tracks these relevant modes rather than all filesystem permission metadata. A gitlink records an external child commit ID; it does not require the child commit object to be stored in the parent object database.

## 4. Commit

A commit records a root tree, parent references, author and committer metadata, and a message. Additional headers can include a signature. The object ID depends on the complete serialized commit content, not just the file snapshot.

```
tree <root-tree-id>
parent <parent-commit-id>
author Example User <user@example.com> <timestamp> <timezone>
committer Example User <user@example.com> <timestamp> <timezone>

Implement configuration parser
```

This is illustrative commit content. The first commit has no parent. An ordinary subsequent commit has one parent. A merge commit has multiple parents. Parent relationships form a directed acyclic graph.

Two commits may refer to the same root tree and still have different IDs because their parents, dates, messages or other metadata differ. Rebase, cherry-pick and amend can create new commits without changing some or all of the underlying file blobs.

## 5. Annotated Tag

```
object <target-object-id>
type commit
tag v1.0.0
tagger Example User <user@example.com> <timestamp> <timezone>

Release version 1.0.0
```

An annotated tag object records its target and release annotation, and can include a signature. A reference under refs/tags names the object. A lightweight tag instead references the target directly. See [Tag](/en/study/git-tag).

## 6. Snapshot Reuse Across Commits

```
Commit C1 -> Root Tree T1
               +-- README.md -> Blob B1
               +-- config.txt -> Blob B2

Commit C2 -> Root Tree T2
               +-- README.md -> Blob B1 (reused)
               +-- config.txt -> Blob B3 (changed)
```

Git logically records complete snapshots while reusing identical objects. Changing config.txt creates a new blob and new tree objects along the modified path; unchanged blobs and unchanged subtrees can be reused. A rename that preserves stored bytes can reuse the same blob with a different path in the tree.

Git does not logically store commits as a chain of text patches. Differences are computed by comparing snapshots. Physical pack storage can encode related objects as deltas without changing that logical model.

## 7. How This Explains Earlier Operations

<table><tbody><tr><th><p>Operation</p></th><th><p>Object model effect</p></th></tr><tr><td><p>Branch / tag</p></td><td><p>Create or update a reference; annotated tags additionally create an object.</p></td></tr><tr><td><p>Add</p></td><td><p>Store needed blobs and update index entries.</p></td></tr><tr><td><p>Commit</p></td><td><p>Create/reuse trees, create commit object, advance current ref.</p></td></tr><tr><td><p>Merge</p></td><td><p>May create a multi-parent commit, or only advance a ref in a fast-forward.</p></td></tr><tr><td><p>Rebase / cherry-pick</p></td><td><p>Replay changes and normally create replacement/new commits.</p></td></tr><tr><td><p>Reset</p></td><td><p>Move a reference and optionally update local areas.</p></td></tr><tr><td><p>Revert</p></td><td><p>Record an inverse change as a new commit.</p></td></tr><tr><td><p>Reflog</p></td><td><p>Record local reference movements; does not create snapshot history itself.</p></td></tr></tbody></table>

Next: [Exploring Git Objects](/en/study/git-exploring-git-objects) for a hands-on walk through these relationships, and [Object Storage & Compression](/en/study/git-object-storage-compression) for their physical representation.

**References:** [gitdatamodel](https://git-scm.com/docs/gitdatamodel); [Pro Git — Git Objects](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects); [git-hash-object](https://git-scm.com/docs/git-hash-object).
