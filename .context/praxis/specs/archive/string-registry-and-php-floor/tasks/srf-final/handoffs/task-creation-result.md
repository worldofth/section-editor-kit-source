# Task Creation Result — srf-final

## Task overview

- **ID:** srf-final
- **Title:** Spec completion — remove from active, add to completed
- **Phase:** 999 (spec closure)
- **Type:** standard task (standard-pipeline shape: generator → evaluator → documentation)
- **Dependencies:** srf-review-full (the full-spec review must pass first)

The terminal task of the `string-registry-and-php-floor` spec. It performs the closure bookkeeping: remove the spec's entry from `.context/praxis/specs/active.yaml` and append a `status: completed` entry to `.context/praxis/specs/completed.yaml`. Runs only after `srf-review-full` passes.

## Template catalogue patterns referenced

- **Base pipeline:** `templates/base/standard-pipeline.yaml`.
- **generator/general.md** — the backbone for a trivial, well-specified mechanical edit. The prompt inlines the literal old-block shape for the `active.yaml` removal and the full new-entry block for the `completed.yaml` append, so the generator applies both surgically with an at-runtime live read first.
- **evaluator/prompt-markdown-only.md** — the deliverable is two YAML data-index edits with `validations: []` and no runtime gate, so the standard mechanical checks (type-check/lint/test/build/php-test) do not apply. The evaluator runs Phases S (structural), P (pattern-parity vs sibling completed entries), and Q (qualitative diff read); Phase Po is skipped (project-own praxis state, not portable content); Phase R is N/A.
- **documentation/standard.md** — no deviation expected from a mechanical two-file edit; the standard status-tracking + progress-recording flow applies.

Approach = **adapting** the recent `ffr-final` precedent, which is the same task shape at the same phase (999). All three prompts follow `ffr-final` closely.

## Validations rationale

`validations: []`. The deliverable is two YAML data-index edits with no automated runtime gate — no code, no tests, no build. Confirmed against `.context/praxis/config/commands.json`: none of the validation commands apply to editing praxis spec-index YAML. This matches the `ffr-final` precedent and the markdown-only evaluator variant.

## Prompt design choices

The prompts are optimised to prevent the **one way this task can go wrong**: `active.yaml` currently holds TWO spec entries (`string-registry-and-php-floor` and `rest-security-hardening`), so — unlike the `ffr-final` precedent, where `frontend-flow-restructure` was the last active spec and removal correctly left `specs: []` — the generator must remove ONLY the `string-registry-and-php-floor` list item and LEAVE `rest-security-hardening` intact. This constraint is stated as a CRITICAL callout in the generator prompt (with the explicit "not `specs: []`" warning and a structural-marker fallback), re-checked as a first-class CRITICAL assertion in the evaluator's Phase S (both "entry gone" AND "rest-security-hardening survives, list non-empty"), and re-stated in the documentation prompt's commit-message body and manifest. The divergence from the precedent is the single highest-risk aspect of this otherwise-trivial task, so it is guarded at all three steps.

Secondary choices: the completed-entry `path` points at the live folder (Option-1 scoping; physical `git mv` to `archive/` deferred as post-closure housekeeping), and the completed date is `2026-09-24`. The generator reads `completed.yaml` live and appends after the current final entry rather than hardcoding "the last entry is X" (the tail of that file has moved since the `ffr-final` precedent was authored). The completed summary is a faithful paragraph-scale account of the six-phase reshape + compatibility floor, matching the substantive-sibling parity target the evaluator's Phase P checks.

No static context files were created — the prompt inlines both edit shapes and every path it references, so a context file would only restate the prompt.

## Concerns and risks

- **The two-entry `active.yaml`** is the load-bearing risk, guarded as described above. If `rest-security-hardening` is closed or a third spec is added before this task runs, the live-read + structural-marker instruction still holds (remove only the one named item), but the inlined "two entries at authoring time" note would be stale — the generator is told to reconcile against the live file, so this degrades gracefully.
- **`completed.yaml` tail drift.** The generator appends after the live final entry rather than a named one, so a new completed spec landing between authoring and execution does not break the append.
- **No runtime gate.** As a `validations: []` task the only safety net is the evaluator's structural/parity/qualitative read; there is no test to catch a malformed YAML. The evaluator's Phase S explicitly asserts valid-YAML shape on both files to compensate.
- **Ordering dependency.** `srf-final` must run strictly after `srf-review-full` passes; the documentation step of `srf-review-full` sets `next_task: srf-final`, and this task's dependency array enforces it. A premature run (before the review) would migrate an unreviewed spec — but the pipeline's dependency gating prevents that.
