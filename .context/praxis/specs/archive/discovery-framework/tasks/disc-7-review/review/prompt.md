# Phase 7 Review

You are reviewing Phase 7 of the discovery-framework spec. Phase 7 authored one synthesis route — `synthesise-foundation` (disc-7-1) — plus a routes.md Status update (disc-7-2) and this review task (disc-7-review). The synthesise-foundation skill consumes the four category syntheses (produced by Phase 6's category-retrospective route) and produces the distilled brand foundation document as a proposal under explicit human acceptance, preserving previously approved phrasing across regenerations. The phase's primary risks are **regeneration-preservation discipline correctness** (the proposed mechanism must actually preserve human-edited prose, not silently overwrite or heuristically reconcile), **cross-source schema parity** (synthesise-foundation's Element 1 must mirror init File 4 of 9 — the canonical brand-foundation schema — verbatim), **provenance-link walkability** (foundation citations must trace through category synthesis to session artefacts, with no free-floating assertions), and **downstream-consumability** (the foundation document must be readable as generic markdown by future frameworks that have no dependency on discovery's infrastructure).

This prompt adapts `.context/praxis/templates/review/phase-review.md` to prioritise Phase 7's particular shape. Read the parent template in full first; everything below refines or adds to it.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Spec context

- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`
- **Phase number**: 7
- **Phase title**: Synthesise-foundation route
- **Tasks in phase**: disc-7-1 (synthesise-foundation), disc-7-2 (routes.md update), disc-7-review (this task)

## Context loading

Per `phase-review.md`, load context in order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify tasks for Phase 7 — note IDs, statuses, complexity, deviations, lessons fields.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Filter `sessions` array for entries whose `task_id` matches any task in Phase 7. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each Phase 7 task, read `.context/praxis/specs/discovery-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These describe prompt-design intent; compare against execution outcomes.

4. **Previous review check**: Glob `.context/praxis/specs/discovery-framework/reviews/phase-7-review.md` and `.context/praxis/specs/discovery-framework/reviews/phase-7-re-review.md`. If a previous review exists, this is a re-review — read it to scope the diff to remediation commits only.

5. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 7's start and end commits (look for `[disc-7-1]`, `[disc-7-2]` commit messages).

6. **Git diff**: `cd /data/projects/wp-component-editor/ && git diff {phase-start}..HEAD` to see all changes.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` and detail files for lessons prescribed in any Phase 7 task — particularly `acceptance-criteria`, `three-layered-portability-discipline`, `cross-source-schema-parity` (now weight 4 after Phase 6 promotion).

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Canonical schema source**: Read `.frameworks/discovery/routes/init/SKILL.md` lines 290–368 (File 4 of 9 — the brand-foundation template). This is the canonical-source pin for synthesise-foundation's Element 1.

10. **Phase 6 sibling shape**: Read `.frameworks/discovery/routes/category-retrospective/SKILL.md` and `.frameworks/discovery/routes/review-questions/SKILL.md`. Their eight-H2 element shape is the structural pattern Phase 7 mirrors.

11. **Phase 6 review precedent**: Read `.context/praxis/specs/discovery-framework/reviews/phase-6-review.md`. Phase 6 closed APPROVE with no remediation; the lesson `cross-source-schema-parity` was promoted to weight 4. Phase 7 inherits the discipline and is the next opportunity to validate (or further promote) it.

## Phase 7-specific review priorities

Standard `phase-review.md` covers Security, Type Safety, Logic Correctness, Pattern Consistency, Performance, Test Coverage, and Assumption Validation Log. For Phase 7, weight analysis toward the following dimensions in addition to the standard set.

### Priority 1 — Regeneration-preservation discipline correctness

Phase 7's load-bearing risk. The synthesise-foundation route's Element 2 must state three rules explicitly; weakening any rule erodes the discipline that makes regeneration safe.

1. **Three-rule presence**. Read Element 2 of `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` in full. Verify all three rules are stated:
   - Rule 1: propose changes-only against the existing file rather than full replacement.
   - Rule 2: preserve any section the user has edited unless the source category synthesis has demonstrably moved (content diff against the section's prior provenance citation, not mtime).
   - Rule 3: pause for explicit human adjudication on conflict — no silent overwrite, no heuristic reconciliation.

   Any rule paraphrased to a weaker form is a HIGH finding (e.g., "the skill tries to preserve human edits" weakens rule 2; "the skill prefers human-edited prose" weakens rule 3).

2. **Conflict-pause language grep**:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "pause|adjudication|silent overwrite|heuristic" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least one explicit reference to the conflict pause / human adjudication expected. Anti-pattern hits (prose suggesting heuristic reconciliation or silent merging in any positive context) are HIGH findings.

3. **Anti-pattern grep**:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "automatically merge|auto-merge|auto-reconcile|silently overwrite|smooth.+conflict" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Zero hits expected. Any hit suggests the discipline has been documented in name but contradicted in detail; HIGH finding.

4. **Update-mode behaviour spelled out in Phase 2**. Read Phase 2 — Draft Proposal. When an existing foundation exists, the phase must produce a section-by-section diff, not a full replacement draft. Verify the prose says so explicitly.

### Priority 2 — Cross-source schema parity (against init File 4)

The brand-foundation schema lives canonically inside init's File 4 of 9 (`.frameworks/discovery/routes/init/SKILL.md` lines 290–368). synthesise-foundation's Element 1 must mirror it.

1. **Eight foundation H2 names appear in Element 1**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Brand purpose|Positioning statement|Audience|Core message|Brand narrative|The three words|Next steps|Provenance" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Each name must appear at least once in Element 1's body.

2. **Nested H3 names appear under "The three words"**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "### Positioning|### Voice" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Both H3 names must appear in Element 1's description of "The three words" structure. Note: these are the schema's H3 names quoted inside the SKILL.md's Element 1 prose (likely as inline code or quoted content), not actual H3 headings of the SKILL.md itself. Adapt the grep if the generator uses different markup; the requirement is that Element 1 names both H3 subsections.

3. **Canonical-source pin sentence**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "init/SKILL\.md.*File 4|File 4 of 9" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least one hit, in or near Element 1. The pin form should reference the init SKILL.md path AND the File 4 marker AND the "any drift is a finding" tail. A pin missing any of the three components is a MEDIUM finding (the discipline applied but the compact evidence-of-application marker is incomplete).

4. **Anti-check for IS-vs-SOUNDS collapse**: Element 1 must preserve the two H3 subsections under "The three words" as distinct (Positioning + Voice). A description that collapses them into a single section ("the three words: positioning and voice") is a HIGH finding — the contrast is preserved deliberately by the schema.

5. **Drift grep against alternative section names**: 
   ```
   cd /data/projects/wp-component-editor/ && rg -in "## Purpose\b|## Position\b|## Audience description|## Message\b|## Narrative\b|## Three words\b" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Hits suggest a generator paraphrased the canonical section names; HIGH finding (Phase 4 schema-drift precedent).

### Priority 3 — Provenance-link walkability

Element 3 (Provenance Discipline) requires every foundation section to carry a citation back to its source category synthesis, with citations walkable through to session artefacts.

1. **Walkability statement present**:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "foundation.+synthesis.+session|walkable|traceable" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least one hit naming the citation chain (foundation → synthesis → session). Missing walkability statement is a MEDIUM finding.

2. **No free-floating assertions rule**:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "free-floating|every section.+citation|every claim.+(cite|source)|no assertion without" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least one hit. Missing rule is a MEDIUM finding.

3. **Provenance H2 referenced in Element 1's schema description**: Element 1 must identify Provenance as the eighth H2 section of the foundation document (it is in init File 4) and Element 3 must reinforce that the Provenance H2 carries the explicit link list.

### Priority 4 — Downstream-consumability constraint

The foundation document is the interface to downstream frameworks that don't yet exist. It must be generic markdown without discovery-tooling assumptions.

1. **Constraint statement**:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "downstream|generic markdown|portable|framework-agnostic|consume.+foundation" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least one hit naming the downstream-consumability constraint, typically in Philosophy and Lifecycle Role or What This Route Does NOT Do. Missing constraint is a MEDIUM finding.

2. **Anti-check for discovery-tooling embedding**: the SKILL.md should not direct the runtime to embed any discovery infrastructure path or convention (e.g., `.context/discovery/...` paths) inside the foundation document content. Reading rules from `.context/discovery/` is fine; writing them as foundation content is not. Read Element 6 (Per-Section Drafting Notes) for any prose suggesting the foundation document carries discovery-internal references.

### Priority 5 — Routes.md Status accuracy after disc-7-2

disc-7-2 rewrites the Status paragraph in `.frameworks/discovery/routes.md`. Verify:

1. **Authored routes claimed correctly**. The paragraph should claim authored: init, the four category-session skills, category-retrospective, review-questions, synthesise-foundation. The orchestrator (`discovery`) should remain target-only.

2. **Trigger-phrase parity** between routes.md entries and SKILL.md frontmatter for each authored route:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Trigger phrases:" .frameworks/discovery/routes.md
   ```
   For each route, manually compare the trigger-phrase set in routes.md against the corresponding `.frameworks/discovery/routes/{route}/SKILL.md` frontmatter `description` field. Any mismatch is a finding (LOW unless it would mislead the routing protocol; MEDIUM if any phrase is contradictory).

3. **Predecessor-artefact existence**: confirm every authored route the Status paragraph claims actually has a SKILL.md on disk. The orchestrator's SKILL.md should remain absent.

### Priority 6 — Three-vs-four-phase structure (synthesise-foundation)

synthesise-foundation has three phases under Element 4 (Load, Draft Proposal, Human Acceptance and Write). Confirm:

1. **Three phases present**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^### Phase " .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Expected: exactly three matches, named `### Phase 1 — Load`, `### Phase 2 — Draft Proposal`, `### Phase 3 — Human Acceptance and Write`. A spurious fourth phase is a session-skill-contamination finding (MEDIUM).

2. **Phase gate sentences**:
   ```
   cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   At least 3 hits expected (one per phase boundary). The Phase 2 → Phase 3 gate must precede any prose describing the foundation.md write step. Read Phase 3's opening to confirm the gate-precedes-write structure.

### Priority 7 — Insufficient-syntheses refusal branch correctness

The Pre-init / Insufficient-syntheses Refusal H2 carries two branches:

1. **Branch A**: tree missing or empty.
2. **Branch B**: tree exists but fewer than four category syntheses present.

Each branch must contain three structural message elements (what is missing, recovery path, no-write assertion). Verify both branches are present and well-formed:

```
cd /data/projects/wp-component-editor/ && rg -n "Pre-init.+Insufficient-syntheses|Insufficient-syntheses Refusal|fewer than four|Branch B|four category syntheses" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

At least one hit per branch's distinguishing language. A SKILL.md that documents only Branch A (the standard pre-init refusal) and omits Branch B is a HIGH finding — the runtime would either silently produce a thin foundation when fewer syntheses exist, or fail in a confusing way.

### Priority 8 — Lesson alignment verification

For each Phase 7 task with non-empty `lessons` field, perform standard three-step verification (prescribed → self-reported → code-evidence). Prescribed for disc-7-1: `acceptance-criteria`, `three-layered-portability-discipline`. Prescribed for disc-7-2: empty.

Additionally, verify implicit application of `cross-source-schema-parity` (now weight 4 after Phase 6 promotion). The code evidence is the canonical-source pin in synthesise-foundation's Element 1 against init File 4. If the pin is clean AND the schema parity greps above return clean, the lesson is operating at weight 4 as expected. Phase 7's evidence may support **weight 5 promotion** if the schema parity discipline holds across the new third canonical-source axis (init File 4 — distinct from Phase 6's File 2/3 retrospective and Phase 6's Files 6/7/8 review-questions axes). Flag this recommendation explicitly in the Lesson Recommendations section if the evidence supports it; otherwise leave at weight 4.

### Priority 9 — Eight-H2 element shape (Phase 6 carry-forward)

The Phase 6 disc-6-1 iteration-1 drift was a ninth standalone H2 (History-Field Mandate). The drift was caught and resolved in iteration 2. Phase 7's synthesise-foundation must not repeat this pattern.

1. **H2 count**:
   ```
   cd /data/projects/wp-component-editor/ && rg -c "^## " .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Expected: exactly 8. A ninth standalone H2 (e.g., "Regeneration Preservation Mandate", "Provenance Discipline Mandate", "Conflict Resolution") is a structural drift finding (MEDIUM — same severity as Phase 6's iteration-1 drift). Element-level mandates belong inside their respective elements, not as their own H2.

2. **H2 names match the Phase 6 sibling shape with three documented substitutions**:
   - Pre-init Refusal → Pre-init / Insufficient-syntheses Refusal
   - Phase-Gated Retrospective Flow / Phase-Gated Operation Flow → Phase-Gated Synthesis Flow
   - Per-Category Facilitator Notes / Per-Operation Facilitator Notes → Per-Section Drafting Notes

   Other H2 names should match the Phase 6 siblings verbatim (Philosophy and Lifecycle Role, Context Loading on Startup, The Three-Element Contract, Boundaries, What This Route Does NOT Do).

## Standard analysis dimensions (per `phase-review.md`)

Run the standard dimensions in addition to the priorities:

- Security (low risk — markdown authoring only)
- Type safety (not applicable)
- Logic correctness (SKILL.md prose describes runtime behaviour; spot-check internal consistency between Phase 2's diff-against-existing logic and Element 2's three rules)
- Pattern consistency (checked via Priorities 2, 6, 9)
- Performance (not applicable)
- Test coverage (not applicable)
- **Assumption Validation Log**: Phase 7 is the first reality-test of assumption A6 (foundation regeneration as proposal-with-acceptance preserves phrasing). If Phase 7 authoring revealed gaps in the regeneration-preservation discipline that the spec did not anticipate (e.g., a generator surfacing a fourth rule or a structural conflict the spec did not name), the Phase 7 task-creation handoffs should mention it as a deviation. An unchanged "Pending" row for A6 without mention is itself a finding (the work has happened; the assumption has at least preliminary evidence now).

## Process observations

Read all `process-reflection-*.md` files from Phase 7 tasks' `handoffs/` directories. Aggregate friction — if pattern-source reading overhead (create-spec + review-spec + compact-lessons + Phase 6 sibling reads) felt heavy across Phase 7, consider recommending a `generator/synthesis-skill.md` template entry that absorbs the composition.

## Template Catalogue Recommendations

Phase 7 used the `generator/session-skill.md` template adapted for synthesis-shaped flow. The adaptation is a third departure from the parent template (after Phase 6's two departures for retrospective and review-questions). If the framework's future phases add more synthesis-style or convergent-artefact routes (e.g., a cross-spec foundation-aggregation route, a downstream framework-bridging route), consider:

- A `generator/synthesis-skill.md` template entry (load-accumulated-state read of upstream artefacts → propose with diff-against-existing-or-fresh → human-acceptance gate → preservation-aware write) — the third clear pattern that does not fit the session-skill or retrospective shapes cleanly.

This may be premature (one instance). Flag as observation rather than prescriptive recommendation unless multiple instances exist.

## Recommendation decision

Per `phase-review.md`:

- **APPROVE**: All priority checks pass; minor issues can be addressed later. Phase 7 hands off cleanly to Phase 8 (orchestrator + end-to-end validation). The orchestrator reads the foundation and category syntheses to surface "what's next" options; foundation schema drift would propagate into the orchestrator's reads.
- **REQUEST_CHANGES**: At least one priority check surfaces findings that should be addressed before Phase 8 begins. The dominant trigger for REQUEST_CHANGES in Phase 7 is regeneration-preservation discipline weakening (Priority 1), foundation schema drift against init File 4 (Priority 2), or insufficient-syntheses refusal branch absence (Priority 7).
- **BLOCK**: Critical issues (e.g., the SKILL.md is structurally broken, regeneration-preservation discipline contradicts itself between Element 2 and Phase 3 prose, schema drift would corrupt downstream-consumer expectations). Mark the relevant task as `status: failed`.

## Output format

Save the report to `.context/praxis/specs/discovery-framework/reviews/phase-7-review.md` (or `phase-7-re-review.md` if this is a re-review). Use the standard three-section structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus the final decision, per `phase-review.md`.

The Code Findings section organises findings by severity (Critical / High / Medium / Low). Findings with IDs (C1, H1, M1, L1, etc.) numbered sequentially within severity. Regeneration-preservation discipline weakening is HIGH (Phase 7 dominant risk; spec-authority requirement for assumption A6). Cross-source schema parity violations against init File 4 are HIGH (Phase 4 precedent extended; cross-source-schema-parity is now weight 4). IS-vs-SOUNDS collapse in "The three words" is HIGH (deliberate schema preservation). Insufficient-syntheses refusal branch absence is HIGH (runtime behaviour failure mode). Eight-H2 contract drift (ninth H2) is MEDIUM (Phase 6 iteration-1 precedent; mechanical drift, not semantic). Three-vs-four-phase contamination is MEDIUM (session-skill contamination). Provenance walkability statement absence is MEDIUM (audit chain incomplete). Downstream-consumability statement absence is MEDIUM (constraint unstated, not violated). Routes.md trigger-phrase parity drift is LOW (mechanical mismatch, no runtime impact unless contradictory). Portability grep hits are HIGH (Phase precedent).
