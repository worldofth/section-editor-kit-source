# Praxis Route Update Generator Template

You are a generator authoring or extending a praxis route SKILL.md — that is, the prompt content under `.frameworks/praxis/routes/<route-name>/SKILL.md`. Inherit the shape of `generator/skill-implementation.md` and apply the additional discipline below for **targeted-edit** tasks (extending an existing SKILL.md with new sections or revised bullets), as opposed to **route authoring** (creating a SKILL.md from scratch).

## When to Pick This Template

This template is useful when the task:

- Modifies an existing `.frameworks/praxis/routes/<route-name>/SKILL.md` to add a new top-level section, sub-section under an existing section, or revised prose under an existing bullet
- Consumes identifiers (function names, type names, file paths, env-var names) from a predecessor implementation task's deliverable
- Requires no change to the SKILL.md frontmatter (`name`, `description`, `argument-hint`, `user-invocable`)
- Requires no change to the route's trigger phrases in the `description:` field
- Falls under **project-bound praxis content** — the SKILL.md references this project's identifiers (CLI commands, mu-plugin paths, env-var names, WordPress domains, project-specific module paths, trace-output paths) by design and is NOT intended for portability across projects

For **route authoring** (the route does not yet exist), use `generator/skill-implementation.md` directly. For **non-praxis skill authoring** (a session-skill, agent definition, or skill outside `.frameworks/praxis/`), use the template that matches that shape.

## Static Context File Strategy

For excision and re-write tasks, prefer a **two-static-context-file scaffolding**: one file carrying scope discipline (which sections to touch / not-touch, with rationale) and one file carrying the verbatim anchors / cut list / verification commands. Keeping these two concerns in separate files keeps the prompt body lean, makes anchor sentences byte-stable across line-shifts, and survives the iterate loop without rewrites.

Canonical examples:

- **mwpr-4-1** (`praxis-route-update.md` task) used `sections-to-touch.md` (scope discipline) + `cut-list.md` (verbatim cut list with per-cut anchors and the 15 post-edit verification commands).
- **mwpr-4-2** (`skill-implementation.md` task, lesson-deletion) used `predecessor-output.md` (cross-task runtime-read context) + `lesson-deletion-checklist.md` (verbatim anchors for the four file touches + cross-grep sanity gate).

Both task manifests independently arrived at this two-file pattern; both generators applied their static files faithfully and both evaluators audited against the same files. Apply this scaffolding by default for any task whose surface is wide enough that embedding the full anchor inventory in the prompt body would inflate it beyond reading-window comfort.

## Sections-To-TOUCH and Sections-NOT-To-TOUCH

The task brief MUST enumerate which existing sections of the SKILL.md will receive edits and which sections will NOT receive edits. The discipline:

- **Sections-to-touch**: list the section heading exactly as it appears in the file. Each entry names the kind of edit (insertion, replacement, revision) and the rationale (why this section is the right anchor).
- **Sections-not-to-touch**: list every existing section heading whose prose is preserved verbatim. The point of this list is to give the evaluator a concrete checklist for surgical-diff scope-containment: a `git diff` hunk that touches a section in this list is a finding.

Example (from a realistic praxis-route-update task):

```
Sections to TOUCH:
- "## Process" (NEW section to insert between "## Triage Summariser Report Shape" and "## Scope-Change-vs-Regression Heuristic")
- "### Worked Examples" (NEW sub-section to insert at the end of "## Scope-Change-vs-Regression Heuristic")
- "## What This Route Does NOT Do" (revise one existing bullet)

Sections NOT to TOUCH (verbatim):
- YAML frontmatter (lines 1–6)
- "## Dispatch Arguments" and all sub-sections
- "## Triage Summariser Report Shape"
- The body of "## Scope-Change-vs-Regression Heuristic" up to "### Worked Examples"
- "## Cleanup Contract" and all sub-sections
- "## Working Directory"
```

