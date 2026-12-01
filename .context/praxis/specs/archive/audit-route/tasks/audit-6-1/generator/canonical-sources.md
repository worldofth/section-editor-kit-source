# Canonical Sources: audit-6-1

This file quotes the canonical text the generator must mirror or read against. **Live files win**: if the live file disagrees with a quote below at runtime, the live file is authoritative — read it fresh per the `handoff-runtime-read` lesson. Line numbers below are approximate snapshots; use the content anchors (verbatim phrases) for runtime location.

## Canonical Source 1 — `.frameworks/praxis/routes.md` § Audit section (authored by audit-3-1)

**File**: `.frameworks/praxis/routes.md`
**Location anchor**: rg -n '^## Audit$' .frameworks/praxis/routes.md
**Current shape** (snapshot from when this briefing was authored — verify at runtime):

```markdown
## Audit

Routes for running a deep audit of the codebase, surfacing structural, quality, and convention findings.

- [audit](routes/audit/SKILL.md) — Orchestrates a multi-agent deep audit of the project's codebase across nine phases. The pipeline runs a deterministic baseline pass (type-check, lint, build, file inventory, git churn), dispatches a recon agent to propose an area-and-category plan, presents a human-decision gate for scope approval, fans out parallel finder and verifier agents per area-category pair, synthesises findings vertically per area and horizontally per cross-cutting category, presents a synthesis-review gate, and produces a final `overview.md` with three sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations. The route is read-only on source; all output writes under `.context/praxis/audit/{date}-{n}/`. Run manually every few specs as a deep sense-check of accumulated debt, drift, and pattern evolution. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".
```

**The five trigger phrases** (in order, as they appear):

1. `run an audit`
2. `audit the codebase`
3. `` audit `src/` `` (note the backtick formatting in markdown)
4. `deep audit`
5. `code audit`

**Verification claim**: this section was pattern-parity-verified against `run-e2e`'s entry shape during audit-3-1. The Phase 5 review did not surface drift. Your audit pass verifies it remains structurally consistent and the five trigger phrases match `SKILL.md` frontmatter's `description:` field byte-for-byte.

**Edit threshold**: only edit if you find a concrete inconsistency (e.g., a stale path, a phase-count mismatch, a trigger phrase that diverged from SKILL.md frontmatter). Do NOT re-author the prose for style preferences.

## Canonical Source 2 — `.frameworks/praxis/routes/audit/SKILL.md` frontmatter

**File**: `.frameworks/praxis/routes/audit/SKILL.md`
**Location anchor**: lines 1–8 (between the two `---` delimiters)
**Current shape** (snapshot):

```yaml
---
name: audit
description: Orchestrates a multi-agent deep audit of the project's codebase, surfacing structural, quality, and convention findings across nine phases. The pipeline runs a deterministic baseline pass, dispatches a recon agent to propose an audit plan, presents a human-decision gate for scope approval, fans out parallel finder and verifier agents per area and category, synthesises findings along two axes (per-area vertical and per-category horizontal), presents a synthesis-review gate, and produces a final overview document. All output writes under `.context/praxis/audit/{date}-{n}/`; source code is never modified. Run manually every few specs as a deep sense-check. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".
user-invocable: true
argument-hint: [scope-arg]
model: opus
effort: max
---
```

**Pin sentence** (immediately after frontmatter, at approximately line 12):

> This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.

**Trigger-phrase parity claim**: the five trigger phrases in `SKILL.md` frontmatter `description:` MUST match byte-for-byte the five trigger phrases in `routes.md`'s Audit-section bullet. Your audit pass runs a parity grep across both files for the five literal strings.

**README parity claim** (forward — for your new README): the trigger phrases your README lists in its Invocation section MUST match these five strings byte-for-byte. Three-source parity (SKILL.md / routes.md / README.md).

## Canonical Source 3 — `.context/praxis/templates/composition-diagram.md` audit surface

**File**: `.context/praxis/templates/composition-diagram.md`
**Multiple anchors** — the audit-pipeline surface spans the file:

### Pipeline Types section (audit-2-1 added the fourth entry)

**Location anchor**: rg -n '^## Pipeline Types$' .context/praxis/templates/composition-diagram.md (followed by the paragraph naming "Four pipeline types")

**Current snapshot**:

```markdown
## Pipeline Types

Four pipeline types cover the range of tasks in this system:

**Standard pipeline** (`base/standard-pipeline.yaml`) — For implementation work. [...]

**Review pipeline** (`base/review-pipeline.yaml`) — For phase boundary reviews and holistic spec reviews. [...]

**Evaluator-first pipeline** (`base/evaluator-first-pipeline.yaml`) — For review/fix phases and assessment-driven work. [...]

**Audit pipeline** (`base/audit-pipeline.yaml`) — For periodic codebase audits that produce findings across areas and categories, synthesised into a three-section overview. Nine steps spanning two human-decision gates (`step2-decision`, `synthesis-review`), one orchestrator-run baseline step, and six agent steps that fan out per area, per category, or per cross-cutting category. Unlike the other three pipelines, it is manually invoked one-shot — not triggered by phase completion — and fan-out dispatch is described in SKILL.md prose, not encoded in the YAML.
```

