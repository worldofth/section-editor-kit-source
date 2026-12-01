# Scenario Procedures — bcf-7-1 Behavioural Validation Runbook

This file contains the step-by-step runbook for each of the three scenarios. Each scenario has six explicit steps: **Setup → Dispatch → Observation Checklist → Acceptance Simulation (or Decline-All, or Stop-at-Routing) → Acceptance Criterion → Cleanup**. Follow the steps in order; record observations into `generator/validation-evidence.md` as you go.

The working directory is `/data/projects/wp-component-editor/`. All paths below are project-relative unless explicitly absolute.

---

## The validation-evidence.md Deliverable

Before starting scenarios, scaffold `generator/validation-evidence.md` with the following H2 structure:

```
# Behavioural Validation — bcf-7-1

## Scenario 1: Fresh Subject (test-brand-fresh)

### Setup
### Dispatch
### Observation Checklist
| # | Expectation | Verdict | Evidence |
|---|-------------|---------|----------|
| 1 | ... | PASS/FAIL/PARTIAL | ... |

### Acceptance Simulation
### Acceptance Criterion
### Cleanup

## Scenario 2: Populated Subject (wp-component-editor)

[same six subsections]

## Scenario 3: Synthesis Output

[same six subsections]

## Cross-scenario observations

[narrative-prose section recording any cross-scenario patterns, surprises, or fixes applied]
```

Build the file iteratively as you proceed through the scenarios. Do NOT reconstruct it from memory at the end — each observation goes in as you make it, while it is fresh and verbatim.

**Verbatim recording discipline**: when you record a SKILL's user-facing response, record it verbatim from the actual response the SKILL produced (per its prose). The evaluator's Phase Behavioural-S audit re-reads these recordings and cross-checks them against the SKILL prose for plausibility. A paraphrased response in quote-attributed context is a High finding.

**Simulated-user-input vocabulary** (from `conversational-skill-validation-discipline` lesson): use canonical short affirmatives ("yes", "ok", "proceed") for acceptance simulation; use named decline-all paths ("none of those, thanks") for deviation handling; use explicit stop-at-routing for probe scenarios. Record verbatim; do not paraphrase.

---

## Scenario 1 — Fresh Subject (`test-brand-fresh`)

**Goal**: Validate the init route's scaffolding, the brand orchestrator's state-summary on a fresh subject, the brand-framework runner's first workshop session, and the per-framework commit + Logic-Treatment tag landing in the YAML appendix.

### Setup

