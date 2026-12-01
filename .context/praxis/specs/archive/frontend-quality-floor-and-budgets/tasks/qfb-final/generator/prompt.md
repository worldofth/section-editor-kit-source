# Generator Prompt — qfb-final (Spec completion admin)

You are a generator implementing the final closure step of the `frontend-quality-floor-and-budgets` spec. The full-spec review (`qfb-review-full`) has APPROVED. Your job is the mechanical bookkeeping that closes the spec: append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, and write a `## Closure Disposition` section into the spec's `spec.md`. No code changes, no SKILL edits, no framework/template edits, and no diagram edits (the `architecture/frontend-quality-floor-flow.md` status->`implemented` flip is `qfb-review-full`'s closure action and has already been performed by its documentation step).

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Three file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `frontend-quality-floor-and-budgets`, following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove the `frontend-quality-floor-and-budgets` entry (the entire YAML map item under `specs:`).
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`** recording the closure outcome — most importantly the Assumption Validation Log rows that do NOT close (A1/A2/A3/A5/A6).

The order matters for steps 1-2: write the completion entry first, then remove from active, so the spec stays discoverable in at least one index if either step fails.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground both the `completed.yaml` summary and the `## Closure Disposition`:

1. `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/full-spec-review.md` — the closure review's verdict and, critically, its **Appendix E (AVL Closure Disposition)** and **Appendix C (Acceptance-Criteria Closure Re-Affirmation)**. Appendix E is the authoritative source for the closure disposition you write in step 3 — transcribe its grounded verdicts, do not invent dispositions.
2. The latest `.context/praxis/specs/frontend-quality-floor-and-budgets/progress/session-*.md` (the `qfb-review-full` documentation session) — for the recorded APPROVE date, the human's three-gate decisions, the green-gate results, and the diagram-flip outcome.
3. `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, Assumption Validation Log, Review Triggers.
4. `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/index.yaml` — `meta.deviation_tracking` (`current_count`, `tasks_with_deviations`) and phase/task status.
5. `.context/praxis/specs/frontend-quality-floor-and-budgets/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml`. The recent full-shape entries (near the end of the file) carry `name / path / status / completed / summary`; the older entries near the top carry only `name / path` because they were bulk-archived. Use the **`frontend-framework` entry as the canonical reference** — it is the just-closed parent sibling this spec extends, the most recent from-scratch full-shape closure, and it uses the in-place `path: .context/praxis/specs/frontend-framework` convention (recent completions stay in-place; only older specs were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass). Mirror its key set and `summary` shape. (If for any reason the `frontend-framework` entry is not present, fall back to the `marketing-framework` entry — the previous full-shape sibling closure — and confirm the in-place path convention.)

The entry uses the five keys `name / path / status / completed / summary`. **The `path` field points at the in-place spec directory `.context/praxis/specs/frontend-quality-floor-and-budgets`** — NOT an archive path. Do NOT move the spec directory and do NOT point `path` at `archive/`. Set `status: completed` and `completed:` to the APPROVE date recorded in the `qfb-review-full` documentation session (today's date if that session recorded closure today).

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate paragraphs), matching the density of the `frontend-framework` reference entry. Ground it in the sources above and cover:

- **What the spec built**: an extension of the closed `frontend-framework` spec that raises a mechanical quality floor beneath the human eye and adds an expressive-budget layer, both hanging off a single compiled `design-contract.md` derived from `brand`. Name the concrete deliverables: the `generate:design-contract` / `check:design-contract` generator+freshness pair (cloning the `generate:tokens` pattern); the borrowed Apache-2.0 Impeccable detector floor run against flattened/rendered DOM at the Phase 3 gate; the five-axis expressive-budget vocabulary (`color-strategy` / `typographic-expression` / `depth-materiality` / `motion` / `delight`) with the additive `budget-profile` pin key under four-source parity; the deterministic `getAnimations()` motion-measurement pass outside the determinism envelope; the fresh-context adversarial pre-read at the gate; and the formalized frontend->brand feedback loop (the `brand-proposal.md` shape + the propose-never-author boundary).
- **This spec's first executable-script surface**: the four node scripts (`scripts/generate-design-contract.mjs`, `scripts/check-design-contract-freshness.js`, `scripts/design-floor.mjs`, `scripts/design-motion.mjs`) with their Vitest suites, carrying the `subprocess-injection-via-args-array` discipline (execFile + args array) and the pinned/vendored-with-deps detector (never a deps-less checkout).
- **Phase-by-phase outcomes**: one or two sentences per phase (1 compiled design-contract; 2 detector floor integration; 3 expressive-budget layer; 4 motion-measurement pass; 5 adversarial pre-read; 6 frontend->brand feedback loop), naming deliverables and any significant finding (e.g. Phase 4's iter-2 pre-navigation filesystem-swap escape from the determinism envelope; the reduced-motion session-leak reset in qfb-4-2).
- **The four-source pin-schema parity**: byte-symmetric `budget-profile` across the `design` SKILL Element 4, the `library` SKILL Element 3, the two pin templates, and spec Data Models — the `cross-source-schema-parity` (weight 5) audit held; re-affirmed at closure (Appendix B).
- **Behavioural / browser validation outcomes**: the live agent-browser road-tests across Phases 2 and 4 (floor call fires at the correct point and surfaces real findings; motion pass returns non-zeroed authored durations outside the envelope) per `conversational-skill-validation-discipline`; and that the code gates (type-check / lint / test / build) were re-confirmed green at HEAD by the full-spec review.
- **Assumption Validation Log closure**: **A4 Confirmed** (dual-audience contract coexists with the detector's YAML-subset parser; unknown keys inert); **A1, A2, A3, A5, and A6 remain Pending by design**, deferred to the framework's first real non-fixture design-session fan-out as first-cycle reality-tests (this spec authored infrastructure exercised by downstream design sessions, not a live fan-out within the spec).
- **Quantitative deliverables**: node scripts (4) + their test suites, the design-artefact/contract deliverables, total sessions (read `total_sessions`), and the deviation count (read `meta.deviation_tracking.current_count` and `tasks_with_deviations`) — report it honestly, noting the overrun above the expected 3-4 was concentrated in the genuine-unknown tasks (qfb-4-1's motion script) and adjudicated by the review as legitimate in-scope discovery (or per whatever the review actually recorded).
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A-E highlights (dual-write sweep PASS across phases 1-6; framework/script schema self-consistency PASS incl. the four-source pin parity; Acceptance Criteria MET; portability residue zero in `.frameworks/frontend/`; AVL closure disposition) plus the architecture diagram flipped `prescriptive -> implemented`.
- **Lessons / template impact**: any lesson or template-catalogue change the review-fix landed — read the review-fix handoff / latest session to confirm what actually landed (likely none on a clean APPROVE).

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: ...` map). Verification after writing: `rg -F 'frontend-quality-floor-and-budgets' .context/praxis/specs/completed.yaml` returns >= 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. `frontend-quality-floor-and-budgets` is the ONLY entry under `specs:` (it carries `name / path / status / summary`, with a multi-line folded summary). Edit the file to remove the entry entirely — every field and the whole folded summary block — leaving the file with `specs: []` (an empty list under the `specs:` key) and the top-of-file comments preserved. Do NOT delete `active.yaml` itself. Verification after editing: `rg -F 'frontend-quality-floor-and-budgets' .context/praxis/specs/active.yaml` returns 0 matches.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` (after the `## Review Triggers` section). This durable in-spec record exists because the qfb AVL does not fully close — and per lesson `spec-trajectory-decisions-in-spec-durable-records` a closure decision that lives only in a review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content from the full-spec review's Appendix E — do not invent dispositions; transcribe the review's grounded verdicts.

