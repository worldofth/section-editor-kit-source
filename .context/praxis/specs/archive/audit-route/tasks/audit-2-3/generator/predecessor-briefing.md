# Predecessor Briefing — audit-2-3

Layer-2 of the three-layer cross-source-schema-parity defence. Quoted canonical text from upstream sources. **Live files win** — if a quoted block disagrees with the live file, the live file is authoritative; note in your handoff and proceed with the live content.

## audit-2-1 — Composition-Diagram State After Phase-2-First-Edit

audit-2-1 added a fourth entry under `## Pipeline Types` and updated the section opening's count from "Three" to "Four". Read `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest) for the exact line range it touched. Then **read the live composition-diagram.md** to confirm the current state — the section anchors (Pipeline Types, Generator Templates, etc.) have shifted line numbers from the pre-Phase-2 baseline.

The handoff-runtime-read lesson is load-bearing for this task: the line numbers I quote in this briefing are accurate at task-authoring time, but `composition-diagram.md` is a moving target across Phase 2. Read the live file before each Edit.

## audit-2-2 — Eight-H2 Schema for Audit-* Generator Templates

audit-2-2 authored five audit-* generator templates with cross-template schema parity on these surfaces (every audit-* template, including the audit-overview.md you author in this task, mirrors them):

### Eight required H2 sections in canonical order

```markdown
## Your Task

## Inputs You Read

## Working Directory

## How to Work

## The No-Fix Discipline

## Output Format

## Do NOT

## Process Reflection
```

### Verbatim opening sentence of `## The No-Fix Discipline`

```markdown
**You MUST NOT fix anything you find during this audit.**
```

### Verbatim `## Working Directory` section

Read audit-2-2's audit-finder.md `## Working Directory` section. Reproduce byte-identically in audit-overview.md.

### Verbatim `## Process Reflection` section

Read audit-2-2's audit-finder.md `## Process Reflection` section. Reproduce byte-identically.

### Inheritance sentence (per-template substitution: agent role differs)

```markdown
This template **inherits from** `templates/generator/audit.md`. The auditor framing (deliverable IS the work product, not text-to-be-relayed) and the no-fix discipline (you do NOT fix anything you find; fixes belong to a downstream phase) apply verbatim. Sections below are agent-specific overlays.
```

For audit-overview.md, the agent-specific opening is: "You are the generator for the audit-pipeline's `overview` step (Phase 8 of `spec.md` § Architecture Overview)."

### Four research-04 anti-patterns in `## Do NOT`

Every audit-* template's `## Do NOT` section embeds the four research-04 anti-patterns (null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps) plus per-agent additions. audit-overview.md's additions include "don't enumerate every finding in Section 1" and "don't read raw findings or verifier output (synthesis layer is the input contract)".

## phase-review.md — Three-Section Spine (Verbatim, Lines 216–303)

Quoted from `.context/praxis/templates/review/phase-review.md`. The three-section spine the audit-overview.md template instructs the agent to produce byte-for-byte in the `audit/{date}-{n}/overview.md` deliverable. See `three-section-spine-reference.md` for the full quoted block.

```markdown
## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
...

### High (H)
...

### Medium (M)
...

### Low (L)
...

### Process Observations
...

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
...

### Suggested Actions
...

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment
...

### Manifest Summary
...

### Pattern Observations
...

### Specific Recommendations
...

---

## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK
```

