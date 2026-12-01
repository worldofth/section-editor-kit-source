# Generator: audit-2-1 — Base Audit-Pipeline YAML + Composition-Diagram First Update

You are the generator for `audit-2-1`. You author the base audit-pipeline YAML at `.context/praxis/templates/base/audit-pipeline.yaml` and append a fourth Pipeline Types entry to `.context/praxis/templates/composition-diagram.md`. Together these establish the audit route's pipeline vocabulary — the shape that audit-2-2 will fill with per-step generator templates and audit-2-3 will finish with the overview, handoff, and human-decision-gate templates.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. The YAML-frontmatter discipline (where it applies — pipeline YAMLs use `step:` keys, not `name:/description:` frontmatter), prompt-structure conventions, Cross-Source Schema Parity Directive, and Acceptance Reasoning Enumeration (including the Pre-publish verification sub-step) all apply verbatim. Sections below are task-specific layering on top of that discipline.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`. File paths in this prompt are project-relative unless they begin with `/`.

## Deliverables

Two changes:

1. **New file** at `.context/praxis/templates/base/audit-pipeline.yaml` — base pipeline definition declaring the nine audit phases as ordered steps with model, prompt-path, context, dynamic-context, and handoff fields. The two human-decision steps (step2-decision after recon, synthesis-review after horizontal synthesis) carry `type: human` per review-pipeline.yaml's convention.

2. **Edit** to `.context/praxis/templates/composition-diagram.md` — append a fourth entry under the `## Pipeline Types` section, after the existing `evaluator-first-pipeline` entry, describing audit-pipeline. The entry mirrors the prose shape of the three existing Pipeline Types entries (one paragraph naming what the pipeline does, the suited-for use case, and the distinguishing trait against the other three).

No other files are touched. The six audit generator templates and the two human-decision templates are authored by audit-2-2 and audit-2-3. The route SKILL.md is Phase 3.

## Context Loading

Read these files at the start of your session, before writing anything:

1. `.context/praxis/specs/audit-route/spec.md` — sections **Architecture Overview** (the canonical Phase 0 through Phase 8 phase definitions; pipeline step names must match these phase semantics), **Data Models** (the manifest YAML shape that the audit-pipeline orchestration produces), **Acceptance Criteria** (the "orchestrator never reads handoff content" discipline and the "on-disk manifest re-reads as needed" discipline that the pipeline YAML structurally enables)
2. `.context/praxis/specs/audit-route/project-plan.md` — Phase 2 section, especially audit-2-1's Files / Pattern / Validation / Context lists
3. `generator/predecessor-briefing.md` (this folder) — quoted verbatim text from spec.md Architecture Overview (the nine phases), spec.md Data Models (manifest shape), and the three existing base pipeline YAMLs (standard-pipeline.yaml, review-pipeline.yaml, evaluator-first-pipeline.yaml); the canonical-source text you draft against. The briefing is layer 2 of the three-layer cross-source-schema-parity defence — quoted text you read against your output rather than against memory.
4. `generator/canonical-sources.md` (this folder) — names every external file you must verify exists (the three existing base pipeline YAMLs, composition-diagram.md, spec.md sections, handoff template paths)
5. `.context/praxis/templates/base/standard-pipeline.yaml` — read in full; this is the canonical three-step pattern (generator/evaluator/documentation) and the field-shape source for `step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`
6. `.context/praxis/templates/base/review-pipeline.yaml` — read in full; this is the canonical source for the `type: human` step shape (no `model` field, no subagent dispatch — the orchestrator runs human steps in the main thread). The two audit human-decision gates inherit this shape verbatim.
7. `.context/praxis/templates/base/evaluator-first-pipeline.yaml` — read in full; this is the canonical source for the `optional: true` + `conditional` pattern (a step the orchestrator may skip based on a prior step's verdict). The audit-pipeline does NOT need this exact pattern at v1 (no conditional steps in the nine phases), but read it to confirm you understand the full base-pipeline vocabulary.
8. `.context/praxis/templates/composition-diagram.md` — read **only lines 15–24** (the Pipeline Types section, with the three existing entries). Do NOT mirror the whole file; the catalogue's flat-and-dense framing is the structural precedent, not the 716-line content.
9. `.frameworks/praxis/references/task-folder-schema.md` — read in full; this is the canonical reference for the pipeline-YAML field set (`step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`). If your draft introduces fields not documented there, either the reference is stale (flag in handoff) or your draft is wrong.
10. Runtime reads — handoff template paths (always required):
    - `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-N.md` output
    - `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output

## Pipeline YAML Schema

The base pipeline YAMLs share a stable shape. Read all three (standard, review, evaluator-first) before drafting `audit-pipeline.yaml`. The audit-pipeline mirrors:

- standard-pipeline.yaml's **step field set** (`step`, `optional`, `model`, `prompt`, `context`, `dynamic`, `handoff`)
- review-pipeline.yaml's **`type: human` convention** for the two human-decision gates (no `model` field on these steps; the orchestrator runs them in the main thread; the step still has a `prompt` path pointing at the human-decision script)
- standard-pipeline.yaml's **wave-of-one default** (each step lists a single prompt; per-area-per-category fan-out is the orchestrator's job at dispatch time, expressed in SKILL.md prose, not encoded in this YAML)

The audit-pipeline declares **nine ordered steps**. The step IDs must match the spec.md Architecture Overview's phase semantics so a reader cross-referencing the spec and the YAML sees the same nine names:

| step ID | spec.md phase | model | prompt | dispatch shape | handoff |
|---|---|---|---|---|---|
| `baseline` | Phase 0 — Deterministic baseline | (orchestrator-run — no agent) | (orchestrator runs commands, writes baseline/ folder) | inline | `audit/{date}-{n}/baseline/` (directory, not single file) |
| `recon` | Phase 1 — Recon | sonnet | `generator/audit-recon.md` | single agent | `audit/{date}-{n}/recon-plan.yaml` + `recon-plan.md` |
| `step2-decision` | Phase 2 — Step-2 human-decision gate | (no model — `type: human`) | `review/audit-step2-decision.md` | main-thread dialogue | `audit/{date}-{n}/gates/step2-decision.md` |
| `finder` | Phase 3 — Finder wave | sonnet | `generator/audit-finder.md` | parallel fan-out (per area per category) | `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` |
| `verifier` | Phase 4 — Verifier pass | sonnet | `generator/audit-verifier.md` | parallel fan-out (one per finder) | `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` |
| `vertical-synthesis` | Phase 5 — Vertical synthesis | sonnet | `generator/audit-synthesis-vertical.md` | parallel fan-out (one per area) | `audit/{date}-{n}/syntheses/vertical/{area}.md` |
| `horizontal-synthesis` | Phase 6 — Horizontal synthesis | sonnet | `generator/audit-synthesis-horizontal.md` | parallel fan-out (one per cross-cutting category) | `audit/{date}-{n}/syntheses/horizontal/{category}.md` |
| `synthesis-review` | Phase 7 — Synthesis-review gate | (no model — `type: human`) | `review/audit-synthesis-review-decision.md` | main-thread dialogue | `audit/{date}-{n}/gates/synthesis-review.md` |
| `overview` | Phase 8 — Overview | sonnet | `generator/audit-overview.md` | single agent | `audit/{date}-{n}/overview.md` |

**The `baseline` step** is the one shape departure from the three existing base pipelines: it has no `model` field and no `prompt` path because Phase 0 is orchestrator-run (the SKILL prose names the exact bash commands; no subagent is dispatched). Encode this as `type: orchestrator` to parallel the `type: human` convention — orchestrator-only steps and human-only steps are both subagent-free. If you find a cleaner expression while drafting, choose it and note the rationale in your handoff; the goal is "a reader sees the step is dispatch-free at a glance" rather than a specific field name.

**The fan-out shape** (per-area-per-category for finder, one-per-finder for verifier, one-per-area for vertical-synthesis, one-per-cross-cutting-category for horizontal-synthesis) is NOT encoded as a `parallel:` or `fan_out:` field in the YAML. The base pipeline YAMLs all use one-step-one-dispatch shape; fan-out is the SKILL prose's responsibility at runtime. Encode the per-step shape as a single prompt entry and let SKILL.md describe the dispatch pattern in prose. This matches work-next's pattern (the wave-based dispatch is in SKILL prose, not in YAML).

**The `handoff` field** for fan-out steps cannot point at a single file path. Use a directory or path-pattern that the orchestrator interpolates at dispatch time — e.g., `handoff: audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`. Document this convention in a top-of-file comment so a YAML reader can understand the `{...}` placeholders are interpolated by SKILL.md, not literal.

**Top-of-file comment**: prepend a multi-line comment block (per the existing base pipelines' precedent — standard-pipeline.yaml has a 21-line comment block before the `pipeline:` key) explaining what the audit-pipeline is, when it runs (manual invocation; one-shot per audit), what the nine steps do at a high level, and the `{date}-{n}` placeholder convention. Keep this block under 30 lines.

## Composition-Diagram Edit

Edit `.context/praxis/templates/composition-diagram.md`'s `## Pipeline Types` section (currently lines 15–24, three entries: Standard / Review / Evaluator-first). Append a fourth entry for audit-pipeline, immediately after the evaluator-first entry. The new entry's shape mirrors the existing three:

- A single paragraph (no nested H3s, no bullet lists at this layer — those belong in the per-template subsections audit-2-3 will add)
- Opening with the pipeline name in bold: `**Audit pipeline** (`base/audit-pipeline.yaml`) — `
- First sentence: what it does and what it's for (one sentence, ~25–35 words)
- Second sentence: the distinguishing trait against the three existing pipelines (the nine-step fan-out shape; the two human-decision gates; the orchestrator-and-human-only `baseline` and `step2-decision` and `synthesis-review` steps)
- Optional third sentence: when the pipeline runs (manual invocation; not auto-triggered by phase completion as the review pipeline is)

Length budget: 50–80 words for the entry, matching the existing three entries' density.

The Pipeline Types section is the most-likely reader entry-point for someone discovering the audit-pipeline through `create-next-task`'s catalogue read. The entry's job is to make the audit-pipeline's distinguishing trait obvious so a future task author picks it correctly. Do NOT enumerate the nine steps in this entry — that's the per-template subsections' job (which audit-2-3 will author once the per-step generator templates exist).

**Do not edit anything else in composition-diagram.md.** The Generator Templates section (`### generator/...`) is untouched at this task — audit-2-3 inserts the six new audit-* generator entries after the per-step templates exist. The Template Reference list at the bottom of the file (if one exists) is also untouched at this task.

## Cross-Source Schema Parity

The audit-pipeline's nine step IDs carry identifiers that also appear in three canonical sources. Schema parity must hold across all four surfaces:

| Identifier | Canonical source | Where it appears in the deliverables |
|---|---|---|
| `recon` (step ID) | `spec.md` § Architecture Overview "Phase 1 — Recon" | `audit-pipeline.yaml` step ID; future SKILL.md prose |
| `step2-decision` (step ID) | `spec.md` § Architecture Overview "Phase 2 — Step-2 human-decision gate" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `review/audit-step2-decision.md` filename |
| `finder` (step ID) | `spec.md` § Architecture Overview "Phase 3 — Finder wave" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `generator/audit-finder.md` filename |
| `verifier` (step ID) | `spec.md` § Architecture Overview "Phase 4 — Verifier pass" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `generator/audit-verifier.md` filename |
| `vertical-synthesis` (step ID) | `spec.md` § Architecture Overview "Phase 5 — Vertical synthesis" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `generator/audit-synthesis-vertical.md` filename |
| `horizontal-synthesis` (step ID) | `spec.md` § Architecture Overview "Phase 6 — Horizontal synthesis" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `generator/audit-synthesis-horizontal.md` filename |
| `synthesis-review` (step ID) | `spec.md` § Architecture Overview "Phase 7 — Synthesis-review human-decision gate" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `review/audit-synthesis-review-decision.md` filename |
| `overview` (step ID) | `spec.md` § Architecture Overview "Phase 8 — Overview" | `audit-pipeline.yaml` step ID; future SKILL.md prose; future `generator/audit-overview.md` filename |
| `baseline` (step ID) | `spec.md` § Architecture Overview "Phase 0 — Deterministic baseline" | `audit-pipeline.yaml` step ID; future SKILL.md prose |
| `audit-pipeline` (filename + composition-diagram entry name) | this task's YAML file | `audit-pipeline.yaml` filename; composition-diagram.md entry parenthetical `(base/audit-pipeline.yaml)` |

The kebab-case versus camelCase distinction is load-bearing — `step2-decision` not `step2_decision` or `stepTwoDecision`. Mirror the spec's kebab-case verbatim and verify against the spec text after authoring.

After authoring, run a verbatim grep against both deliverables:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'audit-pipeline' .context/praxis/templates/base/audit-pipeline.yaml .context/praxis/templates/composition-diagram.md
cd /data/projects/wp-component-editor/ && rg -nF -e 'step: baseline' -e 'step: recon' -e 'step: step2-decision' -e 'step: finder' -e 'step: verifier' -e 'step: vertical-synthesis' -e 'step: horizontal-synthesis' -e 'step: synthesis-review' -e 'step: overview' .context/praxis/templates/base/audit-pipeline.yaml
```

Both commands should return ≥1 match per identifier. Zero matches indicates schema drift; correct before publishing.

## Pre-publish Verification

Per the base template's Pre-publish verification sub-step (under Acceptance Reasoning Enumeration), re-grep the deliverable files for every numeric and verbatim-string claim in your handoff:

- **Step count**: `rg -c '^  - step:' .context/praxis/templates/base/audit-pipeline.yaml` must return `9`
- **`type: human` count**: `rg -c '^    type: human' .context/praxis/templates/base/audit-pipeline.yaml` must return `2` (step2-decision, synthesis-review)
- **`type: orchestrator` count** (or whatever you chose for the baseline step): `rg -c '^    type: orchestrator' .context/praxis/templates/base/audit-pipeline.yaml` must return `1` (baseline)
- **Composition-diagram entry presence**: `rg -F '**Audit pipeline**' .context/praxis/templates/composition-diagram.md` must return `1` (the new entry, in the Pipeline Types section)
- **Composition-diagram entry insertion**: `rg -n 'evaluator-first-pipeline.yaml' .context/praxis/templates/composition-diagram.md` returns the existing entry's line; the new audit-pipeline entry's line number must be greater (entry is after, not before).

Correct the handoff prose if any count differs.

## Acceptance Reasoning Enumeration

Per the base template, your `handoffs/generator-result-N.md` includes an **Acceptance Reasoning** section enumerating the contract. For this task, structure it as **two sub-blocks**:

### Sub-block 1 — `audit-pipeline.yaml`

- File path: `.context/praxis/templates/base/audit-pipeline.yaml`
- Line count: state `wc -l` output; expected target ~50–90 lines (top-comment + nine step entries).
- Step count: state the integer (must be 9); cite the grep command above.
- `type: human` step count: 2; cite the grep.
- Orchestrator-only step count (`baseline`): 1; cite the grep.
- Field set per step: list the fields you used (`step`, `optional`, `model` OR `type`, `prompt`, `context`, `dynamic`, `handoff`); confirm parity with standard-pipeline.yaml's field set for agent steps.
- Step ID list verbatim: nine IDs in order (`baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`); cross-reference against spec.md Architecture Overview.

### Sub-block 2 — composition-diagram.md edit

- File path: `.context/praxis/templates/composition-diagram.md`
- Edit shape: appended a fourth entry under the `## Pipeline Types` section, after the evaluator-first-pipeline entry.
- New entry line range: state the line numbers (start–end).
- New entry word count: state the count; expected 50–80.
- Other sections untouched: confirm with `git diff --stat` that only the Pipeline Types section was modified; no Generator Templates, Evaluator Templates, or Template Reference list edits.

## Schema-Parity Claim

State explicitly: all step IDs in audit-pipeline.yaml match the spec.md Architecture Overview's phase semantics (Phase 0–Phase 8 mapped to baseline/recon/step2-decision/finder/verifier/vertical-synthesis/horizontal-synthesis/synthesis-review/overview). Cite the `rg -F` verification commands above and their expected results.

## Pre-Authoring Bash Probes

Run these probes BEFORE drafting `audit-pipeline.yaml`. Per the base template's Bash probe batch-isolation note, isolate each probe in its own turn — non-zero exits should not cancel sibling Reads.

```bash
cd /data/projects/wp-component-editor/ && ls .context/praxis/templates/base/
```

Expected: three existing files (`standard-pipeline.yaml`, `review-pipeline.yaml`, `evaluator-first-pipeline.yaml`). Confirm no pre-existing `audit-pipeline.yaml` — a non-empty file would mean a prior partial run; coordinate with the user before overwriting.

```bash
cd /data/projects/wp-component-editor/ && rg -n '^## Pipeline Types' .context/praxis/templates/composition-diagram.md
```

Expected: one line, around line 15. Confirms the insertion point; if the heading has moved or been renamed, stop and flag.

```bash
cd /data/projects/wp-component-editor/ && rg -n 'evaluator-first-pipeline' .context/praxis/templates/composition-diagram.md
```

Expected: ≥1 hit, around lines 23–24. The new audit-pipeline entry is appended immediately after this entry's last line. If the entry has moved or been renamed, the insertion point may need adjustment.

## Boundaries

You do not author the six audit generator templates (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`, `audit-overview.md`) — those are audit-2-2 (five of them) and audit-2-3 (overview).

You do not author the two human-decision templates (`audit-step2-decision.md`, `audit-synthesis-review-decision.md`) — those are audit-2-3.

You do not author the audit-finding handoff template — that is audit-2-3.

You do not author the audit route SKILL.md — that is Phase 3.

You do not edit the per-template subsections of composition-diagram.md (the `### generator/...` entries) — audit-2-3 inserts the six new audit-* generator entries after the per-step templates exist. The Template Reference list at the bottom of composition-diagram.md is also untouched at this task; if it exists and needs an entry for `base/audit-pipeline.yaml`, audit-2-3 adds it alongside the per-template subsections (so all composition-diagram.md cross-references land in one coordinated edit).

You do not run lint or type-check. The evaluator handles validation.

You do not write progress entries or update task status. The documentation step handles those.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete.

## Output Format

After authoring both deliverables, write `handoffs/generator-result-N.md` (N=iteration number) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — two sentences: the new audit-pipeline.yaml shape and the composition-diagram.md entry insertion.
2. **Files changed** — two entries: the new YAML file and the edited composition-diagram.md.
3. **Deviations** — flag any divergence from this prompt (e.g., if you chose a field name other than `type: orchestrator` for the baseline step, name the choice and rationale; if the existing composition-diagram.md Pipeline Types section's shape required structural deviation from the 50–80 word target, name the deviation). If none, state "None".
4. **Lessons applied** — for `cross-source-schema-parity` (the one prescribed lesson), name how it influenced your decisions: which identifiers you treated as schema-overlap surfaces, which canonical sources you read against, the grep-verification step you ran.
5. **Acceptance Reasoning** — the two sub-blocks named above.
6. **Schema-Parity Claim** — the explicit claim and cited grep commands.
7. **Pre-publish verification log** — for each numeric or verbatim-string claim, the grep or count you ran to confirm the claim against the file. The log is short (one line per claim) but its presence is the contract.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, CLI discovery loops. Do not describe what you implemented — that belongs in the handoff result.
