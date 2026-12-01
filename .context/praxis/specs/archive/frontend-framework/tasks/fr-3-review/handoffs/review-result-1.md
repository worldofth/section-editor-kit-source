# Code Review: frontend-framework - Phase 3: init route

## Summary

Phase 3 authors one file: `.frameworks/frontend/routes/init/SKILL.md` (494 lines, commit `6a701b7d`), the first route SKILL under `.frameworks/frontend/routes/` and the deterministic scaffold route a user runs as `/frontend init <target>`. It scaffolds the per-target state tree (`.context/frontend/subjects/{subject}/targets/{target}/` with empty `wireframes/` + `library/`, `sitemap.md` deliberately deferred to the `sitemap` route) and instantiates a served `playground/{target}/` subtree with one placeholder page/variant wired to the real `--sek-*` token layer. It mirrors the sibling `.frameworks/brand/routes/init/SKILL.md` four-step archetype (Lifecycle Role / Pre-Flight Idempotence Check / Create Directories / Write Scaffold Files / Verification + success report), adding one non-conflicting section (`## Resolving {target} and {subject}`) because frontend's `init` resolves two identifiers where brand's resolves zero.

The single planner-delegated design decision — whether `init` lays down the shared Phase 2 playground infra when a fresh adopter lacks it, or assumes Phase 2 committed it — was resolved to a **present-then-skip / absent-then-lay-down** conditional (write each shared-infra piece only when absent; never overwrite what exists), recorded as a `pre_approved: true` / `budget_counted: false` deviation. In this dogfooding repo every shared-infra piece is already committed, so the conditional is dormant here; the SKILL is authored, not executed (`.context/frontend/` does not exist on disk). The deliverable is markdown/YAML only, so the review weighs portability, scaffold-parity against Data Models, idempotence, and archetype conformance — not full-suite or browser evidence.

This review independently re-ran all portability greps and the scaffold-parity comparison (Appendices A and B); both hold. No previous phase-3 review exists (this is a first review). No open coordination notes exist across the spec's progress/handoffs.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/init/SKILL.md` | +494 (new) | PASS |
| `.context/praxis/.../progress/session-008.md` | +82 (new) | PASS (bookkeeping) |
| `.context/praxis/.../progress/index.yaml` | +13/-... | PASS (bookkeeping) |
| `.context/praxis/.../tasks/index.yaml` | +12/-... | PASS (status → passed, deviation recorded) |
| `.context/praxis/.../tasks/fr-3-1/handoffs/*` | + 5 handoffs + index | PASS (bookkeeping) |

The only source deliverable is the SKILL; every other changed file is praxis pipeline bookkeeping. `git status` at generator time showed only `?? .frameworks/frontend/routes/` plus the task's own handoffs — no edits to Phase 1 deliverables, Phase 2 playground infra, `package.json`, or any sibling `.context/{brand,marketing,discovery}/` tree. Confirmed independently.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | `validations: []` — no source code; markdown SKILL, nothing to type-check |
| Lint | N/A | As above |
| Tests | N/A | As above |
| Build | N/A | As above |

`validations: []` is correct for this deliverable (confirmed against `.context/praxis/config/commands.json` and the task index). The SKILL is authored prose executed only when a user invokes `/frontend init` — there is no compile/build/test surface. The load-bearing gates in place of mechanical checks are the evaluator's Phase Po (portability grep) and Phase D (scaffold-parity), both re-run independently in this review (Appendices A/B). This matches the Phase 1 precedent (fr-1-1/fr-1-2/fr-1-3 were structurally-not-runtime evaluated).

## What's Good

