# Code Review: frontend-flow-restructure - Phase 4: content-hierarchy Route

## Summary

Phase 4 has a single implementation task, `ffr-4-1`: author the new `content-hierarchy` route SKILL — the first, text-only, page-only stage of the restructured three-stage pipeline (`content-hierarchy` → `wireframe` → `design`) — by extracting the content half of the existing `wireframe` route, and register it in the route catalogue. The load-bearing dimension is **scope correctness**: content-hierarchy must be text-only AND page-only, with a cleanly-held layout boundary against the wireframe route (which still carries structural layout notes in its layout stage).

The deliverable is exactly two source surfaces: a new `.frameworks/frontend/routes/content-hierarchy/SKILL.md` and a two-hunk edit to `.frameworks/frontend/routes.md` (Status count five → six; a new Planning catalogue entry between `sitemap` and `wireframe`). The route was authored freshly against sibling conventions (`sitemap`/`wireframe` SKILLs, `priority-guide.md`, `composition-model.md`, `context-consumption.md`, `communication-style.md`, `init/SKILL.md`) rather than copy-trimmed, with the content-stage substance lifted from `wireframe`'s Phase 2 / Elements 2–4.

The text-only/page-only boundary is held cleanly and repeatedly. The route is sharper than its wireframe-content-stage predecessor: it permits **zero** layout notes — not even a structural one such as a column count or a breakpoint grouping — and this cut is stated at four independent structural locations (Philosophy, Phase 2, Element 3, What-This-Route-Does-NOT-Do). Every one of the twelve `layout|breakpoint|colour|component` hits in the SKILL is negative-assertion prose; none permits a layout activity. The write path targets the altitude `pages/{page}/content-hierarchy.md` shape from the composition model (not the flat `wireframes/{page}.md` shape), with the pre-Phase-7 interim (route creates its own `pages/{page}/` dir under an existing target tree) documented and cleanly distinguished from the Pre-init Refusal (which fires only on a missing *target* tree). Registration is correct, the Status count is reconciled, and the wireframe entry is deliberately left un-reworded per the Phase-5 ownership boundary.

