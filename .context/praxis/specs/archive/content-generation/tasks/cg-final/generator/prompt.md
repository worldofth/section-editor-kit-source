# Generator Prompt — cg-final (Spec completion admin)

You are a generator implementing the final closure step of the content-generation spec. The full-spec review (cg-review-full) has APPROVED. Your job is the mechanical bookkeeping that closes the spec: append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, write a `## Closure Disposition` section into the spec's `spec.md`, and flip the through-line diagram's status to `implemented`. No code changes, no SKILL edits, no framework/template edits.

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Four file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `content-generation`, following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove the content-generation entry (the entire YAML map item under `specs:`).
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/content-generation/spec.md`** recording the closure outcome — most importantly how the closure question over A3/A5 and the "all five AVL rows terminal" acceptance criterion was resolved at the human-decision gate.
4. **Flip the through-line diagram status.** Edit `.context/praxis/diagrams/content-generation/content-piece-flow.md`'s frontmatter `status: prescriptive` → `status: implemented`, append a changelog entry, and bump the `updated:` date.

The order matters for steps 1–2: write the completion entry first, then remove from active, so the spec stays discoverable in at least one index if either step fails.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground the `completed.yaml` summary, the `## Closure Disposition`, and the diagram flip:

1. `.context/praxis/specs/content-generation/reviews/full-spec-review.md` — the closure review's verdict and, critically, its **Appendix E (AVL Closure Disposition)**, **Appendix C (AC Closure Re-Affirmation)**, and **Appendix F (Diagram Closure & Drift)**. Appendix E is the authoritative source for the closure disposition you write in step 3 — including WHICH READING the gate selected on the A3/A5 question.
2. `.context/praxis/specs/content-generation/tasks/cg-review-full/handoffs/human-decision-result.md` — the human-decision handoff, which records the gate's explicit resolution of the closure question (reading (a) deferred-by-design, or reading (b)). This is the load-bearing fact you transcribe.
3. The latest `.context/praxis/specs/content-generation/progress/session-*.md` (the cg-review-full documentation session) — for the recorded APPROVE date and the human's three-gate decisions.
4. `.context/praxis/specs/content-generation/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, Assumption Validation Log, Review Triggers.
5. `.context/praxis/specs/content-generation/tasks/index.yaml` — `meta.deviation_tracking` (`current_count: 2`, `tasks_with_deviations: [cg-1-2]`) and phase/task status.
6. `.context/praxis/specs/content-generation/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml` and locate the most recent full-shape completion entry (the entries near the end of the file carry `name / path / status / completed / summary`; the older entries near the top carry only `name / path` because they were bulk-archived). Use the most recent full-shape entry as the canonical reference **for its key set and summary shape ONLY — not for its `path` value.** That reference entry's own `path` may already read `.context/praxis/specs/archive/…` because a later housekeeping pass archived it; do NOT mirror an archive path. content-generation is a fresh completion and stays in-place — its `path` is `.context/praxis/specs/content-generation` (see the next paragraph).

The content-generation entry uses the five keys `name / path / status / completed / summary`. **The `path` field points at the in-place spec directory `.context/praxis/specs/content-generation`** — NOT an archive path. Recent completions stay in-place; only older specs were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass. Do NOT move the spec directory and do NOT point `path` at `archive/`.

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate paragraphs), ~35–60 lines, matching the density of the most recent reference entry. Ground it in the sources above and cover:

- **What the spec built**: expanded praxis from WITHIN (not a new sibling framework) to carry a human-in-the-loop content-generation (co-authoring) task shape, so all generation lives in one framework. The single new primitive is an opt-in, per-step co-authoring/pause flag — a `type` step-field (values absent=autonomous / `human` / `orchestrator` / `co-authoring`) in `task-folder-schema.md`, the `co-authoring-pipeline.yaml` dialect realisation, and a work-next main-thread execution branch that runs flagged steps inline with a per-turn human pause-loop, inert by default so no existing pipeline changes behaviour. Plus the content template catalogue: `translate-to-angle` (fixed immutable angle artefact in `./content/{piece}/`, assembled+cited from the corpus with the three seams reconciled via the marketing cycle briefing), the `de-ai-checklist` reference, the `draft-de-ai` co-authoring loop (blank-context read-only `Explore` reviewer that structurally cannot edit the draft, given draft+voice/tone+angle and instructed to protect voice, with a change-rationale trail deliberately excluded from the reviewer bundle), the `content-phase-review` template (reporting-only, never edits a draft), `derivative-generation` (facet-differentiated derivatives per channel across three post classes), `log-emit` (calendar-piece + dated open-key log entry into the marketing tree under a strict emit-only boundary, coining `probe:`/`engagement:`), and `cross-posting` (manual-assist what-to-post-where manifest). The reusable co-authoring core (translate-to-angle + draft-de-AI loop) is reusable by any prose-producing consumer; the marketing specialization (derivatives, three post classes, log-emit, cross-posting) is an opt-in layer on top.
- **Phase-by-phase outcomes**: one or two sentences per phase (1 Enablement — schema `type` field + co-authoring dialect + work-next branch + two framework diagrams, with the A1 inert-by-default reality-test; 2 translate-to-angle + angle schema + `./content` convention; 3 de-ai-checklist + draft-de-ai loop; 4 content phase-review; 5 derivative generation; 6 log-emit; 7 cross-posting), naming deliverables and any significant finding (e.g. cg-5-review M1 on the derivative frontmatter prohibition-vs-schema surface).
- **The closure disposition (LOAD-BEARING)**: state the Assumption Validation Log closure honestly per the gate's resolution. A1 (inert-by-default flag), A2 (marketing cycle briefing as authoritative seam reconciliation), and A4 (content phase-review adapts cleanly) closed Confirmed at their phase reviews. **A3 (facet-differentiated derivatives survive a lighter de-AI pass) and A5 (human-judgement stopping condition) — record exactly the disposition the human-decision gate selected** (per Appendix E and the human-decision handoff): if reading (a), they remain Pending and are dispositioned deferred-by-design to a first real content-piece run (the reality-test the spec's How-We'll-Learn / Review Triggers anticipate); if reading (b), name the resolution recorded. Also note AC3/AC4 are `MET (machinery only)` — the machinery shipped and is structurally verified but was not exercised against a real anchor piece.
- **Quantitative deliverables**: new templates (7: six generator + one review), the enablement edits (schema `type` field, work-next branch, two framework diagrams, the co-authoring pipeline YAML), total sessions (read `total_sessions`), deviation count (read `meta.deviation_tracking.current_count: 2` and `tasks_with_deviations: [cg-1-2]`).
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A–F highlights (dual-write sweep PASS across phases 1–7; content-template & schema self-consistency; AC closure re-affirmation with the machinery-only/deferred-decision nuance; reusable-core boundary; AVL closure disposition; diagram closure — content-piece-flow flipped to `implemented` at this task).
- **Lessons / template impact**: any lesson or template-catalogue change the review-fix landed — read the review-fix handoff / latest session to confirm what actually landed (may be none).

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: …` map). Verification after writing: `rg -F 'content-generation' .context/praxis/specs/completed.yaml` returns ≥ 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. Locate the `content-generation` entry under `specs:` (it carries `name / path / status / summary`, with a multi-line folded summary). Edit the file to remove the entry entirely — every field and the whole folded summary block. Leave the surrounding `specs:` key, the top-of-file comments, and any other entries intact.

