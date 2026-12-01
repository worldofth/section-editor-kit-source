# Predecessor Briefing: audit-6-1

This briefing names what predecessor tasks produced and what binding dispositions from the Phase 5 review carry into Phase 6. Read this in full before opening the live files. **Live files win**: if any quote below disagrees with the live file when you read it, the live file is authoritative; record the drift in your handoff.

## What's already in place (do NOT re-author)

### `routes.md` — Audit section was authored by audit-3-1

The `.frameworks/praxis/routes.md` Audit section was written by audit-3-1 (Phase 3). It sits between `## Execution` and `## Maintenance`. audit-3-1's handoff reports zero deviations and the entry was pattern-parity-verified against `run-e2e`'s shape.

The project-plan § Phase 6 gotchas note says explicitly:

> If `audit-3-1` already added the `routes.md` entry, `audit-6-1` only needs to verify it's still correct and possibly refine wording. The task is conservative — make sure things are in order, don't re-do work.

**Your action**: read the live `routes.md` § Audit section, verify it matches the audit-3-1 handoff. Verify the five trigger phrases are present and match `audit-pipeline.yaml`'s shape. Do NOT rewrite the section. Apply minor wording refinement only if you find a concrete inconsistency (a stale path, a phase-count mismatch, etc.); record the rationale in your handoff if you do.

### `composition-diagram.md` — Audit entries were authored by audit-2-1 + audit-2-3 + Phase 5 review-fix

`.context/praxis/templates/composition-diagram.md` carries audit-pipeline integration across three earlier work passes:

- **audit-2-1** added the audit-pipeline entry to the Pipeline Types section (now reads "Four pipeline types").
- **audit-2-3** added six audit-* generator subsections (`generator/audit-recon.md`, `generator/audit-finder.md`, `generator/audit-verifier.md`, `generator/audit-synthesis-vertical.md`, `generator/audit-synthesis-horizontal.md`, `generator/audit-overview.md`), one handoff template subsection (`handoff/audit-finding.md`), and two review-template subsections (`review/audit-step2-decision.md`, `review/audit-synthesis-review-decision.md`); plus 10 entries in the Template Reference list at the bottom.
- **Phase 5 review-fix (audit-5-review)** amended four template descriptions in composition-diagram.md to reflect the Phase 5 template-evolution decisions:
  - `generator/skill-implementation.md` description gained the paired-phase Edit pattern + per-agent manifest-append checklist additions.
  - `handoff/generator-result.md` description gained the three-instance Reality-Test Execution Notes codification and the Resume Instructions section.
  - `evaluator/prompt-markdown-only.md` description gained the default-skip-for-praxis-framework Phase Po codification (ninth-consecutive recurrence).
  - `generator/audit-synthesis-horizontal.md` description gained the single-area horizontal-synthesis clarification.

**Your action**: read the live `composition-diagram.md` and run the consistency audit pass. The composition-diagram is your largest cross-source surface for this task. The Template Reference list at the bottom and the per-template subsections in the body MUST agree on which audit-related templates exist. Specifically, walk the audit surface as a checklist:

1. Pipeline Types section names "Four pipeline types" (audit-pipeline is the fourth).
2. The audit-pipeline paragraph references `base/audit-pipeline.yaml` and names the two human-decision gates by step name.
3. Six audit-* generator subsections exist as H3 entries (verbatim H3 headings carry backticks per `composition-diagram.md` § "How to add a new entry" preamble).
4. One handoff subsection exists for `handoff/audit-finding.md`.
5. Two review-template subsections exist for `review/audit-step2-decision.md` and `review/audit-synthesis-review-decision.md`.
6. Template Reference list at the bottom carries one entry per template (10 audit entries total) under matching category headings.