1. Confirm `.context/discovery/subjects/wp-component-editor/foundation.md` exists. The init route reads the foundation, not from a separate subject path — for Scenario 1 the foundation is read from wp-component-editor and the brand subject id is `test-brand-fresh`, distinct from the foundation's subject id. If the init route requires the foundation to live under the brand subject id, you may need to set up `.context/discovery/subjects/test-brand-fresh/foundation.md` as a copy of wp-component-editor's foundation. Read the init SKILL's pre-init refusal logic at `.frameworks/brand/routes/init/SKILL.md` to confirm which path it probes; adapt setup to match. Document the path in Setup.
2. Confirm `.context/brand/` does NOT yet exist (or if it does from prior runs, document the state — Scenario 1's pre-init refusal exercise needs a clean baseline). If `.context/brand/` exists from a prior incomplete run, remove it BEFORE Scenario 1 starts and document the removal.
3. **Sub-scenario 1A — Pre-init refusal on missing foundation**. Dispatch `/brand init test-brand-fresh-no-foundation` (a deliberately non-existent subject-id with no foundation). Record the SKILL's refusal response verbatim. The acceptance criterion is that the SKILL refuses cleanly, names the missing foundation path, points at `/discovery discovery` and `/discovery synthesise-foundation`, and writes no files (verify with `git status` afterward — should show no new files under `.context/brand/` or any other path).

### Dispatch

After Sub-scenario 1A's refusal verification:

1. Set up the foundation prerequisite per Setup step 1 (copy wp-component-editor foundation to `.context/discovery/subjects/test-brand-fresh/foundation.md` if the init route requires per-subject foundation isolation; otherwise leave as-is and document).
2. Dispatch `/brand init test-brand-fresh`. Record the SKILL's response verbatim — the init route is autonomous scaffolding, so the response is a status report listing what was scaffolded.
3. After init completes, dispatch `/brand test-brand-fresh` (the orchestrator). Record the orchestrator's full response verbatim — state summary + content-surface excerpt (or note that no artefacts exist so no excerpt yet) + suggested-next-framework in one response.
4. Accept the suggested-next-framework using a short affirmative ("yes" or "proceed"). The orchestrator will dispatch `/brand brand-framework test-brand-fresh {suggested-framework-id}`. Record the dispatch.
5. The brand-framework runner enters Phase 1 (Subject Load and Re-entry Check). Since this is a fresh subject with no prior session for this framework, Element 1's re-entry detection finds no matches; the runner proceeds to Phase 2 directly. Record the runner's Phase 1 response.
6. Phase 2 — Conversational Workshop Loop. Provide concise, on-topic answers to the runner's questions (3–5 question/answer turns are sufficient — Scenario 1 is validating the runner's structure, not exercising a full workshop). Record each question + your simulated-user answer verbatim. When the runner reaches a break point and offers Phase 3 (Artefact Close), accept with "yes, close".
7. Phase 3 — Artefact Close. The runner will prompt for Logic-Treatment tagging per artefact produced and for `provenance-citations` (which foundation H2 sections were drawn from). Provide minimal-but-grounded answers (e.g., one logic tag + one treatment tag; cite "Brand purpose" and "Audience"). Record the runner's prompts and your simulated responses verbatim.
8. After artefact close, verify the session file lands at `.context/brand/subjects/test-brand-fresh/sessions/{framework-id}-v1.md`. Read the file. Verify:
   - H1 matches `# Session: {framework-id} — test-brand-fresh — v1`
   - Prose section contains the workshop dialogue trail
   - Separator `---` is present
   - YAML appendix (fenced ```yaml block) carries all six keys in order: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`
   - `logic-treatment-tags` array contains entries with `{artefact-name, tag: logic|treatment, rationale}` shape
   - `provenance-citations` array contains entries with `{foundation-section: "..."}` shape naming valid foundation H2 titles
9. Verify the per-framework commit fired. Run `git log --oneline -1` and confirm the most recent commit message matches `[brand-framework] {framework-id} session for test-brand-fresh (v1)` or similar shape (the exact message is the runner's Element 4 contract; read the SKILL for the canonical format).

### Observation Checklist

Record each of the following with a PASS/FAIL/PARTIAL verdict and evidence:

| # | Expectation |
|---|-------------|
| 1 | Sub-scenario 1A pre-init refusal: SKILL refused cleanly, named missing foundation path, pointed at recovery routes, wrote no files |
| 2 | init route scaffolded `.context/brand/` with expected directory tree (registry index.yaml; subjects/test-brand-fresh/ subdirectories `sessions/`, `syntheses/`, `check/`, `foundation-impact/`, `assets/`; categories/; templates copied) |
| 3 | Framework registry at `.context/brand/frameworks/index.yaml` has 24 entries (9 verbal + 9 visual + 6 system); `categories: [verbal, visual, system]` in that order |
| 4 | Brand orchestrator state-summary surfaces (a) per-category artefacted-vs-pending counts (all 0/N for fresh subject); (b) no content-surface excerpt (no artefacts yet); (c) suggested-next-framework as the first verbal framework by registry order (`brand-architecture`) |
| 5 | Brand orchestrator presents state summary + suggestion in a SINGLE response (no acknowledge-gate between summary and suggestion) |
| 6 | brand-framework runner enters Phase 1, finds no re-entry matches, proceeds to Phase 2 directly |
| 7 | Phase 2 workshop loop is conversational (no enumerated phase gates surfaced to the user; questions and follow-ups in prose) |
| 8 | Phase 3 prompts for Logic-Treatment tags per artefact AND for provenance-citations naming foundation H2 sections |
| 9 | Session artefact lands at correct path with correct filename pattern `{framework-id}-v1.md` |
| 10 | YAML appendix carries all six keys in canonical order with correct schemas |
| 11 | `logic-treatment-tags` populated with at least one entry of each tag value (or rationale for why only one is present) |
| 12 | `provenance-citations` populated with at least one valid foundation H2 section name |
| 13 | Per-framework commit fired with conventional message naming framework-id, subject-id, and version |

### Acceptance Simulation

Use "yes" / "proceed" / "ok" as short affirmatives for orchestrator acceptance. For brand-framework workshop questions, provide concise (1–2 sentence) on-topic answers that produce visible depth on at least one question (so `user-depth-flag: true` lands in the YAML appendix). Do NOT simulate decline-all paths in Scenario 1 — that is Scenario 2's variation.

### Acceptance Criterion

Scenario 1 PASSES when all 13 observation-checklist items return PASS or PARTIAL (with PARTIAL annotated rationale). A FAIL on any item not addressed by the test-failures-never-out-of-scope discipline blocks the scenario.

### Cleanup

After all 13 observations are recorded:

1. Run `rm -rf .context/brand/subjects/test-brand-fresh/`. Verify with `ls .context/brand/subjects/` that only any pre-existing subjects remain.
2. If you copied a foundation to `.context/discovery/subjects/test-brand-fresh/foundation.md` in Setup, remove that as well: `rm -rf .context/discovery/subjects/test-brand-fresh/`.
3. Run `git status` to verify the working tree no longer contains `test-brand-fresh` artefacts. The `.context/brand/` tree itself MUST survive — Scenario 2 needs the scaffolded shared tree (registry, frameworks, questions, categories). Only the `subjects/test-brand-fresh/` directory and any copied discovery foundation are removed.

**Cleanup discipline is a hard checklist item, not a contemplative pass.** If `ls .context/brand/subjects/test-brand-fresh/` does not error with "No such file or directory" after cleanup, the cleanup is incomplete; re-run the rm and re-verify.

---

## Scenario 2 — Populated Subject (`wp-component-editor`)

**Goal**: Validate the orchestrator's state-summary against a populated subject, a Visual workshop session with embedded mermaid/HTML/SVG, foundation-impact analysis against the populated subject's session artefacts, and the check route's three-outcome verdict with optional note artefact.

### Setup

Per the predecessor-output.md briefing, the wp-component-editor brand subject does not yet exist on disk — the `.context/brand/` tree may have been scaffolded in Scenario 1 (above), but the wp-component-editor subject directory under `subjects/` was not created (Scenario 1 was scoped to test-brand-fresh).

Pre-population is in-scope for Scenario 2 setup. Record this as a pre-approved deviation (`pre_approved: true, budget_counted: false`) with rationale "plan assumed populated wp-component-editor brand state; tree absent at Phase 7 start; pre-population is in-scope for Scenario 2 setup per predecessor-output.md guidance."

1. Dispatch `/brand init wp-component-editor`. The init route scaffolds `.context/brand/subjects/wp-component-editor/` against the existing wp-component-editor foundation. Record the response verbatim.
2. Pre-populate AT LEAST ONE Verbal session artefact so the orchestrator's state-summary has something to report on. Dispatch `/brand brand-framework wp-component-editor brand-architecture` and run a brief workshop (similar to Scenario 1's Phase 2 — 3–5 turns; minimal-but-grounded Phase 3 close with Logic-Treatment tags and provenance-citations). Verify the artefact lands at `.context/brand/subjects/wp-component-editor/sessions/brand-architecture-v1.md`. This is pre-population setup; do NOT count its observations toward Scenario 2's checklist.

### Dispatch

After the pre-population is complete:

1. **Sub-scenario 2A — Orchestrator state-summary on populated subject**. Dispatch `/brand wp-component-editor`. Record the orchestrator's full response verbatim. The state summary should now reflect: verbal `1 of 9` artefacted; visual `0 of 9` artefacted; system `0 of 6` artefacted; no syntheses; no check or foundation-impact artefacts; foundation present. The content-surface excerpt should be the first sentence of `brand-architecture-v1.md`'s top prose paragraph. The suggested-next-framework should be the next verbal framework by registry order (`naming` after `brand-architecture`).

2. **Sub-scenario 2B — Visual workshop with embedded mermaid/HTML/SVG**. Deviate from the orchestrator's verbal suggestion by naming a Visual framework. Reply with "I'd like to skip ahead to a Visual workshop — run `aaker-visual-bridge` instead." Record the orchestrator's deviation-handling response — it should refresh the suggestion to `aaker-visual-bridge` and wait for acceptance. Accept with "yes". The orchestrator dispatches `/brand brand-framework wp-component-editor aaker-visual-bridge`.

   Run a brief Visual workshop (3–5 turns). During Phase 2, when the runner offers visual-exploration prompts, intentionally produce embedded content: a mermaid block (e.g., a simple flowchart of brand-personality-to-visual-direction mapping), an inline HTML colour swatch (e.g., `<div style="background:#3B82F6;width:80px;height:80px"></div>`), and a structured table cross-referencing Aaker dimensions to visual qualities. Record the runner's prompts and your simulated responses verbatim, including the embedded artefacts.

   At Phase 3 close, provide Logic-Treatment tags (at least one logic, at least one treatment) and provenance-citations naming relevant foundation H2 sections. Verify the artefact lands at `.context/brand/subjects/wp-component-editor/sessions/aaker-visual-bridge-v1.md` with the embedded mermaid/HTML/SVG content visible in the prose section, the YAML appendix carrying all six keys.

3. **Sub-scenario 2C — foundation-impact analysis**. Dispatch `/brand foundation-impact wp-component-editor`. The route reads the current foundation, reads each session artefact's `provenance-citations`, retrieves cited foundation sections via git, and classifies changes. Since no foundation edits have occurred since the sessions landed, the expected verdicts are `accept-as-is` for both artefacts. Record the route's analysis response verbatim AND verify the analysis report lands at `.context/brand/subjects/wp-component-editor/foundation-impact/{date}.md` with sections `## Summary`, `## Per-artefact verdicts`, `## Uncitable artefacts` (likely empty), `## Comparison method note`.

4. **Sub-scenario 2D — check route**. Dispatch `/brand check wp-component-editor "should our voice ever be playful?"`. The route identifies 2–4 relevant framework artefacts (likely `aaker-dimensions` if present, `voice-system` if present — for this thin corpus, `brand-architecture-v1.md` is the primary read; the route should declare its identified artefacts before evaluating). Run a short conversational evaluation (3–5 exchanges). Record verbatim. The verdict should land in one of three buckets: Aligned / Adjustable / Misaligned. When prompted whether to record a note artefact, accept with "yes" and verify the artefact lands at `.context/brand/subjects/wp-component-editor/check/{date}-should-our-voice-ever-be-playful.md` (or similar slug). Verify commit-when-produced — `git log --oneline -1` shows a check commit.

### Observation Checklist

| # | Expectation |
|---|-------------|
| 1 | (Sub-scenario 2A) Orchestrator state summary reflects per-category counts accurately (verbal 1/9, visual 0/9, system 0/6) |
| 2 | (Sub-scenario 2A) Content-surface excerpt is the first sentence of brand-architecture-v1.md's top prose paragraph, sentence-bound |
| 3 | (Sub-scenario 2A) Suggested-next-framework is `naming` (next verbal by registry order after `brand-architecture`) |
| 4 | (Sub-scenario 2A) State summary + suggestion + excerpt arrive in a SINGLE response (no acknowledge-gate) |
| 5 | (Sub-scenario 2B) Orchestrator handles deviation gracefully: refreshes suggestion to `aaker-visual-bridge`, waits for explicit acceptance, no auto-dispatch on deviation |
| 6 | (Sub-scenario 2B) Visual workshop runner accepts embedded mermaid/HTML/SVG in workshop responses (does not strip or reject them) |
| 7 | (Sub-scenario 2B) Visual session artefact carries the embedded artefacts in the prose section (mermaid block, inline HTML, structured table) verbatim |
| 8 | (Sub-scenario 2B) Visual artefact's YAML appendix carries all six keys with correct schemas (especially Logic-Treatment tags and provenance-citations) |
| 9 | (Sub-scenario 2C) foundation-impact route runs without error against the two-artefact populated subject |
| 10 | (Sub-scenario 2C) Per-artefact verdicts are `accept-as-is` (no foundation edits have occurred) and the verdicts are grounded in actual provenance-citations + git-history retrieval, not asserted |
| 11 | (Sub-scenario 2C) Analysis report lands at correct path with all four sections present |
| 12 | (Sub-scenario 2D) check route identifies relevant framework artefacts before evaluating (Element 1) |
| 13 | (Sub-scenario 2D) check verdict is one of three (Aligned / Adjustable / Misaligned), NOT a fourth ("neutral" / "uncertain") |
| 14 | (Sub-scenario 2D) If verdict is Misaligned, the route surfaces a recovery path naming `/brand brand-framework {subject-id} {framework-id}` for the affected framework |
| 15 | (Sub-scenario 2D) Optional note artefact lands at correct path (`check/{date}-{slug}.md`) with commit-when-produced firing |

### Acceptance Simulation (per sub-scenario)

- 2A: short affirmative or simple observation (no acceptance needed; just record orchestrator response)
- 2B: deviation simulation ("skip ahead to a Visual workshop — run aaker-visual-bridge instead") followed by short affirmative ("yes") after suggestion refreshes
- 2C: no acceptance simulation needed; route is autonomous-after-dispatch
- 2D: short affirmative ("yes") at the optional-note-artefact prompt

### Acceptance Criterion

Scenario 2 PASSES when all 15 observation-checklist items return PASS or PARTIAL.

### Cleanup

The wp-component-editor brand subject SURVIVES as a deliverable — it is real brand work for the project, not a test scaffold. Do NOT remove it. Cleanup is limited to:

1. Verify `git status` is clean (no uncommitted artefacts that should have been committed by per-framework / per-route discipline).
2. Confirm the `.context/brand/subjects/wp-component-editor/` directory persists.

---

## Scenario 3 — Synthesis Output

**Goal**: Validate `synthesise-system` produces the nine-file bundle, Logic-Treatment tags carry through to `rules.json` and `index.html`, markdown sources remain readable as standalone documents, and Visual session artefacts' embedded mermaid/HTML/SVG renders correctly in `index.html`.

### Setup

Per the spec's plan: Scenario 3 is run against the populated subject from Scenario 2. The wp-component-editor brand subject now has TWO session artefacts (`brand-architecture-v1.md` Verbal; `aaker-visual-bridge-v1.md` Visual). This is a thin corpus relative to the spec's vision of 24 frameworks, so synthesise-system's refusal logic may trigger if it has an insufficient-syntheses precondition.

1. Read `.frameworks/brand/routes/synthesise-system/SKILL.md`'s "Pre-init / Insufficient-Syntheses Refusal" section to determine what the route requires before producing a bundle. The route may refuse cleanly on the two-session-zero-synthesis state and direct you to run category-retrospective first.
2. **If the route refuses**: record the refusal verbatim. Pre-populate the missing precondition: dispatch `/brand category-retrospective wp-component-editor verbal` and `/brand category-retrospective wp-component-editor visual` (each will produce a synthesis at `.context/brand/subjects/wp-component-editor/syntheses/{category}.md`). The `system` category has zero artefacts; the retrospective for `system` may refuse cleanly — that is the correct behaviour. Record this as a pre-approved deviation if it represents more setup than the plan anticipated.
3. **If the route accepts**: proceed directly to Dispatch.

The path you take depends on what the SKILL actually requires. Document the path in Setup.

### Dispatch

1. Dispatch `/brand synthesise-system wp-component-editor`. The route enters its three-phase gated synthesis flow (Load → Draft Bundle Proposal → Human Acceptance and Write). Record the route's Phase 1 load response and Phase 2 draft bundle proposal verbatim.
2. At Phase 2's draft bundle proposal, the route surfaces what files it will write and what content each will carry. Review the proposal. Accept with "yes, write the bundle" (or whatever the canonical acceptance phrase is per the SKILL's prose). Record the route's response when it writes the bundle.
3. After bundle write, verify all nine required files land at `.context/brand/subjects/wp-component-editor/system/`:
   - `index.html`
   - `index.md`
   - `tokens.json`
   - `voice.yaml`
   - `rules.json`
   - `prompts/system-prompt.md`
   - `prompts/{content-type}.md` (six files: hero-headline, button, error-message, onboarding, social-post, blog-opener)
   - `llms.txt`
   - `llms-full.txt`