**Audit-pipeline parity claim**: the audit-pipeline paragraph names `base/audit-pipeline.yaml` and the two human-decision gates `step2-decision` and `synthesis-review`. Your audit pass verifies these step IDs match the live `templates/base/audit-pipeline.yaml`.

### Generator Templates section — six audit-* subsections (audit-2-3 added)

**Location anchor**: rg -nc '^### .generator/audit-' .context/praxis/templates/composition-diagram.md

**Expected count: 6** (note the backtick-aware pattern per `composition-diagram.md` § "How to add a new entry" preamble — `### `generator/audit-recon.md`` carries leading backtick).

The six audit-* generator subsections:

1. `### \`generator/audit-recon.md\``
2. `### \`generator/audit-finder.md\``
3. `### \`generator/audit-verifier.md\``
4. `### \`generator/audit-synthesis-vertical.md\``
5. `### \`generator/audit-synthesis-horizontal.md\``
6. `### \`generator/audit-overview.md\``

Each subsection follows the convention: H3 backtick-wrapped path → one-paragraph "what it is" → "What it contains" paragraph → "Suited for" bullets → "Examples" bullets → "Selection guidance" paragraph.

The Phase 5 review-fix amended **one** of these descriptions: `generator/audit-synthesis-horizontal.md` gained the single-area horizontal synthesis clarification (Rec 5). Read that subsection at runtime to confirm the clarification was actually applied.

### Handoff Templates section — one audit subsection (audit-2-3 added)

**Location anchor**: rg -nc '^### .handoff/audit-' .context/praxis/templates/composition-diagram.md

**Expected count: 1**.

The one audit handoff subsection: `### \`handoff/audit-finding.md\`` (the structured finding format).

### Review Templates section — two audit subsections (audit-2-3 added)

**Location anchor**: rg -nc '^### .review/audit-' .context/praxis/templates/composition-diagram.md

**Expected count: 2**.

The two audit review subsections:

1. `### \`review/audit-step2-decision.md\`` (Phase 2 human-decision gate)
2. `### \`review/audit-synthesis-review-decision.md\`` (Phase 7 human-decision gate)

### Template Reference list (bottom of file)

**Location anchor**: rg -n '^## Template Reference$' .context/praxis/templates/composition-diagram.md

The Template Reference list at the bottom carries one-line entries per template. The audit-related entries (expected 10 entries total):

- One entry under `### Base Pipelines` or equivalent for `base/audit-pipeline.yaml`
- Six entries under `### Generator Templates` for the six audit-* generators
- One entry under `### Handoff Templates` for `handoff/audit-finding.md`
- Two entries under `### Review Templates` for the two audit-* review templates

**Consistency claim**: every audit-related subsection in the body MUST have a matching Template Reference entry at the bottom, and vice versa. The `composition-diagram.md` § "How to add a new entry" preamble names this discipline as canonical:

> **Template Reference list**: every new template subsection must also have a one-line entry in the `## Template Reference` list at the bottom of this file, under the matching category subsection. The list and the per-category subsections must agree on which templates exist.

Your audit pass walks this discipline as the cross-source-schema-parity check for the largest identifier surface in this task.

### Already-amended descriptions from Phase 5 review-fix

The Phase 5 review-fix amended **four** template descriptions in composition-diagram.md to reflect Phase 5 template evolution:

1. `generator/skill-implementation.md` gained the paired-phase Edit pattern + per-agent manifest-append checklist additions.
2. `handoff/generator-result.md` gained the three-instance Reality-Test Execution Notes codification + Resume Instructions section.
3. `evaluator/prompt-markdown-only.md` gained the default-skip-for-praxis-framework Phase Po codification (ninth-consecutive recurrence).
4. `generator/audit-synthesis-horizontal.md` gained the single-area horizontal-synthesis clarification.

These are NOT for you to re-amend; they are FOR YOU TO VERIFY landed correctly. The Phase 5 review-fix handoff at `tasks/audit-5-review/handoffs/review-fix-result-1.md` § "Composition-diagram updates" names the four amendments verbatim. Cross-reference at runtime.

## Canonical Source 4 — `.context/praxis/specs/audit-route/spec.md` A4 row (current state)

