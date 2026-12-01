# Code Review: brand-creation-framework - Phase 1: Bootstrap infrastructure

## Summary

Phase 1 establishes the brand framework's dispatch infrastructure across three implementation tasks. `bcf-1-1` authored the `/brand` dispatch SKILL (`.claude/skills/brand/SKILL.md`), the route catalogue (`.frameworks/brand/routes.md`), the README (`.frameworks/brand/docs/README.md`), and a byte-identical copy of discovery's communication-style reference. `bcf-1-2` authored the three workshop category templates (`verbal.md`, `visual.md`, `system.md`) under `.frameworks/brand/templates/categories/`. `bcf-1-3` authored the init route SKILL (`.frameworks/brand/routes/init/SKILL.md`) — a 756-line document with five H2 steps, eight inline scaffold files, three recursive copy operations, foundation-refusal as Step 1, and a verification table.

The phase's load-bearing disciplines all held: the framework registry in bcf-1-3's File 1 enumerates the same 24 framework ids that bcf-1-2's three category templates collectively name (9 verbal + 9 visual + 6 system); the cross-source schema parity at File 2 anchors all six session-appendix keys (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`) to the spec's Data Models / Session artefact section with a pin sentence; the foundation-refusal Step 1 ordering precedes the idempotence-check Step 2 at line 18 vs line 56; the communication-style reference is byte-identical to discovery's source. All three implementation tasks passed iter-1 with zero deviations and zero findings from the evaluator.

After Phase 1 close: `/brand` returns the route catalogue, `/brand init {subject-id}` is dispatchable through the resolved route file, and the init route scaffolds a fresh `.context/brand/` tree (refusing if the discovery foundation is absent). The remaining seven routes are listed in the catalogue but their SKILL files are scheduled for Phases 2 through 6.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .claude/skills/brand/SKILL.md | +35/-0 | PASS |
| .frameworks/brand/routes.md | +51/-0 | PASS |
| .frameworks/brand/docs/README.md | +7/-0 | PASS |
| .frameworks/brand/references/communication-style.md | +12/-0 | PASS |
| .frameworks/brand/templates/categories/verbal.md | +9/-0 | PASS |
| .frameworks/brand/templates/categories/visual.md | +9/-0 | PASS |
| .frameworks/brand/templates/categories/system.md | +9/-0 | PASS |
| .frameworks/brand/routes/init/SKILL.md | +756/-0 | PASS |

Total: +888 / -0 across 8 new files. No file modifications. No source code touched.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverables |
| Lint | N/A | markdown-only deliverables |
| Tests | N/A | markdown-only deliverables |
| Build | N/A | markdown-only deliverables |

Per the spec's Testing Strategy (Phase 7 carries the load-bearing main-thread conversational behavioural validation), Phase 1 has no runtime code surfaces. No standing project validation gates were red at HEAD before this phase began, and none became red as a result of this phase (no source files touched).

## What's Good

The phase's faithful mirroring of discovery's shapes is consistently strong: the dispatch SKILL's three H2 sections (`## Dispatch`, `## Empty Arg`, `## Unknown Route`) match discovery's exactly; the init SKILL's five-step spine and eight inline `### File N of 8` headers and three recursive `cp -r` operations match the discovery init pattern with the documented brand-specific extensions (foundation refusal as Step 1; three copy targets — categories + frameworks + questions — instead of discovery's two); the category templates' two-section spine (`## Character` + `## Default ordering`) at 9 lines per file matches discovery's `identity.md` / `positioning.md` / `audience.md` / `messaging.md` byte-for-byte in shape.

The cross-source schema parity discipline at File 2 is the clearest single application of the `cross-source-schema-parity` lesson the codebase has seen. The pin sentence ("This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding.") is present verbatim, and analogous pin sentences anchor File 5 (Question corpus) and File 7 (Framework definition) to their respective spec sections. All six session-appendix keys verified present in both `SKILL.md` and `spec.md` via `rg -cF`. This is the three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep + generator pre-publish self-check) realised cleanly.

The conversational-vs-autonomous lesson reads honestly in `routes.md`: the catalogue distinguishes the conversational routes (orchestrator, per-framework runner, retrospective, review-questions, check, foundation-impact) from the mechanical ones (`init` named as "a deterministic file-producing route"; `synthesise-system` as "a mechanical route"). No false uniformity is asserted across the catalogue.

The 24-framework registry's category groupings in the init SKILL's File 1 match the spec's Requirements section exactly (9 verbal + 9 visual + 6 system, in the same order), and `total_frameworks: 24` is present at two locations (the inline YAML and the verification table row), making the count auditable from two angles.

