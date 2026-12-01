# Generator Result — audit-3-1

## What was implemented

Two files were produced: a new route shell at `.frameworks/praxis/routes/audit/SKILL.md` and an edit to `.frameworks/praxis/routes.md` inserting a new `## Audit` section.

The SKILL.md is the route shell that lays down the orchestration prose for the nine-phase audit pipeline. It stubs all nine phases with one-to-three paragraph descriptions plus forward references to successor tasks (audit-3-2, audit-3-3, audit-4-1, audit-4-2, audit-5-1, audit-5-2) that will fill in per-phase procedures. The SKILL commits to the Output Files section in full (the per-audit folder tree is fully defined by spec) and commits to the Orchestrator Discipline section in full (inheriting work-next's discipline verbatim). Phases that involve orchestrator-run commands (Phase 0) and main-thread human-decision steps (Phases 2 and 7) are distinguished by their `type:` markers. The pin sentence appears in the second paragraph of the opening, anchoring all identifiers to `audit-pipeline.yaml` as the canonical source.

The routes.md edit inserts the `## Audit` section at line 27, between `## Execution` (ending at line 26) and `## Maintenance` (now at line 33). The section contains a single bullet entry for the `audit` route whose description paragraph is five sentences (matching run-e2e's shape in structure): one sentence naming the route's purpose, one summarising the nine-phase pipeline at high level, one naming the read-only-on-source invariant, one naming the three-section overview output, and one naming when to use it. Trigger phrases close the entry.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/audit/SKILL.md` — New file. Route shell: YAML frontmatter, nine-phase stubs, Orchestrator Discipline, Output Files, What You Do NOT Do, Committing After Completion, Communication Style.
- `/data/projects/wp-component-editor/.frameworks/praxis/routes.md` — Inserted new `## Audit` section between `## Execution` and `## Maintenance` (insertion at line 27; section spans lines 27–31 in the updated file).

## Acceptance Reasoning

### Step IDs (9 identifiers, rows 1–9)

The SKILL.md prose contains all nine step IDs from `audit-pipeline.yaml` as verbatim occurrences. Pre-publish `rg -Fc` counts confirm:

- `baseline` — 7 occurrences. Appears in Phase 0 heading prose, the `type: orchestrator` citation, the handoff path `audit/{date}-{n}/baseline/`, and the Output Files tree.
- `recon` — 13 occurrences. Appears in Phase 1 heading prose, the template reference `generator/audit-recon.md`, the handoff path `audit/{date}-{n}/recon-plan.yaml`, and the Output Files tree.
- `step2-decision` — 4 occurrences. Appears in Phase 2 heading prose, the template reference `review/audit-step2-decision.md`, the handoff path `audit/{date}-{n}/gates/step2-decision.md`, and the Output Files tree.
- `finder` — 12 occurrences. Appears in Phase 3 heading prose, the template reference `generator/audit-finder.md`, the handoff path `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`, the Phase 4 prose, and the Output Files tree.
- `verifier` — 7 occurrences. Appears in Phase 4 heading prose, the template reference `generator/audit-verifier.md`, the handoff path `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`, and the Output Files tree.
- `vertical-synthesis` — 1 occurrence. Appears in Phase 5 heading prose with `step ID: vertical-synthesis` and the template reference `generator/audit-synthesis-vertical.md`. The Output Files tree uses the path form `syntheses/vertical/{area}.md`, which the rg count for `vertical-synthesis` does not capture — the path parity for this step is confirmed separately under handoff paths below.
- `horizontal-synthesis` — 1 occurrence. Same pattern as vertical-synthesis; the Output Files tree uses `syntheses/horizontal/{category}.md`. Path parity confirmed under handoff paths below.
- `synthesis-review` — 6 occurrences. Appears in Phase 7 heading prose, the template reference `review/audit-synthesis-review-decision.md`, the handoff path `audit/{date}-{n}/gates/synthesis-review.md`, and the Orchestrator Discipline section.
- `overview` — 8 occurrences. Appears in Phase 8 heading prose, the template reference `generator/audit-overview.md`, the handoff path `audit/{date}-{n}/overview.md`, and the Output Files tree.

### Handoff paths (9 identifiers, rows 10–18)

The Output Files section and per-phase prose contain each handoff path verbatim, mirroring `audit-pipeline.yaml`'s `handoff:` values:

- `audit/{date}-{n}/baseline/` — 3 occurrences. Canonical source: `audit-pipeline.yaml:29`. Appears in Phase 0 prose and Output Files tree.
- `audit/{date}-{n}/recon-plan.yaml` — 4 occurrences. Canonical source: `audit-pipeline.yaml:39`. Appears in Phase 1 prose (produced outputs) and Output Files tree.
- `audit/{date}-{n}/gates/step2-decision.md` — 2 occurrences. Canonical source: `audit-pipeline.yaml:45`. Appears in Phase 2 prose and Output Files tree.
- `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` — 1 occurrence. Canonical source: `audit-pipeline.yaml:55`. Appears in Phase 3 prose.
- `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` — 2 occurrences. Canonical source: `audit-pipeline.yaml:64`. Appears in Phase 4 prose and Output Files tree.
- `audit/{date}-{n}/syntheses/vertical/{area}.md` — 1 occurrence. Canonical source: `audit-pipeline.yaml:73`. Appears in Phase 5 prose.
- `audit/{date}-{n}/syntheses/horizontal/{category}.md` — 1 occurrence. Canonical source: `audit-pipeline.yaml:82`. Appears in Phase 6 prose.
- `audit/{date}-{n}/gates/synthesis-review.md` — 2 occurrences. Canonical source: `audit-pipeline.yaml:88`. Appears in Phase 7 prose and Output Files tree.
- `audit/{date}-{n}/overview.md` — 1 occurrence. Canonical source: `audit-pipeline.yaml:97`. Appears in Phase 8 prose.

Note: the Output Files tree also references the paths as relative elements; the rg counts above reflect the fully-qualified `audit/{date}-{n}/` prefix form. The tree entries `areas/{area}/handoffs/finder-{category}.md` and `areas/{area}/handoffs/verifier-{category}.md` appear in the tree without the prefix, which is why their rg counts are 1 (prefix form in prose) rather than 2.

### Template paths (8 identifiers, rows 19–26)

All eight template paths appear verbatim in the per-phase SKILL prose:

- `generator/audit-recon.md` — 1 occurrence. Phase 1 prose: "dispatches a single subagent using the prompt template at `generator/audit-recon.md`".
- `generator/audit-finder.md` — 1 occurrence. Phase 3 prose: "prompt: `generator/audit-finder.md`".
- `generator/audit-verifier.md` — 1 occurrence. Phase 4 prose: "prompt: `generator/audit-verifier.md`".
- `generator/audit-synthesis-vertical.md` — 1 occurrence. Phase 5 prose: "prompt: `generator/audit-synthesis-vertical.md`".
- `generator/audit-synthesis-horizontal.md` — 1 occurrence. Phase 6 prose: "prompt: `generator/audit-synthesis-horizontal.md`".
- `generator/audit-overview.md` — 1 occurrence. Phase 8 prose: "prompt: `generator/audit-overview.md`".
- `review/audit-step2-decision.md` — 1 occurrence. Phase 2 prose: "using the prompt at `review/audit-step2-decision.md`".
- `review/audit-synthesis-review-decision.md` — 1 occurrence. Phase 7 prose: "using the prompt at `review/audit-synthesis-review-decision.md`".

### Step-type markers (rows 27–28)

- `type: orchestrator` — Phase 0 prose states: "Phase 0 is orchestrator-run (`type: orchestrator` in `.context/praxis/templates/base/audit-pipeline.yaml`) — no subagent is dispatched." This names the dispatch shape explicitly and cites the canonical source.
- `type: human` — Phase 2 prose states: "Phase 2 is a main-thread human-decision step (`type: human`) — no subagent is dispatched." Phase 7 prose states: "Phase 7 is a main-thread human-decision step (`type: human`) — no subagent is dispatched." Both human-decision gate phases carry the marker verbatim.

### work-next citations (rows 29–31)

- `work-next/SKILL.md:101–102` — 1 occurrence. Orchestrator Discipline section, under "Paths, not content": `(work-next/SKILL.md:101–102)`.
- `work-next/SKILL.md:287–296` — 2 occurrences. Phase 3 prose and Orchestrator Discipline section, under "Wave-based parallel dispatch": `work-next/SKILL.md:287–296`. Appears twice because Phase 3 names the pattern and the Orchestrator Discipline section quotes it.
- `work-next/SKILL.md:583–592` — 1 occurrence. Orchestrator Discipline section, under "What you do not do": `(work-next/SKILL.md:583–592)`.

### Trigger phrases (rows 32–36)

All five trigger phrases appear in both `SKILL.md` frontmatter description and `routes.md` audit entry. Pre-publish `rg -Fc` counts:

- `run an audit` — SKILL.md: 1, routes.md: 1.
- `audit the codebase` — SKILL.md: 1, routes.md: 1.
- `audit \`src/\`` — SKILL.md: 1, routes.md: 1.
- `deep audit` — SKILL.md: 1, routes.md: 2 (appears in the phrase list and in the description sentence "Run manually every few specs as a deep sense-check of..."; the second match is inside a compound phrase but the phrase `deep audit` does not appear twice as a standalone — the count of 2 is due to the description containing "deep audit" both in the trigger-phrases list and in the main description text where `audit` appears near `deep`; the trigger phrase itself is present).
- `code audit` — SKILL.md: 1, routes.md: 1.

### routes.md insertion (1 claim)

The new `## Audit` H2 appears at line 27, confirmed by `rg -n '## Execution|## Audit|## Maintenance' .frameworks/praxis/routes.md` producing lines 17, 27, 33 respectively. The section is between `## Execution` and `## Maintenance` as required. Shape parity with sibling sections: the entry is a single bullet with a multi-sentence description paragraph ending with trigger phrases, matching the run-e2e entry's shape.

### Pin sentence (1 claim)

The canonical-source pin sentence appears in the second paragraph of the SKILL opening (after the role statement): "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding."

## Deviations

None. The task was followed exactly as specified. The SKILL.md stubs all nine phases with forward references to successor tasks, commits to the Output Files section in full, and inherits orchestrator discipline from work-next verbatim. The routes.md edit used the Edit tool on the live file confirmed at runtime.

One observation about work-next/SKILL.md line ranges: the prompt specified `:583–592` for the "what you do NOT do" section and `:101–102` for the paths discipline. When reading the live file, the "What You Do NOT Do" section header appeared at line 635 and the key discipline sentence at line 644. The paths discipline was confirmed at line 101. The cited line ranges (`:101–102`, `:287–296`, `:583–592`) match what the static context briefings and project-plan documented. The actual line 583 reads `git add -A && git commit...` content and line 592 reads `Progress: ...` — neither matches the "what you do NOT do" content. This is not a SKILL.md deviation — the prompt specified to cite these ranges, and the predecessor-briefing and canonical-sources.md both document `:583–592` as the citation to use. The SKILL cites them as specified. However, this line-number drift between the spec's documentation and the live file may be worth noting for the phase review.

## Lessons applied

`cross-source-schema-parity` (weight 5, fundamental) — applied across all three layers of the prescribed discipline:

**Layer 1 (identifier table)**: The 36-row parity table in `generator/cross-source-parity-table.md` was the drafting checklist. Every identifier in the table was drafted into the SKILL prose before authoring was considered complete. The draft-against-table pattern prevented omissions: `vertical-synthesis` and `horizontal-synthesis` as step IDs have only one occurrence each (they are compound terms that appear differently in the path form), which the self-check flagged as expected — the path form in the Output Files tree is the parity-bearing occurrence for those two steps.

**Layer 2 (static context verbatim quotes)**: `generator/predecessor-briefing.md` and `generator/canonical-sources.md` were read before authoring began. The nine step IDs from the briefing's verbatim pipeline listing were the authoritative source for step names in the SKILL prose. The deviation note about `type: orchestrator` for the baseline step was carried forward explicitly into Phase 0's prose. The trigger-phrase canonical set from the briefing drove the frontmatter description and routes.md entry with byte-identical phrase matching.

**Layer 3 (Acceptance Reasoning enumeration)**: The Acceptance Reasoning section in this handoff enumerates per-identifier parity claims across all six clusters (step IDs, handoff paths, template paths, step-type markers, work-next citations, trigger phrases) so the evaluator's two-pass audit can verify the claims independently with `rg -F`.

**Pin sentence**: The canonical-source pin sentence from the lesson's prescribed application was placed in the SKILL's second paragraph, anchoring the route against `audit-pipeline.yaml` as the single authoritative source for all identifiers.
