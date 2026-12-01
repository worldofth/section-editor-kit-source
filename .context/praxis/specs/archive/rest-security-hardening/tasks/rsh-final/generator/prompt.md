# Generator — rsh-final: Spec completion (rest-security-hardening)

You are a generator implementing the final closure bookkeeping for the `rest-security-hardening` spec. The full-spec review (rsh-review-full) has passed; your job is to retire the spec from the active index and record it in the completed index following the project's established convention. This is a YAML-only task — no source code, no tests, and no folder move.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Predecessor Output

Your only dependency is `rsh-review-full` (the Phase 999 full-spec review). It is a **review task and produced no code** — its deliverable is a review report at `.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md` plus the review-pipeline handoffs, and it advanced `tasks/index.yaml`'s `current_phase` to 999 and set `next_task` to `rsh-final`. There is no code state to reconcile against. Read the review report and the spec's own artefacts (below) to author a faithful completed-index summary.

## What to do

### Step 1 — Read the spec's actual outcome (author the summary from evidence, not memory)

Before editing anything, read enough to write an accurate one-entry summary:

- `.context/praxis/specs/rest-security-hardening/spec.md` — the problem statement, the five CVE categories, the Acceptance Criteria, and the **Assumption Validation Log** (confirm A1–A6 terminal states at HEAD).
- `.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md` — the full-spec review's verdict and any closure findings/deferrals.
- `.context/praxis/specs/rest-security-hardening/tasks/index.yaml` — the six phases, the task list, and `meta.deviation_tracking` (deviation count for the summary).
- Skim the six `reviews/phase-{1..6}-review.md` and the latest progress sessions for the load-bearing per-phase outcomes.

### Step 2 — Remove the spec from the active index

Read `.context/praxis/specs/active.yaml` with the Read tool, then Edit it to remove the entire `rest-security-hardening` entry from the `specs:` list. It is currently the only entry, so after removal the file's list is empty — write `specs: []` (keep the file's header comment block intact; only the list content changes).

### Step 3 — Append the completed-index entry (match the RECENT in-place convention)

Read `.context/praxis/specs/completed.yaml` with the Read tool and study the shape of the **recent** entries — the specs completed since 2026-08, which are the current convention: `content-generation`, `frontend-framework`, `frontend-quality-floor-and-budgets`, `frontend-flow-restructure`, `starterkit-themes`, `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`. Append a new entry at the end following that convention:

```yaml
- name: rest-security-hardening
  path: .context/praxis/specs/rest-security-hardening
  status: completed
  completed: 2026-09-29
  summary: >-
    <a faithful multi-line prose summary authored from Step 1 evidence>
```

Requirements for the entry:

- `path` is the spec's **in-place** location (`.context/praxis/specs/rest-security-hardening`, no trailing slash — match the sibling formatting). This is the current convention: every spec completed since 2026-08 records an in-place path and leaves its folder under `.context/praxis/specs/`. Do NOT use an `archive/` path and do NOT move the folder — the older archived entries in the top half of `completed.yaml` are the superseded pattern, not the one to follow.
- `completed: 2026-09-29` (today's date; do not invent a different one).
- `summary` is a substantive `>-` block modelled on the recent sibling entries — flowing prose (per the project communication style), not a bullet list. Cover: the five-CVE-category framing and what shipped per phase (P1 authorization raise via `manageOptionsPermission()`; P2 the shared field-type-aware `SectionDataSanitizer` at every `_sek_data`/`section_data` write callsite, gated on lacking `unfiltered_html`, render left pass-through; P3 input-bounding + inert-when-absent pagination reusing `usage/rebuild`; P4 Blade `view()` traversal parity + ConfigFileManager `.yaml`/`.yml` whitelist; P5 CSRF audit + DoS-responsibility docs + starter-kit escaping sweep; P6 the pre-ship verification sweep); the explicit out-of-scope decisions (SQL injection — surface clean; rate-limiting — replaced by input-bounding); the A5 constraint held (zero React/TS changes, server-side only); the AVL terminal state; the deviation count vs budget; and the full-spec review outcome and validation-gate state at HEAD. Do NOT fabricate numbers — take counts (deviations, tests) from the actual artefacts; if a figure is not readily available, describe the outcome qualitatively rather than inventing a value.

### Step 4 — Do NOT move the spec folder

The spec folder stays at `.context/praxis/specs/rest-security-hardening/` — the current convention leaves completed specs in place, and `completed.yaml` records that in-place path. Perform only the two YAML edits above. (There is also a hard mechanical reason not to move it: rsh-final lives inside this tree, and the still-pending evaluator and documentation steps plus the orchestrator read `tasks/rsh-final/`, `progress/`, and `tasks/index.yaml` at this path.)

## Boundaries

- Edit only `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. Touch no source code, no tests, no other spec's files.
- Do not run `git commit`/`git add`/`git mv` — the orchestrator owns the commit, and no folder move occurs.
- Do not alter the spec's own `tasks/index.yaml` status fields — the documentation step owns those.

## Output

Return your summary using the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: the two files edited, the completed-index entry you appended (quote it, showing the in-place `path`), and confirmation that `active.yaml`'s list is now empty and the spec folder was left in place.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