Scope containment is clean across all three tasks: only the eight new files (plus the task-folder bookkeeping under `tasks/bcf-1-*/handoffs/`) appear in `git status`. No source code modifications, no out-of-tree edits, no spec edits, no plan edits.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `routes.md` Status paragraph names obsolete phase numbers for downstream route authorship.**

The Status paragraph (line 9 of `.frameworks/brand/routes.md`) names "Phase 2 authors the `brand` orchestrator; Phase 3 authors `brand-framework`; Phase 4 authors `category-retrospective` and `review-questions`; Phase 5 authors `synthesise-system`, `check`, and `foundation-impact`." This mapping does not match `tasks/index.yaml`'s actual phase structure: bcf-1-1's task-creation-result and the project plan both confirm Phases 2 through 4 author the framework definitions and question corpora (Verbal, Visual, System), Phase 5 authors the workshop machinery (orchestrator + runner + retrospective + review-questions), and Phase 6 authors the synthesis + ad-hoc routes (`synthesise-system`, `check`, `foundation-impact`). The `routes.md` Status paragraph names a different phase-to-route mapping.

This is a Low because the paragraph is informational reference content; users reading the catalogue rely on the H3 entries for route discovery, not the Status paragraph's phase plan. No dispatch behaviour depends on it. The remediation is a one-paragraph rewrite to align with the project plan's actual phase structure — appropriate to fold into a downstream bcf-6-review or bcf-review-full sweep, or pick up as a quick correction during Phase 2 task creation.

This finding was flagged as a forward-debt risk in bcf-1-1's task-creation-result ("Status paragraph going stale"); the risk has surfaced exactly as predicted, but is well-bounded.

### Process Observations

#### Common Friction Points

The single recurring friction across the phase is **`project-plan.md` exceeding the 25,000-token Read limit**. bcf-1-1's generator reflection reports this once; bcf-1-3's generator reflection reports it once. In both cases the agent recovered via `offset`/`limit` parameters and read the relevant Phase 1 section (the first ~150 lines contained the target content), so the friction added a single failed-read round-trip per task. No iteration cost beyond that.

bcf-1-3's evaluator reflection reports a separate friction: **`rg` via Bash with pipe-separated alternation patterns** returned no output for content that was demonstrably present in the file (verified via direct Read and via the Grep tool). The evaluator switched to the Grep tool for alternation searches. Four such Bash-call failures occurred before the workaround was adopted. The friction was diagnosed and routed around without surfacing as a finding against the deliverable.

No other friction patterns recur across two or more tasks.

#### Effective Patterns

The **static `context-references.md` briefing file** was load-bearing for all three tasks. Each generator reflection confirms it: bcf-1-1 names the four-file discovery reading list, anchor facts, and per-file structural contract delivered via the briefing; bcf-1-2 names the per-category framework ordering and the predecessor-output reference (bcf-1-1 created the categories directory) delivered via the briefing; bcf-1-3 names the eight-inline-file content contracts, the cross-source schema parity discipline with verbatim spec keys named, and the predecessor runtime-reads (bcf-1-1 + bcf-1-2) delivered via the briefing. In all three cases the generator's first action was to read the briefing, then read the named live files in parallel; no predecessor-search loops occurred.

The **per-deliverable verbatim grep sweeps at generator pre-publish** consistently pre-empted iterate rounds. bcf-1-1 ran nine `rg`/`ls` self-checks (six H2 hits, eight H3 hits, eight trigger-phrase hits, three boundary-block hits, byte-identity diff); bcf-1-2 ran framework-ID greps for all 24 ids before publishing; bcf-1-3 ran eleven `rg`/`ls` self-checks including the cross-source schema parity paired greps (one against the SKILL, one against the spec, for each of six keys). The evaluator's Phase S sub-checks mirrored these greps. The double-layer defence caught any drift deterministically; iter-1 passed in all three tasks.

The **two-source-grep pattern for cross-source schema parity** (one grep against the SKILL, one against the spec, for each anchored key) is a clean realisation of the `cross-source-schema-parity` lesson's evaluator confirmatory grep sub-discipline. bcf-1-3's pre-publish verification confirmed all six top-level keys and four nested subfields appeared in both sources; the evaluator's S9 mirrored the same paired-grep at evaluation time.

#### Prompt Improvement Recommendations