- **Archetype conformance is clean.** The four-step shape and ordering match the brand `init` archetype byte-for-shape; the single inserted section (`## Resolving {target} and {subject}`) is genuinely additive and well-justified (two identifiers vs zero), inserted before Step 1 without disturbing the four-step order.
- **Portability is exact.** Every scaffold path in Steps 2–4 uses `{subject}`/`{target}` placeholder form; the only two `website` occurrences are unambiguously illustrative ("e.g. `website`"). Independent re-run: zero hits on the subject-id and tooling-token sweeps.
- **Idempotence is thoughtfully doubled.** Step 1 refuses on a non-empty per-target *state* tree OR playground subtree (writing nothing), while the shared-infra handling uses skip-if-present rather than refuse — the two behaviours are correctly distinguished rather than conflated (a stale playground subtree is treated as existing work; present shared infra is the expected steady state).
- **The deferred-`sitemap.md` discipline is handled with care** — not silently omitted but named "deliberately absent" in the Step 4 verification table, avoiding dead placeholder content the `sitemap` route would have to notice and discard.
- **The maintenance-drift trade-off was flagged, not hidden.** The generator explicitly surfaced that embedding infra bodies inline (forced by the one-file deliverable scope) risks drift from the real committed sources, flagging it "for the Phase 3 review's awareness" rather than burying it — exactly the honesty the deviation format exists to capture.
- **Handoff runtime-read discipline was applied** — the generator re-read the live Phase 2 infra files and `package.json` before embedding, confirming the nav generator is genuinely target-generic rather than trusting stale plan excerpts.

---

## Section 1: Code Findings

### Critical (C)

None. No security surface, no data-loss risk (the SKILL never executes here; its refusal branch is non-clobbering), no scope drift into Phase 1/2 deliverables or sibling trees.

### High (H)

None. Scaffold-parity against Data Models is exact (Appendix B); the idempotence-refusal block is present, fenced, and non-destructive; all portability greps are clean (Appendix A).

### Medium (M)

**M1 — Inline-embedded shared-infra copies will silently drift from the real committed `playground/` sources; the SKILL carries no drift-guard.**

Files 2–5 of Step 3 (`playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs`) are inline literal copies of the committed Phase 2 sources, embedded rather than sourced from a `.frameworks/frontend/templates/playground/` seed directory (brand's `init` uses `cp -r` from a seed dir; frontend's cannot, because the task scoped the deliverable to exactly one file). The consequence: if any Phase 2 infra file is edited in a future phase without a corresponding hand-edit to this SKILL, a fresh adopter's `/frontend init` lays down a **stale** copy of that infra. The risk is dormant in this dogfood repo (every piece is present, so the conditional never fires) and is a genuine, accepted trade-off — but it is currently guarded by nothing: neither the SKILL nor the real `playground/` files carry a cross-reference reminding a future editor that the two must move in lockstep. **Failure scenario:** a later phase adds a plugin to `playground/vite.config.ts` (e.g. a new Tailwind option) and does not touch the SKILL; six months later a new project adopts the framework, runs `/frontend init website`, and gets a `vite.config.ts` missing that plugin — a silent divergence with no test or grep that would catch it. Severity Medium (not High) because it affects only fresh adopters after a future un-mirrored edit, never this repo, and was explicitly flagged for review awareness. **Recommended disposition:** add a one-line drift-guard comment near the top of each real committed `playground/` infra file pointing at `.frameworks/frontend/routes/init/SKILL.md` as the mirror that must be updated in lockstep (and vice-versa in the SKILL), OR extract a `.frameworks/frontend/templates/playground/` seed directory in a future phase and switch Files 2–5 to a copy step. Either is a small follow-up, not a blocker for Phase 3 closure. See Section 2 (a candidate lesson) and Section 3 (a template recommendation).

### Low (L)

**L1 — Spec Data Models phrases the generated nav index as per-target (`playground/{target}/` "holds ... a generated `index.html` nav shell"), but both the Phase 2 implementation and this SKILL correctly place it at the playground root (`playground/index.html`), singular across all targets.**

spec.md line 226–227 reads: "`playground/{target}/` holds the served surface: a generated `index.html` nav shell plus `{page}/{variant}.html` files." Taken literally this reads as one `index.html` per target directory. The actual nav generator (`scripts/generate-playground-nav.mjs`, embedded as File 5) writes `playground/index.html` at the root and scans *all* targets into one shell — which is the correct dual-consumer nav design (A3, confirmed at Phase 2). The SKILL implements the correct root-level behaviour (its "Regenerate the playground navigation" subsection regenerates root `playground/index.html`), and both the generator and evaluator annotated the divergence ("generated nav shell, root — not per-target"). So this is not a SKILL defect — it is an imprecision in the spec's Data Models prose that a future reader (or the Phase 7 cross-source parity audit) could misread. **Recommended disposition:** a one-word spec.md clarification (move the "generated `index.html` nav shell" clause out of the `playground/{target}/` sentence, or annotate it "(root-level, spanning all targets)"). Non-blocking; a documentation nicety.

