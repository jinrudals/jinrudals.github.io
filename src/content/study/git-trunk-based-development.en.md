---
title: "Trunk-based Development"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Trunk-based Development in Git."
tags: [git, version-control]
series: git
part: workflows
order: 4
draft: false
---
## 1. What is Trunk-based Development?

Trunk-based Development (TBD) is a branching and integration strategy in which developers collaborate on a single primary development line, commonly called main or trunk. Changes are integrated in small increments frequently, rather than accumulating on long-lived independent development branches.

The defining property is integration cadence, not the absence of branches or code review. Small teams may commit directly under suitable controls; larger teams can use very short-lived review branches and automated integration queues.

## 2. Branch Structure

```
trunk     A --- B --- C --- D --- E --- F
           \   /       \   /     \   /
            x1          y1        z1

Each short-lived branch returns to trunk quickly.
```

<table><tbody><tr><th><p>Reference</p></th><th><p>Purpose</p></th></tr><tr><td><p>main / trunk</p></td><td><p>Single active development integration line.</p></td></tr><tr><td><p>Short-lived branch</p></td><td><p>Small change awaiting review and validation.</p></td></tr><tr><td><p>Release tag / optional release branch</p></td><td><p>Identify a release or maintain an older version; not a competing development line.</p></td></tr></tbody></table>

## 3. Typical Workflow

```bash
git switch main
git pull --ff-only
git switch -c change/validate-parser
# Implement a small, independently valid change.
# Run fast local tests, stage and commit.
git push -u origin change/validate-parser
```

Submit the change for rapid review and CI. Integrate it as soon as it passes the agreed checks. Continue with another small change from the updated trunk. Teams commonly aim to integrate at least daily; short-lived branches should not become multi-week integration queues.

The command examples illustrate local preparation and publication of a source branch. Integration into protected shared branches should be performed through the authorized PR/MR process rather than by directly pushing a local merge.

## 4. Technical Practices

<table><tbody><tr><th><p>Practice</p></th><th><p>Purpose</p></th></tr><tr><td><p>Small batches</p></td><td><p>Make integration, review and fault isolation manageable.</p></td></tr><tr><td><p>Fast CI feedback</p></td><td><p>Build and test each candidate and the integrated trunk.</p></td></tr><tr><td><p>Feature flags</p></td><td><p>Separate code integration from enabling unfinished or optional behavior.</p></td></tr><tr><td><p>Branch by abstraction</p></td><td><p>Introduce an abstraction that permits gradual replacement of an implementation.</p></td></tr><tr><td><p>Merge queue or equivalent</p></td><td><p>Validate the ordered candidate result when concurrent changes compete for integration.</p></td></tr></tbody></table>

For example, introduce a backward-compatible parser interface, implement the replacement behind a disabled feature flag, integrate tests and migration steps, and later enable the new behavior after verification. Each intermediate commit must leave the integrated product in a valid state.

Feature flags require owners, tests for relevant states and removal plans. A disabled feature is not automatically safe; code may still affect dependencies, performance or security.

## 5. Release Management

A release can be built from a verified trunk revision and identified by a tag or artifact version. When stabilization or maintenance requires a release branch, cut it late and limit its scope. Develop generally applicable fixes on trunk and backport them when appropriate. Do not use a release branch as a parallel home for ordinary feature development.

## 6. Advantages and Trade-offs

<table><tbody><tr><th><p>Advantages</p></th><th><p>Trade-offs</p></th></tr><tr><td><p>Early integration exposes compatibility issues sooner.</p></td><td><p>Requires disciplined small changes and timely reviews.</p></td></tr><tr><td><p>Reduces long-running divergence.</p></td><td><p>Slow or unreliable CI can block frequent integration.</p></td></tr><tr><td><p>Supports continuous integration and delivery.</p></td><td><p>Large changes may require incremental architectural techniques.</p></td></tr></tbody></table>

## 7. Trunk-based Development vs. GitHub Flow

These models overlap. GitHub Flow defines a simple branch-and-review lifecycle. TBD adds a stronger emphasis on integrating small changes very frequently into one shared line. A team using GitHub Flow with rapid integration can also be practicing TBD; a team using long-lived feature branches is not practicing TBD merely because it has one default branch.

**References:** [Trunk Based Development — Introduction](https://trunkbaseddevelopment.com/); [Short-lived feature branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/); [Atlassian — Trunk-based development](https://www.atlassian.com/continuous-delivery/continuous-integration/trunk-based-development).
