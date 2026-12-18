---
title: "Git Flow"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Git Flow in Git."
tags: [git, version-control]
series: git
part: workflows
order: 1
draft: false
---
## 1. What is Git Flow?

Git Flow is the branching model introduced by Vincent Driessen in January 2010 for managing feature development, release preparation and urgent production fixes. It separates the ongoing development baseline from the production release history using two long-lived branches and several temporary branch categories. The original model used master; this page uses main.

## 2. Branch Structure

<table><tbody><tr><th><p>Branch</p></th><th><p>Created from</p></th><th><p>Integrated into</p></th><th><p>Purpose</p></th></tr><tr><td><p>main</p></td><td><p>Initial baseline</p></td><td><p>&mdash;</p></td><td><p>Released production versions; release tags.</p></td></tr><tr><td><p>develop</p></td><td><p>main initially</p></td><td><p>&mdash;</p></td><td><p>Integration baseline for the next release.</p></td></tr><tr><td><p>feature/*</p></td><td><p>develop</p></td><td><p>develop</p></td><td><p>Individual functionality.</p></td></tr><tr><td><p>release/*</p></td><td><p>develop</p></td><td><p>main and develop</p></td><td><p>Stabilization, version changes and final verification.</p></td></tr><tr><td><p>hotfix/*</p></td><td><p>main (or relevant released baseline)</p></td><td><p>main and develop</p></td><td><p>Urgent fixes for released versions.</p></td></tr></tbody></table>

```
main       A -------------------- R (v1.1.0) ------ H (v1.1.1)
            \                    /                /
develop      B --- C --- D -----+---- E ---------+ (next release)
              \       /  \     /                /
feature        F --- G    S---T (release/1.1)    X (hotfix)

Conceptual branch flow; see lifecycle below.
```

The diagram illustrates roles, not a literal complete commit graph. Release and hotfix changes must be propagated back to the ongoing development line.

## 3. Typical Development and Release Lifecycle

### 3.1. Feature Development

```bash
git fetch origin
git switch -c feature/parser origin/develop
# Implement and test the feature; stage and commit changes.
git push -u origin feature/parser
```

Open a PR/MR from feature/parser to develop. Once integrated, delete the temporary feature branch if it is no longer needed. Other features continue independently.

### 3.2. Prepare a Release

```bash
git fetch origin
git switch -c release/1.1 origin/develop
# Perform release stabilization and version updates.
git push -u origin release/1.1
```

Restrict release work to stabilization and release preparation while new feature development continues on develop. After verification and release approval, integrate the release branch into main and create a release tag on the resulting production commit. Integrate the release's fixes back into develop before retiring the temporary release branch.

```
develop -> release/1.1 -> main -> tag v1.1.0
               |
               +----------> develop (release fixes)
```

### 3.3. Hotfix a Released Version

```bash
git fetch origin
git switch -c hotfix/1.1.1 origin/main
# Implement and test the production fix.
git push -u origin hotfix/1.1.1
```

Integrate the fix into main, create the appropriate patch-release tag, and propagate the fix to develop. If an active release branch exists, ensure it also receives the fix; the original model permits integrating into that release branch instead of immediately into develop, since the release will later be integrated back.

The command examples illustrate local preparation and publication of a source branch. Integration into protected shared branches should be performed through the authorized PR/MR process rather than by directly pushing a local merge.

## 4. Advantages and Trade-offs

<table><tbody><tr><th><p>Advantages</p></th><th><p>Trade-offs</p></th></tr><tr><td><p>Separate development and release stabilization.</p></td><td><p>Multiple integration paths and branch policies to maintain.</p></td></tr><tr><td><p>Explicit release and hotfix responsibilities.</p></td><td><p>Delayed integration can increase conflicts and divergence.</p></td></tr><tr><td><p>Fits planned, versioned release cycles.</p></td><td><p>Greater overhead for frequently deployed services.</p></td></tr></tbody></table>

## 5. When to Use Git Flow

Consider this model for products with scheduled stabilization windows, separately controlled releases or versioned distributions. For long-term support of several versions, define explicit maintenance branches and backport policies; the classic temporary release branch alone does not provide a full LTS strategy.

In a March 2020 retrospective, Driessen recommended simpler approaches for continuous delivery while retaining Git Flow as a possible fit for versioned software. Do not select it solely because it is well known.

Related: [GitHub Flow](/en/study/git-github-flow), [GitLab Flow](/en/study/git-gitlab-flow), [Trunk-based Development](/en/study/git-trunk-based-development).

**References:** [Vincent Driessen — A successful Git branching model (2010; 2020 retrospective)](https://nvie.com/posts/a-successful-git-branching-model/).