**File**: `.context/praxis/specs/audit-route/spec.md`
**Location anchor**: rg -n '^\| A4 \|' .context/praxis/specs/audit-route/spec.md (currently line 59, but verify at runtime — `## Assumption Validation Log` is the structural anchor).

**Current A4 row state** (verbatim, from spec.md line 59):

```
| A4 | Default-on synthesis-review gate is worth its overhead | Assumed (medium confidence) | Refined | After Phase 5 reality-test and 1–2 real audits | Track whether the gate produces revisions or rubber-stamps; demote to optional if it consistently approves without changes | Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2. |
```

**The Outcome column** (the seventh `|`-separated field) currently reads:

> Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2.

**Edit target** (per audit-5-review M2 DEFERRAL + review-fix's follow-on guidance): append the caveat sentence:

> Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.

**Combined target Outcome** (the suggested final state):

> Phase 7 gate produced PROCEED with no revisions on this clean audit. Gate was overhead when Phase 3/4 return zero findings; adds value for substantive audits where synthesis weighting or cross-area patterns need correction. Proposal: make gate optional when verified_findings < threshold in v2. Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.

**Edit discipline**:

- Use one targeted Edit call. `old_string` should be the unique portion of the current Outcome ending at `< threshold in v2.`; `new_string` should append the caveat sentence.
- Verify before publishing that the appended caveat phrase resolves to exactly one `rg -F` hit in spec.md.
- The wording can be adapted if you find a more natural fit, but the caveat MUST include both:
  1. The multi-run-validation acknowledgement (the single-audit limitation)
  2. The pointer to § Review Triggers as the post-v1 re-validation venue

## Canonical Source 5 — `.frameworks/praxis/routes/run-e2e/SKILL.md` description-and-trigger-phrases shape (README precedent)

**File**: `.frameworks/praxis/routes/run-e2e/SKILL.md`
**Why included**: there is no other route README to mirror — your README is the first. The closest structural precedent for the README's voice and density is the `description:` field + opening philosophy paragraph of an existing route SKILL.md. `run-e2e` is the closest sibling route in spirit (one-shot, manually invoked, produces a categorised output deliverable).

**Snapshot of run-e2e's frontmatter description** (from the routes.md entry, which mirrors it):

> Runs the automated end-to-end Playwright suite against the free and/or premium Docker sites and triages the results. Accepts optional `suite` (`kitchen-sink|spot-check|all`) and `env` (`free|premium|both`) arguments; defaults to `all both` when both are omitted. Dispatches `npx playwright test --project=...`, reads the test-results and triage report, applies the scope-change-vs-regression heuristic when an active task context is present, and either reports pass or produces a fix-actionable failure report. On crash, dispatches an AI cleanup subagent to restore the `tests-never-commit` invariant via git-state inspection. Use when you want to validate a completed feature against real WordPress, check for regressions after a task lands, or run a targeted spot-check.

**Lessons for the README's voice**:

- Concise philosophy first (one paragraph).
- Direct verb-first sentences ("Use when you want to...").
- No fluff — every sentence carries information.
- Acceptable to enumerate specific arguments / file paths / triggers in line.
- Trigger phrases appear at the end of the description.

Use this voice for the audit README. Do NOT copy run-e2e's prose verbatim — the audit route's domain is different. Use the SHAPE and the DENSITY as the model.

## Canonical Source 6 — Predecessor handoffs to read at runtime

Per the `handoff-runtime-read` lesson (weight 5):

1. `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md` — the routes.md Audit-section entry as authored. Read in full at runtime to confirm zero deviations and to ground your routes.md verification claim.

2. `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest passing iteration) — the first composition-diagram.md edit pass (Pipeline Types section addition).

3. `.context/praxis/specs/audit-route/tasks/audit-2-3/handoffs/generator-result-*.md` (latest passing iteration) — the second composition-diagram.md edit pass (six audit-* generator subsections + one handoff subsection + two review subsections + Template Reference list updates).

4. `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/human-decision-result-1.md` — the M2 DEFERRAL + L1 ACCEPTANCE + Section 3 disposition decisions verbatim.

5. `.context/praxis/specs/audit-route/tasks/audit-5-review/handoffs/review-fix-result-1.md` — the half-sentence A4 Edit wording verbatim AND the four composition-diagram description amendments to verify.

**Live files win** if any quote drifts at runtime.

## Canonical Source 7 — Prescribed lesson detail file

`.context/praxis/lessons/cross-source-schema-parity.md` — the prescribed lesson (weight 5) for this task. The Layer-1 / Layer-2 / Layer-3 discipline is structurally realised in this static context file (Layer 2 — quoting canonical text verbatim) plus the cross-source-parity-table.md (Layer 1 — prompt directive identifying the schema-overlap surface) plus your Acceptance Reasoning section (Layer 3 — enumerated parity claims the evaluator's Phase A spot-checks).