**L2 — The absent-then-lay-down branch of the present-then-skip conditional is unexercised by any live run in this dogfooding repo.**

Because all Phase 2 infra is committed here, no live `/frontend init` in this project ever writes Files 2–5. The branch's runtime correctness (does a fresh adopter with zero infra actually get a working playground?) is verified only by reading the prose, not by execution. This is inherent to an authored-not-executed markdown deliverable and is not a defect — but it is a real residual-risk note for whoever first runs the framework against a genuinely fresh project (the natural first exercise of that branch). No action required in Phase 3; recorded so the next real adoption treats the absent-branch as first-exercise territory.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "common across tasks" does not apply. The two friction points the generator's reflection recorded were both portability-contract self-catches, resolved before handoff:

1. **`website` illustrative-framing self-catch** — the first draft named `website` as an example without an explicit "e.g." prefix; the pre-handoff grep surfaced it as a borderline portability finding and it was reworded to "— e.g. `website`, `starterkit`, ..." before handoff. The three-layered-portability grep working as a *generation-time* gate (not just an evaluator gate) is the discipline functioning as designed.
2. **`npm run`-in-comments trap** — the nav-generator source being copied literally contains `npm run design:nav` in its own header comments, which the Phase Po grep bans as a substring regardless of context. Caught by re-reading the task prompt's explicit callout (not by a failed grep) and reworded to bare script names before the file was written, so no rework cycle was spent.

#### Effective Patterns

- **Batch-reading the full archetype plus the argument-taking cousin (`marketing/routes/init-subject/SKILL.md`) up front** gave the generator an unambiguous picture of both the four-step shape and the argument-taking-route frontmatter convention before drafting — no structural rework.
- **Diff-extracting the five embedded scaffold bodies against the real committed sources** let the evaluator confirm the rewording is cosmetic/functionally-equivalent by evidence rather than trusting the handoff prose — the right independence discipline for an embedded-copy deliverable.
- **The generation-time portability grep** (generator ran the same greps the evaluator would) caught the `website` miss before handoff, saving an iterate cycle.

#### Prompt Improvement Recommendations

- The generator's own suggestion is sound and specific: for future portable-tree tasks that embed a near-verbatim copy of an already-committed source file as conditional scaffold content, the task prompt should pre-empt the `npm run`-in-comments trap *by name for the specific file being copied*, the way this prompt already did generically for the `design:dev` reference. It was caught here by close reading; a file-specific heads-up removes the re-derivation. Routed to Section 3 as a template recommendation.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**fr-3-1 — prescribed `lessons: [three-layered-portability-discipline]`** (weight 3, process). The progress session also records `agent-git-discipline` (universal) as applied.

- **What was prescribed:** `three-layered-portability-discipline` — enforce project-portability through three layers (prompt directive with concrete examples + canonical placeholder content + evaluator confirmatory grep over the canonical token set).
- **What the generator reported applying:** all three layers — Layer 1 (prose states subject/target are parameters throughout; every scaffold path uses `{subject}`/`{target}`), Layer 2 (inline scaffold bodies carry zero project-identifying content or use substitution markers), Layer 3 (confirmatory grep re-run at generation time, zero hits).
- **What the code evidence shows:** confirmed. My independent re-run (Appendix A) reproduces zero hits on the `wp-component-editor` sweep and the `wce-config|sek.dev|tom-hopkins|make up|make down|npm run` sweep, and exactly two `website` hits, both illustrative. The lesson was genuinely applied and demonstrably prevented a real miss — the generator's own generation-time grep caught the un-"e.g."'d `website` before handoff. **Effective.**
- `agent-git-discipline`: confirmed — no state-changing git command was run by generator/evaluator/documentation; only read-only `git status --porcelain`/`git diff --stat`/`rg`. The orchestrator committed. No breach.

