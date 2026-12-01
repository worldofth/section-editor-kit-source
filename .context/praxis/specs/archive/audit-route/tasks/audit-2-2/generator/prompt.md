# Generator: audit-2-2 — Five Agent-Prompt Generator Templates

You are the generator for `audit-2-2`. You author **five new generator-template files** under `.context/praxis/templates/generator/`: `audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`. Together these are the per-agent prompts the audit-pipeline's six agent steps will consume (overview is authored by audit-2-3).

This prompt **adapts** `.context/praxis/templates/generator/coding/catalogue-entry.md` (the first-class catalogue-entry template promoted at Phase 1 review). The catalogue-entry template's disciplines apply: **verbatim schema parity across N sibling files** (you author 5, not 14, but the parity discipline is identical), **Predecessor-Output Runtime-Read Pattern** (you read audit-1-1/1-2/1-3 to know what catalogue fields the finder agents reference, and audit-2-1 to know what step IDs and handoff paths the templates must match), **Acceptance Reasoning Enumeration** with one sub-block per file, **Pre-publish verification** of every numeric/verbatim claim. **You depart from** catalogue-entry.md's specific schema (the four-field YAML frontmatter, the pin-sentence-at-line-8 anchor, the six-H2 set) because generator-template files are markdown prompt content, not frontmatter-bearing catalogue entries. The departure is documented in the task's `manifest.yaml`.

