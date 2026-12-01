## Session 10 - 2026-08-06T11:15:00Z DEVIATION SESSION

### Task: fr-4-1 - Author `.frameworks/frontend/routes/sitemap/SKILL.md` — conversational whole-site IA authoring from sibling context

**Status**: passed
**Complexity**: 2hr -> actual: in line with estimate

### What was done

- Authored `.frameworks/frontend/routes/sitemap/SKILL.md` (new file, new `routes/sitemap/` directory)
  — the first conversational route SKILL in the `frontend` tree. It mirrors the proven conversational
  archetype at `.frameworks/brand/routes/brand-framework/SKILL.md`: full user-invocable frontmatter,
  `## Philosophy and Lifecycle Role`, `## Context Loading on Startup` (pre-init probe ordered ahead of
  the sibling-context reads), `## Pre-init Refusal`, a four-phase `## Phase-Gated Session Flow` (each
  phase closing on the verbatim canonical gate sentence — confirmed by `rg` returning exactly four
  hits, one per phase), a task-appropriate named four-element contract, `## Boundaries`, and
  `## What This Route Does NOT Do` — while dropping the brand runner's framework-specific machinery
  (no question corpus, no coverage lenses, no per-framework versioning), since the sitemap route is
  dispatched directly and writes exactly one non-versioned artefact per target,
  `.context/frontend/subjects/{subject}/targets/{target}/sitemap.md`.
- Produced `generator/validation-evidence.md`, the behavioural-validation record required by
  `conversational-skill-validation-discipline`. The generator ran main-thread as the SKILL's own
  runtime and exercised two scenarios, recording each verbatim with source citations: Scenario 1 (a
  fresh target scaffolded to mirror `init`'s layout but with no `sitemap.md`, reaching the first
  Phase 1 -> Phase 2 gate, with three live sibling excerpts — discovery foundation intent, marketing
  primary-conversion-door, brand voice cue — surfaced and `rg -F`-verified byte-for-byte, plus the
  simulated acceptance turn `yes`) and Scenario 2 (the paired-negative Pre-init Refusal path, target
  state tree absent, all three required refusal elements present, nothing written). A throwaway
  fixture target tree (`fr4-fixture`) was built to mirror `init`'s scaffold, exercised, and removed at
  close — confirmed via the evidence's Cleanup section and independently re-verified by the evaluator's
  Behavioural-S5 check (`ls .context/frontend` -> No such file or directory; `git status --short
  .context/` clean apart from expected task-folder bookkeeping).
- `git status` and `git diff --stat` confirm the deliverable footprint: `.frameworks/frontend/routes/
  sitemap/` untracked (the new SKILL.md), `.context/praxis/specs/frontend-framework/tasks/fr-4-1/
  generator/validation-evidence.md` untracked, plus the expected task-folder handoff/process-reflection
  bookkeeping files (`handoffs/evaluator-result-1.md`, `handoffs/generator-result-1.md`, `handoffs/
  process-reflection-evaluator.md`, `handoffs/process-reflection-generator.md`, and a modified
  `handoffs/index.yaml`, 11 insertions / 1 deletion). No `.ts`/`.tsx`/`.php` files changed; the
  Phase 1–3 deliverables and Phase 2 playground infra are untouched.
- Evaluator ran the markdown-only deliverable variant (Phase S, Phase P, Phase Q, the load-bearing
  Phase Behavioural-S across all five sub-checks S1–S5, Phase Po portability grep, and a
  Runtime-Re-verification-Embedding check in place of Phase C) and returned **verdict: pass** with
  zero findings across every phase — no Critical, High, Medium, or Low.

### Deviations from Plan

**Expected approach:**
The session-skill advisory template (`generator/session-skill.md`) sketches a generic conversational
route shape — phase-gated flow, a named four-element contract, re-entry handling — but leaves the
concrete phase decomposition, the exact shape of the four elements, and the artefact's self-commit
question as generator-resolved latitude, per the task prompt's explicit delegation.