No discrepancy between prescribed, self-reported, and code evidence. No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **New lesson candidate (weight 2, emerging) — `inline-embedded-infra-copy-drifts-without-a-seed-directory`.** Phase 3 introduced a genuinely new, named, reusable pattern (recorded in session-008 as "present-then-skip / absent-then-lay-down"): an `init`/scaffold route that must serve both a fresh adopter (lay infra down) and a project where the shared infra is already committed (skip it). When the task scopes the deliverable to a single file, the infra bodies must be embedded *inline* rather than sourced from a seed directory — which creates a silent drift risk against the real committed sources (this review's M1). The reusable lesson is the trade-off itself plus its mitigation: prefer a `.frameworks/{framework}/templates/{infra}/` seed directory + copy step when the deliverable scope permits; when it does not, add a reciprocal drift-guard cross-reference between the SKILL and each real source file. This is worth capturing because Phases 4–7 (and any future framework's `init`) will face the same present-then-skip decision, and the drift cost is invisible until a fresh adoption runs against evolved infra. Recommend authoring at weight 2 (emerging, one instance).
- **No weight adjustments** — `three-layered-portability-discipline` (weight 3) applied cleanly for the third time across this spec (fr-1-1, fr-1-3, fr-3-1); one more clean application does not yet warrant a bump, but the trajectory is worth noting for a future +1 if Phases 4–7 continue to apply it without friction.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**fr-3-1** (`task-creation-result.md` present):

- **Prompt effectiveness:** high. The generator produced exactly what the task-creation reasoning intended — a faithful mirror of the brand `init` archetype adapted to frontend's Data Models, with the one open decision resolved and recorded as a deviation. The task-creation handoff anticipated both failure modes (a generator resolving toward "assume infra exists" ships a SKILL that can't bootstrap a fresh adopter; "always lay down" risks clobbering) and the prompt framed both consumers and required the resolution to be reflected in the SKILL body AND cross-checked against the handoff claim — the evaluator's Phase D confirmed the match. The prompt's suggestion of the present-then-skip shape (while leaving the choice open) landed as the chosen resolution.
- **Prompt issues:** one minor, self-identified: the `npm run`-in-comments trap for the specific file being copied was foreseeable and could have been pre-empted by name (see recommendation below). No ambiguous or conflicting instructions caused a rework cycle; the task passed on iteration 1.
- **Template catalogue usage:** the selections matched the task shape well. Generator `skill-implementation.md` in content-authoring mode (empty `context[]` + runtime-read list) mirrors the fr-1-3 precedent correctly. Evaluator `prompt-markdown-only.md` with an added **Phase D — Scaffold-Parity vs Data Models** was the right adaptation — Phase D is the load-bearing structural gate for a scaffold route and did real work (the parity table). Documentation `deviation.md` (not `standard.md`) was correct given the genuine planner-delegated latitude, and the doc-step model override (haiku → sonnet, matching fr-1-3) suited the deviation-format write-up.
- **Validations accuracy:** `validations: []` is correct and complete for a markdown SKILL. Phase Po and Phase D carry the weight mechanical checks would; both were run, not just claimed. No check was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| fr-3-1 | `templates/base/standard-pipeline.yaml` | 4 (generator content-authoring mode; evaluator markdown-only + added Phase D; documentation `deviation.md` not `standard.md`; doc-step model haiku→sonnet) | None structural — the SKILL added one non-conflicting section (`## Resolving {target} and {subject}`) vs the brand archetype, correctly flagged and justified |

### Pattern Observations

Single-task phase, so the 2+-task pattern thresholds do not trigger:

- **Customisation candidates:** the "added Phase D — Scaffold-Parity vs Data Models" customisation to `prompt-markdown-only.md` is now the *second* scaffold-route-shaped evaluator adaptation in the framework house style (brand `init` implied the same shape). If a third framework's `init`-style scaffold route reaches for the same Phase D, that is the signal to promote it into a named evaluator variant rather than a per-task customisation. Not yet (N=1 in this spec).
- **Context removal candidates:** none — the generator used its runtime-read list (archetype, spec Data Models, live Phase 1/2 outputs) fully; the empty `context[]` + runtime-read-list shape avoided stale static context entirely.
- **Optional step candidates / handoff format candidates:** none — all pipeline steps ran and every handoff parsed cleanly downstream (documentation cited generator + evaluator handoffs without re-derivation).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `.context/praxis/templates/generator/skill-implementation.md` (content-authoring mode guidance), or the per-task prompt pattern for embedded-copy scaffold tasks.
- **Change:** add a standing note that when a scaffold SKILL embeds a near-verbatim copy of an already-committed source file as conditional content, the prompt should (a) name the specific banned-substring traps present in *that* file's own comments (here, `npm run` inside `scripts/generate-playground-nav.mjs`'s header) file-by-file, and (b) require a reciprocal drift-guard cross-reference between the SKILL and each real source file.
- **Evidence:** fr-3-1's generator reflection reports catching the `npm run`-in-comments trap by close-reading the general portability callout rather than a file-specific heads-up; and M1 of this review (embedded copies carry no drift-guard).
- **Rationale:** removes a re-derivation the next embedded-copy task would otherwise repeat, and closes the silent-drift gap at the template level rather than per-task.