**Recommendation 1: Add an "approximate token count" hint to `context-references.md` for tasks that read `project-plan.md`.** Both bcf-1-1's and bcf-1-3's generator reflections name `project-plan.md` exceeding the 25,000-token Read limit as the only friction pattern. bcf-1-1's reflection suggestion: "the context-references briefing could note its approximate token count so the generator knows to use offset+limit from the start rather than hitting the read limit first." bcf-1-3's reflection sharpens the same point: "Adding a note to the context-references.md that the relevant bcf-1-3 section of project-plan.md is in the first ~150 lines would prevent the failed-read + retry pattern for future tasks reading this file." Both are correct; the Phase 1 section sits in the first ~200 lines of the plan, so an offset:0 + limit:200 hint resolves the friction at the briefing layer. Light-touch change, recurring friction pattern across two tasks.

**Recommendation 2: Note the Bash-`rg`-with-alternation-pattern caveat in the evaluator prompt.** bcf-1-3's evaluator reflection reports four Bash-`rg` calls with pipe-separated alternation patterns returning empty output for content that was present (subsequently verified via direct Read and via the Grep tool). The evaluator-prompt could note that for alternation-pattern searches the Grep tool is more reliable in this environment, reserving Bash `rg` for anchored / `-F` literal patterns. This is a one-line note in the evaluator's Phase S preface; the reflection's suggestion text captures the right framing.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**bcf-1-1 — `conversational-vs-autonomous` + `deterministic-dispatch-vs-dynamic-execution`**

*Prescribed*: Both lessons. The first is anchored in the catalogue's per-route character labelling; the second is anchored in the dispatch SKILL's mechanical boundary.

*Self-reported*: bcf-1-1's generator handoff names both lessons in its "Lessons applied" section with deliverable-level evidence: the six conversational routes are labelled accordingly, the two mechanical ones (`init`, `synthesise-system`) are labelled accordingly; the three-bullet boundary block is embedded verbatim after the five-step Dispatch flow.

*Code evidence*: Confirmed by direct read. `.frameworks/brand/routes.md` entries explicitly label each route's character ("This is a conversational route…" / "This is a deterministic file-producing route" / "This is a mechanical route…"). `.claude/skills/brand/SKILL.md` carries the three-bullet boundary block at lines 16–18 verbatim ("Do not preload additional context." / "Do not summarise the route file." / "Do not insert clarifying questions between dispatch and route execution."). The dispatch flow itself is five numbered steps with no inference, no clarifying questions, no AI-judgement layer. Both lessons are applied without drift.

**bcf-1-2 — empty array**

*Prescribed*: No lessons. The task is static reference content; no lesson was prescribed.

*Self-reported*: The generator handoff names the empty-array state explicitly per the enumeration discipline.

*Code evidence*: N/A. No lesson application to verify.

**bcf-1-3 — `conversational-vs-autonomous` + `cross-source-schema-parity`**

*Prescribed*: Both lessons. The first is anchored in the init SKILL's deterministic-scaffolding prose (no conversational surfaces); the second is anchored at File 2 (session-template) with the spec's Data Models / Session artefact section as the parity peer.

*Self-reported*: bcf-1-3's generator handoff names both lessons with deliverable-level evidence: the init SKILL contains no "ask the user" / "if the user wants X" surfaces; the only user-facing prose is the two refusal messages (Step 1, Step 2) and the success report (Step 5); File 2's six top-level keys and four nested subfields match the spec's Data Models / Session artefact section, with a pin sentence anchoring the schema, and analogous pin sentences anchor File 5 (Question corpus) and File 7 (Framework definition).

*Code evidence*: Confirmed by direct read and by Appendix C's paired-grep results below. Step 1 of the SKILL is foundation refusal; Step 5 is the success report; the SKILL body carries no "if the user…" or "ask the user…" surfaces. The cross-source schema parity for six session-appendix keys is verified in both `.frameworks/brand/routes/init/SKILL.md` and `.context/praxis/specs/brand-creation-framework/spec.md` at one hit each (Appendix C). Three pin sentences are present, each anchoring a distinct File to its spec peer (Session artefact / Question corpus / Framework definition). Both lessons are applied without drift.

### Suggested Actions

**No new lessons recommended.**

Phase 1 applied four lessons across three implementation tasks and produced clean iter-1 passes in all three. No previously-uncodified pattern emerged that the existing lesson set does not cover. Two existing lessons saw fresh applications that reinforce their current weight:

- `cross-source-schema-parity` (weight 5, fundamental) — bcf-1-3 demonstrated the discipline cleanly at N=2 sources (SKILL + spec) for six keys + four nested subfields, with the pin-sentence anchor pattern realised verbatim. This is a clean precedent application; no weight change warranted (already at fundamental). No sub-discipline emerged that the existing summary does not already capture.
- `deterministic-dispatch-vs-dynamic-execution` (weight 3, established) — bcf-1-1's three-bullet boundary block is the fourth recorded verbatim application of the discipline (praxis dispatch SKILL, discovery dispatch SKILL, discovery v2 closure, brand dispatch SKILL). No weight change warranted; the pattern has been stable since codification.