The three section headings (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) and the final `## Recommendation` heading are the verbatim spine. The downstream consumer (review-fix's section parser at `templates/review/review-fix.md:15`) reads by these headings. Audit-overview.md's `## Output Format` section quotes the spine and instructs the agent to mirror it byte-for-byte.

## human-decision.md — Three-Gate Shape (Verbatim Excerpts)

Quoted from `.context/praxis/templates/review/human-decision.md`. The structural source for the two human-decision-gate templates you author.

### Opening Preamble

```markdown
# Human Decision Prompt

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---
```

### Per-Decision Section Shape (Decision 1 as exemplar)

```markdown
## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing.

Use when:
- ...

**REQUEST_CHANGES** — Issues need fixing.

Use when:
- ...

**BLOCK** — Critical issues must be resolved immediately.

Use when:
- ...

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — ...
- `REQUEST_CHANGES` — ...
- `BLOCK` — ...

---
```

audit-step2-decision.md's three decisions follow this shape verbatim with the per-decision content varying:
- Decision 1: Areas (APPROVE / MODIFY / CANCEL)
- Decision 2: Categories per area (APPROVE / MODIFY / CANCEL)
- Decision 3: Effort estimates (APPROVE / ADJUST / CANCEL)

audit-synthesis-review-decision.md is shorter — one decision point following the same per-section shape. Options: PROCEED / REQUEST_REVISION / CANCEL.

## generator-result.md — Handoff Template Shape Reference

The handoff template for finder/verifier output (`templates/handoff/audit-finding.md`) mirrors `templates/handoff/generator-result.md`'s YAML+frontmatter shape. Read generator-result.md in full to confirm the shape. The audit-finding template carries:

- YAML frontmatter at the top with metadata (agent_id, role, area, category, status, timestamp)
- Body containing a `findings:` YAML list per the spec's finding format
- Explanatory prose around the YAML examples naming what each field means and the required-vs-optional status

The point of mirroring generator-result.md's shape is that downstream parsers (the verifier reading the finder's output; the synthesis agents reading verifier output; potentially review-fix consumers) operate on YAML-and-frontmatter handoff files as a single shape across the pipeline. New shape categories add cognitive load; the audit-finding template's YAML-and-frontmatter form lets the rest of the praxis tooling treat it homogeneously.

## audit-pipeline.yaml — Step IDs and Handoff Paths (Read From Live File)

The audit-2-1 deliverable. Read the live file at `.context/praxis/templates/base/audit-pipeline.yaml` for the canonical step IDs and handoff path patterns. The three IDs and paths your templates reference:

- `overview` step → handoff at `audit/{date}-{n}/overview.md`
- `step2-decision` step → handoff at `audit/{date}-{n}/gates/step2-decision.md`
- `synthesis-review` step → handoff at `audit/{date}-{n}/gates/synthesis-review.md`

Confirm against the live YAML. If audit-2-1 chose different path patterns, mirror the live file.

## Composition-Diagram Editing Discipline

The composition-diagram.md catalogue file has a known structure (Pipeline Types section near top; Generator Templates section large in middle; Evaluator Templates section near end; Review Templates section after Evaluator Templates; Template Reference list at the bottom if present). The new insertions land in:

- **Generator Templates**: six new H3 subsections after `### generator/playwright-deliberate-regression-audit.md` (or whatever's at that line in the live file).
- **Handoff Templates**: one new H3 subsection (`### handoff/audit-finding.md`); create the H2 section if absent.
- **Review Templates**: two new H3 subsections (`### review/audit-step2-decision.md`, `### review/audit-synthesis-review-decision.md`); create the H2 section if absent.
- **Template Reference list** (at the bottom, if present): 10 new entries (1 audit-pipeline.yaml + 6 generator/audit-*.md + 1 handoff/audit-finding.md + 2 review/audit-*-decision.md).

Per the `handoff-runtime-read` lesson, read composition-diagram.md before each Edit to confirm the current section boundaries. Audit-2-1's edit added 50–100 lines around the Pipeline Types section; line numbers in this briefing are pre-Phase-2 references that have shifted.

## Anti-Drift Reminders

- The three-section spine wording is verbatim. `## Section 1: Code Findings` not `## Section 1 — Code Findings` or `## Code Findings (Section 1)`. Mirror byte-for-byte.
- audit-overview.md is the sixth audit-* generator sibling, not a different shape. The eight-H2 schema, the verbatim Working Directory / opening No-Fix sentence / Process Reflection, the inheritance sentence, the four research-04 anti-patterns — all apply.
- The two human-decision templates are read by the orchestrator at dispatch time and present per-decision options to the human. They are NOT subagent prompts. The opening preamble names "main conversation thread" or "orchestrator runs in the main thread" to distinguish from subagent-dispatched templates.
- The audit-finding handoff template is a SHAPE definition, not a per-dispatch artefact. It is referenced by the finder/verifier generator templates as the format their handoff files follow.
- composition-diagram.md edits use Edit (not Write) per skill-implementation.md's editing-existing-files-via-Edit discipline.
- Five surfaces for the composition-diagram edit. Each surface's insertion must use the correct H2/H3 section anchors from the LIVE file, not the pre-Phase-2 baseline.
- "Three pipeline types" → "Four pipeline types" — check audit-2-1's handoff before editing. If audit-2-1 already did the update, do NOT do it again.