**Recommendation 2** (priority: low)
- **Template:** spec-authoring convention (Data Models prose), reinforced via the eventual Phase 7 cross-source-parity audit checklist.
- **Change:** when a generated artefact's *location* is root-level-spanning-all-targets rather than per-target, phrase it outside the per-target sentence (L1 of this review).
- **Evidence:** spec.md line 226 reads the root-level `playground/index.html` nav shell as per-target; the SKILL and Phase 2 implementation both correctly place it at root.
- **Rationale:** prevents the Phase 7 parity audit (or a future reader) from mis-reading the nav-shell location as a per-target artefact.

---

## Phase 3-Specific Analyses

### Appendix A — Portability Residue Sweep

Re-run independently against the portable deliverable only (`​.frameworks/frontend/routes/init/SKILL.md`); the task evaluator's greps were NOT trusted — each command below was executed fresh in this review.

| Identifier class | Command | Present? | Verdict |
|---|---|---|---|
| Subject / project id | `rg -i "wp-component-editor" …/init/SKILL.md` | No (exit 1, no output) | PASS |
| Tooling / production-stack token set | `rg -i "wce-config\|sek\.dev\|tom-hopkins\|make up\|make down\|npm run" …/init/SKILL.md` | No (exit 1, no output) | PASS |
| Literal target `website` | `rg -in "website" …/init/SKILL.md` | 2 hits — lines 14 and 24, **both** framed illustratively ("e.g. `website`") | PASS |

The two `website` hits are prose illustrations of the `{target}` parameter (line 14 "e.g. `website`, `starterkit`, or any other thing…"; line 24 "illustrative examples only — e.g. `website` or `starterkit`"), never baked into a scaffold instruction. Every scaffold path in Steps 2–4 uses `{subject}`/`{target}` placeholder form exclusively. Notably `npm run` is genuinely absent even though the real committed `package.json` `design:dev` value literally contains `npm run design:nav` — the SKILL's `package.json`-edit instruction (line 424) writes `"design:dev": "node scripts/generate-playground-nav.mjs && vite --config playground/vite.config.ts"` instead, a functionally-equivalent (and arguably more portable) rewrite confirmed against the live `package.json` (real value: `"npm run design:nav && vite …"`). **No portability residue. No finding routed to Section 1 from this sweep.**

### Appendix B — Scaffold-Parity & Idempotence Audit

Read spec Data Models (`spec.md` lines 208–229) independently and compared against the SKILL's scaffold instructions.

**Per-path parity table:**