The section must state, in flowing prose:

- The closure date and that the spec closed following `qfb-review-full`'s APPROVE verdict (cite `reviews/full-spec-review.md`).
- That the Acceptance Criteria were re-affirmed MET at closure (Appendix C), with the code gates (type-check / lint / test / build) green at HEAD.
- That the architecture diagram (`architecture/frontend-quality-floor-flow.md`) was flipped from `prescriptive` to `implemented` at closure.
- The AVL closure disposition: **A4 Confirmed**; and — stated plainly — that **A1 (the flatten step feeds rendered DOM across arbitrary variants), A2 (the five expressive axes are the right orthogonal set), A3 (leveled budget values are reliably producible and gradeable), A5 (out-of-box = maxed-with-fundamentals-intact is expressible without floor drift), and A6 (delight is budgetable beyond motion + compositional boldness) remain Pending by design**, deferred to the framework's first real non-fixture design-session fan-out as first-cycle reality-tests per the Review Triggers, with the one-line reason each cannot validate without a lived multi-variant descent (each carries only partial / illustrative / two-variant-smoke evidence from an authoring-time spec, never a live fan-out; the spec's How-We'll-Learn and Review Triggers schedule exactly that downstream reality-test).
- The first-cycle watch-items carried forward for the framework's first real dogfood design session: the borrow-and-flatten cross-variant certification (A1), the five-axis orthogonality-in-practice + human/model gradeability (A2/A3/A5), and the full delight budgeting beyond motion (A6).

Do NOT alter the existing Assumption Validation Log table rows (the per-phase documentation steps and any review-fix already set them); the Closure Disposition is a new prose section that *references* them, not an edit to them.

## What You Do Not Do

- Do NOT edit any file under `.frameworks/frontend/` — the framework deliverables are frozen.
- Do NOT edit the node `scripts/`, the generated `design-contract.md`, `package.json`, `config/commands.json`, or the `playground/` infra.
- Do NOT edit `architecture/frontend-quality-floor-flow.md` — the diagram status flip is `qfb-review-full`'s closure action, already done.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure Disposition` section; do not touch the AVL table or any other section.)
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the three edits, write a generator-result handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed, left `specs: []`), `spec.md` (one `## Closure Disposition` section appended).
- **Verification commands run**: the two `rg -F 'frontend-quality-floor-and-budgets'` checks (completed >= 1, active = 0), plus a `rg -F '## Closure Disposition' .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` returning 1, plus a `git diff -- .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` confirming the AVL table rows were not touched (only the appended section shows as added lines).
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: enumerate the task's prescribed `lessons` array (empty for qfb-final — state the array is empty explicitly).

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a description of what you wrote.