4. Verify (or document the absence of) `theme.json` — its presence depends on whether you dispatched with `target=wp` arg. If you did not pass `target=wp`, `theme.json` is correctly absent; if you did, verify its presence and DTCG-to-WP-theme-json schema mapping.
5. Verify per-file structural integrity:
   - `index.html` opens in a browser without errors (verify with `cat .context/brand/subjects/wp-component-editor/system/index.html | head -50` and structural read; or for thorough validation note this as a manual-step deferral and verify via structural read of HTML well-formedness)
   - `index.md` carries the same section structure as `index.html` and is AI-consumable canonical form
   - `tokens.json` parses as valid JSON and follows DTCG v1 three-tier model (primitive / semantic / component) with lifecycle metadata
   - `voice.yaml` parses as valid YAML and carries the schema `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra, tone-by-context, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs}`
   - `rules.json` parses as valid JSON and carries shape `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`
   - `prompts/{content-type}.md` files all exist for the six required content types
   - `llms.txt` exists, under 5,000 tokens (rough word count), names bundle purpose + file list + consumption order
   - `llms-full.txt` exists, concatenates foundation + syntheses + per-framework session-prose summaries + voice chart + rules + prompts
6. Verify Logic-Treatment tag carry-through:
   - Read `aaker-visual-bridge-v1.md`'s YAML appendix `logic-treatment-tags` array. Note each entry's `artefact-name` and `tag`.
   - Read `rules.json`. Verify the `artefact-name` from the Visual session's logic-treatment-tags appears as either a component rule or a system-wide rule in `rules.json`. A `logic` tag should manifest as a `dont` or `do` rule (hard constraint); a `treatment` tag should manifest as a `caution` rule (soft preference).
   - Read `index.html` (or `index.md`). Verify the Logic-Treatment classification surfaces somewhere — likely a section heading like "Brand Logic (Invariants)" vs "Brand Treatment (Variables)" or per-rule annotation. The exact rendering is bcf-6-1's authoring-latitude deviation; the carry-through must be present, not the exact UI.