If the audit pass surfaces a genuine inconsistency (a subsection without a Template Reference entry; a Template Reference entry without a subsection; a Pipeline Types description that names a step ID different from the YAML's), apply a minimal targeted Edit and record the finding in your handoff. If the audit pass returns clean (everything agrees), record that explicitly — a clean audit IS the deliverable for this step.

### `SKILL.md` — Nine-phase route prose is complete after Phase 5

`.frameworks/praxis/routes/audit/SKILL.md` is fully populated through Phases 0–8 + Orchestrator Discipline + Output Files + Committing + Communication Style after audit-3-1 / 3-2 / 3-3 / 4-1 / 4-2 / 5-1 / 5-2 each added their phase prose in sequence.

The Phase 5 review (`reviews/phase-5-review.md`) did NOT surface SKILL.md drift or composition-diagram drift. The audit-5-3 reality-test run also did not surface SKILL.md drift via the reality-test inconsistent-patterns or boundary-contract-drift categories.

**Your action**: SKILL.md is NOT a deliverable for this task by default. Read it only if your composition-diagram audit surfaces an identifier mismatch that you need to trace back to SKILL.md to confirm which source is canonical. If you find drift IN SKILL.md as a side-effect of the audit, record the finding in your handoff for Phase 6 review (audit-6-review) consideration rather than fixing it inline — fixing SKILL.md is out of scope for this documentation pass.

## What's net-new in this task

### `.frameworks/praxis/routes/audit/README.md` — new getting-started note

No other route under `.frameworks/praxis/routes/*/` has a README. Audit-route is establishing the convention. The route folder currently contains:

```
.frameworks/praxis/routes/audit/
  SKILL.md
  categories/        (14 category files + index.md)
```

You write `README.md` at `.frameworks/praxis/routes/audit/README.md`. The file is concise prose for a first-time user — explaining when to run the audit, how to invoke it, and how to read the overview output.

**Shape precedent**: there is no other route README to mirror. The closest structural reference is the `description:` field + trigger-phrases block in SKILL.md frontmatter, plus the route's first-paragraph philosophy statement. Read `.frameworks/praxis/routes/audit/SKILL.md` lines 1–15 for the existing framing, then write the README in the same voice (concise, judgement-first, no fluff).

**Suggested structure** (use your judgement; this is advisory):

1. **One-paragraph philosophy** — what an audit is, what it produces (paraphrase, do not copy, the SKILL.md frontmatter description).
2. **When to run** — manually every few specs as a deep sense-check; not part of work-next; never automated.
3. **Invocation + scope** — natural-language triggers ("run an audit", "audit `src/`") and what the optional scope argument does.
4. **Reading the output** — the audit produces `.context/praxis/audit/{date}-{n}/`. The three things to read first are `overview.md` (the headline deliverable), the synthesis directory (per-area + per-cross-cutting-category context), and the per-area handoffs (raw verified findings). Reference the three-section spine of `overview.md` (Code Findings / Lesson Recommendations / Template Catalogue Recommendations / Recommendation).
5. **Incremental reality-test folder lifecycle note** (optional, ONE LINE only — per audit-5-review L1 ACCEPTANCE): two existing audit folders on disk (`2026-05-12-1` and `2026-05-12-2`) are reality-test artefacts from Phase 3+4 and Phase 5 development; future routine audit runs land alongside them by date-+-n numbering. Do not delete reality-test folders.
6. **Pointer to SKILL.md** — for deep route mechanics, read `SKILL.md`.

Target length: 80–150 lines. Frontmatter is NOT required (it's a README, not a skill).

**Lessons-binding for the README**: cross-source-schema-parity applies — the README's trigger-phrase list MUST match SKILL.md frontmatter's `description:` field. Run a parity grep before publishing (Layer 3 of the cross-source-schema-parity discipline; see cross-source-parity-table.md).

### `spec.md` A4 Outcome row Edit — M2 DEFERRAL from audit-5-review

The audit-5-review human-decision handoff (`.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/human-decision-result-1.md`) recorded a deferral:

> **M2** — **DEFER TO PHASE 6**. A4 Refined verdict multi-run validation caveat to be addressed in Phase 6 docs work (audit-6-1). Do not address in review-fix.

The review-fix handoff (`tasks/audit-5-review/handoffs/review-fix-result-1.md` § Follow-on tasks suggested) gave the half-sentence the audit-6-1 documentation pass should land:

> **M2 (A4 spec-row Outcome multi-run validation caveat)** — DEFERRED PER DECISION HANDOFF to Phase 6 (audit-6-1). The audit-6-1 documentation pass should apply a half-sentence Edit to `.context/praxis/specs/audit-route/spec.md` line 59 (A4 Outcome): "Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers."

**Your action**: read the live `spec.md` A4 row (currently line 59, but verify the line number at runtime — the `## Assumption Validation Log` table is the canonical anchor, not the line number). The current A4 Outcome reads:

> Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2.

Apply a half-sentence Edit appending or prepending the caveat phrasing. Suggested target:

> Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2. Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.

The exact wording can be adapted — what matters is that the Outcome cell carries (a) the multi-run-validation caveat and (b) the pointer to § Review Triggers as the post-v1 re-validation venue.

The documentation step (Step 3a) will independently audit this Edit per the Assumption Validation Log audit checklist; do not rely on the documentation step to catch a missing Edit — apply it in your generator pass.

## What was already DONE by Phase 5 review-fix (do NOT re-do)

The audit-5-review human-decision handoff approved all six Section 3 template-catalogue recommendations; the review-fix step landed five of them (Recs 1–6 minus M2 which is yours). For audit-6-1's awareness only (no action required):

- **Rec 1**: paired-phase Edit codification — landed at `templates/generator/skill-implementation.md` (new section before Cross-Source Schema Parity Directive).
- **Rec 2**: Reality-Test Execution Notes codification at three-instance recurrence — landed at `templates/handoff/generator-result.md` (new sub-sections).
- **Rec 3**: PAUSED handoff Resume Instructions — landed at `templates/handoff/generator-result.md` (new top-level section).
- **Rec 4**: per-agent manifest-append checklist for in-generator path — landed in BOTH `tasks/audit-5-3/generator/reality-test-protocol.md` AND `templates/generator/skill-implementation.md`.
- **Rec 5**: single-area horizontal synthesis prose clarification — landed at `templates/generator/audit-synthesis-horizontal.md`.
- **Rec 6**: ninth-consecutive Phase Po skip codification — landed at `templates/evaluator/prompt-markdown-only.md` (Phase Po heading + default-skip paragraph).
- **Plus three lesson refinements**: `handoff-runtime-read` (multi-session resume case), `test-failures-never-out-of-scope` (Two-Mode Application), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (log-as-emerging-assumption third route).
- **Plus four composition-diagram description amendments** (consistency with the template changes above).

**Implication for your composition-diagram audit pass**: the live composition-diagram.md has been edited recently by review-fix. Your audit pass reads it FRESH (`handoff-runtime-read` discipline) — do not rely on memory of the pre-review-fix state. The Phase 5 review-fix's amendments are baseline state for your audit.

## Phase 5 review carried no other binding items

- M1 fix was scope-bound to `tasks/audit-5-3/generator/reality-test-protocol.md` and is closed.
- M3 (Phase 4 review M1/L1 caveats unsurfaced in A1/A2 Outcomes) was ACCEPTED as defensible — no Edit needed.
- L1 (two `audit/` folders on disk) was ACCEPTED as expected — your README's one-line note on incremental reality-test folder lifecycle is the audit-6-1 disposition.
- L2 (evaluator shell-pattern false-positive no-op claim) was SKIPPED — no action.

## Predecessor handoff paths to read at runtime

Apply the `handoff-runtime-read` lesson (weight 5) — read these handoffs FRESH before authoring:

1. `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/human-decision-result-1.md` — the M2 + L1 dispositions verbatim.
2. `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/review-fix-result-1.md` — the half-sentence A4 Edit wording verbatim.
3. `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-*.md` (latest passing) — the routes.md Audit-section entry as authored.
4. `.context/praxis/specs/audit-route/tasks/audit-2-3/handoffs/generator-result-*.md` (latest passing) — the composition-diagram.md second edit pass, the largest single edit to the file.

The latest handoff iteration (highest N where the evaluator returned pass) is authoritative.

## Path constants for this task

| Identifier | Value |
|---|---|
| Working directory | `/data/projects/wp-component-editor/` |
| Routes index | `.frameworks/praxis/routes.md` |
| Composition diagram | `.context/praxis/templates/composition-diagram.md` |
| Audit-pipeline YAML | `.context/praxis/templates/base/audit-pipeline.yaml` |
| Audit route SKILL | `.frameworks/praxis/routes/audit/SKILL.md` |
| Spec file | `.context/praxis/specs/audit-route/spec.md` |
| New README | `.frameworks/praxis/routes/audit/README.md` |
| Lessons index | `.context/praxis/lessons/index.yaml` |
| Commands JSON | `.context/praxis/config/commands.json` |
