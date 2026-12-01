## Session 8 - 2026-08-06T09:35:00Z DEVIATION SESSION

### Task: fr-3-1 - Author `.frameworks/frontend/routes/init/SKILL.md` — scaffold `.context/frontend/` + instantiate a playground per target, idempotence refusal
**Status**: passed
**Complexity**: 2hr -> actual: on estimate

### What was done
- Authored `.frameworks/frontend/routes/init/SKILL.md` (495 lines) — the first route SKILL under `.frameworks/frontend/routes/`, which did not exist before this task. `routes/init/` was created as part of writing the file.
- The SKILL implements `/frontend init <target>`, mirroring the proven `.frameworks/brand/routes/init/SKILL.md` archetype's four-step shape (`Lifecycle Role` -> `Step 1 — Pre-Flight Idempotence Check` -> `Step 2 — Create Directories` -> `Step 3 — Write Scaffold Files and Copy Seed Content` -> `Step 4 — Verification and Success Report`), with one added section (`## Resolving {target} and {subject}`) inserted before Step 1 because frontend's `init` resolves two identifiers rather than brand's zero.
- Frontmatter (`name`, `description`, `argument-hint: <target>`, `user-invocable: true`, `model: sonnet`, `effort: max`) follows the user-invocable route convention modelled on `.frameworks/brand/routes/check/SKILL.md`.
- `git status --porcelain` confirms scope discipline: only `.frameworks/frontend/routes/` (new) plus the task's own `handoffs/` bookkeeping changed. No edits to Phase 1 deliverables (`routes.md`, `communication-style.md`, `docs/README.md`, `context-consumption.md`, templates) or Phase 2 playground infra (`playground/**`, `scripts/generate-playground-nav.mjs`, `package.json`). `.context/frontend/` does not exist on disk — the SKILL prose was authored, never executed.

### Deviations from Plan

**Expected approach:**
The spec and project-plan deliberately left the playground-instantiation question open: whether `init` lays down the shared Phase 2 playground infrastructure (`playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs`, the `design:nav`/`design:dev` `package.json` script keys) when a project adopting the framework doesn't already have it, or assumes it was already committed and only instantiates the per-target `playground/{target}/` subtree. The project-plan's Phase 3 gotcha explicitly named this as something to "confirm the Phase 2 infra is parameterised by target, not hardcoded to `website`" without prescribing the resolution shape.

**Reality required:**
The generator resolved the open decision to a **present-then-skip / absent-then-lay-down** conditional: `init` writes each shared-infra piece only when it is absent, and skips (never overwrites) whichever pieces already exist. In this dogfooding project every shared-infra piece already exists (fr-2-1/fr-2-2 committed them), so the conditional is dormant in this repo — a live `/frontend init` run here would skip Files 2–5 and the `package.json` edit entirely — but the SKILL's prose and inline file content are written so a fresh adopter with none of Phase 2's infra would have it laid down.

Four further sub-decisions followed the same "make the per-target/per-project boundary explicit, do not duplicate a source of truth" thread:
1. **Seed-content strategy**: `wireframes/` and `library/` are created empty (no sentinel files) since the `wireframe` and `design` routes populate them later; `sitemap.md` is deliberately not created at all by `init` — it belongs to a different owning route per spec Data Models, and a pre-written stub would only be dead content that route has to notice and discard.
2. **Templates read in place, never copied**: unlike brand's `init` (which recursively copies `templates/` into `.context/brand/templates/`), frontend's `init` performs no recursive copy of the five design-artefact templates — they remain at `.frameworks/frontend/templates/` and every conversational route reads them directly from there at runtime, per `context-consumption.md`. Copying per-target would create N stale forks the moment the framework-layer template is revised.
3. **Subject resolution**: `routes.md` names `init` as taking a target id and being subject-agnostic, yet the per-target state path (`.context/frontend/subjects/{subject}/targets/{target}/`) needs a subject value. Resolved via a three-step order — (1) exactly one existing subject directory under `.context/frontend/subjects/` wins; (2) on a first-ever `init`, a subject id found consistently across sibling frameworks' `subjects/` trees (`.context/discovery/`, `.context/brand/`, `.context/marketing/`) wins if exactly one candidate exists; (3) otherwise ask the user — never guess.
4. **Idempotence check spans two trees**: Step 1 checks both `.context/frontend/subjects/{subject}/targets/{target}/` and `playground/{target}/` for non-emptiness and refuses (writing nothing) if either is populated, since a stale playground subtree from a prior real session is just as much "existing work" as a populated state tree.

