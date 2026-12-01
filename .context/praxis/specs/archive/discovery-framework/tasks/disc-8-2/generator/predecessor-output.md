# Predecessor Output — disc-8-2 Authoring Context

This file is a static-context artefact for the disc-8-2 generator. It quotes the current state of the discovery framework's nine authored routes and the current `.frameworks/discovery/routes.md` Status paragraph. The audit traces these routes; the routes.md edit finalises the Status paragraph. Read this file before drafting the deliverable.

The audit traces the routes statically — it does not invoke any of them via Task calls. Live facilitation is the framework's primary mode of operation but is out of scope for autonomous validation per the Autonomous-vs-Live Boundary discipline.

## The Nine Authored Routes

The discovery framework now has nine authored routes. The orchestrator (disc-8-1) is the most recent, and its SKILL.md will be authored before disc-8-2 runs. The audit's Step 5 traces the orchestrator. The remaining eight routes are stable and were each authored, evaluated, and reviewed in Phases 1–7.

### Bootstrap

1. **init** — `.frameworks/discovery/routes/init/SKILL.md`. Five-step scaffold pattern (pre-flight idempotence check, create directories, write inline scaffold files, recursively copy seed templates from `.frameworks/discovery/templates/`, verify, success report). Nine inline scaffold files (File 1–9). Two recursive copy operations: `.frameworks/discovery/templates/questions/` → `.context/discovery/questions/` and `.frameworks/discovery/templates/frameworks/` → `.context/discovery/frameworks/`. Idempotence refusal triggers when `.context/discovery/` is already non-empty.

### Workshop