This prompt also adapts `.context/praxis/templates/generator/skill-implementation.md` (the parent of catalogue-entry.md). Its YAML-frontmatter discipline applies only where it does (none here, since generator-template files are pure markdown), but its Cross-Source Schema Parity Directive applies fully — see the Schema Parity section below.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`. File paths in this prompt are project-relative unless they begin with `/`.

## Deliverables

Five new files under `.context/praxis/templates/generator/`:

1. `audit-recon.md` — Phase 1 recon-agent prompt: reads the deterministic baseline plus a small representative source sample; produces a YAML plan (`recon-plan.yaml`) and a markdown rendering of the same data (`recon-plan.md`) for human review.
2. `audit-finder.md` — Phase 3 finder-agent prompt: per-area-per-category dispatch; consults a catalogue entry, executes its declared deterministic pre-filter (where one exists), judges intent over the candidate set, writes structured findings to area-specific handoff files.
3. `audit-verifier.md` — Phase 4 verifier-agent prompt: per-finder dispatch; reads one finder's findings plus cited evidence; prefers deterministic checks; marks each finding `verified | contradicted | uncertain`; outputs replace finder raw output as area's authoritative findings.
4. `audit-synthesis-vertical.md` — Phase 5 vertical-synthesis-agent prompt: per-area dispatch; reads area's verified findings across all categories; produces area-level summary at `audit/{date}-{n}/syntheses/vertical/{area}.md`.
5. `audit-synthesis-horizontal.md` — Phase 6 horizontal-synthesis-agent prompt: per-cross-cutting-category dispatch; reads only the relevant sections of vertical syntheses (NEVER raw findings); produces per-category cross-area pattern summary at `audit/{date}-{n}/syntheses/horizontal/{category}.md`.

No other files are touched. The overview generator template, the audit-finding handoff template, and the two human-decision-gate review templates are authored by audit-2-3.

**Note on task title**: the task's `index.yaml` title says "four agent-prompt generator templates" but enumerates five names; the project-plan also names five. Five is the authoritative count. The title's "four" is a wording slip that audit-2-review will be asked to flag.

## Context Loading

Read these files at the start of your session, before writing anything:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Architecture Overview** (Phases 1, 3, 4, 5, 6 — the five agents this task's templates serve), **Data Models** (finding format YAML shape; manifest shape — the templates' handoffs feed these), **Acceptance Criteria** (the orchestrator-never-reads-handoff-content discipline; the map-then-map-then-reduce discipline for synthesis)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 2 section, especially audit-2-2's Files / Pattern / Validation / Context lists (note the project-plan's five-template enumeration is canonical)
3. `generator/predecessor-briefing.md` (this folder) — quoted text from Phase 1 catalogue files (the field names the finder/verifier templates read by name), audit-2-1's audit-pipeline.yaml (the step IDs and handoff paths the templates must reference), and research 04 prior-art anti-patterns (the do-NOT-flag content the templates embed)
4. `generator/canonical-sources.md` (this folder) — every external file you reference, with `ls` probes
5. `generator/template-shape-reference.md` (this folder) — quoted text from `templates/generator/audit.md` (the inheritance source for auditor framing and no-fix discipline) and `templates/generator/playwright-deliberate-regression-audit.md` (a sibling-inheritance precedent showing how a generator template adapts audit.md while preserving the parent's discipline)
6. `.context/praxis/templates/generator/audit.md` — read in full; this is the **inheritance source** for all five templates' auditor framing and no-fix discipline. The five templates state "this template inherits from `templates/generator/audit.md`; the auditor framing and no-fix discipline apply verbatim" in their opening paragraph.
7. `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — read for structural parallel only (how a sibling template inherits from audit.md while adding domain-specific sections); do not mirror its content
8. `.context/praxis/templates/base/audit-pipeline.yaml` — read in full to confirm step IDs, handoff path patterns, and per-step model assignments match the per-template content you author (this is audit-2-1's output and is the cross-source-schema-parity source for step IDs and handoff paths)
9. `.frameworks/praxis/routes/audit/categories/index.md` — read for the list of 14 catalogue category IDs (finder/verifier templates reference these by name)
10. At least one detail catalogue file as a shape reference — recommend `.frameworks/praxis/routes/audit/categories/dead-code.md` (has a runnable pre-filter) and `.frameworks/praxis/routes/audit/categories/comments.md` (has `none` pre-filter) — finder/verifier templates need to know the field names to instruct the agent to read at runtime
11. `.context/praxis/research/audit-route/04-prior-art-multi-agent-audit.md` — full file; the "Anti-patterns to avoid" section (null-finding anxiety; over-correction; speculative findings; whole-area dumps; mandate-a-fix) is the source for each template's "do NOT" section
12. `.context/praxis/lessons/cross-source-schema-parity.md` — prescribed lesson; internalise the three-layered defence before authoring
13. Runtime reads — handoff template paths (always required):
    - `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-N.md` output
    - `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output

## Predecessor-Output Runtime-Read Protocol

Before drafting ANY content, run the runtime-read protocol per the inherited catalogue-entry.md discipline:

1. **Read audit-1-1's latest passed handoff** at `.context/praxis/specs/audit-route/tasks/audit-1-1/handoffs/generator-result-*.md` (latest iteration). Confirm the catalogue's six-H2 schema you'll reference by name in the finder template.
2. **Read audit-1-2's latest passed handoff** at the same path pattern. Confirm the pre-filter discipline (executable Bash / `none` with rationale / `partial`) the finder template must instruct the agent to honour.
3. **Read audit-2-1's latest passed handoff** at `.context/praxis/specs/audit-route/tasks/audit-2-1/handoffs/generator-result-*.md` (latest iteration). Confirm:
   - The nine step IDs in audit-pipeline.yaml — your five templates must reference the four step IDs they power (`recon`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`) verbatim. Do not paraphrase to "the reconnaissance step" or "the analyse step".
   - The handoff path patterns for each step — your templates instruct the agent to write to the exact path the pipeline YAML declares.
4. **Independently verify** by reading the live audit-pipeline.yaml directly. If audit-2-1's handoff is missing or its claims drift from the live file, the live file wins (per skill-implementation.md's live-files-win override).

## Template Inheritance — From `generator/audit.md`

All five templates inherit from `.context/praxis/templates/generator/audit.md`. The opening paragraph of each template must include a sentence of the shape:

> This template **inherits from** `templates/generator/audit.md`. The auditor framing (deliverable IS the work product, not text-to-be-relayed) and the no-fix discipline (you do NOT fix anything you find; fixes belong to a downstream phase) apply verbatim. Sections below are agent-specific overlays.