**Why the deviation:**
- The task prompt explicitly instructed the generator to resolve this decision and record it via the deviation documentation format — it is a planner-delegated design choice, not a runtime surprise.
- A portable framework's `init` that only ever assumes the shared infra already exists cannot bootstrap a genuinely fresh adopter with zero Phase 2 committed; a version that always lays it down unconditionally (even when present) risks clobbering committed infra with a stale inline copy. The present-then-skip / absent-then-lay-down conditional resolves both failure modes.

**What assumption was wrong:**
No assumption was contradicted — this is a delegated design decision the spec and plan deliberately left open for the generator to settle, not a correction of a wrong belief. The spec's own "Review Triggers" language already anticipated A3 (dual-consumer nav) and A6 (port hypothesis) as the assumptions Phase 3 might touch; neither of those is what's recorded here.

**What this teaches us:**
- A single-file SKILL deliverable scope (the task named exactly `.frameworks/frontend/routes/init/SKILL.md`, "nothing else") forces the shared-infra scaffold content to be embedded inline as a literal copy of the currently-committed `playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, and `scripts/generate-playground-nav.mjs`, rather than sourced from a `.frameworks/frontend/templates/playground/` seed directory the way brand's `init` sources its `cp -r` copies. This is a real, accepted maintenance cost: the embedded copies can drift from the real `playground/` files if those are edited in a future phase without a corresponding SKILL edit. Flagged explicitly for Phase 3 review's awareness, not hidden.
- One further deliberate divergence within the embedded copies: `scripts/generate-playground-nav.mjs`'s comment header was reworded (the real committed file's comments literally contain the string `npm run design:nav` / `npm run design:dev`) to describe the scripts by bare name only, since the portability grep bans the literal substring `npm run` anywhere in the deliverable. The evaluator verified this rewording is functionally equivalent (the `package.json`-edit instruction now writes `"design:dev": "node scripts/generate-playground-nav.mjs && vite --config playground/vite.config.ts"` rather than the actual committed `"npm run design:nav && vite --config playground/vite.config.ts"`) and arguably more portable (not coupled to a specific package manager's run-script prefix) — documented by the evaluator as a Low, non-blocking observation.

**Impact on remaining tasks:**
- fr-4-1 (sitemap route) and fr-5-1 (wireframe route) depend on fr-3-1 and should treat the resolved subject-resolution order and the empty-`wireframes/`/`library/`-with-no-sitemap-stub scaffold shape as settled precedent, not open questions.
- No plan or spec edit is needed — the decision was explicitly delegated to this task, and the resolution is recorded here plus in the task-level `deviations` array as the durable record.

### Disposition Shifts

**Reinforced patterns:**
- The brand `init` archetype's four-step shape (Lifecycle Role / Pre-Flight Idempotence Check / Create Directories / Write Scaffold Files / Verification) transfers cleanly to a second framework with only additive, non-conflicting sections inserted where the domain genuinely differs (subject/target resolution).
- The "read in place, never copy framework-layer templates into per-target state" principle, first established implicitly by `context-consumption.md` (fr-1-3), now has a concrete counter-example against brand's copy-based approach — worth carrying forward explicitly if a future framework's `init` faces the same choice.

**Challenged patterns:**
- None. The brand archetype's own philosophy ("`init` does not populate the scaffold with subject-specific content") was reinforced, not challenged, by the empty-`wireframes/`/`library/` decision.

**New patterns emerged:**
- "Present-then-skip / absent-then-lay-down" as a named, reusable conditional-scaffold shape for any future `init` route across frameworks that must serve both a from-scratch adopter and a project where shared infra is already committed — applicable wherever a framework's `init` route must bootstrap infra shared across multiple targets/subjects rather than infra scoped to one.

### Validations
No validations configured for this task (`validations: []` in tasks/index.yaml — a markdown-only SKILL-authoring task, no type-check/lint/build/browser gates apply).

### Issues encountered and fixed
None reported by the generator beyond the self-corrected portability grep (an initial draft of line 14 named `website` as an example without the explicit "e.g." framing the portability check requires; corrected before the generator's own handoff, and independently re-verified clean by the evaluator).

### Learnings
- Pattern discovered: the "present-then-skip / absent-then-lay-down" conditional-scaffold shape for cross-target/cross-project shared infra in an `init` route.
- Gotcha found: embedding shared-infra file bodies inline (forced by a single-file deliverable scope) creates a drift risk against the real committed source files that a `.frameworks/{framework}/templates/{infra}/` seed directory would avoid; accepted here because the task scoped the deliverable to exactly one file.
- Integration point: `init`'s three-step subject-resolution order (existing subject dir -> cross-framework sibling `subjects/` tree consensus -> ask) gives fr-4-1/fr-5-1 (and later fr-6-1/fr-7-1) a settled subject-resolution contract to build on rather than re-deriving it.

### Assumption Validation Log audit

Read `.context/praxis/specs/frontend-framework/spec.md` (lines 102–127) and confirmed the Assumption Validation Log is present with rows A1–A7. Phase 3 (`init`, a deterministic scaffold route) exercises no new AVL row: the rows the spec's Review Triggers name for this phase's neighbourhood (A3 — dual-consumer nav; A6 — port hypothesis, partial) were already exercised and dispositioned at Phase 2 (`fr-2-review`), and A5 (templates hold design-artefact shape, not question-corpus shape) was confirmed at Phase 1 (`fr-1-review`). fr-3-1's deliverable is scaffold-authoring prose with no live render, no port exercise, and no nav-consumption behaviour of its own — it has nothing to add evidence toward any of A1, A2, A4, or A7 either. All seven rows are left exactly as-is; this is a stated "no row closes this phase" disposition, not a silent skip. The Phase 3 review (`fr-3-review`) remains the natural closer of any Phase-3-scoped AVL disposition, should one emerge from the review pass itself.

### Portability contract note (not a deviation)

The SKILL's zero-hit `wp-component-editor`/tooling-token grep (re-run independently by both the generator and the evaluator, both clean) is the `three-layered-portability-discipline` lesson's contract, not a design choice — it is not recorded in the deviations array. The scaffolded paths throughout Steps 2–4 use `{subject}`/`{target}` placeholder form exclusively; the two `website` hits in the file are both explicitly framed as illustrative examples (`e.g. \`website\`...`).

### Lessons Applied
`three-layered-portability-discipline` — Applied at all three layers per the generator's handoff: Layer 1 (prose states subject/target are parameters throughout, `{subject}`/`{target}` placeholder form in every scaffold path), Layer 2 (canonical placeholder content — inline scaffold file bodies carry zero project-identifying content or use substitution markers), Layer 3 (evaluator re-ran the confirmatory grep independently at review time, zero hits, matching the generator's own re-run).

`agent-git-discipline` — Universal lesson, visibly present: no `git add`, `git commit`, or any state-changing git command was run by the generator or evaluator; only read-only `git status --porcelain`, `git diff --stat`, and `rg`/`wc`/`find`/`ls` commands were used to verify the deliverable and confirm scope discipline.

### Next action
- Proceed to `fr-3-review` (Phase 3 review — init route), which depends on `fr-3-1` and is the next task after this one per the task index dependency graph.
- Phase 3 review should independently confirm the present-then-skip conditional's dormancy in this repo (all shared infra already committed) does not mask a latent bug in the absent-then-lay-down branch, since that branch is unexercised by any live run in this dogfooding project.

---