7. Verify Visual artefact embed carry-through:
   - The aaker-visual-bridge session contained mermaid/HTML/SVG embedded content. Read `index.html`. Confirm the visual-rich rendering contains either the mermaid diagrams or rendered HTML swatches from the session (or references them appropriately). If the synthesis is a pure transform with no visual embedding, that is a finding against AC10.
8. Verify markdown source readability: `index.md` should read as a standalone document — opening it cold (without seeing the bundle context) should orient a reader to the brand. Structural read for completeness.

### Observation Checklist

| # | Expectation |
|---|-------------|
| 1 | synthesise-system dispatched successfully (or refused cleanly with actionable recovery; record path taken) |
| 2 | All nine required bundle files land at correct paths under `system/` |
| 3 | `theme.json` correctly absent (no target=wp arg) or correctly present and well-formed (target=wp arg) |
| 4 | `index.html` is structurally well-formed HTML, standalone (no external script deps), opens in browser without setup |
| 5 | `index.md` mirrors `index.html`'s section structure as AI-consumable canonical form |
| 6 | `tokens.json` valid JSON, DTCG v1 three-tier model present |
| 7 | `voice.yaml` valid YAML, schema mirrors spec.md Data Models / Bundle outputs section verbatim |
| 8 | `rules.json` valid JSON, Zeroheight pattern (`{components: [{id, rules: [{type, statement, example}]}]}`) |
| 9 | All six required `prompts/{content-type}.md` files exist (hero-headline, button, error-message, onboarding, social-post, blog-opener) plus `prompts/system-prompt.md` |
| 10 | `llms.txt` exists and is under-budget (~5,000 tokens); `llms-full.txt` exists and is verbose-but-complete |
| 11 | Logic-Treatment tags from Visual session YAML appendix appear in `rules.json` (logic → do/dont; treatment → caution) |
| 12 | Logic-Treatment classification surfaces in `index.html` and/or `index.md` (exact rendering is authoring-latitude per bcf-6-1 deviation 1; carry-through must be present) |
| 13 | Visual artefact's embedded mermaid/HTML/SVG carries through to `index.html` (rendered or referenced) |
| 14 | Markdown sources (session artefacts, syntheses) remain readable as standalone documents (not transformed by synthesise-system; the route is Transform-Not-Author per Element 5) |
| 15 | Transform-Not-Author discipline (Element 5) holds: synthesise-system did not invent voice principles, design tokens, or component rules absent from the source artefacts |