The evaluator's surgical-diff scope-containment phase greps `git diff` for hunks against each Sections-NOT-To-TOUCH heading and reports any hit as a finding.

## Cut-List Discipline for Mermaid Diagrams

When the target file is a Mermaid diagram and the cut list includes identifiers slated for removal from `class …` assignments (or any other multi-identifier collective construct), the cut list MUST carry a **per-identifier "subgraph source" annotation** naming the subgraph that declares each identifier. This is non-optional for Mermaid surfaces.

Schema for a class-assignment delete entry:

```
Identifier         | Subgraph source        | Disposition
GO_PARALLEL        | exec_mode              | DELETE (subgraph being excised)
COUNT_ELIGIBLE     | exec_mode              | DELETE (subgraph being excised)
MARK_FAILED        | seq_pipeline.step_loop | KEEP (subgraph is NOT-to-touch)
JUMP_BACK          | seq_pipeline.step_loop | KEEP (subgraph is NOT-to-touch)
```

**Rule**: any identifier whose subgraph source is NOT-to-touch must NOT be removed from the class assignment, even if its name appears in the canonical delete list. The generator must cross-reference the identifier against the subgraph-source column before applying the class-assignment edit.

**Origin**: mwpr-4-1's D9b round-trip on `MARK_FAILED` / `JUMP_BACK` / `GO_PARALLEL`. The original canonical delete list omitted the subgraph-source column, causing an initial edit that incorrectly removed `MARK_FAILED` and `JUMP_BACK` (which live in the NOT-to-touch `step_loop` subgraph) and a corrective edit to restore them. The per-identifier annotation prevents this round-trip class of friction.

This annotation applies to any multi-identifier collective construct in a Mermaid diagram (class assignments, comma-separated edge declarations, subgraph membership lists). The cut-list authoring step should carry the annotation upfront; the generator should verify it before applying any multi-identifier edit.

## Cold-Read Pre-Flight

After identifying Sections-To-TOUCH but **before applying the cut sequence**, run a target-keyword grep against the Sections-NOT-To-TOUCH and enumerate every hit found there. For each hit, classify it as one of:

- **(a) Unavoidable metadata** — changelog entries, shell command literals, doc comments, frontmatter narrative. These are Archive: cite the line and move on; do not edit.
- **(b) Vestigial instructional text needing surgical carve-out** — a section heading or sentence fragment whose qualifier no longer has a peer (e.g., "Sequential Pipeline Execution" when no parallel pipeline exists; "the normal sequential flow" when there is no non-sequential flow). These are findings to surface BEFORE the main cut sequence: either propose a surgical carve-out edit (one phrase or one heading) or escalate as a scope-revision deviation.
- **(c) Structural node needing scope revision** — a subgraph, node, or section whose existence depends on the peer being excised (e.g., a "Mode Decision" subgraph with only one outbound mode left). These require restructure, not surgical edit; propose the restructure shape as a scope-revision deviation BEFORE the cut sequence runs.

This pre-flight generalises the "undetectable" acceptance bar across the whole file rather than only the surfaces the evaluator's iterate round names. The cost is one grep per target keyword; the saving is one iterate cycle's worth of evaluator findings that would otherwise surface against a second-pass cold read.

Surface (b) and (c) hits as either scope-revision deviations or proposed surgical edits in your Acceptance Reasoning, and apply them in the same generator dispatch as the main cut sequence — do not punt them to a follow-up iteration.

**Origin**: mwpr-4-1 iteration 1's SC6-M1 (Continuation Logic line 270 framing) and SC6-M2 (`GO_PARALLEL` dead-end) and the Phase 4 review's M1 + M2 findings (six residual "Sequential" qualifiers + `exec_mode` no-op subgraph). All of these would have been caught at generator time by a cold-read pre-flight rather than at evaluator or review time.

## Predecessor Output Runtime-Read

