# Generator: audit-2-3 — Overview Template + Handoff Template + Two Human-Decision Templates + Second Composition-Diagram Edit

You are the generator for `audit-2-3`. You author four new template files spanning three template categories (generator + handoff + review) and perform the second composition-diagram.md edit of Phase 2. Together with audit-2-1 (pipeline YAML + first composition-diagram edit) and audit-2-2 (five agent templates), this closes Phase 2's Pipeline Templates work.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. The YAML-frontmatter discipline (where applicable), prompt-structure conventions, Cross-Source Schema Parity Directive, Acceptance Reasoning Enumeration (including Pre-publish verification), and Predecessor-Output Runtime-Read Pattern all apply verbatim. Sections below are task-specific overlays — including the load-bearing **handoff-runtime-read** discipline, the second prescribed lesson, because audit-2-1 already edited composition-diagram.md earlier in this phase.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`. File paths in this prompt are project-relative unless they begin with `/`.

## Deliverables

Four new files plus one multi-section edit:

1. **New file** `.context/praxis/templates/generator/audit-overview.md` — sixth audit-* generator template (siblings: audit-recon, audit-finder, audit-verifier, audit-synthesis-vertical, audit-synthesis-horizontal — all five authored by audit-2-2). Powers the `overview` step (Phase 8). Reads ONLY synthesis outputs (vertical + horizontal); never raw findings or verifier output. Writes `audit/{date}-{n}/overview.md` with three sections matching `templates/review/phase-review.md`'s spine byte-for-byte.

2. **New file** `.context/praxis/templates/handoff/audit-finding.md` — the structured-finding handoff template the finder and verifier produce/consume. YAML-and-frontmatter shape mirroring `templates/handoff/generator-result.md`. This file's path is referenced by audit-2-2's audit-finder.md and audit-verifier.md as a forward dependency; landing this template resolves those references.

3. **New file** `.context/praxis/templates/review/audit-step2-decision.md` — human-decision script for Phase 2's step-2 gate. Three sequential decision points (areas / categories / effort estimates) mirroring `templates/review/human-decision.md`'s three-gate structure.

4. **New file** `.context/praxis/templates/review/audit-synthesis-review-decision.md` — human-decision script for Phase 7's synthesis-review gate. Decisions: proceed-to-overview, request-synthesis-revision, cancel.

5. **Edit** `.context/praxis/templates/composition-diagram.md`:
   - Add six new subsections under `## Generator Templates` for the six audit-* generators (audit-recon, audit-finder, audit-verifier, audit-synthesis-vertical, audit-synthesis-horizontal, audit-overview). Insert AFTER the existing `### generator/playwright-deliberate-regression-audit.md` entry.
   - Add a new `## Handoff Templates` section if one doesn't yet exist (read the live file to check), or append `### handoff/audit-finding.md` to the existing section. The composition-diagram catalogue may not have a Handoff Templates section yet — if missing, add one in the appropriate position (after Evaluator Templates, before Review Templates if review-templates section exists; otherwise at end before any Template Reference list).
   - Add two new subsections under `## Review Templates` (or analogous): `### review/audit-step2-decision.md` and `### review/audit-synthesis-review-decision.md`.
   - Update the Template Reference list at the bottom of composition-diagram.md (if one exists) with entries for all NINE new template files: base/audit-pipeline.yaml (audit-2-1), six generator/audit-*.md (audit-2-2's five + this task's overview), handoff/audit-finding.md, two review/audit-*.md.

No other files are touched.

## Context Loading

