# Generator Prompt — fr-final (Spec completion admin)

You are a generator implementing the final closure step of the frontend-framework spec. The full-spec
review (fr-review-full) has APPROVED. Your job is the mechanical bookkeeping that closes the spec:
append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, and write a `##
Closure Disposition` section into the spec's `spec.md`. No code changes, no SKILL edits, no
framework/template edits, and no diagram edits (the architecture diagram's status→`implemented` flip
is fr-review-full's closure action and has already been performed by its documentation step).

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Three file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `frontend-framework`,
   following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove the frontend-framework entry (the entire
   YAML map item under `specs:`).
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/frontend-framework/spec.md`**
   recording the closure outcome — most importantly the Assumption Validation Log rows that do NOT
   close (A1/A2/A4/A6/A7).

The order matters for steps 1–2: write the completion entry first, then remove from active, so the
spec stays discoverable in at least one index if either step fails.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground both the `completed.yaml` summary and the `## Closure
Disposition`:

1. `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md` — the closure review's
   verdict and, critically, its **Appendix E (AVL Closure Disposition)** and **Appendix C (AC Closure
   Re-Affirmation)**. Appendix E is the authoritative source for the closure disposition you write in
   step 3.
2. The latest `.context/praxis/specs/frontend-framework/progress/session-*.md` (the fr-review-full
   documentation session) — for the recorded APPROVE date, the human's three-gate decisions, and the
   diagram-flip outcome.
3. `.context/praxis/specs/frontend-framework/spec.md` — Problem Statement, Architecture Overview,
   Acceptance Criteria, Assumption Validation Log, Review Triggers.
4. `.context/praxis/specs/frontend-framework/tasks/index.yaml` — `meta.deviation_tracking`
   (`current_count`, `tasks_with_deviations`) and phase/task status.
5. `.context/praxis/specs/frontend-framework/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml` and locate the recent full-shape completion entries (the
entries near the end of the file carry `name / path / status / completed / summary`; the older entries
near the top carry only `name / path` because they were bulk-archived). Use the **`marketing-framework`
entry as the canonical reference** — it is the most recent from-scratch sibling-framework closure
(discovery → brand → marketing → frontend), it carries the full five-key shape, and it already uses
the in-place `path: .context/praxis/specs/marketing-framework` convention that frontend-framework
follows. Mirror its key set and `summary` shape. (Recent completions stay in-place; only older specs
were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass — so do NOT mirror
an `archive/` path from one of the older entries.)

The frontend-framework entry uses the five keys `name / path / status / completed / summary`. **The
`path` field points at the in-place spec directory `.context/praxis/specs/frontend-framework`** — NOT
an archive path. Recent completions stay in-place; only older specs were bulk-moved to
`.context/praxis/specs/archive/` in a separate housekeeping pass. Do NOT move the spec directory and
do NOT point `path` at `archive/`. Set `status: completed` and `completed:` to the APPROVE date
recorded in the fr-review-full documentation session (today's date if that session recorded closure
today).

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate
paragraphs), ~40–70 lines, matching the density of the marketing-framework reference entry. Ground
it in the sources above and cover:

- **What the spec built**: the fifth sibling framework (discovery → brand → marketing → frontend) at
  `.frameworks/frontend/` (portable) + `.context/frontend/` (project state via `init`) +
  `.claude/skills/frontend/SKILL.md` (dispatch); the five routes (init, sitemap, wireframe, design,
  library); the design-only boundary (stops at a pinned raw-Tailwind-HTML reference — no Blade, no SEK
  YAML, no interactivity implementation; the theme build is a separate downstream praxis spec); and
  the isolated root-level Vite playground with its unscoped stylesheet consuming the generated
  `--sek-*` token layer, its determinism config, and its dual-consumer nav device.
- **The convergent, human-in-the-loop, design-only loop**: render N raw-Tailwind-HTML variants →
  human curates → pin a committed artefact (index.html + durable rationale.md + content.md + meta.yaml)
  to an accreting per-target library, with `agent-browser` as the model-judged visual gate; variant
  fan-out at multiple altitudes; sibling brand/marketing/discovery context consumed as a pushable
  starting position with a runtime re-read.
- **Phase-by-phase outcomes**: one or two sentences per phase (1 Skeleton & registration; 2 Playground
  infrastructure — the one runtime-code phase; 3 init route; 4 sitemap route; 5 wireframe route; 6
  design route — the core loop, owns the pin schema; 7 library route — suggestion-driven brownfield
  path), naming deliverables and any significant finding (e.g. the Phase 2 Tailwind-scoping reality
  test that refined "import src/index.css" to the unscoped playground stylesheet; the fr-3-1
  inline-embedded infra copy flagged for drift risk).
- **The pin-schema cross-source parity**: byte-symmetric across the design SKILL, the library SKILL,
  the pin templates, and spec Data Models — the four-way audit closed at Phase 7 and re-affirmed at
  closure (Acceptance Criterion 7 MET).
- **Behavioural / browser validation outcomes**: the Phase 2 dual-path agent-browser road-test
  (one nav index serving both a human roam and deterministic agent-browser navigation; byte-identical
  screenshots) and the Phase 6 model-judged visual gate (determinism md5 + a real diff-and-fix cycle),
  per `conversational-skill-validation-discipline`; and that the Phase 2 code gates (type-check / lint
  / build / test) were re-confirmed green at HEAD by the full-spec review.
- **Assumption Validation Log closure**: A3 (one nav index serves both consumers) and A5 (`templates/`
  holds design-artefact templates, not the question-corpus shape) Confirmed; **A1, A2, A4, A6, and A7
  remain Pending by design**, deferred to the framework's first real non-fixture dogfood descent as
  first-cycle reality-tests (A6's Blade-port half to the downstream theme-build praxis spec).
- **Quantitative deliverables**: routes (5), design-artefact templates (5), total sessions (read
  `total_sessions`), deviation count (read `meta.deviation_tracking.current_count` and
  `tasks_with_deviations` — expected 0 budget-counted).
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A–E highlights (dual-write sweep
  PASS across phases 1–7; framework schema self-consistency PASS incl. the four-way pin-schema parity;
  AC1–AC8 MET; portability residue zero in `.frameworks/frontend/`; AVL closure disposition) plus the
  architecture diagram flipped `prescriptive → implemented`.
- **Lessons / template impact**: any lesson or template-catalogue change the review-fix landed — read
  the review-fix handoff / latest session to confirm what actually landed (likely none on a clean
  APPROVE).

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's
structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: …`
map). Verification after writing: `rg -F 'frontend-framework' .context/praxis/specs/completed.yaml`
returns ≥ 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. Frontend-framework is the ONLY entry under `specs:` (it
carries `name / path / status / summary`, with a multi-line folded summary). Edit the file to remove
the entry entirely — every field and the whole folded summary block — leaving the file with `specs:
[]` (an empty list under the `specs:` key) and the top-of-file comments preserved. Do NOT delete
`active.yaml` itself. Verification after editing: `rg -F 'frontend-framework'
.context/praxis/specs/active.yaml` returns 0 matches.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of
`.context/praxis/specs/frontend-framework/spec.md` (after the `## Review Triggers` section). This
durable in-spec record exists because the frontend AVL does not fully close — and per lesson
`spec-trajectory-decisions-in-spec-durable-records` (weight 3) a closure decision that lives only in a
review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content
from the full-spec review's Appendix E — do not invent dispositions; transcribe the review's grounded
verdicts.