| Data Models path | Scaffolded by SKILL? | Name match? | Verdict |
|---|---|---|---|
| `.context/frontend/subjects/{subject}/targets/{target}/` | Yes — Step 2 items 1–5 | Exact | PASS |
| `.../targets/{target}/wireframes/` (dest for `wireframe`'s `{page}.md`) | Yes — Step 2 item 6, created empty | Exact | PASS |
| `.../targets/{target}/library/` (dest for `design`'s `{pin-id}/`) | Yes — Step 2 item 7, created empty | Exact | PASS |
| `.../targets/{target}/sitemap.md` | Deliberately NOT created — named "deliberately absent" in Step 4 table; owned by the `sitemap` route per Data Models | N/A by design | PASS (not a gap) |
| `playground/{target}/` (served surface) | Yes — Step 2 items 8–10 | Exact | PASS |
| `playground/{target}/{page}/{variant}.html` | Yes — Step 3 File 1 (`placeholder-page/placeholder-variant.html`) | Exact nesting depth | PASS |
| `playground/index.html` (generated nav shell) | Regenerated (not hand-written) via the nav generator after Step 3 | Root-level, spanning all targets | PASS — see L1 re Data Models phrasing |

No path Data Models names is un-scaffolded (beyond the documented `sitemap.md` deferral, which is the `sitemap` route's own artefact per Data Models' own attribution). No path the SKILL scaffolds is absent from Data Models. No name mismatch. The one nuance (nav shell at root, not per-target) is a Data Models *phrasing* imprecision (L1), not a SKILL parity gap — the SKILL implements the correct root-level behaviour matching the Phase 2 nav generator. **No High finding.**

Data Models literally writes the subject as `wp-component-editor` (spec-level, dogfood-specific framing); the SKILL correctly parameterises this as `{subject}` resolved via the three-step order (existing subject dir → cross-framework sibling consensus → ask). This divergence is required by the portability contract (Appendix A clean) and is intentional, not a parity gap.

**Idempotence-refusal contract:** Step 1 (SKILL lines 36–88) checks BOTH `.context/frontend/subjects/{subject}/targets/{target}/` and `playground/{target}/` for non-emptiness and, if either is non-empty, outputs a verbatim fenced refusal block (lines 54–85) writing/modifying no file, with two-way recovery (delete-and-rerun; hand-write the missing piece). The block is present, fenced, and non-clobbering — mirrors the brand archetype. **Confirmed present and verbatim; would not clobber existing work.**

**Shared-infra idempotence (does not duplicate/overwrite committed Phase 2 infra):** confirmed. Files 2–5 and the `package.json` edit are each headed "conditional — write only if absent" with an explicit "if `X` already exists, skip this file entirely — do not overwrite it" instruction; the `package.json` step adds only missing keys and makes no edit if both `design:nav`/`design:dev` exist. I confirmed on disk that all four infra files and both `package.json` script keys are already committed in this repo — so a live `/frontend init` here would skip every conditional piece, never overwriting the committed Phase 2 infra. The two idempotence behaviours (refuse a non-empty per-target tree; skip-if-present for shared infra) coexist without conflation. **No clobbering; no High finding.**

**AVL rows this phase exercises:** none. Phase 3 (`init`, a deterministic scaffold route with no live render, no port exercise, no nav-consumption behaviour of its own) advances no Assumption Validation Log row. A3 (nav dual-consumer) and A6 (raw-Tailwind port hypothesis, partial) were exercised at Phase 2 (fr-2-review); A5 (design-artefact template shape) was confirmed at Phase 1 (fr-1-review). All seven rows (A1–A7) are correctly left as-is — this is an explicit "no row closes this phase" disposition, verified against spec.md lines 106–114, not a silent skip. No manufactured disposition.

---

## Recommendation: APPROVE

The Phase 3 deliverable is sound. The `init` SKILL conforms to the brand archetype's four-step shape, scaffolds exactly what Data Models prescribes (Appendix B, exact parity), refuses non-destructively on a non-empty per-target tree while skipping already-present shared infra, and is fully portable (Appendix A, zero residue). The single planner-delegated decision (present-then-skip / absent-then-lay-down) is defensible for both the dogfooding project and a fresh adopter, and is actually implemented in the SKILL body — not merely claimed in the handoff (verified against Files 2–5 and the `package.json` step). `three-layered-portability-discipline` was prescribed, applied at all three layers, and demonstrably caught a real miss at generation time. No new AVL row is exercised, correctly.

The findings are one Medium and two Low, none blocking:
- **M1** (inline-copy drift risk, no drift-guard) — a real but dormant future-adopter risk, already flagged by the generator for review awareness; recommended follow-up is a lightweight reciprocal cross-reference or a future seed-directory extraction, not a Phase 3 blocker.
- **L1** (Data Models phrases the root-level nav shell as per-target) — a spec prose nicety for the Phase 7 parity audit to tidy.
- **L2** (absent-then-lay-down branch unexercised in this repo) — inherent to an authored-not-executed deliverable; a residual-risk note for the first fresh adoption.

M1 and L1 are best folded into a small follow-up (a review-fix touching the real `playground/` files' comments + a one-word spec.md clarification) or carried to a later phase; neither requires reopening fr-3-1. Recommend **APPROVE** and proceed to Phase 4 (sitemap route).