The phase's most consequential structural rule — foundation-refusal ordering before idempotence-check — is documented at three layers (project plan Gotchas; task-creation-result Step 4 / Required Structure; evaluator S5 line-number verification). The triple-layer defence held cleanly; no lesson is needed because the discipline is already captured at the spec/task level rather than as a cross-spec pattern. Promoting to a lesson would over-generalise.

A potential candidate that does NOT meet the bar: "static `context-references.md` briefing pre-empts predecessor-search loops in multi-task phases authoring framework infrastructure." Phase 1 confirms this pattern works (three tasks, zero predecessor-search loops). However, the pattern is already implicit in the `skill-implementation.md` and `general.md` generator templates and codified in the manifest customisations ("generator/context-references.md provides…"). Promoting to a lesson would duplicate existing template-level guidance.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**bcf-1-1 — dispatch SKILL + routes catalogue + README + communication-style**

*Prompt effectiveness*: The generator's iter-1 pass and the evaluator's clean S1–S11 + P1–P5 + Q1–Q8 verdicts confirm the prompt produced what the task-creation reasoning intended. The static `context-references.md` briefing was load-bearing — the generator reflection confirms all four Write calls succeeded first try because "the file paths were clear from the prompt" and the discovery reading list was opened deterministically.

*Prompt issues*: None traced to the prompt; the one friction pattern (`project-plan.md` exceeding the Read limit) is a tool-level issue, not a prompt issue. Recommendation 1 in Process Observations addresses it.

*Template catalogue usage*: `skill-implementation.md` was the correct generator template. The dispatch SKILL is mechanical infrastructure with frontmatter / H2 spine / boundary-block discipline; `skill-implementation.md`'s self-containment verification and per-deliverable grep self-check fit the surface exactly. `prompt-markdown-only.md` was the correct evaluator variant — `validations: []` is appropriate for markdown deliverables and the markdown-only variant's Phase S structural sub-checks handle the verification surface.

*Validations accuracy*: `validations: []` is correct. The four deliverables are markdown / YAML-frontmatter files with no runtime code; no command in `.context/praxis/config/commands.json` applies. Phase S's eleven structural sub-checks deterministically verify the deliverable shape; no evaluator-phase gap surfaced that a different validation command would have caught.

**bcf-1-2 — three category template files**

*Prompt effectiveness*: Generator iter-1 pass with zero deviations and zero evaluator findings. The Step 1 sharpening from review-fix (explicit `ls .frameworks/discovery/templates/categories/` instruction) was load-bearing — the generator opened the four discovery references in a single parallel batch, recognised the shape, and authored the three brand templates against it without iteration.

*Prompt issues*: None. The generator reflection reports zero `tool_friction` entries; all clean runs.

*Template catalogue usage*: `general.md` was the correct generator template for static markdown reference files. `skill-implementation.md` would have imported irrelevant skill-authoring conventions (frontmatter, dispatch-flow boundaries) that do not apply to category templates. The author's selection-guidance reasoning was confirmed correct by the execution outcome.

*Validations accuracy*: `validations: []` is correct. The Phase S5 verbatim framework-ID grep sweep across all 24 ids is the load-bearing structural check; no command-line validation would substitute for it.

**bcf-1-3 — init route SKILL**

*Prompt effectiveness*: Generator iter-1 pass on a 756-line deliverable with substantial inline content. The prompt's three load-bearing success criteria (mirror discovery's init shape, foundation refusal as Step 1, byte-for-byte cross-source schema parity at File 2) were all met without iteration. The static context briefing's verbatim-quote of the spec's six session-appendix keys pre-empted the cross-source drift risk.

*Prompt issues*: None traced to the prompt. The `project-plan.md` token-limit friction is a tool-level issue (see Recommendation 1).

*Template catalogue usage*: `skill-implementation.md` was the correct generator template for the init SKILL — substantial inline scaffold content, frontmatter discipline, five-step phased structure, per-deliverable grep self-check at pre-publish all fit the template. `prompt-markdown-only.md` was correct as the evaluator variant — extended with thirteen Phase S sub-checks tuned to the init surface, including the load-bearing S5 foundation-refusal ordering, S8 24-framework verbatim sweep, and S9 cross-source schema parity paired-grep across six keys.