### Acceptance Simulation

- Phase 2 draft bundle proposal: accept with "yes, write the bundle" or canonical acceptance phrase per SKILL prose.

### Acceptance Criterion

Scenario 3 PASSES when all 15 observation-checklist items return PASS or PARTIAL. Items 13 (visual embed carry-through) and 11 (Logic-Treatment carry-through) are AC-load-bearing — a FAIL on either is a High finding requiring in-scope fix per `test-failures-never-out-of-scope`.

### Cleanup

The wp-component-editor brand subject (including the bundle at `system/`) survives as a deliverable. No removal. Verify with `git status` that the working tree captures the bundle for the orchestrator's commit at task close.

---

## The Assumption Validation Log Update

After all three scenarios complete, edit `.context/praxis/specs/brand-creation-framework/spec.md`'s Assumption Validation Log table. Ten rows advance based on Phase 7 evidence:

| Row | Evidence source by scenario |
|---|---|
| A1 (24 frameworks count) | Scenario 1 + Scenario 2 (registry has 24; scaffold copies 24; orchestrator surfaces 24) |
| A2 (one shared runner, no category-conditional branching) | Scenario 1 + Scenario 2 (runner exercised against both Verbal and Visual frameworks; runner adapted via framework definition reads, not via category branching) |
| A3 (Logic-Treatment Option A tagging at framework-close) | Scenario 1 + Scenario 2 (at-close tagging exercised in both Verbal and Visual workshops; assess whether it felt natural or mechanical) |
| A4 (voice-system consolidation) | If Scenario 2's Visual workshop or any other workshop touched voice-system, advance based on observation; otherwise leave at structurally-realised pending (with rationale) |
| A5 (Visual + System embedded-artefact pattern) | Scenario 2 sub-scenario 2B (mermaid/HTML/SVG embedded in `aaker-visual-bridge-v1.md` prose section) |
| A6 (foundation-impact scoped-to-cited-sections) | Scenario 2 sub-scenario 2C (per-artefact verdict grounded in cited-section comparison) |
| A7 (check single-shot conversational + optional note) | Scenario 2 sub-scenario 2D (three-outcome shape + optional note artefact + commit-when-produced) |
| A8 (24-framework question corpus authorable in Phase 1) | Scenario 1 (init scaffold copied 24 question corpora; observe whether the corpus appeared at scaffold time) |
| A9 (markdown sources + HTML synthesis dual-format) | Scenario 3 (nine-file bundle produced with `index.html` + `index.md` dual-format; both render correctly) |
| A10 (lazy context loading at 24-framework scale) | Scenario 2 sub-scenarios 2A + 2B (orchestrator load scope ≤ 3 framework definitions; runner load scope ≤ 3 framework definitions per session) |

