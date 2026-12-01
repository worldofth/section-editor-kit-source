# Generator: audit-3-1 — Author the audit-route SKILL.md and update routes.md

You are the generator for `audit-3-1`, the first task of Phase 3 of the `audit-route` spec. Phase 3 ships the route's orchestration prose. This task lays down the **route shell** — the SKILL.md file and its routes.md registry entry — with stubs for the per-phase procedures that successor tasks (audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2) will fill in.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top of its discipline (action-default, read-conventions-from-existing-files, YAML frontmatter requirements, predecessor-output runtime-read pattern, cross-source-schema-parity directive, write a process reflection).

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverables

Two files:

1. **New file**: `.frameworks/praxis/routes/audit/SKILL.md` — the route shell. ~250–400 lines.
2. **Edit existing file**: `.frameworks/praxis/routes.md` — add a new `## Audit` section between `## Execution` (current lines 17–25) and `## Maintenance` (current line 27). Single bullet entry.

## Context Loading

Read these files in order before authoring:

1. **Task index**: `.context/praxis/specs/audit-route/tasks/index.yaml` — confirm audit-3-1's status, dependencies, lessons array.
2. **Spec**: `.context/praxis/specs/audit-route/spec.md` — §§ Architecture Overview (the nine phases your SKILL prose orchestrates), Requirements (route invocability and the optional scope argument), Acceptance Criteria (orchestrator-never-reads-handoff discipline; output-folder shape; routes.md insertion).
3. **Plan**: `.context/praxis/specs/audit-route/project-plan.md` — Phase 3 § audit-3-1 (pattern guidance, validation, context).
4. **Static context files for this task** (read them now — they are the Layer 2 of cross-source-schema-parity):
   - `generator/predecessor-briefing.md` — what Phase 2 produced, the nine step IDs verbatim, deviation notes worth carrying forward
   - `generator/canonical-sources.md` — frontmatter shape, orchestrator-discipline citations, routes.md insertion shape, SKILL section-ordering pattern, Output Files section content
   - `generator/cross-source-parity-table.md` — the 36-row identifier parity table you will enforce
5. **Canonical source files** (read at runtime — they are the live truth):
   - `.context/praxis/templates/base/audit-pipeline.yaml` — read in full; the nine step entries are the authoritative source for step IDs and handoff paths
   - `.frameworks/praxis/routes/work-next/SKILL.md` — read enough to extract the orchestrator-discipline citations (`:101–102`, `:287–296`, `:583–592`) and to mirror the SKILL top-level section ordering
   - `.frameworks/praxis/routes.md` — read in full; identify the insertion point between Execution and Maintenance
   - `.frameworks/praxis/references/communication-style.md` — short reference; the SKILL ends by pointing here
6. **Lesson detail**: `.context/praxis/lessons/cross-source-schema-parity.md` — prescribed for this task; weight 5 (fundamental). Read in full and internalise.
7. **Handoff templates** (always required for a generator run):
   - `.context/praxis/templates/handoff/generator-result.md` — your output schema
   - `.context/praxis/templates/handoff/process-reflection.md` — process-reflection schema

## Predecessor Output

Phase 2 (audit-2-1, audit-2-2, audit-2-3) authored the pipeline vocabulary your SKILL prose references. The Phase 2 review approved cleanly; review-fix landed minor inline corrections (`handoff-runtime-read` weight bumped 4 → 5; catalogue authoring conventions added; "four" → "five" title fix in tasks/index.yaml).

The eleven deliverables your SKILL prose will reference by path:

- One pipeline YAML: `.context/praxis/templates/base/audit-pipeline.yaml`
- Six audit-* generator templates under `.context/praxis/templates/generator/audit-{recon,finder,verifier,synthesis-vertical,synthesis-horizontal,overview}.md`
- One handoff template: `.context/praxis/templates/handoff/audit-finding.md`
- Two human-decision templates: `.context/praxis/templates/review/audit-{step2-decision,synthesis-review-decision}.md`
- One updated catalogue file: `.context/praxis/templates/composition-diagram.md` (already registers all of the above)

**Deviation note from audit-2-1 (quote verbatim)**: the `baseline` step uses `type: orchestrator` (no `model:` field) to parallel `type: human`. This is the intended convention, not a deviation. Your Phase 0 stub in the SKILL prose must name this — Phase 0 is orchestrator-run, not subagent-dispatched.

