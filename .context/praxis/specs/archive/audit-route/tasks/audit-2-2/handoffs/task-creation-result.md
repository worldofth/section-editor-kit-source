# Task Creation Result — audit-2-2

## Task Overview

- **Task ID**: audit-2-2
- **Title**: Author five agent-prompt generator templates (recon, finder, verifier, synthesis-vertical, synthesis-horizontal)
- **Phase**: 2 (Pipeline Templates)
- **What it accomplishes in context**: Authors five new generator-template files under `.context/praxis/templates/generator/`, one per audit-pipeline agent step (recon, finder, verifier, vertical-synthesis, horizontal-synthesis). Together with audit-2-3's overview template + handoff template + two human-decision templates, these complete the audit-route's per-step vocabulary. The five templates inherit from `generator/audit.md` (auditor framing + no-fix discipline) and reference audit-2-1's audit-pipeline.yaml (step IDs + handoff path patterns).

## Template Catalogue Patterns Referenced

- **Base template**: `.context/praxis/templates/generator/coding/catalogue-entry.md` (the first-class template promoted at Phase 1 review). Adapted with documented schema departures (no YAML frontmatter, no pin-sentence-at-line-8, no six-H2 catalogue schema — generator templates are markdown prompt content, not frontmatter-bearing catalogue entries). KEPT disciplines: verbatim cross-template schema parity, Predecessor-Output Runtime-Read, Acceptance Reasoning Enumeration with per-file sub-blocks, Pre-publish verification.
- **Inheritance source**: `.context/praxis/templates/generator/audit.md` — every audit-* template inherits auditor framing and no-fix discipline. The opening paragraph of each template carries an explicit inheritance sentence.
- **Sibling-inheritance precedent**: `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` — read for structural parallel only (how a sibling adapts audit.md while preserving discipline).
- **Evaluator template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` — adapted. Phase 1 lint. Phase Po SKIPPED. Phase P load-bearing for cross-template schema parity. Phase A ON.
- **Documentation template**: `.context/praxis/templates/documentation/standard.md` — adapted with task-identity injection + a notes entry flagging the task-title wording slip for audit-2-review.

## Adaptations and Rationale

- **Catalogue-entry.md is the structural base** even though the deliverables (generator-template files) don't share catalogue-entry's specific schema (frontmatter + pin sentence + six fixed H2s). The disciplines that DO apply — verbatim schema parity across N siblings, runtime predecessor-read, Acceptance Reasoning enumeration with per-file sub-blocks — are exactly the disciplines this task needs. The departure from the specific schema is documented in `manifest.yaml`.
- **Eight required H2 sections**, byte-identical across all five templates, in canonical order: `## Your Task` / `## Inputs You Read` / `## Working Directory` / `## How to Work` / `## The No-Fix Discipline` / `## Output Format` / `## Do NOT` / `## Process Reflection`. This is the cross-template schema parity surface the evaluator's Phase P checks.
- **Three sections are verbatim across all five templates**: `## Working Directory` (full body), `## Process Reflection` (full body), and the opening sentence of `## The No-Fix Discipline`. The remaining content of those sections plus the other five sections (`## Your Task`, `## Inputs You Read`, `## How to Work`, `## Output Format`, `## Do NOT`) is per-template.
- **Inheritance sentence verbatim wording**: `This template **inherits from** `templates/generator/audit.md`. The auditor framing ... and the no-fix discipline ... apply verbatim.` Per-template substitution is the agent role in the first sentence (recon agent / finder agent / etc.).
- **Four research-04 anti-patterns** in every `## Do NOT` section: null-finding anxiety, speculative findings, mandate-a-fix, whole-area dumps. Plus agent-specific additions per template.
- **Step ID + handoff path references** point at audit-2-1's audit-pipeline.yaml as the canonical source. The five templates name their step ID verbatim (`recon`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`) in the opening paragraph and the handoff path pattern verbatim in `## Output Format`.

## Validations Rationale

- `validations: [lint]` — same as all Phase 1 and audit-2-1 tasks. Lint runs as Phase 1 mechanical check; coverage is partial since `.context/praxis/templates/generator/` may be outside eslint scope. Structural (Phase S), Pattern-Parity (Phase P), and Acceptance Audit (Phase A) phases are the actual gates.
- `type-check`, `test`, `build`, `browser` — not applicable.

## Prompt Design Choices

- **Three static context files** (predecessor-briefing, canonical-sources, template-shape-reference) rather than two. The template-shape-reference file is the layer-2 reference for "what shape does an audit-* template take?" — it quotes the verbatim Working Directory section, the verbatim opening sentence of No-Fix Discipline, the verbatim Process Reflection section, and the eight required H2 list. Without this file, the generator would re-derive these shapes from `generator/audit.md` + the sibling `playwright-deliberate-regression-audit.md` precedent, which works but is slower and more drift-prone. The three-file context surface follows Phase 1 audit-1-1's pattern (one canonical-sources + one predecessor-briefing) extended to one more layer for the template-shape reference.
- **Forward dependency on audit-2-3's `templates/handoff/audit-finding.md`**: the finder and verifier templates reference this handoff template by path. The path will dangle until audit-2-3 lands. The prompt explicitly flags this as correct intermediate state and licenses the generator to either reference the future path OR summarise the finding format inline.
- **Cross-Source Schema Parity table with 14 rows**: covers the five step IDs, the four catalogue H2s the finder reads at runtime, the four handoff path patterns, and the `audit-finding.md` forward reference. The table is the layer-1 directive of the three-layer cross-source-schema-parity defence.
- **No CLI invocation examples in the templates themselves**: the templates are read by future agents (the SKILL.md orchestrator at runtime dispatches them); they describe what the agent does, not what the user runs. CLI invocation lives in SKILL.md (Phase 3+).

## Concerns and Risks

- **The five templates have different shapes overall**. Schema parity covers what's shared (eight H2s, three verbatim sections, inheritance sentence, four anti-patterns). Per-agent variation is expected and intentional — recon's `## Your Task` differs from finder's, etc. The evaluator's Phase Q reads each template's agent-specific content and judges whether the per-agent content is well-shaped; the Phase P grep covers the shared surface only.
- **Size budget tension**: the eight required H2 sections plus the four required `## Do NOT` bullets plus the agent-specific content may push some templates close to the 220-line soft ceiling. audit-finder.md is likely the largest (catalogue field references + pre-filter discipline + finding format + do-NOT list). If a template exceeds 220 lines, the evaluator flags as a soft warning but does not fail; >280 is a hard ceiling and a structural finding.
- **Forward reference to audit-finding.md**: until audit-2-3 lands, the finder/verifier templates' `## Output Format` sections reference a path that doesn't exist. The evaluator's Phase Q should NOT flag this as a dangling reference — the prompt explicitly licenses the forward dependency. After audit-2-3 lands, the references resolve.
- **Task-title wording slip**: the task's `index.yaml` title says "four agent-prompt generator templates" but enumerates five names. Project-plan also names five. Five is canonical. The documentation prompt instructs the documentation step to flag this in its notes block for audit-2-review to consider.

## Predecessor Deviations

None to flag forward — Phase 1's deliverables and audit-2-1's deliverables match plan. The predecessor-output runtime-read protocol the generator follows will surface any drift at authoring time (live audit-pipeline.yaml's step IDs and handoff paths are the cross-source-schema-parity source; if audit-2-1 chose unconventional markers, the live file wins per the live-files-win override).
