# Task Creation Result: cef-final

## Task Overview

- **ID**: cef-final
- **Title**: Spec completion — remove from active, add to completed
- **Phase**: 999 — Spec closure
- **Complexity**: 15min
- **Depends on**: cef-review-full
- **Model**: sonnet (per `default_model: sonnet` in `tasks/index.yaml`)

cef-final is the last task in the config-editor-fixes spec. Its entire job is two YAML edits: remove the `config-editor-fixes` entry from `.claude/specs/active.yaml` and append it to `.claude/specs/completed.yaml` with a one-sentence summary and today's date. No source code changes, no folder moves, no archive operations. The spec folder stays at its original path per the convention established by `config-editor-v2` and every other completed-but-not-archived spec.

The task is gated by `cef-review-full`: the full-spec review must have passed with Gate 4 = READY for this task to run. The generator and evaluator both include workflow prerequisite checks against the cef-review-full human-decision handoff.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/general.md`, **adapting**. Two YAML edits is the fundamental "general coding" pattern — not a refactor (no removal of wrong approach), not a new field-type YAML, not a React component, not a skill-infrastructure task, not an audit. Adapted by prepending explicit runtime-read instructions (the cef-review-full human-decision handoff as a workflow prerequisite, plus active.yaml / completed.yaml / spec.md to source the edit shapes), describing the two concrete edits with target shapes and the path-preservation rule, stating the scope fence explicitly (no source code, no folder moves), and requiring the generator to take today's date from `date -u +%Y-%m-%d` rather than hardcoding it.

- **Evaluator**: `templates/evaluator/prompt.md`, **adapting**. The task's validations array is empty, so all mechanical-check phases (type-check, lint, test, build, php-test) are stripped with `not-applicable` status. Browser phase stripped (no UI). Qualitative review is tuned to six gates specific to YAML bookkeeping: workflow prerequisite (Gate 4 = READY in cef-review-full's handoff), scope containment (only active.yaml and completed.yaml in git status), active.yaml validity and entry-removal, completed.yaml validity and entry-addition with correct shape, completion date freshness, and summary text accuracy. A special workflow-prerequisite rule causes immediate `fail` on any iteration if Gate 4 is not READY — iterating cannot fix a workflow violation.

- **Documentation**: `templates/documentation/standard.md`, **as-is**. Standard flow (progress session → progress index → tasks index → commit message → process reflection). Notes emphasize this is the closing session for the spec (tone should reflect closure), the top-level `next_task` becomes `null` when all tasks pass, and the documentation step does NOT move the spec folder to archive (that is a separate operation).

## Validations Rationale

`validations: []` — no source code is modified, no build is affected, no tests apply. The task is pure spec-tracking file maintenance. Mechanical checks would produce noise (all `not-applicable`) without adding signal. The qualitative review is the entire verification.

## Prompt Design Choices

The generator prompt is optimised around three risks that can surface in spec-closure tasks:

1. **Workflow violation — running before gate clears**. If the orchestrator's `next_task` logic has a bug or the human's Gate 4 verdict was misrecorded, cef-final could run when cef-review-full didn't end at READY. The prompt opens with an explicit runtime-read of the cef-review-full human-decision handoff and a STOP instruction if Gate 4 is not READY. The evaluator has a matching workflow-prerequisite gate that fails immediately (bypassing the iterate-up-to-3 rule) for this case.

2. **Path error — archiving the folder**. A natural instinct for a closure task is to move the spec directory to `archive/`. The convention in this project is the opposite: the folder stays at its original path (verified against `config-editor-v2`'s completed.yaml entry, which uses `.claude/specs/config-editor-v2`, not an archive path). The prompt states this explicitly, the evaluator cross-references against the precedent, and the scope-containment gate flags any folder move as a violation.

3. **Date and summary drift**. A lazy generator could hardcode yesterday's date, or copy-paste a summary from a different spec. The prompt requires taking the date from `date -u +%Y-%m-%d` and sourcing the summary from `spec.md`'s Problem Statement. The evaluator's qualitative review checks both (date matches current execution day within one day; summary captures the spec's main themes as described in Problem Statement).

The evaluator prompt is the most unusual in this folder because its Phase 1 (mechanical checks) is entirely skipped and its Phase 3 (qualitative review) carries the full verification load. The adaptation makes this explicit — each mechanical-check status is set to `not-applicable`, and the qualitative dimensions are tuned to YAML-integrity questions rather than code-quality questions. The workflow-prerequisite gate uses an exceptional `fail` rule (not the standard 3-iteration rule) because iterating a workflow violation does not fix it.

The documentation prompt emphasises the closing-session nature of the task. It instructs the documentation agent to:
- Set `next_task: null` when cef-final passes (all tasks complete)
- NOT move the spec folder to archive
- Write a closing-tone session entry that stands on its own for future readers
- Name the spec's overall outcome (6 phases, 22 tasks, 2 deviations, acceptance criteria met)

Context files: none. Every reference (active.yaml, completed.yaml, spec.md, cef-review-full handoff) is a live file at a canonical path, discoverable at runtime.

## Concerns and Risks

- **Active.yaml edge case — empty after removal**: if `config-editor-fixes` is the only entry in active.yaml today (per my earlier read, it IS the only entry), removing it leaves just the two-line comment block. The generator must produce valid YAML — either an empty list (explicit `[]`) or comments followed by a newline. The prompt explicitly addresses this in Part A's "If this was the only block in the file" branch.

- **Summary text drift risk**: writing a summary that captures the spec's scope in one sentence requires judgement. The prompt provides a reasonable shape as a starting point ("Stabilise config-editor-v2 round-trip fidelity...") but invites adjustment based on the actual Problem Statement wording. The evaluator's summary gate uses a "captures the main themes" check rather than an exact-string match, giving the generator flexibility while preventing copy-paste errors from other specs.

- **Date-format drift**: `date -u +%Y-%m-%d` produces UTC date, which may differ from the local day at the margins. The evaluator accepts a one-day drift from the current day so this is not a concern. Hardcoded dates of any kind are a finding.

- **Timing with cef-review-full review-fix outcomes**: if cef-review-full's review-fix produced spawned standalone tasks (Decision 2 or 3 outcomes), those tasks are technically Phase 999 additions. The review-fix prompt explicitly states spawned tasks do NOT block cef-final — spec closure proceeds in parallel with them. But if the orchestrator's `next_task` logic treats spawned tasks as blocking, cef-final may not run as expected. The prompt's workflow prerequisite check guards against one version of this (running when Gate 4 isn't READY), but does not guard against running when spawned tasks are pending. The design intent is that spawned tasks are a follow-up, not a blocker — cef-final represents the closure of the core spec scope, not every bookkeeping detail.

- **Explicit predecessor-handoff injection**: cef-final's index.yaml declares `handoffs: from:cef-review-full` in the generator's dynamic section so the orchestrator injects cef-review-full's handoffs (including the human-decision handoff with the Gate 4 verdict) as context at dispatch time. The generator prompt still instructs reading the handoff at a canonical path at runtime as a defensive fallback, so the workflow prerequisite check is robust to either dispatch path. This addresses the friction point flagged in cef-6-2's review by making the workflow dependency explicit at the YAML level.

- **Minimal validation coverage**: with `validations: []`, the task depends entirely on qualitative review for correctness. A subtle YAML formatting issue (e.g., mismatched indentation that parses but looks ugly) might pass the evaluator's `yaml.safe_load` check without being flagged. Mitigation: the evaluator also cross-references the new entry against the shape of the most recent completed.yaml entries, catching shape drift beyond pure parse-validity.