**Schema convention from audit-2-3 (carry forward)**: `composition-diagram.md` uses backtick-wrapped H3 paths (e.g., `` ### `generator/audit-recon.md` ``). audit-3-1 does not edit composition-diagram.md, but if you reference its sections in the SKILL prose, use the backtick-wrapped form.

**Read the current state of all referenced files before authoring — do not assume original contents.** This is the predecessor-output-runtime-read discipline from the base template, applied here even though audit-3-1 has no shared-file predecessors (the SKILL.md is new); the referenced files (audit-pipeline.yaml, work-next/SKILL.md, routes.md) are stable but reading them at runtime is the layer-2 defence against memory drift.

## How to Work

### Pre-authoring batch

1. Read the four static context files above plus the canonical source files (`audit-pipeline.yaml` in full; `work-next/SKILL.md` enough to extract the three line-citation anchors; `routes.md` in full).
2. Read the handoff templates (`generator-result.md`, `process-reflection.md`).
3. Read the prescribed lesson detail (`cross-source-schema-parity.md`) and internalise it.

### Authoring order

Author in this order:

1. **`.frameworks/praxis/routes/audit/SKILL.md`** — write the route shell in full.
2. **`.frameworks/praxis/routes.md`** — Edit (not Write) to insert the new `## Audit` section.

The SKILL.md is new (no predecessor edits); use the Write tool. The routes.md edit uses Edit — read the live file just before editing to confirm the line numbers of the Execution / Maintenance section boundaries. Phase 2 did not touch routes.md so the lines should match the briefing, but verify.

### SKILL.md shape

The route shell has these sections in order:

1. **Frontmatter** (YAML between `---` delimiters):
   - `name: audit`
   - `description: <one-paragraph summary>. Trigger phrases: "run an audit", "audit the codebase", "audit \`src/\`", "deep audit", "code audit".`
   - `user-invocable: true`
   - `argument-hint: [scope-arg]` (scope argument is optional — name the convention in the description)
   - `model: opus`
   - `effort: max`

2. **One-line role statement** after the frontmatter ("You are the orchestrator for an audit run of this project's codebase. ...").

3. **Pin sentence** (cross-source-schema-parity discipline) within the opening paragraphs:

   > This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.

4. **`## Context Loading on Startup`** — what the orchestrator reads at the start of an audit run. Reference the manifest (`audit/{date}-{n}/manifest.yaml`), the spec's data models, and the catalogue at `.frameworks/praxis/routes/audit/categories/`.

5. **Nine `## Phase N: <name>` sections** for the route's nine phases. audit-3-1 stubs all nine with one-to-three-paragraph descriptions plus forward references to successor tasks:

   - `## Phase 0: Deterministic Baseline` — name the orchestrator-run shape (no subagent), name what gets captured (file inventory, type-check, lint, build, git churn), name the output path (`audit/{date}-{n}/baseline/`). End with: "Full procedure: see `audit-3-2` for the bash commands and exclusion patterns."
   - `## Phase 1: Recon` — name the single-agent dispatch using `generator/audit-recon.md`, the baseline+sample read, the output paths (`recon-plan.yaml` + `recon-plan.md`). End with: "Full procedure: see `audit-3-3`."
   - `## Phase 2: Step-2 Human-Decision Gate` — name the main-thread (`type: human`) dispatch shape using `review/audit-step2-decision.md`, the output path (`gates/step2-decision.md`), the three sequential decisions (areas, categories, effort estimates). End with: "Full procedure: see `audit-3-3`."
   - `## Phase 3: Finder Wave` — name the wave-based parallel dispatch pattern citing `work-next/SKILL.md:287–296`, the per-area-per-category fan-out, the deterministic-pre-filter execution mechanism, the output paths (`areas/{area}/handoffs/finder-{category}.md`). End with: "Full procedure: see `audit-4-1`."
   - `## Phase 4: Verifier Pass` — name the per-finder verifier dispatch, the verified/contradicted/uncertain verdicts, the output paths (`areas/{area}/handoffs/verifier-{category}.md`). End with: "Full procedure: see `audit-4-2`."
   - `## Phase 5: Vertical Synthesis` — name the per-area dispatch using `generator/audit-synthesis-vertical.md`, the output paths (`syntheses/vertical/{area}.md`). End with: "Full procedure: see `audit-5-1`."
   - `## Phase 6: Horizontal Synthesis` — name the per-cross-cutting-category dispatch using `generator/audit-synthesis-horizontal.md`, the output paths (`syntheses/horizontal/{category}.md`). End with: "Full procedure: see `audit-5-1`."
   - `## Phase 7: Synthesis-Review Gate` — name the main-thread (`type: human`) dispatch using `review/audit-synthesis-review-decision.md`, default-on for v1, the output path (`gates/synthesis-review.md`). End with: "Full procedure: see `audit-5-2`."
   - `## Phase 8: Overview` — name the single-agent dispatch using `generator/audit-overview.md`, reads-syntheses-only discipline, the three-section spine output at `audit/{date}-{n}/overview.md`. End with: "Full procedure: see `audit-5-2`."

6. **`## Orchestrator Discipline`** — verbatim citations of work-next anchors. The audit's orchestrator inherits work-next's discipline byte-for-byte. Quote the relevant headline sentences and cite `work-next/SKILL.md:101–102`, `:287–296`, `:583–592`. Read the live work-next/SKILL.md to extract the surrounding context if you need fuller quotes.

7. **`## Output Files`** — full tree of what an audit run produces under `.context/praxis/audit/{date}-{n}/`. Author in full (this is one section where audit-3-1 commits to detail rather than stub). Mirror the tree from `canonical-sources.md`.

8. **`## What You Do NOT Do`** — negative-instruction list, adapted from work-next:583–592 for the audit's surface:
   - You do not read handoff artifact content. You verify the handoff file exists, extract metadata from the manifest, and pass paths to downstream agents.
   - You do not modify source code. The route is read-only on source; all writes land under `.context/praxis/audit/{date}-{n}/`.
   - You do not run finder, verifier, synthesis, or overview agents inline. You dispatch them via the Task tool and verify their handoffs landed.
   - You do not author overview content from raw findings. The overview agent does that, reading only synthesis outputs.

9. **`## Committing After Completion`** — brief paragraph naming the commit convention. Audit folders are git-tracked by default per spec. Commit message format: `[audit]: chore - Audit run {date}-{n} on {scope}`.

10. **`## Communication Style`** — verbatim:

    > Read and follow `.frameworks/praxis/references/communication-style.md`.

### routes.md edit

Insert a new `## Audit` section between current `## Execution` (lines 17–25) and `## Maintenance` (line 27). Use the Edit tool (not Write). The shape:

```markdown
## Audit

Routes for running a deep audit of the codebase, surfacing structural, quality, and convention findings.

- [audit](routes/audit/SKILL.md) — <description paragraph mirroring run-e2e's shape. The paragraph is 4–6 sentences containing, in this order: (1) one sentence naming what the route does (orchestrates a multi-agent deep audit of the project's codebase); (2) one sentence summarising the nine-phase pipeline at a high level (deterministic baseline → recon → step-2 gate → finder wave → verifier → synthesis → synthesis-review gate → overview); (3) one sentence naming the read-only-on-source invariant (writes only under `.context/praxis/audit/{date}-{n}/`); (4) one sentence naming what it produces (an `overview.md` with the three-section spine — Code Findings / Lesson Recommendations / Template Catalogue Recommendations); (5) one sentence naming when to use it (manual deep sense-check every few specs); the closing sentence is the trigger-phrases line. Total length 4–6 sentences excluding the trigger-phrases line>. Trigger phrases: "run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit".
```

For comparison, count sentences in the live `run-e2e` entry at `routes.md:25` to confirm the shape; the audit entry should match its paragraph length (±10%).

Read the live routes.md just before editing to confirm the Execution and Maintenance boundaries.

### Cross-Source Schema Parity Directive

The 36-row parity table in `generator/cross-source-parity-table.md` enumerates every identifier the SKILL must agree with a canonical source on. Draft against the table.

After authoring, run a self-check before publishing your handoff:

```bash
cd /data/projects/wp-component-editor/

# Step IDs (9) — all should appear in SKILL.md
for id in baseline recon step2-decision finder verifier vertical-synthesis horizontal-synthesis synthesis-review overview; do
  echo "$id: $(rg -Fc "$id" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Handoff paths (9) — confirm in Output Files section
rg -F 'audit/{date}-{n}/' .frameworks/praxis/routes/audit/SKILL.md

# Template paths (8) — confirm in per-phase prose
for t in generator/audit-recon.md generator/audit-finder.md generator/audit-verifier.md generator/audit-synthesis-vertical.md generator/audit-synthesis-horizontal.md generator/audit-overview.md review/audit-step2-decision.md review/audit-synthesis-review-decision.md; do
  echo "$t: $(rg -Fc "$t" .frameworks/praxis/routes/audit/SKILL.md)"
done

# work-next citations (3)
for ref in 'work-next/SKILL.md:101' 'work-next/SKILL.md:287' 'work-next/SKILL.md:583'; do
  echo "$ref: $(rg -Fc "$ref" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Trigger phrases (5) — must appear in BOTH SKILL.md frontmatter description AND routes.md audit entry
for phrase in 'run an audit' 'audit the codebase' 'deep audit' 'code audit'; do
  echo "$phrase in SKILL.md: $(rg -Fc "$phrase" .frameworks/praxis/routes/audit/SKILL.md)"
  echo "$phrase in routes.md: $(rg -Fc "$phrase" .frameworks/praxis/routes.md)"
done
# The fifth phrase "audit `src/`" is shell-special — handle with escaped grep
rg -Fc 'audit `src/`' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'audit `src/`' .frameworks/praxis/routes.md
```

Any zero-count is a finding. Correct before publishing your handoff.

### Pre-publish predecessor-artefact existence check

Run this Bash before publishing:

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
ls .frameworks/praxis/routes.md
ls .context/praxis/templates/base/audit-pipeline.yaml
ls .context/praxis/templates/generator/audit-recon.md
ls .context/praxis/templates/generator/audit-finder.md
ls .context/praxis/templates/generator/audit-verifier.md
ls .context/praxis/templates/generator/audit-synthesis-vertical.md
ls .context/praxis/templates/generator/audit-synthesis-horizontal.md
ls .context/praxis/templates/generator/audit-overview.md
ls .context/praxis/templates/handoff/audit-finding.md
ls .context/praxis/templates/review/audit-step2-decision.md
ls .context/praxis/templates/review/audit-synthesis-review-decision.md
ls .frameworks/praxis/routes/work-next/SKILL.md
ls .frameworks/praxis/references/communication-style.md
```

Every path the SKILL prose names by relative path must resolve. If any `ls` fails, the SKILL prose contains a dangling reference — investigate and reconcile before publishing.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an **Acceptance Reasoning** section enumerating per-identifier parity claims as described in `generator/cross-source-parity-table.md`'s "Acceptance Reasoning enumeration shape" section. Pass 1 of the evaluator's two-pass audit reads this section; Pass 2 re-greps independently to verify.

The enumeration's claim clusters:

- Step IDs (9 claims) — for each, name the SKILL section heading where the verbatim ID appears and the `rg -Fc` count
- Handoff paths (9 claims) — quote the Output Files section's path entries verbatim and confirm parity with audit-pipeline.yaml's `handoff:` values
- Template paths (8 claims) — name the per-phase SKILL prose where each verbatim template path appears
- Step-type markers (2 claims) — Phase 0 prose names `type: orchestrator`; Phase 2 + Phase 7 prose name `type: human`
- work-next citations (3 claims) — Orchestrator Discipline subsection cites `:101–102`, `:287–296`, `:583–592`
- Trigger phrases (5 claims) — SKILL.md frontmatter description AND routes.md audit entry list all five trigger phrases verbatim
- routes.md insertion (1 claim) — the new `## Audit` H2 appears between `## Execution` and `## Maintenance` in shape parity with sibling sections
- Pin sentence (1 claim) — the canonical-source pin sentence appears in the SKILL opening paragraphs

## Boundaries

You do not run validation commands (type-check, lint, test, build) — the evaluator handles that.

You do not author the per-phase procedures in full — the SKILL is a route shell with stubs that successor tasks fill in. Authoring Phase 0's bash commands here pre-empts audit-3-2; authoring Phase 1's recon procedure pre-empts audit-3-3. Stub-with-forward-reference is the contract.

You do not edit composition-diagram.md, audit-pipeline.yaml, or any of the audit-* template files. They are inputs to your SKILL prose, not outputs of this task.

You do not commit changes. The orchestrator handles commits after all agents complete.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

Write the result to `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — concise description of the route shell, the routes.md edit, the cross-source-schema-parity surface
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (new); `.frameworks/praxis/routes.md` (edit, naming the new section and approximate line range)
3. **Acceptance Reasoning** — the per-identifier-cluster enumeration described above
4. **Deviations** — whether you deviated from the task plan, and why
5. **Lessons applied** — for `cross-source-schema-parity`, how it influenced your decisions (the three-layer defence application)

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns.