*Validations accuracy*: `validations: []` is correct. The cross-source schema parity grep (S9) and the foundation-refusal-ordering line-number check (S5) are the load-bearing structural verifications; no command-line validation would substitute for either.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| bcf-1-1 | templates/base/standard-pipeline.yaml | 6 | markdown-only evaluator variant; Phase Po default-skip; Phase S extended with eleven per-file structural sub-checks; Phase P parity against discovery; two lessons embedded in generator prompt; `context-references.md` briefing file added |
| bcf-1-2 | templates/base/standard-pipeline.yaml | 6 | markdown-only evaluator variant; Phase Po default-skip; Phase S extended with per-file structural sub-checks; Phase P parity against discovery's four category templates; Phase Q includes verbatim default-ordering content verification; predecessor-output runtime-read of bcf-1-1 prescribed |
| bcf-1-3 | templates/base/standard-pipeline.yaml | 6 | markdown-only evaluator variant; Phase Po default-skip; Phase S extended with thirteen init-route-specific sub-checks (including S5 foundation-refusal ordering and S9 cross-source schema parity); Phase P parity against discovery's init SKILL; Phase Q cross-source schema parity sub-check; two lessons embedded; `context-references.md` briefing carries spec-quote anchors |
| bcf-1-review | templates/base/review-pipeline.yaml | 4 | three-section spine + four-appendix structure (A: Dispatch Surface Conformance; B: Category Templates + Init Registry Cross-Consistency; C: Cross-Source Schema Parity Verification; D: Acceptance Criteria Closure); human-decision unchanged from template; review-fix unchanged; documentation captures Phase 1 closure |

All four manifests use the standard base pipeline (review-pipeline.yaml for the review task). Customisations are uniformly oriented around the markdown-only evaluator variant with Phase S extended per deliverable surface; no manifest reaches for a non-standard base.

### Pattern Observations