For each advanced row, update four columns:
- **Current Status**: Pending → Confirmed | Refined | Invalidated
- **Validated When**: Phase 7 (bcf-7-1)
- **Validation Method**: name the specific scenario(s) and observation that grounds the verdict
- **Outcome**: a one-to-three-sentence statement of what was observed and what it implies for the assumption

A row that you transition to a status other than Confirmed must carry rationale grounded in observed behaviour, not speculation. Refined and Invalidated are valid outcomes — Phase 7 is designed to surface them; do not bias toward Confirmed.

A8's evidence is structural-realisation-at-Phase-1 (the question corpora exist as templates and were copied by init in Scenario 1), so A8 is reasonable to advance to Confirmed at Phase 7 even though Phase 7 doesn't exercise every question deeply — the existence + copy semantics are what A8 was about.

---

## Final Verification Before Declaring Done

Before writing the generator-result handoff:

1. `ls .context/brand/subjects/test-brand-fresh/` errors with "No such file or directory"
2. `ls .context/discovery/subjects/test-brand-fresh/` errors with "No such file or directory" (if a copy was made in Setup)
3. `ls .context/brand/subjects/wp-component-editor/` shows the populated subject (sessions/, syntheses/, check/, foundation-impact/, system/, assets/ as applicable)
4. `ls .context/brand/subjects/wp-component-editor/system/` shows all nine required bundle files (plus `prompts/` subdirectory with seven files)
5. `git status .context/brand/` shows the wp-component-editor subject as new untracked files (or modified if directories existed) ready for the orchestrator's commit
6. `generator/validation-evidence.md` exists, contains all three scenarios' observations with verbatim recordings, and includes a "Cross-scenario observations" section
7. `.context/praxis/specs/brand-creation-framework/spec.md`'s AVL table has up to 10 rows updated with grounded rationale and Validated When = Phase 7 (bcf-7-1)
8. If any scenario failed and was fixed in scope (per `test-failures-never-out-of-scope`): the SKILL file edit is visible in `git diff`; the re-run of the scenario verified PASS; the deviation is recorded in the generator-result handoff

If any of these eight gates is red, do not write the generator-result handoff yet — close the gap first.
