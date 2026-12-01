# Review Fix: Phase 7

You are remediating findings from the Phase 7 review. Read `.context/praxis/templates/review/review-fix.md` end-to-end first; everything below adapts it to Phase 7's specific shape.

## Working directory

`/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

- **Review report**: `.context/praxis/specs/discovery-framework/reviews/phase-7-review.md`
- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`

## Context loading

1. Read the review report. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Lesson Recommendations and Template Catalogue Recommendations sections.
2. Read the human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-7-review/handoffs/human-decision-result.md`. The human's scoping decisions define your work scope. **Honour the human-decision scoping over the review-fix template's Step 1-2 dialogue** — the human-decision step has already happened in the main thread. Do not re-ask scoping questions.
3. Read `.context/praxis/lessons/index.yaml` for current lesson state. `cross-source-schema-parity` is at weight 4 (post-Phase-6 promotion); `acceptance-criteria` is at weight 4; `three-layered-portability-discipline` is at weight 3.
4. Read `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Phase 7-specific remediation patterns

### Regeneration-preservation discipline weakening (HIGH)

The synthesise-foundation route's Element 2 must state three rules without paraphrase:

1. Propose changes-only against the existing file rather than full replacement.
2. Preserve any section the user has edited unless the source category synthesis has demonstrably moved (content diff against the section's prior provenance citation, not mtime).
3. Pause for explicit human adjudication on conflict — no silent overwrite, no heuristic reconciliation.

If the review found any rule paraphrased to a weaker form:

- "Tries to preserve" → restore "preserve unless [condition]".
- "Prefers human-edited prose" → restore "preserve unless the synthesis has demonstrably moved".
- "May reconcile conflicts" → restore "pause for explicit human adjudication on conflict; no silent overwrite, no heuristic reconciliation".

Do NOT preserve the weakened prose as a fallback — replace it with the canonical form. The canonical form is anchored on praxis review-spec; reread that route's update-without-discarding-prior-refinement language to confirm phrasing if uncertain.

If the review found anti-pattern prose ("automatically merge", "auto-reconcile", "smooth conflicts", "silently overwrite") in any context, remove it. The discipline contradicts itself if Element 2 says "pause" but later prose says "reconcile".

### Cross-source schema parity violations against init File 4 (HIGH)

The brand-foundation schema lives at `.frameworks/discovery/routes/init/SKILL.md` lines 290–368. synthesise-foundation's Element 1 must mirror it.

- **Section name drift**: if Element 1 paraphrased any of the eight foundation H2 names (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance), realign to init File 4 verbatim. Do NOT change init File 4 — it is the canonical source.
- **Missing nested H3**: if Element 1's description of "The three words" omits one of the two H3 subsections (Positioning, Voice), restore both. The IS-vs-SOUNDS contrast is preserved deliberately by the schema.
- **IS-vs-SOUNDS collapse**: if Element 1 collapsed the two H3 subsections into a single section, restore the two distinct subsections with the original framework-source attributions (Positioning ← three-word-brief; Voice ← three-word-brief-voice).
- **Missing canonical-source pin sentence**: add the pin sentence in Element 1: *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."*

### Insufficient-syntheses refusal Branch B absent (HIGH)

If the SKILL.md documents only the standard pre-init refusal and omits Branch B (fewer than four category syntheses), add Branch B to the Pre-init / Insufficient-syntheses Refusal H2:

- Branch trigger: `.context/discovery/` exists but fewer than four category syntheses are present at `.context/discovery/subjects/{subject-id}/syntheses/{identity,positioning,audience,messaging}.md`.
- Three structural message elements: explanation of what is missing on disk (specific paths named), recovery path (run category sessions until each category has at least one session and the corresponding category-retrospective has produced a synthesis), explicit no-write assertion.

The H2 carries both branches; Branch A handles the tree-missing case, Branch B handles the insufficient-syntheses case. Both refusal branches run before Phase 1's user-approval gate so the skill never consumes a gate to deliver a refusal.

### Eight-H2 contract drift (MEDIUM, Phase 6 carry-forward)

If the SKILL.md carries a ninth standalone H2 (e.g., "Regeneration Preservation Mandate", "Provenance Discipline Mandate", "Conflict Resolution"), fold its content back into the appropriate element:

- Regeneration-preservation content → Element 2 (Regeneration Preservation).
- Provenance content → Element 3 (Provenance Discipline).
- Conflict-resolution content → Element 2's third rule (the conflict-pause discipline).

Element-level mandates belong inside their respective elements, not as their own H2. The Phase 6 disc-6-1 iteration-1 drift was the same pattern; iteration 2's fix is the precedent.

### Three-vs-four-phase contamination (MEDIUM)

If the SKILL.md carries a fourth phase under Element 4 (e.g., "Phase 0 — Pre-flight", "Phase 4 — Validation"), remove it:

- Pre-flight content → fold into Phase 1 — Load (or into Context Loading on Startup if structurally appropriate).
- Validation content → fold into Phase 3 — Human Acceptance and Write (or into a brief structural-validation closing sub-step within Phase 3).

The synthesise-foundation flow is three phases by design (Load → Draft Proposal → Human Acceptance and Write). A spurious fourth phase is session-skill contamination.

### Provenance walkability statement absent (MEDIUM)

If Element 3 is missing the citation-walkability statement, add it explicitly: foundation citations trace through category synthesis to session artefacts. Free-floating assertions in the foundation are findings. The Provenance H2 of the foundation document carries the explicit link list.

### Downstream-consumability constraint absent (MEDIUM)

If Philosophy and Lifecycle Role or What This Route Does NOT Do is missing the constraint statement, add it: the foundation document is generic markdown without discovery-tooling assumptions. Downstream frameworks (design system, frontend) consume it without depending on discovery's infrastructure.

### Routes.md Status drift (LOW unless contradictory)

If disc-7-2's routes.md update incorrectly marks a route as authored that does not exist on disk, OR misses the orchestrator's continued target-only state, OR has trigger-phrase drift between routes.md and any SKILL.md frontmatter:

1. Re-`ls` every SKILL.md the routes.md links to. Confirm presence/absence.
2. Update the Status paragraph to reflect actual on-disk state (only the discovery orchestrator should remain target-only after disc-7-1 lands).
3. For each authored route with trigger-phrase drift, update the routes.md entry's trigger-phrase clause to match the SKILL.md frontmatter (the SKILL.md is the runtime-authoritative source).

### Portability grep hits (HIGH, Phase precedent)

If the evaluator's confirmatory grep (or the review's Priority check) found `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `docker`, or `site/web/app` in either disc-7-1 or disc-7-2 deliverable, remove the hit verbatim. Use a generic placeholder if a project-specific value was used as an example. Re-run the grep to confirm zero hits.

## Lesson Recommendations Application

If the human approved any lesson recommendations:

- **`cross-source-schema-parity` weight 4 → weight 5**: Edit `.context/praxis/lessons/index.yaml` to set the `weight` field to 5. Edit `.context/praxis/lessons/cross-source-schema-parity.md` to extend the Validation section with Phase 7 evidence (clean parity against init File 4 — the third independent canonical-source axis after Phase 6's File 2/3 and File 6/7/8). Phase 7 evidence should describe the three-axis pattern: sibling-replication (Phase 5), retrospective-corpus-work (Phase 6), synthesis (Phase 7) — discipline holds across diverse skill shapes against diverse canonical-source shapes.
- **`three-layered-portability-discipline` weight 3 → weight 4**: Edit `.context/praxis/lessons/index.yaml` to set the `weight` field to 4. Edit `.context/praxis/lessons/three-layered-portability-discipline.md` to extend the Validation section with Phase 7 evidence (third independent application across discovery-framework: framework scaffold + skill authoring + synthesis route, with confirmatory grep clean across all three).
- **Other recommendations**: apply per the human-decision handoff. Modify if the human specified modifications; skip if the human declined.

## Template Catalogue Recommendations Application

If the human approved any template catalogue recommendations:

- **`generator/synthesis-skill.md` template entry**: author the new template under `.context/praxis/templates/generator/synthesis-skill.md`. Document the synthesis pattern: load-accumulated-state read of upstream artefacts → propose with diff-against-existing-or-fresh → human-acceptance gate → preservation-aware write. Three phases, three elements, regeneration-preservation discipline. Add an entry to `.context/praxis/templates/composition-diagram.md` under the Generator Templates section.
- **Other recommendations**: apply per the human-decision handoff.

## Validation after fixes

After applying every code-finding fix:

1. Re-run the schema parity greps from the review's Priority 2 (foundation H2 names + nested H3 + canonical-source pin) — expect clean.
2. Re-run the regeneration-preservation discipline greps from Priority 1 (three rules + conflict-pause language + anti-pattern check) — expect three-rule presence and zero anti-pattern hits.
3. Re-run the eight-H2 count check — expect exactly 8.
4. Re-run the three-phase count check — expect exactly 3 phases.
5. Re-run the portability grep — expect zero hits.
6. If routes.md was updated, re-confirm trigger-phrase parity for each authored route.

## Output

Write the review-fix handoff to `.context/praxis/specs/discovery-framework/tasks/disc-7-review/handoffs/review-fix-result.md` per the standard review-fix template format. Include:

- Findings remediated (by ID, with file paths and brief description of the fix)
- Findings deferred (with rationale per the human-decision scoping)
- Lesson index edits applied
- Template catalogue edits applied
- Validation results (greps re-run, counts confirmed)
- Any follow-on tasks suggested but not executed

## Boundaries

You do not write progress entries or update task status — the documentation step handles that. You do not run git commands for staging or committing — the orchestrator handles commits after the documentation step returns.

You may modify any file the review's findings target: `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`, `.frameworks/discovery/routes.md`, `.context/praxis/lessons/index.yaml`, `.context/praxis/lessons/{id}.md`, `.context/praxis/templates/composition-diagram.md`, `.context/praxis/templates/generator/synthesis-skill.md` (if approved). You may NOT modify init's SKILL.md or any other Phase 6 or earlier SKILL.md — those are the canonical sources for the parity checks the review applied.