This is a clean, well-scoped, well-bounded single-SKILL deliverable. No code findings at any severity. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/content-hierarchy/SKILL.md` | new (167 lines) | PASS |
| `.frameworks/frontend/routes.md` | +5 / -1 (Status line reconciled; Planning entry added) | PASS |
| `.context/praxis/specs/frontend-flow-restructure/tasks/index.yaml` | ffr-4-1 → passed; 3 pre-approved deviations recorded | PASS (bookkeeping) |
| `.context/praxis/specs/frontend-flow-restructure/progress/index.yaml` + `session-013.md` | session 13 registered | PASS (bookkeeping) |
| `ffr-4-1/handoffs/*` | generator/evaluator/documentation results + reflections | PASS (bookkeeping) |

Commit `cae39cac` (`[ffr-4-1]: feat - Author content-hierarchy route SKILL and register in routes.md`). The commit's `--name-status` shows only the two source surfaces plus task-folder bookkeeping. `wireframe/SKILL.md`, `templates/priority-guide.md`, the pin templates, `composition-model.md`, and `init/SKILL.md` are **not** in the diff — verified byte-untouched. `git status` is clean at review time. **No scope drift.**

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | `validations: []` — markdown SKILL + catalogue edit; confirmed against `config/commands.json`. No type-check/lint/test/build/browser gate applies. |
| Lint | N/A | as above |
| Tests | N/A | as above |
| Build | N/A | as above |

The gate for this deliverable is structural + qualitative review plus a portability grep, which the `evaluator/prompt-markdown-only.md` variant (Phases S/P/Q/Po) provides. Reviewer independently re-ran the load-bearing greps (see What's Good and Section 1) rather than trusting the recorded evaluator passes.

## What's Good

- **The text-only/page-only cut is sharper than the predecessor and stated redundantly.** The "no layout notes at all, not even a structural one such as a breakpoint grouping" line appears in the frontmatter description, Philosophy (line 22), the Phase 2 body and its verbatim gate sentence (lines 85, 87), Element 3 (line 122), Boundaries (line 142), and the What-This-Route-Does-NOT-Do opener (line 152). A well-meaning runtime that reaches for "two-column at md" is steered back at every altitude of the document. Reviewer re-ran `rg -ni 'layout|breakpoint|two-column|colour|color|component'`: all 12 hits are negative-assertion prose; zero permit a layout activity.
- **Write-path coherence with the composition model.** Writes `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/content-hierarchy.md` (the altitude `pages/` shape), stated identically at Element 4, Phase 3, and Boundaries. The pre-Phase-7 reality is handled with a three-way distinction stated in three places (Context Loading step 3, Pre-init Refusal opener, Element 4 interim note): missing *target* tree = hard refusal; missing `sitemap.md` = soft degrade; missing `pages/{page}/` dir = route creates it itself.
- **Clean carry of the pin-schema boundary.** The artefact is explicitly pure durable text with no rendered counterpart — no `render-link`, no `altitude` scalar, no `variant-basis` — because it precedes rendering (Element 4, line 134). The route authors no pins, respecting the ffr-3-1 graph schema boundary.
- **Conversational-route parity is exact.** Frontmatter field set matches `sitemap`'s (`name`/`description`/`argument-hint`/`user-invocable`/`model`/`effort`), phase-gated with verbatim canonical gate sentences at all three boundaries, runs in the main conversation thread, spawns no sub-agents (lines 16, 140), carries the sibling Pre-init Refusal shape and the runtime re-read "the live file wins" discipline (line 41, Element 2). The three-phase flow (vs wireframe's four) is correct and stated explicitly as the deliberate cut, not left to inference.
- **Registration is precise.** `content-hierarchy` entry sits between `sitemap` and `wireframe` in pipeline order, in the markdown-link H3 sibling shape; the Status line is reconciled from "five routes" to "six routes" with `content-hierarchy` added to the planning group; `rg -n 'five routes|six routes'` returns a single "six routes" hit with no surviving "five routes." The `wireframe` catalogue entry is untouched (appears only as unchanged diff context), correctly deferring the reword to Phase 5.
- **AVL disposition is honest.** The documentation step walked all six AVL rows and recorded the explicit "no row closes this phase" disposition (A3 remains Pending/Phase 5, A5 Pending/Phase 8, A1/A2/A4/A6 already Confirmed) rather than a false-absence or overclaim. Verified against `spec.md` §Assumption Validation Log — no Phase 4 row exists.
- **Clean generator/evaluator/documentation runs.** Process reflections report no tool friction beyond a single documented `sage`-in-"message" portability-grep false positive (same class as the codified `\bmake\b`-in-"gates make" collision), correctly dispositioned in context.

---

## Section 1: Code Findings

Issues found in the code changes, categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The load-bearing scope-correctness dimension is fully satisfied: text-only AND page-only is asserted and held with zero layout leakage, and the deliverable authors nothing below the page altitude. The routes.md count was reconciled (no surviving "five routes" drift). Neither BLOCK trigger (layout leak / below-page authoring / leak into a later-phase-owned file) is present.

### Medium (M)

None. Write-path coherence, the Phase-7 coordination note, the non-enforced bidirectional-movement statement (frontmatter, Philosophy line 18, Boundaries line 162, catalogue entry), and artefact-format parity with `priority-guide.md` (`page` / `sitemap-ref` / `grounded-in` + numbered `## N.` content blocks, no invented keys) are all present and correct. Boundary integrity holds — no leak into `wireframe/SKILL.md`, `priority-guide.md`, the pin templates, `composition-model.md`, or `init/SKILL.md`.

### Low (L)

None rise to a code-change finding. Two non-blocking observations, both correctly handled by the task and routed elsewhere in this report:

- The generator handoff surfaces **three** forward obligations where the task prompt named **two**; the third (the `priority-guide.md` footer → retiring `page-scaffold.md`) is additive and well-reasoned, not a shortfall. This is a task-authoring wording nuance, routed to Section 3.
- The interim catalogue overlap (both `wireframe` and `content-hierarchy` entries describe a content stage) is deliberate and tracked; it is re-carried below, not a finding.

### Coordination-Note Disposition

Per the base template's open-coordination-note sweep (`rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` and `tasks/`), four open notes were found. Each is dispositioned; none is silently carried past. All four are legitimately still deferred (the surface each must change belongs to a not-yet-run phase), so all four are **re-carried explicitly (disposition c)**. Carry-forward integrity was verified by confirming each named file actually contains the drift the note describes:

| Note (origin → target) | Drift described | Carry-forward integrity check | Disposition |
|---|---|---|---|
| `[ffr-4-1]` → ffr-7-1 (Phase 7): `init/SKILL.md` | `init` does not scaffold the `pages/`/`sections/`/`elements/` altitude structure content-hierarchy writes into | CONFIRMED — `init/SKILL.md` scaffolds only `wireframes/` and `library/` (lines 16, 98, 104, 473); no `pages/` scaffold. Route creates its own `pages/{page}/` dir in the interim. | Re-carry (c) — Phase 7 owns the init altitude rework |
| `[ffr-4-1]` → ffr-5-1 (Phase 5): `routes.md` | The `wireframe` catalogue entry still describes a "taste-free Priority-Guide content stage" content-hierarchy now owns | CONFIRMED — `routes.md` line 29 still reads "runs a taste-free Priority-Guide content stage — content sorted by hierarchy, no colour, no layout." | Re-carry (c) — Phase 5 owns the wireframe rewrite/reword; interim overlap is deliberate per task instruction |
| `[ffr-4-1]` → ffr-5-1 (Phase 5): `priority-guide.md` | Template footer still references the Phase-5-retired `page-scaffold.md` | CONFIRMED — `priority-guide.md` line 33 footer comment: "those belong to `page-scaffold.md` and the `design` route's variants." | Re-carry (c) — `page-scaffold.md` is live until Phase 5; footer not yet stale; retiring phase owns cleanup |
| `[ffr-1-1]` → ffr-7-1 (Phase 7): `init/SKILL.md` (DRIFT-GUARD) | Files 1–5 (vite/astro/package/tsconfig/postcss) inline-embedded infra mirrors need Phase 7 parity audit | CONFIRMED — standing note carried forward unchanged in session-013 (line 75), not dropped, not falsely closed | Re-carry (c) — Phase 7 owns the infra-mirror parity audit |

### Process Observations

#### Common Friction Points

Single-task phase; no cross-task friction. The one recurring-class friction (portability-grep substring false positive — `sage` inside "message") is already codified in the evaluator template alongside the `\bmake\b` collision, and was dispositioned correctly at evaluation time. No new systemic prompt problem surfaced.

#### Effective Patterns

- **Up-front batched parallel reads of the whole runtime-read list** (eight sibling sources in two batched calls) meant the generator authored with no discovery loops or re-reads (generator reflection `clean_runs`).
- **Grep-the-anchor-before-Edit** for the routes.md Status line (`rg -n 'five routes'` before the Edit) made both edits land first-try.
- **The house-convention empty `context[]` + annotated runtime-read list with a live-files-win override** (mirroring ffr-2-1 / ffr-3-1) correctly avoided a frozen snapshot going stale by dispatch time against live-drifting framework sources.

#### Prompt Improvement Recommendations

One, routed to Section 3: soften the evaluator's Phase Q sub-check that asks it to confirm the generator handoff "carries the COORDINATION-NOTE (open) obligations," since the literal marker is a documentation-step output. Detail below.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ffr-4-1`'s `lessons` array in `tasks/index.yaml` is **empty** — no lessons were prescribed. The progress session (`session-013.md`) self-reports two universal disciplines under `lessons_applied`: `conversational-vs-autonomous` and `spec-assumption-verification`. Per this review's prompt, the check is that these load-bearing disciplines were genuinely applied, not merely cited:

- **`conversational-vs-autonomous` — genuinely applied.** The SKILL is authored as a single-voice, main-thread facilitator: every facilitation instruction (phase gates, re-entry probe, sibling-context grounding, taste-free discipline) lives as prose for a future facilitator, not as an autonomous subagent-dispatching pipeline. Boundaries (lines 140–142, 162) state explicitly that it spawns no sub-agents, runs entirely in the main conversation thread, and auto-dispatches to no sibling route. No dispatch/delegation logic exists in the file. Code evidence confirms the self-report.
- **`spec-assumption-verification` (two-level, template-author-embeds-runtime-reverification sub-pattern) — genuinely applied.** At authoring time the generator verified every sibling convention and path against live source files (reflection `clean_runs` records the eight-source parallel read) and confirmed the "five routes" baseline via `ls`, not the routes.md heading. At the second level, the SKILL embeds the same runtime re-read instruction its siblings carry ("Runtime re-read — the live file wins," Context Loading line 41; per-element re-read pointers in Elements 2 and 4), so its own future runtime re-verifies live templates and sibling trees rather than trusting a frozen snapshot. Both levels are present in the code.

No discrepancies: no claimed lesson is contradicted by the code, no non-prescribed lesson is clearly violated, and both self-reported disciplines are substantiated.

### Suggested Actions

- **No new lessons recommended.** Phase 4 is a clean, precedent-following single-SKILL extraction. Its effective patterns (batched runtime-read list, grep-the-anchor-before-Edit, empty-`context[]`-plus-live-read house convention) are already captured by the ffr-2-1 / ffr-3-1 precedent and the existing `spec-assumption-verification` discipline; there is no novel, transferable, not-yet-captured pattern that clears the bar for a new lesson.
- **No weight adjustments.** No prescribed lesson was exercised (the array was empty), so there is no in-phase application evidence to justify a weight change on any existing lesson.
- **No summary rewrites, deprecations, or merges** indicated by this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ffr-4-1` has a `task-creation-result.md` handoff. Assessment:

- **Prompt effectiveness.** The generator produced exactly what the task-creation reasoning intended: text-only/page-only scope held, the two pinned design decisions (altitude write path; pre-Phase-7 `pages/{page}/` handling) implemented as specified, the three-phase count stated explicitly (not inferred), the artefact-name-vs-H1 reconciliation resolved deterministically (`content-hierarchy.md` file, verbatim `# Priority Guide — {page}` H1), and both routes.md surfaces edited with the wireframe entry left un-reworded. The four task-authoring-review "fix all" tightenings (L1 explicit three-phase count; L2 deterministic H1/filename reconciliation; L3 third coordination note for the footer; L4 `git diff`-scoped Phase Po) all landed and demonstrably prevented ambiguity — no generator struggle traced to any of those surfaces.
- **Prompt issues.** One minor wording mismatch, surfaced by the evaluator (not a defect in output): the Phase Q sub-check asks the evaluator to "confirm the generator's handoff carries the two `COORDINATION-NOTE (open)` obligations," but the literal `COORDINATION-NOTE (open):` line is emitted by the *documentation* pipeline step per `documentation/standard.md`, not by the generator handoff (which only needs to surface the obligations narratively). The evaluator had to reconcile this against `documentation/standard.md` at verification time. Additionally the prompt said "two" obligations while three were legitimately surfaced.
- **Template catalogue usage.** Selections fit the task shape well: `generator/skill-implementation.md` (adapted to the empty-`context[]` house convention), `evaluator/prompt-markdown-only.md` (S/P/Q/Po; Po in the plain ships-across-projects form since content-hierarchy drives no infra), `documentation/deviation.md` (route authoring settled plan-deferred design latitude; carries the explicit "no row closes this phase" AVL disposition). No mismatch caused a deviation.
- **Validations accuracy.** `validations: []` is correct — no type-check/lint/test/build/browser gate applies to a markdown SKILL + catalogue edit. The markdown-only evaluator caught what it should (scope, parity, portability); nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-4-1 | `templates/base/standard-pipeline.yaml` | 7 (empty-`context[]` + annotated runtime-read list; Predecessor Output on composition-model + wireframe; pinned altitude write path + Phase-7 note; Phase Po runs in plain form; two routes.md surfaces confirmed; deviation.md doc variant; sonnet/sonnet/haiku models) | None structural — generator followed the skill-implementation shape; three pre-approved `budget_counted: false` design-latitude deviations (phase structure, artefact naming, write-path settlement), all anticipated by the plan |

### Pattern Observations

- **Customisation candidates:** The empty-`context[]` + annotated-runtime-read-list-with-live-files-win-override adaptation has now recurred across three tasks (ffr-2-1, ffr-3-1, ffr-4-1) for framework-authoring work against live-drifting sources. This is a strong candidate for a first-class variant rather than a repeated per-task customisation — see Recommendation 2. (Flagged here for cross-phase visibility; the decision belongs to the human, and prior phase reviews may already carry it.)
- **Context removal candidates:** None — `context[]` was empty by design; no unused static context files.
- **Optional step candidates:** None — no pipeline step was skipped across a 2+-task pattern within this phase.
- **Handoff format candidates:** None — all handoffs parsed cleanly downstream; the documentation step reported the generator and evaluator handoffs carried everything it needed.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` § the Phase Q coordination-note sub-check guidance (and, at task-authoring time, the generator-vs-documentation obligation-surfacing phrasing in `generator/skill-implementation.md`'s coordination-note reminder).
- **Change**: Reword the check that asks the evaluator to confirm the *generator handoff* "carries the `COORDINATION-NOTE (open)` obligations" to "confirm the generator handoff **surfaces** the forward obligations narratively, even if not yet formatted as literal `COORDINATION-NOTE (open):` lines — the literal marker is emitted by the documentation step per `documentation/standard.md`." Also avoid hardcoding an obligation *count* ("two") in the prompt when the generator may legitimately surface more.
- **Evidence**: ffr-4-1 evaluator process reflection flagged the phrasing overstatement and had to reconcile it against `documentation/standard.md` at verification time; the generator legitimately surfaced three obligations where the prompt named two.
- **Rationale**: Removes a recurring reconcile-at-verification-time overhead and prevents a false "shortfall" reading when a generator surfaces a well-reasoned additional coordination note.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md` § the context-loading / static-context guidance (add a named sub-variant or a callout).
- **Change**: Promote the "empty `context[]` + annotated runtime-read list with a live-files-win override" adaptation from a per-task `customisations` entry to a named, documented option in the skill-implementation generator template, with the selection guidance "use this when the SKILL is authored against live-drifting framework sources that would go stale if snapshotted at dispatch time."
- **Evidence**: The same customisation was authored three times (ffr-2-1, ffr-3-1, ffr-4-1) in this spec.
- **Rationale**: A recurring 3-task customisation is the template-catalogue signal for promoting a customisation to a first-class variant; it removes the per-task re-derivation and standardises the live-files-win discipline. (Note: earlier phase reviews may already carry this recommendation — if so, this is a corroborating third data point, not a new proposal.)

---

## Recommendation: APPROVE

The load-bearing dimension — scope correctness — is fully satisfied. The `content-hierarchy` route is text-only AND page-only with a cleanly-held layout boundary: zero layout notes permitted (sharper than the wireframe content stage it descends from), asserted redundantly at four structural locations, with every layout/colour/component grep hit confirmed as negative-assertion prose. The write path matches the composition model's altitude `pages/{page}/` shape, the pre-Phase-7 interim and the Pre-init Refusal are cleanly distinguished, the pin-schema boundary is respected (no pins authored), non-enforced bidirectional movement is stated, and artefact-format parity with `priority-guide.md` holds with no invented keys.

Registration is correct and count-reconciled (six routes, `content-hierarchy` between `sitemap` and `wireframe`, wireframe entry deliberately un-reworded). Boundary integrity holds — the commit touches only the two intended source surfaces plus bookkeeping; `wireframe/SKILL.md`, `priority-guide.md`, the pin templates, `composition-model.md`, and `init/SKILL.md` are all untouched. Both self-reported universal disciplines (`conversational-vs-autonomous`, `spec-assumption-verification`) are genuinely applied, not merely cited. All four open coordination notes are dispositioned (re-carried, with carry-forward integrity verified against each named file). The AVL disposition is honest — no row closes this phase, correctly recorded.

Neither BLOCK trigger is present (no layout leak, no below-page authoring, no leak into a later-phase-owned file). No code findings at any severity. Only two low-priority template-catalogue wording recommendations, both non-blocking and neither requiring a change to the Phase 4 deliverable.
