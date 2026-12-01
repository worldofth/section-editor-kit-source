# Task Creation Result — mf-6-2

## Task overview

mf-6-2 (Phase 6, Cycle & synthesis routes, 2hr, sonnet) authors `.frameworks/marketing/routes/synthesise-plan/SKILL.md` — the route that mechanically derives the ~2-page `plan.md` from the active cycle's session artefacts. The route is the framework's Requirement 7 surface: regenerated never hand-edited, seven File 13 sections each mapped to a named read surface, provenance walkable to session filenames, and the Transform-Not-Author posture (a missing source is a named gap citing the filling workshop, never invented content). Unlike its two Phase 6 siblings it is a **gated** route — three phases on the brand synthesise-system donor's spine with the three verbatim gate sentences, the Phase 2 → 3 gate being the human-acceptance-before-write anchor.

## Template catalogue patterns referenced

The generator prompt adapts `generator/session-skill.md` on the bcf-6-1 synthesis branch (Load → Draft Proposal → Human Acceptance + Write), which the catalogue's selection guidance names explicitly for multi-file bundle synthesis; the single-file scope compresses the donor's bundle mechanics without changing the element spine. The donor's Five-Element Contract carries over intact (Plan Schema / Regeneration Preservation / Provenance Discipline / Commit Discipline / Transform-Not-Author) — Element 5 is retained first-class even at single-file scope because the plan has *more* invention temptation than the brand bundle, not less: it summarises judgment-heavy sessions, and the "run the missing workshop" posture is what keeps the route a transform.

The `cross-source-schema-parity` lesson (weight 5) lands as target-schema parity (the bcf-6-1 sub-shape): the Plan Schema element mirrors init File 13 byte-for-byte (frontmatter keys + seven H2 section names in order, per-name `rg -F` re-greps), and the read surfaces mirror the landed producers (the runner's `{framework-id}[--{instance-id}]-v{n}.md` grammar cited as A1-Confirmed rather than re-tested; cycle.yaml `capacity:`/`cadences:` keys against File 7). The evaluator prompt adapts `evaluator/prompt-markdown-only.md` with Phases S / P / Po / A / Q: Phase S counts the five refusal branches and exactly three gate instructions (negation-prose aware — fewer is a High collapsed-gate finding); Phase P greps the seven section names individually and checks ordering against the live File 13, anti-greps brand bundle residue (voice.yaml, tokens.json, rules.json, llms.txt, theme.json, DTCG, Zeroheight) and underscored variants, and checks the reviews/logs read-surface exclusion; Phase A walks Acceptance Criterion 8 in Pass 2; Phase Po is ACTIVE. The documentation prompt adapts `documentation/deviation.md` by runtime reference with standard-variant fallback.

## Validations rationale

`validations: []` — one markdown SKILL file, no runtime surface. Confirmed against `.context/praxis/config/commands.json`: no command applies. Uniform markdown-only evaluator decision per plan.

## Prompt design choices

The prompt is optimised for the route landing as a transform with zero judgment creep, and for the plan schema being byte-safe against File 13. Design decisions pre-pinned so the generator does not relitigate them:

1. **Sources posture (human-ratified at task creation)** — session artefacts are the REQUIRED source; category syntheses are an enrichment read when present. Rationale: nothing in the shipped machinery guarantees syntheses exist before a first synthesise-plan run, so requiring them would deadlock a mid-cycle first synthesis; the spec's "from session artefacts and syntheses" is honoured with a hard/soft split mirroring the framework's consumption posture elsewhere.
2. **Refusal threshold** — zero sessions refuses ("nothing to synthesise", recovery via the orchestrator); any sessions proceed, with thin coverage landing as named gaps in the draft. This adapts the donor's Insufficient-Syntheses Refusal to the sessions-required posture.
3. **Derivation map** — seven explicit rows (kpis.yaml → Objectives; strategy sessions → Strategy summary; channel-plan instances → Channel roles; strategy+campaign sessions → Quarterly themes; campaign-plan instances → Campaign calendar; cycle.yaml capacity → Capacity allocation; cycle.yaml cadences → Review schedule), agreeing with File 13's own per-section derivation comments.
4. **Reviews/logs exclusion** — the plan derives from sessions, not from reviews or logs; the plan-evolution loop routes through new-cycle's pre-seed. This keeps the two evolution loops' no-shared-machinery separation clean and is checked by the evaluator as a read-surface exclusion.
5. **Regeneration semantics** — re-runs overwrite without merging; hand edits are named and overwritten on acceptance; `generated` refreshes every write; no merge path exists in the prose.
6. **Change-request routing at Phase 3** — content changes route back through the sources ("re-run the workshop"); presentation-level adjustments may land in the draft; no new claims enter. This keeps the acceptance gate from becoming a hand-authoring session.

Considered and excluded: a static canonical-sources.md (anchors embedded; all sources are stable on-disk files); requiring the route to read the six-key session appendix in detail (the appendix is referenced as the sessions' own provenance trail readers can walk further — the route cites filenames, not appendix internals, keeping the read bounded); a "plan diff" presentation on regeneration (v2-flavoured machinery; the overwrite-plus-named-hand-edits contract is v1-sufficient).

## Concerns and risks

The ~2-page discipline is stated but not mechanically checkable at authoring time — a SKILL whose Phase 2 prose invites exhaustive per-session recaps could produce four-page plans that honour every grep. Phase Q's transform-coherence read and Phase 8's behavioural validation are the backstops.

The derivation map names framework-category groupings (strategy-category sessions, campaign-plan instances) whose exact framework-ids live in the registry; the route reads no registry by design, so the map's groupings are prose-level. If a future registry change renamed framework ids, the map's named examples could drift — acceptable because the map names roles not ids wherever possible, and the phase review's parity appendix re-checks.

The Quarterly themes row draws on both strategy and campaign sessions (SOSTAC's absorbed Action stage); it is the least mechanically-derivable section and the likeliest place for a generator to let invention creep in. The prompt's gap-honesty rule and Element 5 cover it; worth a look at phase review.