If content-generation was the only active spec, leave the file with `specs: []` (or the `specs:` key followed by no list items) and preserve the top-of-file comments. Do NOT delete `active.yaml` itself. Verification after editing: `rg -F 'content-generation' .context/praxis/specs/active.yaml` returns 0 matches.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of `.context/praxis/specs/content-generation/spec.md` (after the `## Review Triggers` section). This durable in-spec record exists because the content-generation AVL does not fully close AND the spec's own acceptance criteria demanded that it should — per lesson `spec-trajectory-decisions-in-spec-durable-records` (weight 3) a closure decision that lives only in a review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content from the full-spec review's Appendix E + Appendix C and the human-decision handoff — do not invent dispositions; transcribe the review's grounded verdicts under the reading the gate selected.

The section must state, in flowing prose:

- The closure date and that the spec closed following cg-review-full's APPROVE verdict (cite `reviews/full-spec-review.md`).
- The acceptance-criteria closure state (Appendix C): AC1/AC2/AC5/AC6/AC7 re-affirmed MET; AC3 and AC4 `MET (machinery only)` — the co-authoring loop and derivative-generation machinery shipped and are structurally verified, but were not exercised against a real anchor article; AC8 (all five AVL rows terminal) resolved per the gate's reading below.
- The AVL closure disposition: A1/A2/A4 Confirmed at their phase reviews; and — stated plainly, transcribing the gate's selected reading — the disposition of **A3 (facet-differentiated derivatives survive a lighter de-AI pass) and A5 (human-judgement stopping condition)**. Under reading (a): both remain Pending by design, deferred to a first real content-piece run as first-real-piece reality-tests per the Review Triggers, with the one-line reason each cannot validate without a lived piece (A3 needs a real derivative set through the lighter de-AI pass; A5 needs a real co-authoring session's stopping condition exercised). Under reading (b): the resolution the gate recorded (e.g. an added piece-run task / follow-up spec).
- The first-real-piece watch-items carried forward: driving a real short anchor article end-to-end through the co-authoring loop is the settling event for A3, A5, and AC3/AC4's behavioural half — name it as the deferred reality-test the next content spec (or a follow-up) will run.

