# Evaluator Prompt — ipd-final (Spec completion admin)

You evaluate the in-plugin-docs spec-completion admin task. The deliverable is three edits to markdown/YAML index-and-spec files — there is no runtime code. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — **read that template at runtime and follow it**. The task's `validations` array is empty (`[]`); Phase 1 (Mechanical Checks) is dropped entirely. Run the always-on Phases **S** (Structural), **P** (Pattern-Parity), and **Q** (Qualitative); **skip Phase Po** with the documented rationale below; skip the conditional phases (C, A, Behavioural-S, R, E) — none of their prescribing lessons or flags apply to this task.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Search-tool discipline: use `rg` (grep is aliased to `rp`); never `grep -E`; `rg -F` for literal patterns carrying `{ [ | # --`; pass leading-`-` patterns after `--` or via `-e`.

Confirm the task's `validations` array in `tasks/index.yaml` is empty before proceeding. If it is not, stop and flag — this variant assumes no mechanical validations.

## Phase S — Structural Verification

The generator made three edits. Verify each landed and that nothing outside scope was touched.

1. **completed.yaml gained the entry.** `cd /data/projects/wp-component-editor/ && rg -F 'in-plugin-docs' .context/praxis/specs/completed.yaml` returns >= 1. Read the appended entry and confirm it carries the five keys `name / path / status / completed / summary`, that `status: completed`, and that **`path: .context/praxis/specs/in-plugin-docs`** (the in-place path — NOT an `archive/` path). An archive path here is a finding (it contradicts the recent-completion convention and the ipd-final scope decision).
2. **active.yaml lost ONLY the in-plugin-docs entry.** `cd /data/projects/wp-component-editor/ && rg -F 'in-plugin-docs' .context/praxis/specs/active.yaml` returns 0. **AND** `cd /data/projects/wp-component-editor/ && rg -F 'rest-security-hardening' .context/praxis/specs/active.yaml` still returns >= 1 — the other active spec MUST survive; a collaterally-removed `rest-security-hardening` entry is a High-severity finding. Confirm the surrounding `specs:` key and the top-of-file comments survive.
3. **spec.md gained the Closure Disposition.** `cd /data/projects/wp-component-editor/ && rg -F '## Closure Disposition' .context/praxis/specs/in-plugin-docs/spec.md` returns exactly 1, positioned after `## Review Triggers` at the end of the file. Confirm the existing `## Assumption Validation Log` table was NOT edited: `cd /data/projects/wp-component-editor/ && git diff -- .context/praxis/specs/in-plugin-docs/spec.md` should show only the appended `## Closure Disposition` section as added lines — no hunks inside the AVL table. An edited AVL table row is a finding (the disposition is a new prose section that references the rows, not an edit to them).
4. **Scope containment.** `cd /data/projects/wp-component-editor/ && git status` — the only modified files should be `completed.yaml`, `active.yaml`, `spec.md`, plus task-folder bookkeeping (handoff results, process reflections; the progress/tasks index edits belong to the documentation step, which has not run yet — they should NOT appear from the generator). No file under `site/web/app/plugins/`, no other spec's tree, may appear. Any such entry is a Phase S finding.

If any structural check fails, capture the evidence (`rg` / `git diff` / `git status` output) and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The completion entry mirrors the most recent full-shape entry in `completed.yaml` (at authoring time, `docs-voice-remediation`). Diff the appended entry's shape against that reference entry: same five keys in the same order, same `>-` folded-block-scalar form for `summary`, comparable summary density (within roughly +-50% of the reference entry's length). A missing key, a wrong scalar style (e.g. `|` block instead of `>-` folded), or a summary an order of magnitude thinner than the reference is a pattern-parity finding → `iterate`.

## Phase Po — Skipped

Praxis-framework markdown/admin task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The deliverable edits this project's own praxis spec-tracking indexes (`active.yaml`, `completed.yaml`) and this spec's own `spec.md`; a portability grep would surface this project's own identifiers, which are expected — they are not portability leakage. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

1. Read the appended `completed.yaml` entry in full. Confirm the summary is grounded (the phase-by-phase outcomes, the quantitative counts, and the full-spec-review verdict match what the sources actually say — spot-check the deviation count against `meta.deviation_tracking`, the session total against `progress/index.yaml`, the task count against `tasks/index.yaml`, and the `completed:` date + AVL disposition against the review's Appendix A). A summary that misstates a count, claims a verdict the review did not give, or claims an AVL row Confirmed that Appendix A left Pending is a finding.
2. Read the `## Closure Disposition` section in `spec.md`. Confirm it states the closure date + APPROVE verdict (citing `reviews/full-spec-review.md`), the AC re-affirmation, and — the load-bearing content — that **A1-A5 all remain Pending-by-design** (mechanism proven, lived event not yet occurred, per row) AND that the **open pre-publish review trigger** (swap `SEK_DOCS_BASE_URL` from the `http://localhost:4321/` placeholder to the real domain) is recorded as still open at closure. A Closure Disposition that silently claims any AVL row Confirmed, omits the Pending-by-design framing, or drops the open pre-publish base-URL trigger is a High-severity finding — the whole reason this section exists is to record the un-closed rows and the open trigger honestly (lesson `spec-trajectory-decisions-in-spec-durable-records`).
3. Internal coherence: the `completed.yaml` summary's AVL / trigger claims and the `spec.md` Closure Disposition's claims must agree with each other and with the review's Appendix A. Cross-check for drift.

### Qualitative Feedback Rules

Be specific — cite exact file paths and quote the problem. Do not flag style nitpicks. If no issues are found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Output Format

Return the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` with the verdict (`pass` / `iterate` / `fail`), the per-phase results (S / P / Q, plus the documented Po skip), and any findings with file:line evidence. Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only. Do not run git commit — the orchestrator owns commits.