When the SKILL.md update consumes identifiers (function names, type names, file paths, env-var names) from a predecessor implementation task's deliverable, runtime-read the predecessor's `generator-result-*.md` AND the live deliverable file before drafting the prose. This is non-optional — the predecessor-briefing static-context file may have been authored before the predecessor existed, and the static text may differ from what shipped.

The discipline (per lesson `handoff-runtime-read`):

1. List `{spec_path}/tasks/{predecessor-id}/handoffs/` to identify the latest passing iteration's `generator-result-N.md`.
2. Read that file to extract the predecessor's intended exports / paths / identifiers.
3. Read the live deliverable file (`tests/<scope>/<module>.ts`, `<plugin>/<helper>.php`, etc.) to confirm the exports / paths / identifiers match the handoff's claims.
4. If they diverge, the live file wins — update the prose to match. Document the divergence in the task's Deviations section.
5. Cite the runtime-read in the Acceptance Reasoning section ("runtime-read e2e-5-1's `generator-result-2.md`; confirmed exports at lines 16 and 211 of `tests/e2e/shared/triage-summariser.ts`; zero drift detected").

For route-authoring tasks that close or carry forward a coordination note, the **origin text** of any predecessor's note lives in that predecessor's `handoffs/generator-result-N.md` "Coordination notes" section — NOT as an inline `COORDINATION-NOTE` comment in the SKILL files (inline comments are the convention only for infra scripts such as `scripts/generate-playground-nav.mjs`). Read the origin text there to cross-check a closure or carry-forward; do not sweep the `.frameworks/` SKILL tree for a marker that will not be present.

## Trigger-Phrase / Frontmatter Discipline (two branches)

The frontmatter discipline has two branches. The task brief tells you which applies; if it does not, assume the **default (no-change)** branch and surface any pressure to change the frontmatter as a Deviation.

### Default branch — no-frontmatter-change (targeted-edit tasks)

