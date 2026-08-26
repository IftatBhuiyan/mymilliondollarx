# Million Dollar Model X — Implementation Rules

## Purpose and authority

This file defines how implementation work is executed and accepted. Product intent belongs in `Prompt.md`, milestones and acceptance criteria belong in `Plan.md`, environment instructions belong in `Setup.md`, and evidence belongs in `Documentation.md`.

When instructions conflict, stop and resolve the conflict in the durable project documents before continuing. Do not rely on chat history as the only record of a decision.

## Start-of-work protocol

For every substantial task:

1. Read `Prompt.md`.
2. Read `Plan.md`.
3. Read this file.
4. Read `Setup.md` when the task touches the environment, tools, worktrees, dependencies, or automation.
5. Read the latest 80 lines of `Documentation.md`.
6. Inspect the actual source files in scope.
7. Identify the active milestone and work package from `Plan.md`.
8. Confirm the acceptance criteria, validation commands, and rollback conditions.
9. Append a concise start note to `Documentation.md` before nontrivial implementation.

If a required root document is missing, create or restore it before implementation begins.

## Execution rules

- Keep each task tied to one documented milestone or independent work package.
- Prefer existing project patterns and module boundaries once they exist.
- Split independent, non-overlapping work among subagents when that improves speed or review quality.
- Give each subagent an explicit file or concern boundary. Review and reconcile all delegated output before accepting it.
- Keep expensive or blocking work out of hot paths. Expensive asynchronous work must be cancelable or safely superseded by newer input.
- Use current primary documentation when a technical decision depends on external docs. Use web research when asked to find or verify current information, and record source links and the access date in the appropriate project document.
- Do not create recurring automation until the same workflow has succeeded manually in a normal task.

## Editing rules

- Make incremental, scoped, reviewable edits.
- Never use full-file replacement, delete-and-recreate, or broad rewrite techniques for an existing file.
- Avoid unrelated refactors, formatting churn, generated-file noise, and speculative abstractions.
- Preserve user-authored and unrelated working changes.
- Update or add tests when behavior changes.
- Treat data storage, network access, logging, telemetry, credentials, and shared containers as explicit privacy and security surfaces.
- Never add secrets, payment credentials, account recovery data, private customer data, a full vehicle VIN, or other sensitive values to tracked files, logs, fixtures, screenshots, or documentation.

## Dependency and tool rules

- Do not install a framework, package manager, dependency, or service until the stack decision is recorded in `Prompt.md`, `Plan.md`, and `Setup.md` as appropriate.
- Respect the configured package `minimumReleaseAge` protection.
- Override `minimumReleaseAge` only when a required package is intentionally selected, its provenance and release timing have been reviewed, the override is narrowly scoped, and the decision is recorded in `Documentation.md` (and `Setup.md` if it changes setup).
- Pin toolchain and runtime versions after they are selected, and commit the relevant lockfile.
- If the project later includes both macOS and iOS apps, build and run the macOS and iOS targets separately and sequentially so derived-data operations do not overlap.
- Clean Xcode or derived data only when storage pressure or a diagnosed build issue requires it, and record the action and impact.

## Testing and validation rules

- Run the focused validation for the changed behavior first, then the broader milestone validation.
- Use the exact validation commands defined in `Plan.md`. If a command or gate changes, update `Plan.md` before treating the new command as authoritative.
- Record every meaningful command, exit result, and output summary in `Documentation.md`.
- If validation fails, record the failure before fixing it; then record the cause, fix, and rerun result.
- Do not describe a truncated, interrupted, skipped, or malformed test run as passing.
- Measure a baseline before claiming a performance improvement, report the metric delta, and preserve or improve documented budgets.
- Add automated tests or explicit manual validation evidence for privacy and security claims.
- For visual work, validate the rendered experience at the documented viewport and device coverage, including responsive, interactive, loading, empty, error, and inaccessible/disabled states that are in scope.
- Do not perform production writes, charge real payment methods, publish a site, change DNS, or post to social accounts unless the active work package explicitly authorizes it.

## Documentation loop

Append to `Documentation.md` after each meaningful subtask. Each entry should include, when applicable:

- milestone and work package;
- files changed;
- commands run and exit outcomes;
- test and build summaries;
- before/after metrics;
- decisions and source links;
- failures, causes, and fixes;
- remaining risks and next actions.

Update durable documents immediately when their subject changes:

- `Prompt.md` for product goals, non-goals, scope, constraints, or source links;
- `Plan.md` for milestones, acceptance criteria, validation, metrics, rollback conditions, or status;
- `Setup.md` for environment, account, toolchain, dependency, worktree, or manual setup changes;
- this file for execution-policy changes.

At milestone completion, add an evidence pack to `Documentation.md` that maps every acceptance criterion to validation proof and notes residual risk.

## Git and worktree rules

- Initialize or modify repository state only as an intentional work-package step.
- Review `git status` and the scoped diff before and after edits.
- Use a dedicated worktree for risky experiments, independent branches, or parallel workstreams once Git is initialized.
- Avoid overlapping write scopes across agents or worktrees unless ownership is explicitly separated in `Plan.md`.
- Do not merge worktree output until its tests pass, `Documentation.md` is current, and the diff has been reviewed.
- Do not use destructive Git commands to discard work without explicit authorization and a verified target.
- Use the commit message format `Commit #<next number> - <concise description>`, where the number is the next sequential project commit number.
- Keep commits scoped to reviewed work and do not include unrelated local changes.

## Automation rules

An automation may be created only after the same task has been validated manually. Its prompt must state:

- which root documents to read;
- the exact commands to run;
- the expected output and success criteria;
- where results must be appended;
- how failures must be reported;
- whether an isolated worktree is required.

## Done definition

Work is done only when all of the following are true:

- the requested scope and relevant acceptance criteria are met;
- required focused and broader validation has run successfully;
- failures are fixed or clearly documented with impact and next action;
- behavior changes have appropriate tests or documented manual evidence;
- `Documentation.md` contains the execution and validation evidence;
- any changed goal, plan, setup, or policy document is current;
- privacy, security, performance, and rollback implications have been addressed where relevant;
- the final diff is scoped, reviewable, and free of unrelated changes.

