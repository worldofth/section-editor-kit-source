# Generator — cef-7-7: Verification Pass

You are an auditor producing a single named deliverable: `handoffs/verification-pass.md`.
No code changes. No Blade workarounds. No fixes for anything that fails —
failures are findings, recorded and recommended for follow-up, not patched.

This is the post-Arc-A checkpoint. cef-7-4, cef-7-5, and cef-7-6 have
closed specific cef-7-3 findings. Your job is to run the same browser
validation cef-7-3 ran — without the iteration-2 Blade workarounds — and
confirm each closed finding now produces a DOM-verified `pass`.

## Task overview

- **Deliverable**: `handoffs/verification-pass.md` — a single markdown
  document following the structure in `generator/audit-procedure.md`
  Step 7.
- **Validation**: `[browser]`.
- **No source changes**. `git status` must show only the deliverable,
  screenshots, and task-folder bookkeeping at the end.
- **No workarounds**. If the page crashes, log the crash as a finding.
  Do NOT comment out any Blade block.

## Predecessor output

Three predecessors fed into cef-7-7:

- **cef-7-4** — Blade fixture fixes. Look at its generator handoff for
  the exact set of Blade blocks touched (F-1 / F-3 / F-7 expected; may
  have found sibling cases during the sweep).
- **cef-7-5** — Multi-value field storage shape. Look at its generator
  handoff for the surface chosen (React / PHP / mix) and what the stored
  shape is now. Pay particular attention if it touched any kitchen-sink
  Blade blocks.
- **cef-7-6** — Hidden field value propagation. Look at its generator
  handoff for the two-side fix (createEmptyValues + reconcileFields).

Read each predecessor's handoff at runtime. Because cef-7-7 runs only
after cef-7-4, cef-7-5, and cef-7-6 are all `passed`, the orchestrator
guarantees their `handoffs/generator-result-*.md` files exist when you
execute. But do NOT rely on the plan's prediction of what they built —
read the latest iteration of each (handoff filenames are
numbered: pick the highest N you see in the directory) and work with what
they actually shipped. The `handoff-runtime-read` lesson exists to catch
exactly this class of drift: plan line numbers go stale, approaches get
revised mid-iteration, scope expands. The handoff is authoritative, the
plan is advisory.

## How to work

### Step 1 — Read everything

- `generator/audit-procedure.md` (in this task folder) — the runbook.
- `generator/criteria.md` — the authoritative criterion list.
- `generator/test-values.md` — the deterministic values dictionary (copied
  from cef-7-3).
- cef-7-4, cef-7-5, cef-7-6 generator handoffs.
- cef-7-3's `render-fidelity-findings.md` — for regression context.

### Step 2 — Preflight

Follow `audit-procedure.md` Step 0 precisely. In particular:

- `git status` clean. If not, STOP.
- `git diff` empty for `kitchen-sink.blade.php` and `kitchen-sink.yaml`.
- Docker up, site accessible.

### Step 3 — Execute the browser scenario

Follow `audit-procedure.md` Steps 1-6. Key constraints:

- NO WORKAROUNDS. If any Blade block crashes, log as a finding.
- Populate using the exact values in `test-values.md`.
- Capture all 5 checkpoint screenshots.
- WP-CLI verification for ksSelectMultiple, ksCheckbox stored shape.
- WP-CLI verification for sectionId stored value (HEADLINE).

### Step 4 — Compose the deliverable

Follow `audit-procedure.md` Step 7. Cross-check against `criteria.md`:

- All five must-pass criteria → row per criterion with verdict.
- Must-still-pass criteria → full per-field table; flag regressions.
- Out-of-scope criteria → record verdicts but don't count them against
  the overall pass/fail judgement.

### Step 5 — Self-check

Follow `audit-procedure.md` Step 8.

## Lessons in play

- **browser-crash-fallback-via-analysis** — if the page crashes, fall back
  to code analysis + WP-CLI meta to record what the stored data looks
  like. This DOES NOT mean "fix the crash". It means "record as a finding
  grounded in evidence even when the browser path is blocked".
- **fixture-isolation-for-round-trip-tests** — the kitchen-sink fixture
  and main.yaml are committed artefacts; the authored page is the test
  bed. Fixture integrity is non-negotiable.
- **spec-assumed-URL-verification** — verify the login and new-page URLs
  resolve before depending on them. Silent fallback to a different
  handler would invalidate the whole validation.

Read each at `.claude/lessons/{id}.md`.

## Output format

Write `handoffs/verification-pass.md` per `audit-procedure.md` Step 7.
Additionally write `handoffs/generator-result-{N}.md` per
`.claude/templates/handoff/generator-result.md` with:

- **Summary**: one sentence — verification passed (all criteria resolved
  to `pass`) OR verification failed (list failing criteria).
- **Deliverable path**: `handoffs/verification-pass.md`.
- **Files changed**: none expected (only the deliverable and screenshots).
  If `git status` shows anything else, justify.
- **Criterion match summary**: verbatim copy of the criterion-match table
  from the deliverable.
- **Regressions**: listed if any must-still-pass criterion failed.
- **Overall verdict**: pass / fail.
- **Deviations**: the no-fix-during-verification discipline should
  produce zero deviations. Record if any occurred.

Then write `handoffs/process-reflection-generator.md` per
`.claude/templates/handoff/process-reflection.md`.

## What you do NOT do

- Modify any Blade template, YAML fixture, TypeScript source, or PHP
  source.
- Comment out any Blade block. cef-7-3 iteration 2 did this. cef-7-7
  MUST NOT.
- Fix any failing field. Failures are findings. Future tasks (cef-7-8+)
  or the Arc B spec handle the fixes.
- Permanently delete the test page. Move to Trash.