2. **discovery-identity** — `.frameworks/discovery/routes/discovery-identity/SKILL.md`. Frameworks: ikigai, dharma, golden-circle, archetypes. Four-element contract (Re-entry, Skip-with-reason, Coverage tracking, Session-artefact format). Four phase gates. Artefact path: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`.

3. **discovery-positioning** — `.frameworks/discovery/routes/discovery-positioning/SKILL.md`. Frameworks: dunford-positioning, three-word-brief, jobs-to-be-done. Four-element contract mirrored from discovery-identity. Same artefact-path schema.

4. **discovery-audience** — `.frameworks/discovery/routes/discovery-audience/SKILL.md`. Frameworks: ideal-client, empathy-map, cx-journey. Four-element contract mirrored. Same artefact-path schema.

5. **discovery-messaging** — `.frameworks/discovery/routes/discovery-messaging/SKILL.md`. Frameworks: storybrand, value-proposition, three-word-brief-voice. Four-element contract mirrored. Same artefact-path schema.

6. **discovery** (orchestrator, authored by disc-8-1) — `.frameworks/discovery/routes/discovery/SKILL.md`. Three-element contract (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch). Three phase gates. Read-only state inspection — does not write any file.

### Evolution

7. **category-retrospective** — `.frameworks/discovery/routes/category-retrospective/SKILL.md`. Three-element contract (Signal Aggregation, Human-Approval Gate, Category Synthesis Format). Three phase gates. Synthesis path: `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`.

8. **review-questions** — `.frameworks/discovery/routes/review-questions/SKILL.md`. Three operations (add-new-question, update-existing-question, retire-or-merge-question). Human-approval gate before any corpus mutation.

### Synthesis

9. **synthesise-foundation** — `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`. Three-element contract (Foundation Schema, Regeneration Preservation, Provenance Discipline). Three phase gates. Pre-init / Insufficient-syntheses two-branch refusal. Foundation path: `.context/discovery/subjects/{subject-id}/foundation.md`.

## Current routes.md Status Paragraph

`.frameworks/discovery/routes.md` currently begins with this Status paragraph (verbatim):

> The `init` route under Bootstrap is authored and usable — running it scaffolds a fresh `.context/discovery/` tree with the seeded question corpus for all 13 frameworks. The four category-session skills under Workshop (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging) are also authored; each runs a phased conversational session against its category's frameworks and produces a session artefact. The two Evolution routes (category-retrospective and review-questions) are authored; category-retrospective aggregates session artefacts across a category and drives corpus mutations under human approval, while review-questions supports deliberate corpus work outside the session rhythm. The Synthesis route (synthesise-foundation) is also authored; it reads all four category syntheses and produces the distilled brand foundation document as a proposal for human acceptance. The one remaining target-only route is the discovery orchestrator under Workshop — its `SKILL.md` will be authored in the framework's next phase. The routing protocol must not attempt to load an unauthored route file — doing so will produce a file-not-found error and is not a framework fault.

The disc-8-2 audit's Step 6 edits this paragraph to mark the discovery orchestrator as authored. After the edit, the paragraph should describe all nine routes as authored, with no remaining "target-only" or "planned" markers. The closing sentence about the routing protocol's behaviour against unauthored routes can be removed (no longer necessary once all nine routes are authored) or kept as background documentation; the audit may exercise judgement on which is cleaner.

The `.frameworks/discovery/routes.md` Workshop section's discovery orchestrator entry is already structurally complete (heading, link, description, trigger phrases) — no Workshop-section edits should be needed. If the audit identifies any Workshop or other section drift (e.g., a trigger phrase that no longer matches the SKILL.md frontmatter), that is a finding for the deliverable, not an additional edit in Step 6.

## Predecessor Deviations Worth Noting

- **disc-8-1 (orchestrator)**: read at runtime when the audit runs. Expected outcome: clean pass with the eight-H2 contract preserved and the five-decision-option enumerable contract intact. Any deviation surfaces in the audit's Step 5 trace.
- **disc-7-1 (synthesise-foundation)**: clean pass, no deviations.
- **disc-7-2 (routes.md update)**: minor structural deviation (3 Edits, not 1-2), within explicit bounds.
- **disc-6-1 (category-retrospective)**: iteration-1 ninth-standalone-H2 drift, folded into Element 2 in iteration 2. The eight-H2 contract is canonical; the audit's Step 4 trace verifies category-retrospective's H2 count is exactly 8.
- **disc-2-2 (positioning category seed corpus)**: iteration-1 generic attribution and filename break, fixed in iteration 2. Not directly relevant to disc-8-2's scope but useful background for the audit's source-citation trace if it surfaces in any framework-definition file.
- **disc-2-4 (messaging category seed corpus)**: framework-count-decision deviation (12 vs 13). Resolved at disc-2-review's human-decision gate. Background only — disc-8-2's audit does not re-litigate the count decision.

## Spec Assumption Validation Log — Pending Items

The spec.md Assumption Validation Log carries two rows that are still "Pending" after Phase 7:

- **A3** — Manual coverage tracking sufficient for v1. Validation method: observe whether manual tracking becomes tedious enough to block usage during real category sessions before the corpus earns the more sophisticated CAT-style algorithmic selection.
- **A4** — Sibling-numbered file versioning is adequate. Validation method: observe whether walking history via filenames stays tractable across re-runs.

Both depend on real session usage to validate or invalidate. The disc-8-2 audit does not exercise live sessions (out of scope per Autonomous-vs-Live Boundary), so neither row will move from Pending in this audit. The audit may, however, surface autonomously verifiable evidence in either direction (e.g., the orchestrator's state-aggregation simulation against existing subjects might reveal that the manual coverage signal is or isn't surfacing in a useful shape). Record any such evidence in the Recommendations for successor(s) section as input to disc-8-review's spec-assumption-validation discipline.

## Authored Sibling SKILL H2 Counts (Reference)

For Step 3 / Step 4 / Step 5 traces, the canonical H2 counts are:

- All four category-session skills: 8 H2 sections.
- category-retrospective: 8 H2 sections.
- review-questions: 8 H2 sections.
- synthesise-foundation: 8 H2 sections.
- discovery (orchestrator): 8 H2 sections (per disc-8-1's eight-H2 contract).
- init: structurally different — five Steps inline rather than the eight-H2 idiom (init was authored in Phase 3 with a praxis-init parallel structure rather than the discovery sibling shape). The audit's Step 1 / Step 2 trace verifies init's five-step structure, not the eight-H2 count.

## Audit Boundaries Reminder

The audit traces nine routes statically and edits routes.md once. It does NOT:

- Invoke any route via a Task call.
- Modify any SKILL.md, scaffold content, template content, or `.context/discovery/` state.
- Simulate user responses or fabricate session outcomes.
- Move from Pending to Confirmed/Refined/Invalidated on any Assumption Validation Log row that requires live evidence (A3, A4).

The Step 2 snapshot move is a transient operation; the snapshot is restored before any later step. The restoration is non-negotiable, and the deliverable's Git status confirmation asserts the tree is byte-identical to its pre-Step-2 state.