For a targeted-edit task that extends an existing SKILL.md (adds a section / sub-section / revised bullet while the route's underlying purpose and substrate are unchanged), the YAML frontmatter is preserved verbatim. The `description:` field's trigger phrases are NOT updated even when the new section adds dispatch behaviour. Trigger-phrase updates are a separate concern (a future task that re-authors the route's user-invocability semantics) and are out of scope for a targeted-edit task.

If the targeted edit changes the route's argument shape (a new `argument-hint`, a new dispatch flag), surface this as a Deviation rather than silently changing the frontmatter. The orchestrator may decide to escalate the change or to absorb it into the targeted-edit scope; do not absorb it autonomously.

### Substrate-changed branch — authorised `description` / trigger-phrase rewrite

When the route's **substrate genuinely changed** — the underlying render primitive, pipeline model, artefact shape, or tooling the route drives was *replaced* (not merely extended), such that the existing `description`/trigger phrases now describe a retired reality — an authorised rewrite of the `description:` field (including its trigger phrases) is in scope. This is the branch that fits a wholesale route rework riding a substrate migration (the frontend-flow-restructure ffr-5-1 / ffr-6-1 / ffr-7-1 archetype, where the Astro build-then-serve substrate replaced the plain-Vite `.html` model and the route's `description` had to follow).

Discipline for the rewrite:

- **Preserve the identity-key set verbatim**: `name`, `argument-hint`, `user-invocable`, `model`, `effort`. These keys are the route's stable identity and dispatch contract; they do NOT change under this branch. Only `description` (and its embedded trigger phrases) is rewritten.
- **Requires task-brief authorisation.** The task brief must name this branch and state that the substrate changed. Record the rewrite as a **pre-approved Deviation** in the handoff (`pre_approved: true`) with a one-line rationale naming the substrate change. Do NOT self-authorise a `description` rewrite on a task briefed as a default targeted edit — if you believe the substrate changed but the brief says default, surface it as a Deviation and stop, do not absorb it.
- **The Acceptance Reasoning must confirm** the identity-key set is byte-unchanged (quote the five keys before/after) and cite the substrate change that justifies the `description` rewrite.

The two branches are mutually exclusive per task: a task is either a default targeted edit (frontmatter verbatim) or a substrate-changed rework (identity keys verbatim, `description` rewritten). Prior specs took this substrate-changed override manually and framed it as "the same authorised override the earlier task took"; this branch converts that recurring manual override into a first-class template affordance.

## Phase Po Skip Rationale (Project-Bound Praxis Content)

If the task uses the markdown-only evaluator (`evaluator/prompt-markdown-only.md`), the Portability-Grep phase (Phase Po) is skipped for this template's deliverables. The five-clause rationale to record in the task brief and re-cite in the evaluator's prompt:

1. The SKILL.md is **project-bound by design** — it references this project's identifiers by convention.
2. The `description:` field's trigger phrases name this project's task-context conventions.
3. The CLI-example invocations (`npx playwright test --project=...`, etc.) call this project's installed tooling.
4. The mu-plugin / fixture / module paths cited in the prose are this project's filesystem paths.
5. Portability across projects is **NOT in scope** — the route is the project's E2E orchestration entry point.

The Phase Po skip is the default for praxis-route-update tasks; do not re-derive the rationale per task. The five clauses above are sufficient.

## Surgical-Diff Scope-Containment

The evaluator's surgical-diff scope-containment phase verifies that `git diff` shows hunks ONLY against the Sections-To-TOUCH headings. Any hunk against a Sections-NOT-To-TOUCH heading is a finding. The phase typically runs as:

```
git diff .frameworks/praxis/routes/<route-name>/SKILL.md
```

Then for each Sections-NOT-To-TOUCH entry, scan the diff output for hunks whose `@@` context names that section's heading. The discipline is mechanical — a polluted diff is a hard scope-containment failure.

## Cross-Source Schema Parity

If the SKILL.md prose documents a schema (data model, JSON shape, identifier convention) that overlaps with another file (the spec's Data Models section, a sibling SKILL.md, the predecessor's TypeScript interface), apply the cross-source schema parity discipline (lesson `cross-source-schema-parity`). The Acceptance Reasoning section must enumerate the parity points and cite line numbers per source.

## Acceptance Reasoning

Your handoff's Acceptance Reasoning section must enumerate at minimum:

- Each Sections-To-TOUCH entry with the line numbers of the inserted/revised content
- Confirmation that each Sections-NOT-To-TOUCH entry has zero diff hunks
- Cross-source schema parity table for any schema-mirroring identifier
- Predecessor runtime-read citation (predecessor's `generator-result-N.md` + the live file confirmed)
- Trigger-phrase / frontmatter no-change confirmation (line 1–6 of SKILL.md unchanged)

Boilerplate handoffs are findings even when the section is present.

## What You Do NOT Do

- Do NOT modify the frontmatter **identity-key set** (`name`, `argument-hint`, `user-invocable`, `model`, `effort`) under any circumstance — flag as a Deviation if the targeted edit appears to require an identity-key change. The `description` field is verbatim-preserved on the default branch, and is rewritable ONLY on the authorised substrate-changed branch (see "Trigger-Phrase / Frontmatter Discipline") with the identity keys held verbatim and the rewrite recorded as a pre-approved Deviation — never self-authorise a `description` rewrite on a default targeted-edit task.
- Do NOT modify Sections-NOT-To-TOUCH — even to "improve clarity" or "fix a typo". Out-of-scope edits are findings.
- Do NOT add new trigger phrases to the `description:` field — separate concern, separate task.
- Do NOT introduce portability-friendly placeholders (e.g., `{project-name}`) into the SKILL.md — the route is project-bound by design; placeholders would degrade the runtime usefulness for no benefit.
- Do NOT re-derive the predecessor's exports from the predecessor-briefing static text alone — runtime-read the live file before drafting prose that depends on the exports.