The three implementation tasks adapted `prompt-markdown-only.md` in similar ways — each extends Phase S with per-deliverable structural sub-checks tuned to the surface (file presence, frontmatter shape, H2 / H3 spine, verbatim greps against verbatim spec content) and each skips Phase Po with the codified default-skip rationale. The codification has now seen eighteen, nineteen, and twenty consecutive precedents (per the manifests' own self-counts). The pattern is structurally settled; no further refinement candidate.

The per-deliverable verbatim grep sweeps at generator pre-publish across all three implementation tasks suggest a template-level pattern that is **already captured** in `skill-implementation.md`'s pre-publish verification discipline. bcf-1-2 used `general.md` which has a thinner pre-publish discipline, but the task-creation-result reasoned the load-bearing S5 verbatim sweep at the evaluator into the manifest customisations. The pattern is consistently realised across the three tasks; no template gap surfaced.

The cross-source schema parity discipline at bcf-1-3 benefited from explicit template-level support that **does not yet exist** at the template level. The discipline's three-layer defence (prompt directive + static-context briefing + evaluator confirmatory grep) was authored bespoke in bcf-1-3's manifest customisations and `context-references.md` briefing. Two more cross-source schema parity applications are scheduled in Phase 5 (bcf-5-2's runner writes the schema; bcf-5-3's category-retrospective reads it) and one in Phase 6 (bcf-6-3 foundation-impact compares against citations). If the same bespoke shape recurs in all four upcoming tasks, the template should absorb it; see Recommendation 1 below.

The static `context-references.md` briefing pattern was load-bearing in all three implementation tasks. The base-pipeline customisation note ("generator/context-references.md provides…") names the convention but does not name the briefing's required minimal content. A template-level convention card for "what belongs in `context-references.md`" would standardise the briefing across tasks; see Recommendation 2 below.

### Specific Recommendations

**Recommendation 1: Promote the cross-source schema parity briefing shape from bespoke manifest customisation to a `templates/generator/` named pattern.**

Path: `templates/generator/cross-source-schema-parity-briefing.md` (new file)

Change: Extract the briefing shape used by bcf-1-3's `context-references.md` for the File 2 schema anchor: a verbatim quote of the canonical source's relevant section, an enumeration of the keys that must be present in both sources, the pin-sentence text the generator must embed, and an example paired-grep command the generator runs at pre-publish. The shape is reusable wherever a deliverable's schema must mirror a canonical-source schema verbatim.

Evidence: bcf-1-3's `context-references.md` realised this pattern bespoke in the manifest customisation. Four upcoming tasks (bcf-5-2 runner authoring the schema, bcf-5-3 retrospective consuming it, bcf-6-3 foundation-impact comparing against it, bcf-6-1 synthesise-system reading citations) carry the same shape. The pattern's recurrence across the spec justifies template extraction.

Rationale: The lesson `cross-source-schema-parity` (weight 5, fundamental) names the three-layer defence; the template would operationalise the briefing layer of that defence. Authoring once at the template level keeps the four upcoming applications consistent and reduces the per-task customisation burden.

**Recommendation 2: Add a "what belongs in `context-references.md`" convention card to `templates/generator/`.**

Path: `templates/generator/context-references-conventions.md` (new file) — or add a sub-section to the existing `skill-implementation.md` and `general.md` templates pointing at the conventions.

Change: Codify the four content surfaces the briefing should carry, based on Phase 1's three applications: (a) the predecessor-output references with paths, (b) anchor facts and verbatim-quote anchors from canonical sources, (c) the live-files-win override clause, (d) the per-deliverable structural contract (frontmatter shape, H2 spine, verbatim text the deliverable must contain).

Evidence: All three implementation tasks' manifest customisations name `context-references.md` as load-bearing without naming its required minimal content. Each task authored a bespoke briefing shape; the shapes converged on the same four content surfaces. Codifying the convention pre-empts per-task drift and makes the briefing's role auditable.

Rationale: The static briefing pattern's effectiveness across three tasks (zero predecessor-search loops, deterministic discovery-reference openings) is the empirical evidence. Promoting the convention to template-level keeps the pattern stable across upcoming phases.

**Recommendation 3: Light-touch — add `project-plan.md` token-count hint to the briefing convention.**

Path: `templates/generator/context-references-conventions.md` (per Recommendation 2)

Change: Note that tasks reading `project-plan.md` should consume the relevant phase section via `offset:0` + `limit:N` from the briefing's hint, not by full-file Read.

Evidence: bcf-1-1's and bcf-1-3's generator reflections each report the `project-plan.md` token-limit friction; the cost is one failed-read round-trip per task (low individual cost, high recurrence rate).

Rationale: Lowest-touch fix for the only recurring friction pattern across the phase. Folds into Recommendation 2's convention card naturally.

---

## Phase 1-Specific Analyses

### Appendix A — Dispatch Surface Conformance

**Three-bullet boundary block verbatim**: Confirmed. All three `rg -F` greps return exactly one hit each in `.claude/skills/brand/SKILL.md`:

- `Do not preload additional context.` — 1 hit (line 16)
- `Do not summarise the route file.` — 1 hit (line 17)
- `Do not insert clarifying questions between dispatch and route execution.` — 1 hit (line 18)

**Eight H3 route entries with correct slugs**: Confirmed. `rg -n '^### ' .frameworks/brand/routes.md` returns exactly eight hits with slugs `init` / `brand` / `brand-framework` / `category-retrospective` / `review-questions` / `synthesise-system` / `check` / `foundation-impact`, matching the spec's Requirements / Routes section exactly. Each H3 entry's bracketed link is `routes/<slug>/SKILL.md` (relative within `.frameworks/brand/`).

**`Trigger phrases:` clauses**: Confirmed. `rg -c 'Trigger phrases:' .frameworks/brand/routes.md` returns 8, one per H3 entry.

**Communication-style byte-identity**: Confirmed. `diff .frameworks/discovery/references/communication-style.md .frameworks/brand/references/communication-style.md` returns empty output. Files are byte-identical.

**H2 lifecycle spine**: Confirmed. `rg -n '^## ' .frameworks/brand/routes.md` returns exactly six H2 sections (`## Status`, `## Bootstrap`, `## Workshop`, `## Evolution`, `## Synthesis`, `## Ad-hoc`) in the correct order. Discovery's routes.md uses five lifecycle H2s; brand's adds `## Ad-hoc` to accommodate the two routes with no discovery analogue (`check`, `foundation-impact`). The H2-count expansion is documented in bcf-1-1's task-creation-result and is the one permitted extension.

Appendix A passes with no findings.

### Appendix B — Category Templates + Init Registry Cross-Consistency

All 24 framework ids verified present in both their category template and the init registry via `rg -cF` runs against each id:

**Verbal (9)** — all 9 ids appear in both `.frameworks/brand/templates/categories/verbal.md` and `.frameworks/brand/routes/init/SKILL.md`:

| Framework id | verbal.md hits | init SKILL hits |
|---|---|---|
| brand-architecture | 1 | 3 |
| naming | 2 | 8 |
| aaker-dimensions | 1 | 3 |
| archetype-expression | 1 | 3 |
| voice-system | 1 | 3 |
| terminology-bank | 1 | 3 |
| do-dont-pairs | 1 | 3 |
| messaging-hierarchy | 1 | 3 |
| ai-voice | 1 | 3 |

**Visual (9)** — all 9 ids appear in both `.frameworks/brand/templates/categories/visual.md` and `.frameworks/brand/routes/init/SKILL.md`:

| Framework id | visual.md hits | init SKILL hits |
|---|---|---|
| semiotic-positioning | 1 | 3 |
| aaker-visual-bridge | 1 | 3 |
| visual-spectra | 1 | 3 |
| reference-gathering | 1 | 3 |
| pattern-surfacing | 1 | 3 |
| distilled-principles | 1 | 3 |
| fixed-vs-variable-decomposition | 1 | 3 |
| sensorial-coherence | 1 | 3 |
| inclusive-inputs | 1 | 4 |

**System (6)** — all 6 ids appear in both `.frameworks/brand/templates/categories/system.md` and `.frameworks/brand/routes/init/SKILL.md`:

| Framework id | system.md hits | init SKILL hits |
|---|---|---|
| token-architecture | 1 | 3 |
| colour-system | 1 | 3 |
| typography-system | 1 | 3 |
| spacing-shape-motion | 2 | 5 |
| imagery-iconography | 2 | 3 |
| components-and-rules | 2 | 3 |

Higher hit counts on some ids are expected (the init SKILL names each id in the registry entry, in the success-report listing, and sometimes in cross-references); the load-bearing assertion is that every id appears in BOTH sources at least once and that no id appears in the wrong category's template. Both conditions hold. No mismatches found (e.g., `naming` does not appear in `visual.md` or `system.md`; `colour-system` does not appear in `verbal.md` or `visual.md`).

**Init registry count claim**: Confirmed. `rg -F 'total_frameworks: 24' .frameworks/brand/routes/init/SKILL.md` returns two hits (the inline YAML in File 1 + the verification table row in Step 5), making the count auditable from two angles.

**Sibling check — foundation-refusal ordering**: Confirmed. Step 1 (`## Step 1 — Foundation Pre-init Refusal`) is at line 18; Step 2 (`## Step 2 — Pre-Flight Idempotence Check`) is at line 56. Step 1 precedes Step 2 by 38 lines. The first `foundation.md` mention is in the frontmatter description (line 3) and the second is in Step 1's body check (line 20) — both before Step 2's body at line 56. Ordering is correct per the project plan Gotchas.

Appendix B passes with no findings.

### Appendix C — Cross-Source Schema Parity Verification

All six session-appendix keys verified present in both `.frameworks/brand/routes/init/SKILL.md` and `.context/praxis/specs/brand-creation-framework/spec.md`:

| Key | SKILL hits | Spec hits |
|---|---|---|
| `questions-deployed` | 1 | 1 |
| `lenses-touched` | 1 | 1 |
| `logic-treatment-tags` | 1 | 1 |
| `provenance-citations` | 1 | 1 |
| `session-retrospective-notes` | 1 | 1 |
| `re-entry-markers` | 1 | 1 |

Every key has at least one hit in both sources. No key is present in the spec but absent in the SKILL (Critical condition not triggered). No key is present in the SKILL but absent in the spec (High condition not triggered).

**Pin sentence**: Confirmed. `rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md` returns three hits — one per pinned schema:

- File 2 (Session artefact): "This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding."
- File 5 (Question corpus): "This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding."
- File 7 (Framework definition): "This schema mirrors the spec's Data Models / Framework definition section; any drift is a finding."

The phase prompt only required the File 2 pin sentence; bcf-1-3's generator authored two additional pin sentences for the questions-index and framework-detail schemas, extending the discipline beyond the spec's explicit requirement. The additional pins anchor the broader cross-source schema parity discipline that Phases 2 through 4 will write against; the extension is a positive deliverable shape choice, not over-reach.

Appendix C passes with no findings.

### Appendix D — Acceptance Criteria Closure

**AC2 — Slash-command dispatch via `/brand <route>` works for all 8 routes.**

Status: **MET (with Phase 1 scope qualifier)**.

Phase 1 provides the dispatch surface (bcf-1-1's `.claude/skills/brand/SKILL.md`) and the `init` route file (bcf-1-3's `.frameworks/brand/routes/init/SKILL.md`). The catalogue (bcf-1-1's `routes.md`) lists all eight routes correctly. At Phase 1 HEAD, `/brand init {subject-id}` dispatches to the resolved route file and executes. The remaining seven routes (`brand`, `brand-framework`, `category-retrospective`, `review-questions`, `synthesise-system`, `check`, `foundation-impact`) are listed in the catalogue but their SKILL files are authored in Phases 2 through 6; invoking them via `/brand <route>` at Phase 1 HEAD hits the dispatch SKILL's Unknown Route flow, which correctly presents the catalogue and reports the route does not exist.

The dispatch surface and catalogue are operationally correct; route population is downstream work. Assess as MET with the documented scope qualifier.

**AC3 — Pre-init refusal fires when discovery foundation is absent. No artefact written on refusal. Refusal message names missing file and recovery path.**

Status: **MET (structural)**.

bcf-1-3's init SKILL Step 1 (line 18) is the foundation pre-init refusal. Verification:

- The refusal check runs before any write or modify operation (Step 1 contains only an `ls`-style check and a conditional output; no write commands appear before Step 4's scaffold-file authoring).
- The refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as the missing file path (line 36).
- The refusal message names a three-step recovery path: `/discovery init` (if `.context/discovery/` does not exist) → `/discovery` (workshop session) → `/discovery synthesise-foundation {subject-id}` (lines 44–46).
- The refusal message explicitly states "No files were written or modified." (line 51).
- Step 1 precedes Step 2 (idempotence check) by 38 lines, ensuring the foundation refusal fires first for the actionable-error case.

The structural elements are all in place. The load-bearing behavioural validation (the refusal actually fires under live `/brand init` invocation against a fresh subject without a foundation) is Phase 7's main-thread conversational validation scope. Assess as MET structurally.

**AC9 — Question corpus seeded for all 24 workshop frameworks at `init`, with `coverage_lenses` arrays and weighted entries per framework.**

Status: **PARTIAL** (registry MET; per-framework corpus content downstream).

bcf-1-3's init SKILL File 1 (the framework registry at `.context/brand/frameworks/index.yaml`) carries `total_frameworks: 24` and 24 entries with `id`, `category`, `status: active`, `weight: 3`, `summary`, and `file` fields per entry. The 9 verbal + 9 visual + 6 system distribution matches the spec's Requirements section exactly.

File 5 (the per-framework question-index schema at `.context/brand/templates/questions-index.yaml`) documents the per-framework index shape with `coverage_lenses: []` and `questions[]` carrying `id`, `weight`, `lens`, `status`, `summary`, `file` per entry. The third recursive copy operation (`cp -r .frameworks/brand/templates/questions/* .context/brand/questions/`) is the mechanism by which per-framework question corpora populate `.context/brand/questions/` at scaffold time.

At Phase 1 HEAD the registry surface is MET; the per-framework question corpora source directories (`.frameworks/brand/templates/questions/`) are empty (correct intermediate state per the SKILL's Lifecycle Role section). Phases 2 through 4 (bcf-2-2 Verbal corpora, bcf-3-2 Visual corpora, bcf-4-2 System corpora) author the source content; once those phases land, re-running `init` would copy the populated corpora into `.context/brand/questions/`.

Assess as PARTIAL — the registry surface (the architectural anchor) is MET; the question-corpora population is downstream work scheduled for Phases 2 through 4.

**Cross-spec residue check — `skipped-frameworks`**: Confirmed clean. `rg -F 'skipped-frameworks' .frameworks/brand/ .claude/skills/brand/` returns zero hits. This v1 discovery field is correctly absent from the brand framework tree.

---

## Recommendation: APPROVE

Phase 1 is structurally sound. The three implementation tasks delivered clean iter-1 passes with zero deviations and zero evaluator findings. The four load-bearing structural disciplines — dispatch boundary block / 24-framework registry cross-consistency / cross-source schema parity at File 2 / foundation-refusal ordering — are all verified present and correct. The single Low finding (`routes.md` Status paragraph naming obsolete phase numbers) is informational reference content and does not affect dispatch behaviour; it can be folded into a downstream bcf-6-review or bcf-review-full sweep, or corrected during Phase 2 task creation as a one-paragraph touch.

The phase advances the spec cleanly: `/brand` returns the catalogue, `/brand init {subject-id}` is dispatchable, the init route scaffolds a correct `.context/brand/` tree (refusing if the discovery foundation is absent), and the framework registry at File 1 enumerates the 24 ids that Phases 2 through 4 will populate corpora and definitions for. Phases 2 through 4 may dispatch against this surface without remediation.

Section 2 raises no new lessons; the prescribed lessons were applied without drift and the existing lesson set covers Phase 1's patterns. Section 3 raises three template-catalogue recommendations of escalating scope (a cross-source schema parity briefing pattern; a `context-references.md` conventions card; a `project-plan.md` token-count hint); all three are forward-looking improvements based on Phase 1's evidence, not remediation requests for the deliverables.

Phase 2 (Verbal frameworks + question corpus, bcf-2-1 + bcf-2-2 + bcf-2-review) is unblocked.