**Reality required:**
Three concrete resolutions had to be made and recorded because the generic template's default
four-element shape (re-entry / skip-with-reason logging / coverage-map tracking / session-artefact
format) does not map onto a route with no question corpus and no coverage lenses.

**Why the deviation:**
- The task prompt explicitly named these three decisions as delegated latitude requiring recording,
  not silent resolution.
- The generic four-element template assumes machinery (skip-logging, coverage-map tracking) that has
  nothing to track for a whole-site-IA authoring route.

**What assumption was wrong:**
No assumption was wrong — this is not a runtime correction of a bad assumption but the intended
exercise of planner-delegated latitude, settled once and recorded for audit-trail continuity.

**What this teaches us:**
- The session-skill archetype's four-element shape is a discipline (four independently spot-checkable
  elements), not a literal template — future conversational routes with different domain concerns
  (no question corpus, no coverage lenses) should expect to re-derive task-appropriate element names
  while preserving the four-element count and independent-checkability discipline.
- The self-commit-vs-defer-to-human question is genuinely open at the spec level (silent on route
  self-commit) and each conversational route may need to resolve it individually against its own
  human-in-the-loop framing.

**Impact on remaining tasks:**
- fr-5-1 (wireframe) and fr-6-1 (design) are the next conversational routes under the same
  `generator/session-skill.md` advisory template and will face the same three latitude points; this
  session's resolutions (four-phase decomposition shape, task-appropriate four-element contract,
  defer-to-human commit) are a precedent they may reference but are not bound to.
- No spec or plan update is needed — the delegation was anticipated and pre-approved at task-creation
  time.

### Disposition Shifts

**Reinforced patterns:**
- The brand `brand-framework` conversational archetype (full frontmatter -> Philosophy -> Context
  Loading -> Pre-init Refusal -> Phase-Gated Session Flow -> Four-Element Contract -> Boundaries ->
  What This Route Does NOT Do) generalises cleanly to a second framework tree (`frontend`) with
  domain-specific content swapped in and framework-specific machinery dropped.
- `conversational-skill-validation-discipline`'s main-thread-execution requirement produces evidence
  the evaluator can independently re-verify (Behavioural-S1–S5 all passed against independently
  re-read live sources), confirming the discipline's value over a subagent-dispatched static-prose
  audit.

**Challenged patterns:**
- None. Both scenarios passed without requiring any SKILL prose modification.

**New patterns emerged:**
- A paired-negative validation shape (one scenario reaching the first gate on the happy path, one
  scenario exercising the pre-init refusal) gives the evaluator two independently-checkable branches
  of the same Context Loading step-3 routing decision from a single generator pass, without needing a
  third scenario for the re-entry (prior-artefact) path — that path's routing options are left as
  SKILL-prose-only verification (per Behavioural-S3) since the evidence set didn't need to exercise it
  to reach a pass verdict.

### Validations

Markdown-only deliverable — `validations: []` in `tasks/index.yaml` for `fr-4-1`. Type-check, lint,
test, build, and browser are all not-applicable per the evaluator's markdown-only variant. Evaluator
verdict: **pass**, zero findings.

### Assumption Validation Log audit

Read `.context/praxis/specs/frontend-framework/spec.md`'s `## Assumption Validation Log` (confirmed
present, rows A1–A7, lines 106–114). Phase 4 is the first conversational route and touches **A1**
(route decomposition sitemap/wireframe/design/library + init is the right split). The generator's
`validation-evidence.md` proposes **Confirmed (partial)** for A1, grounded in Scenario 1 observations
#1–#8 and Scenario 2 observations #1–#6: the sitemap slice of the decomposition reads sibling context
and `init`'s scaffold correctly, refuses cleanly when `init` has not run, and owns exactly the
whole-site-map altitude with no overlap into wireframe/design/library.