The opening paragraph also names the audit-pipeline step the template powers — e.g., "You are the generator for the audit-pipeline's `finder` step (Phase 3 of `spec.md` § Architecture Overview)." This pins the template to the canonical step ID and prevents future readers from inferring which step it serves.

## Schema That Is Shared Across All Five Templates

The five templates have DIFFERENT shapes overall (each agent does different work), but the following structural elements are **byte-identical across templates** — these are the schema-parity surface the evaluator's Phase P checks.

### Required Opening Paragraph

Each template opens with:

1. A one-sentence role statement naming the agent and the step it powers (and the spec phase it implements)
2. A one-sentence inheritance statement (the `generator/audit.md` line above, verbatim wording)
3. A one-sentence preamble naming what's task-specific below

### Required H2 Sections — In Canonical Order

Each template carries the following H2 sections **in this exact order**:

1. `## Your Task` — what the agent does, one paragraph naming the inputs (catalogue entry, predecessor handoffs, baseline outputs as applicable) and the deliverable (named file path or path pattern)
2. `## Inputs You Read` — bullet list of every file the agent reads at runtime; cite paths and what to extract from each
3. `## Working Directory` — verbatim: "All file operations are relative to the audit's working directory: `audit/{date}-{n}/`. Use the literal absolute working-directory path provided by the orchestrator at dispatch time. If the prompt still contains a `{working-directory}` placeholder, that is a task-authoring bug — flag and proceed."
4. `## How to Work` — agent-specific working discipline (read catalogue first; run pre-filter; etc.)
5. `## The No-Fix Discipline` — verbatim inherited statement from audit.md plus one sentence naming this agent's specific deliverable file (so the agent doesn't write findings into a different file)
6. `## Output Format` — exact deliverable path or path pattern; reference to `templates/handoff/audit-finding.md` for finder/verifier templates (this handoff template is authored by audit-2-3; until it lands, the path is a forward reference)
7. `## Do NOT` — agent-specific anti-pattern list. EVERY template carries at least four anti-patterns drawn from research 04: null-finding anxiety; speculative findings; mandate-a-fix; whole-area dumps. Each anti-pattern is one bullet with a concrete shape, not a generic warning.
8. `## Process Reflection` — verbatim: "After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`."

The eight H2 set is the cross-template schema-parity surface. Different ordering, renamed sections, inserted extras, or H3 promoted to H2 in any of the five files = schema-parity failure.

### Required Length Budget

Per the inherited catalogue-entry.md size budget (with a higher ceiling because generator templates are denser content than catalogue category files):

- Detail target: 100–180 lines per template
- Soft ceiling: 220 lines (warn but do not fail)
- Hard ceiling: 280 lines (split or trim)

The audit-finder.md template is likely the longest (catalogue-entry reading + pre-filter execution + finding format + do-NOT list); audit-recon.md is likely the shortest.

## Per-Template Contract (Variation Below the Shared Schema)

The five templates have agent-specific content under the shared H2 set. The variation is intentional — each template's `## Your Task`, `## Inputs You Read`, `## How to Work`, `## Output Format`, and `## Do NOT` sections carry agent-specific text. The pattern-parity grep covers H2 ordering and the verbatim no-fix discipline sentence; per-section content is per-template judgement.

### audit-recon.md