Do NOT alter the existing Assumption Validation Log table rows (the phase documentation steps and any review-fix already set them); the Closure Disposition is a new prose section that *references* them, not an edit to them.

## Step 4: Flip the Through-Line Diagram Status

Edit `.context/praxis/diagrams/content-generation/content-piece-flow.md`. This is the closure act the plan's `## Diagram Impact` schedules (`the diagram moves from prescriptive to implemented as phases land (final update-status at spec close)`). Make three frontmatter edits, and do NOT touch the ` ```mermaid ` body (cg-review-full's Appendix F already verified the body is accurate; if it were not, review-fix would have corrected it before you run):

1. Change `status: prescriptive` to `status: implemented`.
2. Record the closure act in the `changelog:` list at the top, dated today (obtain via `date +%F` in Bash). First check whether the changelog already carries an entry for today's date: if it does NOT, append a new entry `- date: <today>` / `    reason: content-generation spec closed at cg-final; flow fully realised across phases 1-7 (enablement flag branch through cross-posting) — status advanced prescriptive → implemented per plan Diagram Impact`. If an entry for today's date ALREADY exists (a prior same-day node update — the diagram may already carry one), do NOT add a duplicate same-date entry; instead extend that existing entry's `reason` to append the closure clause `; spec closed at cg-final — status advanced prescriptive → implemented per plan Diagram Impact`. Either way the changelog gains exactly one closure record, not a duplicate date row.
3. Update the `updated:` field to today's date (`date +%F`) — a no-op if it already reads today, which is fine.

The `/mermaid-diagram update-status` skill is the canonical status-flip tool if it accepts `implemented` as a status value; a direct frontmatter Edit as above is the robust equivalent and is preferred here for determinism. No mermaid parse self-check is needed because the fenced body is unchanged (frontmatter-only edit). Verification after editing: `rg -F 'status: implemented' .context/praxis/diagrams/content-generation/content-piece-flow.md` returns 1, and `rg -F 'status: prescriptive'` returns 0.

## What You Do Not Do

- Do NOT edit any file under `.frameworks/praxis/` — the enablement deliverables (schema, work-next SKILL, the two framework diagrams) are frozen.
- Do NOT edit the content template catalogue (`.context/praxis/templates/generator/*`, `templates/review/content-phase-review.md`, `composition-diagram.md`) — those deliverables are frozen.
- Do NOT create any `./content/{piece}/` artefact, and do NOT attempt to drive a real content piece through the loop — that is out of scope and, if the gate chose reading (b), is a separate escalated task.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure Disposition` section; do not touch the AVL table or any other section. Your only diagram edit is the content-piece-flow frontmatter status flip.)
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the four edits, write a generator-result handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed), `spec.md` (one `## Closure Disposition` section appended), `content-piece-flow.md` (frontmatter status prescriptive → implemented + changelog + updated).
- **Verification commands run**: the two `rg -F 'content-generation'` checks (completed ≥ 1, active = 0), `rg -F '## Closure Disposition' spec.md` returning 1, and the diagram `rg -F 'status: implemented'` = 1 / `rg -F 'status: prescriptive'` = 0 checks.
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: the task's prescribed `lessons` array is empty — state that explicitly. (Note in a Notes line that the closure disposition was written per the *rationale* of `spec-trajectory-decisions-in-spec-durable-records` even though the lesson was not formally prescribed on this task.)

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a description of what you wrote.