Read these files at the start of your session, before writing anything:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Architecture Overview** (Phases 2, 7, 8 — the three gates/agents this task's templates serve), **Data Models** (finding format YAML shape — `templates/handoff/audit-finding.md` mirrors this), **Acceptance Criteria** (the "three sections matching phase-review.md's spine" requirement that the overview deliverable carries)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 2 section, especially audit-2-3's Files / Pattern / Validation / Context lists
3. `generator/predecessor-briefing.md` (this folder) — quoted text from audit-2-1 (composition-diagram.md state after its edit; the audit-pipeline.yaml step IDs and handoff paths), audit-2-2 (the eight-H2 schema audit-overview must mirror), phase-review.md's three-section spine verbatim, human-decision.md's three-gate shape verbatim, generator-result.md's YAML+frontmatter shape
4. `generator/canonical-sources.md` (this folder) — `ls` probes for every external file
5. `generator/three-section-spine-reference.md` (this folder) — verbatim quoted text from `templates/review/phase-review.md` lines 175–303 (the Output Format prose + the three-section spine verbatim) so the overview template's `## Output Format` references it byte-identically
6. `.context/praxis/templates/generator/audit.md` — read for the auditor framing the overview template inherits from
7. `.context/praxis/templates/review/phase-review.md` lines 175–303 — read in full; this is the canonical three-section spine the overview deliverable mirrors. Cite section names verbatim: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`.
8. `.context/praxis/templates/review/human-decision.md` — read in full; this is the structural source for the two human-decision-gate templates (three sequential decision points; the orchestrator runs in main thread; per-decision response format)
9. `.context/praxis/templates/handoff/generator-result.md` — read in full; the YAML+frontmatter shape source for `templates/handoff/audit-finding.md`
10. `.context/praxis/templates/composition-diagram.md` — **READ AT RUNTIME, not from briefing** because audit-2-1 already edited this file in this phase. The line numbers and section boundaries have shifted from the file's pre-Phase-2 state. Per the `handoff-runtime-read` lesson: read the live file before authoring your edit. Audit-2-1's handoff at `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest) tells you what audit-2-1 added; the live file is the canonical state.
11. `.context/praxis/templates/base/audit-pipeline.yaml` — read in full for step IDs + handoff paths (the human-decision templates need the gate step IDs; the overview template needs to reference the synthesis step outputs)
12. `.context/praxis/templates/generator/audit-finder.md` and `audit-verifier.md` — read in full (audit-2-2's deliverables) so audit-finding.md's handoff format matches the YAML shape those templates expect; also so audit-overview.md's Inputs You Read section matches the per-area-per-category fan-out the finder/verifier templates describe
13. `.context/praxis/templates/generator/audit-synthesis-vertical.md` and `audit-synthesis-horizontal.md` — read in full (audit-2-2's deliverables) so audit-overview's Inputs You Read names them as the deliverable source the overview consumes
14. `.context/praxis/lessons/handoff-runtime-read.md` — prescribed lesson; internalise the discipline before editing composition-diagram.md
15. `.context/praxis/lessons/cross-source-schema-parity.md` — prescribed lesson; internalise the three-layered defence
16. Runtime reads — handoff template paths (always required):
    - `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-N.md` output
    - `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output

## Predecessor-Output Runtime-Read Protocol

Before drafting ANY content, run the runtime-read protocol:

1. **Read audit-2-1's latest passed handoff** at `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest iteration). Note:
   - The exact step IDs in audit-pipeline.yaml — the two human-decision templates and the overview template reference these.
   - Where audit-2-1's composition-diagram entry landed (line numbers in the live file have shifted).
   - Whether audit-2-1 chose to update "Three pipeline types" → "Four pipeline types" in the section opening; if so, the count is settled and you don't touch it again.

2. **Read audit-2-2's latest passed handoff** at `.context/praxis/specs/audit-route/tasks/audit-2-2/handoffs/generator-result-*.md` (latest iteration). Note:
   - The eight-H2 schema audit-2-2 established for audit-* generator templates.
   - The verbatim Working Directory section, verbatim opening sentence of No-Fix Discipline, and verbatim Process Reflection section that audit-overview.md must mirror (it's the sixth sibling in the family).
   - Audit-2-2's choice for the audit-finding.md forward reference (referenced by path / summarised inline). Your audit-finding.md handoff template should match whichever shape the finder and verifier expect.

3. **`ls` the predecessor's output directory** to confirm the live files exist:

   ```bash
   cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/audit-pipeline.yaml .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
   ```

   All six must exist. If any are missing, audit-2-1 or audit-2-2 has not landed — stop and flag.

4. **Read at least one audit-2-2 template in full** (recommend `audit-finder.md` because it's the most schema-heavy) to confirm the eight-H2 schema and the verbatim sections you'll mirror in audit-overview.md.

## audit-overview.md — Sixth Audit-* Generator Template (Schema Parity With Audit-2-2's Five)

`audit-overview.md` is the sixth sibling in the audit-* generator family. Audit-2-2 authored five; this task adds the sixth. The cross-template schema parity surface audit-2-2 established applies to your sixth file VERBATIM:

- **Inheritance sentence** at the opening: `This template **inherits from** `templates/generator/audit.md`. The auditor framing ... and the no-fix discipline ... apply verbatim.`
- **Eight required H2 sections in canonical order**:
  1. `## Your Task`
  2. `## Inputs You Read`
  3. `## Working Directory`
  4. `## How to Work`
  5. `## The No-Fix Discipline`
  6. `## Output Format`
  7. `## Do NOT`
  8. `## Process Reflection`
- **Verbatim `## Working Directory` section** (read audit-2-2's audit-finder.md `## Working Directory` section and reproduce byte-identically)
- **Verbatim opening sentence of `## The No-Fix Discipline`**: `**You MUST NOT fix anything you find during this audit.**`
- **Verbatim `## Process Reflection` section** (read audit-2-2's audit-finder.md and reproduce byte-identically)
- **Four research-04 anti-patterns in `## Do NOT`**: null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps. Plus overview-specific additions.

The per-template content (`## Your Task`, `## Inputs You Read`, `## How to Work`, `## Output Format`, `## Do NOT`) is overview-specific:

- **`## Your Task`**: the overview agent reads the synthesis outputs (vertical and horizontal); produces a single overview deliverable with three sections matching phase-review.md's spine; consumes the LAYER ABOVE raw findings (the synthesis layer) per the map-then-map-then-reduce discipline.
- **`## Inputs You Read`**: `audit/{date}-{n}/syntheses/vertical/*.md` (every area's vertical synthesis); `audit/{date}-{n}/syntheses/horizontal/*.md` (every cross-cutting category's horizontal synthesis). **NEVER** the raw `areas/*/handoffs/finder-*.md` or `areas/*/handoffs/verifier-*.md` files — the synthesis layer is the contract.
- **`## How to Work`**: read synthesis files first; identify top patterns; surface for Section 1 elevation; classify the Lesson Recommendations from synthesis observations; classify Template Catalogue Recommendations from synthesis observations.
- **`## Output Format`**: write a single deliverable file at `audit/{date}-{n}/overview.md`. The deliverable has three sections in this exact order with these exact headings:
  ```markdown
  ## Section 1: Code Findings
  ## Section 2: Lesson Recommendations
  ## Section 3: Template Catalogue Recommendations
  ```
  followed by a `## Recommendation` line (one of APPROVE | REQUEST_CHANGES | BLOCK). Subsections within each section: per phase-review.md lines 216–298 (Section 1 has severity subsections Critical/High/Medium/Low + Process Observations; Section 2 has Prescribed-vs-Applied + Suggested Actions; Section 3 has Task Design Assessment + Pattern Observations + Specific Recommendations). The overview template instructs the agent to **mirror phase-review.md's spine byte-for-byte** because review-fix's section parser at `templates/review/review-fix.md:15` is the downstream consumer.
- **`## Do NOT`** (overview-specific additions on top of the four research-04 baseline):
  - "Don't enumerate every finding in Section 1 — Section 1 elevates top issues; full enumeration belongs in the raw findings files. The overview is a synthesis-driven decision aid, not a finding dump."
  - "Don't propose specific fix tasks — the Recommendation gate (APPROVE | REQUEST_CHANGES | BLOCK) is the agent's output; fix-task creation is a downstream phase."
  - "Don't read raw findings or verifier output. The synthesis layer is the input contract."

## templates/handoff/audit-finding.md — Structured Finding Handoff Template

The handoff template follows the YAML-and-frontmatter shape mirroring `templates/handoff/generator-result.md`. Read generator-result.md to confirm the shape (frontmatter at top with metadata, body with structured content).

The audit-finding.md template carries:

- **Frontmatter** (YAML between `---` delimiters): one block per finding-file with metadata about the dispatch (agent_id, role, area, category, status, timestamp).
- **Body**: a YAML list of findings per the spec's finding format (Data Models § Finding format YAML). Each finding has `finding_id`, `file`, `line`, `category`, `severity`, `confidence`, `evidence` (deterministic + cited_code + references), `what`, `why`, `suggested_direction`, `tags`, `verifier_status`, `verifier_notes`.

The template instructs the consuming agent on:
- Where to write the file (the path pattern from audit-pipeline.yaml's finder/verifier `handoff:` field)
- What fields are required vs optional (e.g., `line` is optional; `evidence.deterministic` is present only when the category has a deterministic pre-filter; `verifier_status` is blank in finder output, populated in verifier output)
- The empty-result case: when the pre-filter returns zero candidates, write `findings: []` with a frontmatter note explaining the empty result

Size budget: 60–100 lines. The template is mostly a schema declaration with brief explanatory prose.

## templates/review/audit-step2-decision.md — Phase 2 Gate (Three Sequential Decisions)

This template is read by the orchestrator at runtime when running the `step2-decision` step (Phase 2). The orchestrator presents the recon plan's markdown rendering to the human and walks through three decision points. The structure mirrors `templates/review/human-decision.md`'s three-gate shape verbatim. Read human-decision.md first.

Three sequential decision points:

- **Decision 1: Areas** — the recon plan proposed N areas (path, suggested category set, cross-cutting flag, effort estimate per area). The human approves/modifies/cancels the area split. Options: APPROVE / MODIFY (split/merge/rescope an area; the human specifies which) / CANCEL.
- **Decision 2: Categories per area** — for each area, the recon plan proposed a category set drawn from the catalogue's 14 entries. The human approves/modifies/cancels per-area category assignments. Options: APPROVE / MODIFY (add or remove categories; the human specifies which) / CANCEL.
- **Decision 3: Effort estimates** — the recon plan attached an effort_estimate per area. The human accepts/adjusts. This is the lightest of the three decisions; APPROVE is typical. Options: APPROVE / ADJUST (the human supplies revised estimates) / CANCEL.

The template's structure follows human-decision.md verbatim: opening preamble naming the step's purpose; per-decision section with `### Options`; `### Response Format (Decision N)` clause; `---` separator between decisions; a final summary note that the orchestrator records the choice at `audit/{date}-{n}/gates/step2-decision.md` (path from audit-pipeline.yaml's step2-decision `handoff:` field).

Size budget: 100–150 lines.

## templates/review/audit-synthesis-review-decision.md — Phase 7 Gate

This template is read by the orchestrator at runtime when running the `synthesis-review` step (Phase 7), after vertical and horizontal synthesis complete and before overview. The default-on v1 design has this gate firing for every audit. The shape is simpler than step2-decision (one decision, not three): the human reviews the synthesis outputs and chooses to proceed, request synthesis revision, or cancel.

Single decision point:

- **Synthesis review** — present the vertical synthesis files (`syntheses/vertical/*.md`) and horizontal synthesis files (`syntheses/horizontal/*.md`) for review. Options: PROCEED (advance to overview generation) / REQUEST_REVISION (re-dispatch one or more synthesis agents with a scoped revision note from the human) / CANCEL (abort the audit; record the gate decision; do not run Phase 8).

The template's structure mirrors human-decision.md's per-decision section verbatim. The orchestrator records the choice at `audit/{date}-{n}/gates/synthesis-review.md` (path from audit-pipeline.yaml's synthesis-review `handoff:` field).

Size budget: 60–100 lines (smaller than step2-decision because there's one decision, not three).

## Composition-Diagram Second Edit (Handoff-Runtime-Read Discipline)

This is the load-bearing application of the `handoff-runtime-read` lesson — audit-2-1 already edited `composition-diagram.md` in Phase 2 (added the audit-pipeline entry to Pipeline Types and updated the "Three" → "Four" count). The live file's line numbers and section boundaries have shifted from the pre-Phase-2 state. **Read the live composition-diagram.md before each Edit** — the section anchors (`### generator/playwright-deliberate-regression-audit.md`, `## Generator Templates`, `## Evaluator Templates`, `## Review Templates`, the Template Reference list at bottom) have moved.

Five insertion surfaces:

### Surface A: Six new generator subsections (audit-recon, audit-finder, audit-verifier, audit-synthesis-vertical, audit-synthesis-horizontal, audit-overview)

Insert immediately AFTER the existing `### generator/playwright-deliberate-regression-audit.md` entry, BEFORE `### generator/ui-authoring-audit.md` (or whatever the next entry is in the live file — read to confirm).

Each subsection follows the existing entries' density and structure (the catalogue's prose convention): an H3 heading naming the template path; a paragraph naming what the template is useful for; one or two paragraphs describing what it contains; a "Suited for" bullet list; an "Examples" bullet list; an optional "Selection guidance" paragraph distinguishing it from neighbouring templates.

Length budget per subsection: 25–60 lines. The six subsections together add ~200–360 lines to composition-diagram.md.

### Surface B: handoff/audit-finding.md subsection

Check whether composition-diagram.md has a `## Handoff Templates` section. If yes, append `### handoff/audit-finding.md` to it. If no, create the section in an appropriate position (after `## Evaluator Templates`, before `## Review Templates` if a Review Templates section exists). If you create the section, give it a brief preamble paragraph naming what handoff templates are (the YAML-and-frontmatter shape, the orchestrator-pass-paths discipline) so a reader entering at the section can orient.

Length: 15–40 lines for the subsection (or 30–60 lines for section + preamble + subsection).

### Surface C: Two review-template subsections

Find the `## Review Templates` section (or analogous). If it doesn't exist, create it after `## Handoff Templates` (or in the analogous position).

Add two subsections: `### review/audit-step2-decision.md` and `### review/audit-synthesis-review-decision.md`. Each follows the existing review-template density (or the new shape if you create the section).

Length: 15–40 lines per subsection.

### Surface D: Template Reference list at the bottom (if one exists)

Read the live composition-diagram.md to find the Template Reference list. The list (if present) enumerates every template path the catalogue references; per the consistency rule at `templates/review/review-fix.md:133–138`, the per-template subsections and the Template Reference list must agree.

If the list exists, add entries for the NINE new templates:
- `base/audit-pipeline.yaml`
- `generator/audit-recon.md`
- `generator/audit-finder.md`
- `generator/audit-verifier.md`
- `generator/audit-synthesis-vertical.md`
- `generator/audit-synthesis-horizontal.md`
- `generator/audit-overview.md`
- `handoff/audit-finding.md`
- `review/audit-step2-decision.md`
- `review/audit-synthesis-review-decision.md`

(That's 10 entries — count: base/audit-pipeline + 6 generator/audit-* + handoff/audit-finding + 2 review/audit-*-decision = 10.)

If no Template Reference list exists in the live file, this surface is a no-op; note in your handoff.

### Surface E: Pipeline Types section count update (only if audit-2-1 did NOT do this)

Audit-2-1's handoff should have noted whether it updated "Three pipeline types" → "Four pipeline types" in the Pipeline Types section opening. If audit-2-1 did the update, this surface is a no-op. If audit-2-1 did NOT do the update (e.g., chose to leave the count for a downstream task), perform it here.

## Cross-Source Schema Parity

Multiple identifier surfaces:

| Identifier | Canonical source | Where it appears in the deliverables |
|---|---|---|
| `## Section 1: Code Findings` | `templates/review/phase-review.md:216` | `audit-overview.md` `## Output Format` |
| `## Section 2: Lesson Recommendations` | `templates/review/phase-review.md:245` | `audit-overview.md` `## Output Format` |
| `## Section 3: Template Catalogue Recommendations` | `templates/review/phase-review.md:266` | `audit-overview.md` `## Output Format` |
| `overview` (step ID) | `audit-pipeline.yaml` | `audit-overview.md` opening paragraph |
| `step2-decision` (step ID) | `audit-pipeline.yaml` | `audit-step2-decision.md` opening |
| `synthesis-review` (step ID) | `audit-pipeline.yaml` | `audit-synthesis-review-decision.md` opening |
| handoff path `audit/{date}-{n}/overview.md` | `audit-pipeline.yaml` overview step | `audit-overview.md` `## Output Format` |
| handoff path `audit/{date}-{n}/gates/step2-decision.md` | `audit-pipeline.yaml` step2-decision step | `audit-step2-decision.md` body |
| handoff path `audit/{date}-{n}/gates/synthesis-review.md` | `audit-pipeline.yaml` synthesis-review step | `audit-synthesis-review-decision.md` body |
| Finding format field set (`finding_id`, `file`, `line`, etc.) | `spec.md` § Data Models | `templates/handoff/audit-finding.md` |
| Three-gate structure (Decision 1 / Decision 2 / Decision 3) | `templates/review/human-decision.md` | `audit-step2-decision.md` |

After authoring, run grep verification:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'Section 1: Code Findings' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
cd /data/projects/wp-component-editor/ && rg -F 'Section 2: Lesson Recommendations' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
cd /data/projects/wp-component-editor/ && rg -F 'Section 3: Template Catalogue Recommendations' .context/praxis/templates/generator/audit-overview.md .context/praxis/templates/review/phase-review.md
```

Each command should return ≥2 hits (1 in audit-overview.md, 1+ in phase-review.md).

## Pre-publish Verification

Per the base template's Pre-publish verification sub-step, re-grep deliverable files for every numeric and verbatim-string claim:

- **File count**: four new template files exist; one composition-diagram.md edit.
- **audit-overview.md H2 count**: `rg -c '^## ' .context/praxis/templates/generator/audit-overview.md` returns `8` (same as audit-2-2's five).
- **audit-overview.md H2 list verbatim**: `rg -n '^## ' .context/praxis/templates/generator/audit-overview.md` returns the canonical eight in order.
- **Three-section spine wording verbatim**: greps above.
- **audit-finding.md frontmatter delimiters**: `rg -c '^---$' .context/praxis/templates/handoff/audit-finding.md` returns the expected pair count (2 for one frontmatter block; more if multiple example blocks).
- **Three-gate count in audit-step2-decision.md**: `rg -c '^## Decision' .context/praxis/templates/review/audit-step2-decision.md` returns `3`.
- **Single-decision count in audit-synthesis-review-decision.md**: `rg -c '^## Decision' .context/praxis/templates/review/audit-synthesis-review-decision.md` returns `1` (or the template uses a different heading; verify presence of one decision section and one only).
- **Composition-diagram new generator subsections**: `rg -c '^### generator/audit-' .context/praxis/templates/composition-diagram.md` returns `6`.
- **Composition-diagram new review subsections**: `rg -c '^### review/audit-' .context/praxis/templates/composition-diagram.md` returns `2`.
- **Composition-diagram new handoff subsection**: `rg -c '^### handoff/audit-finding' .context/praxis/templates/composition-diagram.md` returns `1`.

Correct the handoff prose if any count differs.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-N.md` includes an **Acceptance Reasoning** section structured as **five sub-blocks**:

### Sub-block 1 — audit-overview.md

- File path, line count
- Inheritance sentence presence
- Eight H2 sections in canonical order with line numbers
- Three-section spine wording verbatim presence (cite the three grep results)
- `overview` step ID match against audit-pipeline.yaml

### Sub-block 2 — templates/handoff/audit-finding.md

- File path, line count
- Frontmatter delimiter count
- Finding format field set verbatim from spec.md § Data Models

### Sub-block 3 — templates/review/audit-step2-decision.md

- File path, line count
- Three-gate structure presence (three `## Decision` headings; per-gate Options + Response Format)
- `step2-decision` step ID match
- Handoff path match

### Sub-block 4 — templates/review/audit-synthesis-review-decision.md

- File path, line count
- Single-decision structure (one `## Decision` heading; Options + Response Format)
- `synthesis-review` step ID match
- Handoff path match

### Sub-block 5 — composition-diagram.md second edit

- Six new generator subsections at correct insertion point (after playwright-deliberate-regression-audit)
- Handoff Templates section (created or extended); one new handoff subsection
- Two new review-template subsections
- Template Reference list updated with 10 entries (or no-op if list doesn't exist)
- Other sections untouched (per `git diff --stat`)
- The handoff-runtime-read discipline applied (read the live file before each Edit; line numbers used in this handoff reflect the post-edit live state, not the pre-Phase-2 state)

## Boundaries

You do not edit composition-diagram.md's Pipeline Types section — audit-2-1's domain. You add to Generator Templates, possibly create Handoff Templates, and add to Review Templates.

You do not edit audit-pipeline.yaml — audit-2-1's deliverable, frozen as canonical source.

You do not edit audit-2-2's five generator templates — frozen as canonical sources for the audit-overview.md's schema parity mirror.

You do not author the audit route SKILL.md — Phase 3.

You do not run lint or type-check. The evaluator handles validation.

You do not write progress entries or update task status. The documentation step handles those.

## Output Format

After authoring all four new files and the composition-diagram edit, write `handoffs/generator-result-N.md` per `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — three-four sentences naming the four new files and the composition-diagram edit's five surfaces.
2. **Files changed** — five entries (four new files + composition-diagram.md edit).
3. **Deviations** — flag any divergence (e.g., if Surface D's Template Reference list didn't exist in the live composition-diagram.md, that's a no-op surface; flag).
4. **Lessons applied** — for `handoff-runtime-read` (load-bearing for this task) and `cross-source-schema-parity`, name how each influenced your work. handoff-runtime-read: when did you re-read composition-diagram.md? Where had line numbers shifted from audit-2-1's pre-edit state? cross-source-schema-parity: which identifiers crossed which sources?
5. **Acceptance Reasoning** — the five sub-blocks above.
6. **Pre-publish verification log** — for each numeric/verbatim claim.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.