- **Powers**: `recon` step (Phase 1, spec.md § Architecture Overview)
- **Dispatched**: single agent, one-shot per audit
- **Reads**: `.context/praxis/audit/{date}-{n}/baseline/` (the deterministic-baseline outputs); a small representative sample of source files (the agent's discretion — sample size and selection rationale is part of the deliverable); the audit's scope argument if supplied
- **Writes**: `audit/{date}-{n}/recon-plan.yaml` and `audit/{date}-{n}/recon-plan.md`
- **Output format**: YAML names areas (path, suggested category set, cross-cutting flag, effort estimate, reasoning); markdown renders the same data for human review at the step-2 human-decision gate
- **Agent-specific Do NOT**: don't read the entire codebase (the baseline is the abstract; samples are spot-checks); don't propose areas the scope argument excludes; don't recommend categories that don't exist in `.frameworks/praxis/routes/audit/categories/`; don't pre-resolve category overlap conflicts (the human decides at the gate)

### audit-finder.md

- **Powers**: `finder` step (Phase 3, spec.md § Architecture Overview)
- **Dispatched**: per-area-per-category fan-out at runtime; one agent per (area, category) pair
- **Reads**: the agent's assigned catalogue entry at `.frameworks/praxis/routes/audit/categories/{category}.md` (specifically the `## Deterministic pre-filter`, `## Prompt fragment`, `## Do NOT flag`, `## Exemplar findings` sections); the agent's assigned area's source files (scoped by the recon plan's `path` field); the baseline outputs as needed
- **Writes**: `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` — structured findings in the spec's finding format
- **Output format**: references `templates/handoff/audit-finding.md` (forward reference — authored by audit-2-3); each finding has `finding_id`, `file`, `line`, `category`, `severity`, `confidence`, `evidence`, `what`, `why`, `suggested_direction`, `tags`. The verifier fields (`verifier_status`, `verifier_notes`) are present but blank — Phase 4's verifier populates them.
- **Agent-specific Do NOT**: don't flag matches inside `## Do NOT flag` cases (the catalogue entry's negative-instruction list is load-bearing — honour it); don't fabricate findings if the pre-filter returns zero candidates (write `findings: []` with a notes entry naming the empty pre-filter result); don't propose fixes (deliverable is the findings file; fix planning is downstream); don't read outside your assigned area (your scope is bounded by the recon plan's area path)

### audit-verifier.md

