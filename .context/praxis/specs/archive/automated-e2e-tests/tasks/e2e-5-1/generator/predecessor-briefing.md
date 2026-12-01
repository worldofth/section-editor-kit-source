# Predecessor Briefing: e2e-5-1

This file quotes the canonical schema text verbatim from the two upstream sources you must mirror when authoring the `TriageReport` TypeScript interface. The quotes are the **layer 2 of the cross-source schema parity defence** — the prompt directive (layer 1) names the discipline; this file gives you clean canonical text to draft against; the evaluator's grep audit (layer 3) catches any drift if the prior two layers fail.

**Live files win.** If the quotes below disagree with the live source files when you read them, the live files are authoritative and this briefing has drifted. Re-read:

- `.context/praxis/specs/automated-e2e-tests/spec.md` — Data Models section
- `.frameworks/praxis/routes/run-e2e/SKILL.md` — Triage Summariser Report Shape section (lines 76–98)

Note any divergence in the handoff's Concerns section so this briefing can be refreshed for downstream tasks.

---

## Canonical schema source 1 — spec.md (Data Models section)

Quoted verbatim from `.context/praxis/specs/automated-e2e-tests/spec.md`, the final paragraph of the Data Models section:

> The triage-summariser report is a JSON-serialisable structure with seven top-level keys: `header` (project, spec, test title, status, duration, retry), `failed_step` (action, selector, error, stack), `recent_actions` (last five with timing), `console` (errors and warnings in the ~5s before failure), `network` (failed requests), `screenshots` (paths or base64 refs to last-pass and failure-moment), and `dom_snippet` (cropped DOM at failure step around the failing selector).

The seven top-level keys, in the order they are pinned: `header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`.

---

## Canonical schema source 2 — run-e2e SKILL.md (Triage Summariser Report Shape)

Quoted verbatim from `.frameworks/praxis/routes/run-e2e/SKILL.md`, the "Triage Summariser Report Shape" H2 (lines 76–98 as of e2e-4-1 close):

> The seven sections, in order:
>
> 1. **Header** — `project` (e.g., `kitchen-sink-free`), `spec` path (the `.ts` file), `test_title`, `status` (`passed`|`failed`|`skipped`|`timedOut`), `duration_ms`, `retry_count`.
>
> 2. **Failed step** — the `action` (e.g., `click`, `fill`, `waitForSelector`), `selector` (the locator string), `error_message`, and `stack_trace_pointer` (path + line number in the spec file).
>
> 3. **Recent actions** — the last five actions recorded before failure, each with `action`, `selector`, and `duration_ms`. Data source: `pwtrace step --format json`.
>
> 4. **Console** — console errors and warnings emitted within approximately five seconds before the failure step. Each entry: `type` (`error`|`warning`), `message`, `timestamp_offset_ms`. Data source: `pwtrace show --format json`.
>
> 5. **Network** — failed network requests in the same window. Each entry: `method`, `url`, `status`, `response_body_snippet`. Data source: `pwtrace show --format json`.
>
> 6. **Screenshots** — references to the last-pass screenshot and the failure-moment screenshot. Each entry: `moment` (`last-pass`|`failure`), `path` (relative to project root) or `base64`. Data source: `pwtrace summary --format json`.
>
> 7. **DOM snippet** — cropped DOM around the failing selector at the failure step. Focussed on the element the action was targeting; trimmed to ~200 lines. Data source: `pwtrace show --format json`.

Per-section field summary (extracted from above for parity-table use):

| Section key (top-level) | Per-entry fields | Data source |
|---|---|---|
| `header` | `project`, `spec`, `test_title`, `status`, `duration_ms`, `retry_count` | (composed; not from a single pwtrace command) |
| `failed_step` | `action`, `selector`, `error_message`, `stack_trace_pointer` | `pwtrace summary` (most likely) + `pwtrace show` for stack |
| `recent_actions` | `action`, `selector`, `duration_ms` | `pwtrace step --format json` |
| `console` | `type`, `message`, `timestamp_offset_ms` | `pwtrace show --format json` |
| `network` | `method`, `url`, `status`, `response_body_snippet` | `pwtrace show --format json` |
| `screenshots` | `moment`, `path` (or `base64`) | `pwtrace summary --format json` |
| `dom_snippet` | (string) | `pwtrace show --format json` |

The `status` enum values — `passed`, `failed`, `skipped`, `timedOut` — match Playwright's own status enum. Use them verbatim.

The `moment` enum values — `last-pass`, `failure` — are pinned by the SKILL.md. Use the hyphen form (not `last_pass` or `lastPass`).

---

## Predecessor handoffs (for reference, not required reading)

If the live SKILL.md and spec.md disagree at the moment you read them, the e2e-4-1 generator-result handoff is the original authoring record and may help reconcile:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-4-1/handoffs/generator-result-1.md`

The e2e-1-1 task installed `pwtrace@^0.3.0` to `package.json` devDependencies (lockfile pinned). The CLI is on PATH; you do NOT `npm install` in this task.

---

## Cross-source parity table to embed in your handoff

Your Acceptance Reasoning section in `handoffs/generator-result-1.md` should include a table like:

| Section key | TS interface line (`triage-summariser.ts`) | spec.md line (Data Models) | SKILL.md line (Triage Summariser Report Shape) |
|---|---|---|---|
| `header` | (cite line) | (cite line) | (cite line) |
| `failed_step` | (cite line) | (cite line) | (cite line) |
| ... etc. for all seven keys ... |

The evaluator's Schema-Parity Audit phase greps for each key across all three files and confirms parity; the table makes the audit auditable.