The section must state, in flowing prose:

- The closure date and that the spec closed following fr-review-full's APPROVE verdict (cite
  `reviews/full-spec-review.md`).
- That all eight Acceptance Criteria were re-affirmed MET at closure (Appendix C), with the Phase 2
  code gates green at HEAD.
- That the architecture diagram (`architecture/frontend-framework-flow.md`) was flipped from
  `prescriptive` to `implemented` at closure.
- The AVL closure disposition: A3 and A5 Confirmed; and — stated plainly — that **A1 (route
  decomposition is the right split), A2 (content stage derives per-page messaging), A4 (model-judged
  visual diff suffices for v1), A6 (raw Tailwind HTML ports near-mechanically to Blade under the two
  guardrails), and A7 (interactivity judged statically + flagged as re-authored downstream) remain
  Pending by design**, deferred to the framework's first real non-fixture dogfood descent as
  first-cycle reality-tests per the Review Triggers, with the one-line reason each cannot validate
  without a lived descent (A1/A2/A4 need a real end-to-end run on the `website` / `starterkit`
  targets; A6's port hypothesis stays open until a pin is actually ported to a theme in the downstream
  theme-build praxis spec; A7's positive interactivity-flag case needs a genuinely JS-dependent
  variant).
- The first-cycle watch-items carried forward: the real-dogfood-descent reality test (A1/A2/A4), the
  Blade-port hypothesis (A6, downstream theme-build spec), and the positive interactivity-flag case
  (A7).

Do NOT alter the existing Assumption Validation Log table rows (the per-phase documentation steps and
any review-fix already set them); the Closure Disposition is a new prose section that *references*
them, not an edit to them.

## What You Do Not Do

- Do NOT edit any file under `.frameworks/frontend/` — the framework deliverables are frozen.
- Do NOT edit the init-scaffolded `.context/frontend/` templates or references, or the Phase 2
  `playground/` / `scripts/` runtime infra.
- Do NOT edit `architecture/frontend-framework-flow.md` — the diagram status flip is fr-review-full's
  closure action, already done.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the
  documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure
  Disposition` section; do not touch the AVL table or any other section.)
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline
  completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the three edits, write a generator-result handoff to `handoffs/generator-result.md`
per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed, left
  `specs: []`), `spec.md` (one `## Closure Disposition` section appended).
- **Verification commands run**: the two `rg -F 'frontend-framework'` checks (completed ≥ 1, active =
  0), plus a `rg -F '## Closure Disposition' spec.md` returning 1.
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: enumerate the task's prescribed `lessons` array (empty for fr-final — state
  the array is empty explicitly).

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any
difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a
description of what you wrote.