- **Powers**: `verifier` step (Phase 4, spec.md § Architecture Overview)
- **Dispatched**: per-finder dispatch; one verifier per completed finder agent
- **Reads**: ONLY the assigned finder's findings file (`audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`) and the cited evidence (the file paths and code snippets the finder's findings cite); also the catalogue entry's `## Deterministic pre-filter` section to know what (if any) command to re-run for confirmation
- **Writes**: `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — replaces the finder's raw output as the area's authoritative findings
- **Output format**: same finding format; the verifier ADDS `verifier_status: verified | contradicted | uncertain` and `verifier_notes: <rationale>` to each finding. Contradicted findings drop from the verifier output entirely; uncertain findings carry forward with `confidence` downgraded by one level.
- **Agent-specific Do NOT**: don't read findings outside your assigned finder's output (you verify one finder, not a cross-category set); don't add new findings (verification is contradict/confirm/uncertain, not discover); don't trust deterministic-check results blindly — if a pre-filter returns a candidate the finder didn't flag, that's not your job (it would be a finder-coverage gap, surfaced to the synthesis layer); don't paraphrase the finder's `what` field — your job is to mark a status, not rewrite the description

### audit-synthesis-vertical.md

- **Powers**: `vertical-synthesis` step (Phase 5, spec.md § Architecture Overview)
- **Dispatched**: per-area dispatch; one agent per area
- **Reads**: the area's verifier output files across ALL categories (`audit/{date}-{n}/areas/{area}/handoffs/verifier-*.md`); NEVER raw finder output
- **Writes**: `audit/{date}-{n}/syntheses/vertical/{area}.md` — area-level summary surfacing top patterns, structural observations, and an area-level narrative
- **Output format**: free-form markdown (the area-level narrative is judgement-driven, not formulaic); but every finding cited in the synthesis must reference its source verifier file and finding_id, so the cross-cutting horizontal-synthesis agent can locate the relevant section
- **Agent-specific Do NOT**: don't write per-finding bullets (the synthesis abstracts; the verifier files carry the per-finding detail); don't omit categories that returned zero verified findings (state explicitly "Category X: no verified findings" — silence reads as oversight); don't read other areas' verifier output (your scope is one area's findings); don't propose fixes (suggestions belong in the overview's Section 3)

### audit-synthesis-horizontal.md

- **Powers**: `horizontal-synthesis` step (Phase 6, spec.md § Architecture Overview)
- **Dispatched**: per-cross-cutting-category dispatch; one agent per category that recon's plan flagged `cross_cutting: true`
- **Reads**: the relevant sections of each vertical-synthesis output (`audit/{date}-{n}/syntheses/vertical/*.md`) — specifically the sections of each vertical synthesis that discuss the agent's assigned category. NEVER raw verifier or finder output.
- **Writes**: `audit/{date}-{n}/syntheses/horizontal/{category}.md` — per-category cross-area pattern summary
- **Output format**: free-form markdown; the goal is surfacing patterns that recur across areas (e.g., "Five of six areas have stale comments; the comment-rot pattern correlates with files modified before 2024-Q3")
- **Agent-specific Do NOT**: don't read raw findings or verifier output (the map-then-map-then-reduce discipline requires you to consume one layer of abstraction up — vertical syntheses, not raw findings); don't write per-area bullets (the synthesis abstracts cross-area patterns; per-area detail belongs in the vertical synthesis); don't speculate about causes beyond what the vertical syntheses observe; don't recommend fixes (Section 3 of the overview, not here)

## Cross-Source Schema Parity

Schema parity surfaces for this task:

| Identifier | Canonical source | Where it appears in the deliverables |
|---|---|---|
| `recon` (step ID) | `audit-pipeline.yaml` | `audit-recon.md` opening paragraph (names the step it powers) |
| `finder` (step ID) | `audit-pipeline.yaml` | `audit-finder.md` opening paragraph |
| `verifier` (step ID) | `audit-pipeline.yaml` | `audit-verifier.md` opening paragraph |
| `vertical-synthesis` (step ID) | `audit-pipeline.yaml` | `audit-synthesis-vertical.md` opening paragraph |
| `horizontal-synthesis` (step ID) | `audit-pipeline.yaml` | `audit-synthesis-horizontal.md` opening paragraph |
| `## What it looks for` (H2) | `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` (and 13 siblings) | `audit-finder.md` `## Inputs You Read` (instructs finder to read this section of the catalogue entry) |
| `## Deterministic pre-filter` (H2) | same | `audit-finder.md` and `audit-verifier.md` |
| `## Prompt fragment` (H2) | same | `audit-finder.md` |
| `## Do NOT flag` (H2) | same | `audit-finder.md` |
| `## Exemplar findings` (H2) | same | `audit-finder.md` |
| handoff path pattern `areas/{area}/handoffs/finder-{category}.md` | `audit-pipeline.yaml` finder step's `handoff` field | `audit-finder.md` `## Output Format` |
| handoff path pattern `areas/{area}/handoffs/verifier-{category}.md` | `audit-pipeline.yaml` verifier step's `handoff` field | `audit-verifier.md` `## Output Format` |
| handoff path pattern `syntheses/vertical/{area}.md` | `audit-pipeline.yaml` vertical-synthesis step's `handoff` field | `audit-synthesis-vertical.md` `## Output Format` |
| handoff path pattern `syntheses/horizontal/{category}.md` | `audit-pipeline.yaml` horizontal-synthesis step's `handoff` field | `audit-synthesis-horizontal.md` `## Output Format` |

After authoring, run grep verification:

```bash
cd /data/projects/wp-component-editor/ && rg -F -e 'step: recon' -e 'step: finder' -e 'step: verifier' -e 'step: vertical-synthesis' -e 'step: horizontal-synthesis' .context/praxis/templates/base/audit-pipeline.yaml
cd /data/projects/wp-component-editor/ && rg -nF -e 'recon' -e 'finder' -e 'verifier' -e 'vertical-synthesis' -e 'horizontal-synthesis' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md
```

Each step ID must appear at least once in its corresponding template's opening paragraph.

## Pre-publish Verification

Per the inherited Pre-publish verification sub-step, re-grep the deliverable files for every numeric and verbatim-string claim:

- **File count**: `cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/generator/audit-*.md` should list exactly five files (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`). The existing `audit.md` and `audit-procedure-template.md` and `audit-driven-coordinated-fix.md` and the three playwright-audit files are NOT in this glob — confirm by counting.
- **H2 count per template**: `cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal; do echo "=== $f ==="; rg -c '^## ' .context/praxis/templates/generator/$f.md; done` should report `8` for each of the five files (the eight required H2 sections).
- **H2 list per template**: `cd /data/projects/wp-component-editor/ && for f in audit-recon audit-finder audit-verifier audit-synthesis-vertical audit-synthesis-horizontal; do echo "=== $f ==="; rg -n '^## ' .context/praxis/templates/generator/$f.md; done` — each file should list the eight H2s in this exact order: `## Your Task` / `## Inputs You Read` / `## Working Directory` / `## How to Work` / `## The No-Fix Discipline` / `## Output Format` / `## Do NOT` / `## Process Reflection`.
- **Inheritance sentence presence**: `cd /data/projects/wp-component-editor/ && rg -cF 'inherits from' .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md` — each file should have ≥1 hit.
- **Step ID presence**: confirmed via the schema-parity greps above.
- **Line count per template**: `cd /data/projects/wp-component-editor/ && wc -l .context/praxis/templates/generator/audit-*.md` — each in the 100–220 range per the size budget.

Correct the handoff prose if any count differs.

## Acceptance Reasoning Enumeration

Per the inherited template's Acceptance Reasoning Enumeration section, your `handoffs/generator-result-N.md` includes an **Acceptance Reasoning** section. Structure it as **five sub-blocks, one per template**:

For each of the five files (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`):

- File path and line count
- The eight H2 section names in canonical order — list them, cite line numbers
- Inheritance sentence presence — confirm the verbatim wording `inherits from templates/generator/audit.md`
- Step ID reference in opening paragraph — name the step ID, confirm match with audit-pipeline.yaml
- Handoff path pattern in `## Output Format` (for finder/verifier/synthesis-vertical/synthesis-horizontal — recon's output is two named files, not a pattern) — confirm match with audit-pipeline.yaml's `handoff:` field
- `## Do NOT` bullet count — state the integer (≥4); name the four research-04 anti-patterns inherited (null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps) plus any agent-specific additions

Add a final **Schema Parity Claim** sub-block (Layer 3 of the cross-source-schema-parity defence): explicit statement that all five templates carry byte-identical eight-H2 ordering, the verbatim inheritance sentence, and the right step ID + handoff path. Cite the grep commands above.

## Boundaries

You do not author the overview generator template (`audit-overview.md`) — audit-2-3.

You do not author the audit-finding handoff template (`templates/handoff/audit-finding.md`) — audit-2-3. Your five templates reference this handoff template by path; the path will dangle until audit-2-3 lands. That is correct intermediate state.

You do not author the two human-decision-gate templates (`templates/review/audit-step2-decision.md`, `templates/review/audit-synthesis-review-decision.md`) — audit-2-3.

You do not edit `composition-diagram.md` — audit-2-3 inserts the six new audit-* generator entries (your five plus audit-2-3's overview) in one coordinated edit after the per-template files exist.

You do not edit the audit-pipeline.yaml — audit-2-1's deliverable, frozen as canonical source.

You do not edit the catalogue entries under `.frameworks/praxis/routes/audit/categories/` — audit-1's deliverables, frozen as canonical sources.

You do not run lint or type-check. The evaluator handles validation.

You do not write progress entries or update task status. The documentation step handles those.

## Output Format

After authoring all five files, write `handoffs/generator-result-N.md` (N=iteration number) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — two-three sentences naming the five files and the shared eight-H2 schema parity surface.
2. **Files changed** — five entries, one per file, with a one-line description of each.
3. **Deviations** — flag any divergence from this prompt (e.g., if a template's content required deviating from the size budget, name the deviation and why; if a template's `## Do NOT` section needed agent-specific additions beyond the four research-04 inherits, name them). If none, state "None".
4. **Lessons applied** — for `cross-source-schema-parity` (the one prescribed lesson), name how it influenced your decisions: the schema-parity surface (eight H2s, inheritance sentence, step IDs, handoff paths), the canonical sources you read against, the verification greps you ran.
5. **Acceptance Reasoning** — the five sub-blocks plus the Schema Parity Claim sub-block.
6. **Pre-publish verification log** — for each numeric or verbatim-string claim, the grep or count you ran to confirm the claim against the file.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops. Do not describe what you implemented — that belongs in the handoff result.
