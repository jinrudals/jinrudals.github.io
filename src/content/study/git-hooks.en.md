---
title: "Hooks"
date: 2026-12-17
summary: "Notes on the concepts and practical use of Hooks in Git."
tags: [git, version-control]
series: git
part: misc
order: 9
draft: false
---
## 1. What is a Git Hook?

A Git hook is a program that Git invokes at a defined point in an operation. Hooks allow a repository to perform checks, prepare metadata or trigger follow-up actions automatically. They are event-driven extension points rather than separate version-control commands.

```
Git operation -> Pre-event hook -> Operation -> Post-event hook
                       |
                       +-- may reject the operation
                           when the hook supports rejection
```

A hook's arguments, input and exit-status semantics depend on the event. Not every hook can prevent an operation. A post-event hook normally runs after the relevant change has already occurred.

## 2. Client-side Hooks

<table><tbody><tr><th><p>Hook</p></th><th><p>When invoked</p></th><th><p>Typical purpose</p></th></tr><tr><td><p>pre-commit</p></td><td><p>Before creating a commit.</p></td><td><p>Fast format, lint or staged-change validation.</p></td></tr><tr><td><p>prepare-commit-msg</p></td><td><p>When preparing a commit message, before editing.</p></td><td><p>Populate or adjust default message metadata.</p></td></tr><tr><td><p>commit-msg</p></td><td><p>During commit message validation.</p></td><td><p>Enforce a message format.</p></td></tr><tr><td><p>post-commit</p></td><td><p>After a commit.</p></td><td><p>Notify a local tool or refresh metadata.</p></td></tr><tr><td><p>pre-push</p></td><td><p>Before sending push updates.</p></td><td><p>Run selected local checks.</p></td></tr><tr><td><p>post-checkout</p></td><td><p>After relevant checkout/switch operations.</p></td><td><p>Refresh local environment or generated state.</p></td></tr></tbody></table>

Client hooks run in the contributor's environment. They can improve feedback speed, but they cannot independently enforce organizational policy across all clients.

## 3. Server-side Hooks

<table><tbody><tr><th><p>Hook</p></th><th><p>Scope</p></th><th><p>Typical purpose</p></th></tr><tr><td><p>pre-receive</p></td><td><p>Once for a receive operation, before references are updated.</p></td><td><p>Accept or reject a proposed push as a whole.</p></td></tr><tr><td><p>update</p></td><td><p>For each reference being updated.</p></td><td><p>Validate individual reference updates.</p></td></tr><tr><td><p>post-receive</p></td><td><p>After successful reference updates.</p></td><td><p>Trigger notifications or downstream integration.</p></td></tr></tbody></table>

Server hooks apply on the receiving Git server. Hosted platforms may not allow arbitrary custom server hooks; instead they may provide protected branches, push rules, webhooks or CI-integrated checks. Availability depends on the hosting environment and plan.

## 4. Create a Simple Local Hook

Git traditionally searches the repository's hooks directory, typically .git/hooks in a normal clone. A hook must use the recognized event filename and be executable where the operating system requires it. Sample files ending in .sample are not active hooks.

For a shareable example, create a reviewed script named pre-commit in a project directory named .githooks. The following POSIX shell hook checks staged diffs for whitespace errors and exits unsuccessfully if Git detects them.

```bash
#!/bin/sh
# .githooks/pre-commit
git diff --cached --check
exit $?
```

```bash
chmod +x .githooks/pre-commit
git config --local core.hooksPath .githooks
# Stage a sample change in a practice repository and commit to test.
```

This uses a POSIX shell and assumes an appropriate environment such as Git Bash on Windows. The path configuration selects the custom hook directory in place of the default. Inspect the script and understand its effects before enabling it.

## 5. Distributing Hooks

The default .git/hooks contents and local core.hooksPath configuration are not ordinarily transferred by clone. A team may commit approved scripts in a normal project directory and document an explicit setup step, or use an approved hook manager.

```bash
git config --show-origin --get core.hooksPath
git config --local core.hooksPath .githooks
```

The first command checks the configured location; the second is an example setup step for a reviewed hook directory. Do not automatically execute scripts from an untrusted repository. Hook programs execute with the permissions of the Git process, so avoid unnecessary credentials, network access and destructive actions.

## 6. Hooks, Webhooks and CI

<table><tbody><tr><th><p>Mechanism</p></th><th><p>Execution location</p></th><th><p>Role</p></th></tr><tr><td><p>Client hook</p></td><td><p>Developer machine.</p></td><td><p>Fast local feedback and convenience.</p></td></tr><tr><td><p>Server hook</p></td><td><p>Receiving Git server.</p></td><td><p>Authoritative receive-time policy where supported.</p></td></tr><tr><td><p>Webhook</p></td><td><p>Hosting service sends an event to an endpoint.</p></td><td><p>Notify external services of repository or review events.</p></td></tr><tr><td><p>CI pipeline</p></td><td><p>Build/test infrastructure.</p></td><td><p>Repeatable verification and publishable quality evidence.</p></td></tr><tr><td><p>Branch protection / merge checks</p></td><td><p>Hosting platform.</p></td><td><p>Decide whether a protected reference update or merge is allowed.</p></td></tr></tbody></table>

```
Developer commit -> pre-commit / commit-msg
Developer push   -> pre-push
Remote receives  -> server policy / receive hooks
Repository event -> webhook -> CI pipeline
PR/MR merge      -> approval + required checks
```

A webhook is not a Git hook: it is typically an HTTP notification managed by the hosting platform. Receiving an event does not guarantee that its downstream checks succeeded. Required checks must be evaluated by the appropriate integration policy.

## 7. Important Considerations

Some client-side checks can be skipped and local hook configuration can differ between contributors. Enforce mandatory commit conventions and quality gates through trusted server or CI policy instead of assuming every client runs the same hook. Keep hooks fast, deterministic and clearly documented. Provide useful error output and test scripts in a practice repository before adoption.

Related: [Commit Conventions](/en/study/git-commit-conventions), [Branch Protection](/en/study/git-branch-protection), [Configuration](/en/study/git-configuration).

**References:** [githooks](https://git-scm.com/docs/githooks); [Pro Git — Git Hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks).