This documentation step does **not** flip A1's `Current Status` in `spec.md` — it remains `Pending`.
Authoring and validating one route out of the four-plus-`init` split is partial evidence for the
sitemap↔init seam and the sitemap↔downstream boundary only; it says nothing yet about the
wireframe/design/library seams that Phases 5–7 will exercise. Flipping to `Confirmed` on this evidence
alone would overclaim; flipping to `Refined` would misrepresent partial supporting evidence as a
qualification with a counterexample, which is not what occurred (no counterexample surfaced — the
split held for the slice tested). The honest disposition is: partial supporting evidence recorded here
in the session/handoff audit trail, row left open at `Pending`, full close deferred to `fr-4-review`
(the natural closer for a Phase-4 disposition) or later phases once the remaining route seams have
evidence.

Rows A2 (content-stage messaging derivation — a wireframe/Phase-5 concern), A4 (model-judged visual
diff — a design/Phase-6 concern), A6 (Tailwind->Blade port — a design/playground concern), and A7
(interactivity judged statically — a design/Phase-6 concern) get no evidence this phase and are left
as-is. A3 and A5 are already `Confirmed` from Phases 2 and 1 respectively and this phase adds no
independent evidence to either (A5's `sitemap.md` template was consumed consistently with its
already-confirmed shape, not re-tested).

### Portability and runtime re-read (contracts, not deviations)

Two items the evaluator confirmed are contracts the SKILL satisfies, not generator deviations, and are
recorded here as prose per the task prompt's instruction not to log them as deviations:

- **Portability**: `rg -i "wp-component-editor|wce-config|sek\.dev|tom-hopkins"` over the SKILL.md
  returns zero hits; subject and target are always `{subject}`/`{target}` parameters, and the one
  `website` hit found by the evaluator's broader `\bwebsite\b` grep is the phase's own illustrative
  carve-out ("e.g. `website`"), not a baked-in literal.
- **Runtime re-read**: the SKILL embeds a "the live file wins" re-verification instruction in both
  `## Context Loading on Startup` and Element 2 (`Sibling-Context Ingestion and Runtime Re-read`),
  directing its future runtime to re-read live sibling artefacts rather than trust a frozen snapshot —
  the two-level `spec-assumption-verification` discipline the task prescribed.

### Lessons Applied

- `conversational-skill-validation-discipline` — Applied at the behavioural-validation level. The
  generator ran main-thread as the SKILL's own runtime (no subagent dispatch), producing each scenario
  response from the authored SKILL prose and recording it verbatim in `validation-evidence.md` with
  source citations the evaluator's Phase Behavioural-S independently re-verified (S1–S5, all passed).
- `spec-assumption-verification` — Applied at both levels (template-author-embeds-runtime-
  reverification sub-pattern). Authoring-time: every sibling excerpt quoted in the validation evidence
  was `rg -F`-verified byte-for-byte against its live source before recording. Runtime: the SKILL
  itself carries a runtime re-read instruction in two places (`## Context Loading on Startup` and
  Element 2), so future invocations re-check live sources rather than trusting a frozen snapshot.
- `agent-git-discipline` (universal, visibly present) — No `git add`/`git commit` was run by the
  generator or the evaluator; only `git status`/`git diff` for state inspection. The authored SKILL
  extends the same discipline to its own runtime (Boundaries: "Does not commit its own artefact").
- `out-of-scope-validation` (universal) — Not separately load-bearing this task: the generator's
  Coordination notes section reports none, and no out-of-scope finding was deferred by either the
  generator or the evaluator.

### Next action

- Dispatch `fr-4-review` (Phase 4 review — sitemap route). Phase 4 is not yet complete: `fr-4-1` is
  now `passed` but `fr-4-review` (also phase 4, `dependencies: [fr-4-1]`) remains `pending`.
- `fr-4-review` is the natural closer for A1's partial-vs-full AVL disposition recorded above — no
  spec.md edit is needed before that review runs.

---
