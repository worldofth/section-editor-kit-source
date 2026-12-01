# Code Review: frontend-flow-restructure - Phase 5: Rendered Wireframe Route

## Summary

Phase 5 has a single implementation task (`ffr-5-1`). It rewrote `.frameworks/frontend/routes/wireframe/SKILL.md` from a text-only two-stage route (a Priority-Guide content stage plus a layout-variant stage) into a **render** route: it now fans cheap, divergent, **neutral-token grayscale layout variants** as `.astro` pages into the Astro playground, reusing the `design` route's playground-drive + `agent-browser` mechanics **minus** the design-only expressive apparatus (detector floor, motion pass, expressive-budget direction-contract, adversarial pre-read). Four ancillary changes rode along: the SKILL frontmatter `description`/triggers were rewritten (an authorised override of `praxis-route-update`'s no-frontmatter rule because the route's nature changed), the retired `page-scaffold.md` template was deleted, the `priority-guide.md` footer was repointed off the deleted template, and the `wireframe` catalogue entry in `routes.md` was reworded to the render-only scope. A live `agent-browser` render road-test proved a grayscale variant renders deterministically and closed Assumption A3 to Confirmed.

The load-bearing dimension for this review is **render-only scope correctness** — the inverse of Phase 4's text-only check: the route must RENDER neutral grayscale variants AND have SHED the content stage, without leaking any design-only apparatus in as a wireframe activity. Every focus-area check holds. The review reproduced the boundary greps, the coordination-note sweep, the determinism hash, and the scope-containment diff independently.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/wireframe/SKILL.md` | wholesale rewrite | PASS |
| `.frameworks/frontend/templates/page-scaffold.md` | deleted | PASS |
| `.frameworks/frontend/templates/priority-guide.md` | footer comment only | PASS |
| `.frameworks/frontend/routes.md` | wireframe catalogue entry only | PASS |
| `.context/.../spec.md` | AVL row A3 only (Pending → Confirmed) | PASS |
| `.context/.../progress/` + `tasks/` | session-015, handoffs, screenshots, index bookkeeping | PASS |

`git diff HEAD~1..HEAD --name-status` confirms exactly the above and nothing else. Zero `.ts` / `.tsx` / `.php` source touched. `design/SKILL.md`, `init/SKILL.md`, `content-hierarchy/SKILL.md`, `composition-model.md`, and the pin templates are absent from the diff — all untouched.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Docs-only diff; zero source files changed |
| Lint | N/A | Docs-only diff; zero source files changed |
| Tests | PASS | Evaluator ran full suite: 135 files / 2123 tests green on the docs-only diff (`test-failures-never-out-of-scope` guard satisfied). No source touched, so no regression surface. |
| Build | N/A | Docs-only diff |

## What's Good

- **Render-only scope is cleanly separated.** The route reads `pages/{page}/content-hierarchy.md` as a soft input and authors no content stage of its own; "Does not author the page's content hierarchy… that's `content-hierarchy`'s job now" is explicit in *What This Route Does NOT Do*. The content stage is genuinely shed.
- **The four design-only apparatus pieces are named as negations in four places** (Philosophy L26, Phase 2 L96, Phase 3 L104, Element 3 L141, plus the *Does NOT Do* list L169) — each explicitly "design-only," none authored as a wireframe activity. This forward-guards against a future runtime reintroducing them.
- **Neutral = restrained-every-axis is wired to the live contract, not hardcoded.** Context Loading step 10, Element 3, and Philosophy all instruct a runtime re-read of `design-contract.md`'s `budget-axes:` frontmatter + `## Expressive-budget axes` body ("Do not hardcode the axis list from this prose"). This is exactly the machinery AVL A3 asserts.
- **No pin-schema drift.** The only pin-field token appearing (`budget-profile`) is inside design-attributed negation prose ("declares no budget-profile"); there is an explicit self-guard ("Any pin-field enumeration in this SKILL would be a cross-source-parity finding; this route is not a schema source"). The route did not become a seventh schema source.
- **The road-test evidence is complete and independently reproducible.** All three screenshots present (31k each); `det-1.png`/`det-2.png` re-hashed to `4112aa3525a204c86c7ce237f322856f` byte-identical, matching the recorded claim; grayscale proven programmatically (`nonGrayCount: 0`, `sekPrimaryTokenDefined: false`); throwaway fixture confirmed gone (`ls playground/src/pages/zzz-ffr51-rt` errors).
- **Two-level runtime re-read discipline** (live Astro tree + live `design-contract.md`) is authored as its own closing note in Context Loading and restated in Element 2 — a genuinely defensive against-drift construction.

---

## Section 1: Code Findings

No Critical, High, Medium, or Low findings. Every Phase-5 focus area was verified and holds; the enumerated verifications below are recorded as evidence rather than as findings.

### Critical (C)

None.

### High (H)

None. The load-bearing render-only-scope checks all passed:
- **Content stage shed** — route reads `content-hierarchy.md` as soft input; authors no Priority-Guide content stage (verified by full read + the *Does NOT Do* disclaimer).
- **No design-only apparatus leaked in** — `rg -ni 'design-floor|design-motion|adversarial|budget-profile|detector floor|motion pass'` returns 5 hits, every one design-only negation prose read in context, never a wireframe activity.
- **Render road-test genuinely proved a grayscale render** — served surface + direct-URL nav + computed-styles eval (`nonGrayCount: 0`) + byte-identical determinism (md5 re-verified) + cleanup confirmed. Screenshot present, not absent.
- **No leak into a later-phase-owned file** — `design/SKILL.md`, `init/SKILL.md`, `composition-model.md`, pin templates, specs' Data Models all absent from the diff.

### Medium (M)

None. Verified:
- **Write-path coherence** — writes durable notes under altitude `pages/{page}/wireframes/` (+ `sections/{section}/wireframes/`), renders `.astro` under `playground/src/pages/{target}/{page}/`; the flat `wireframes/{page}.md` shape is absent (`rg 'wireframes/\{page\}\.md'` → 0 hits). Pre-Phase-7 ad-hoc directory creation is documented (Phase 4 close / Element 4 interim note); Pre-init Refusal fires only when the *target* tree is absent (distinct from the soft missing-content and self-handled missing-wireframes-dir cases).
- **Non-enforced bidirectional movement** — present twice (Philosophy paragraphs 1–2), a spec acceptance criterion satisfied.
- **AVL A3 disposition faithful, not overclaimed** — spec.md diff scoped to the A3 row only (Data Models untouched); A3 → Confirmed on a solid full-grayscale-render road-test. Given `nonGrayCount: 0` and byte-identical determinism, a full **Confirmed** (not partial-Pending) is the correct disposition; the recorded outcome does not overclaim relative to the evidence.

### Low (L)

None.

### Process Observations

#### Common Friction Points

None. A single-task phase; the one process reflection set (generator/evaluator/documentation) reports no friction. The reuse-vs-lighter Astro decision was pre-delegated and resolved cleanly against the live composition model.

#### Effective Patterns

- **`handoff-runtime-read` paid off directly.** The generator read the live `design/SKILL.md` and found it still describes the stale pre-Astro flat playground model; rather than mirror stale prose, the wireframe route bound to the live Astro tree and authored a lighter variant. The stale design prose is correctly captured as the `-> ffr-6-1` coordination note rather than silently propagated.
- **Forward-guarding negations.** Naming each omitted design-only apparatus piece explicitly (rather than merely not mentioning it) is a reusable pattern for scope-boundary routes — it prevents a future runtime from reintroducing the omitted machinery.

#### Prompt Improvement Recommendations

None. The task prompt's pre-approved-latitude framing (folder pinned, notes shape delegated) produced a clean result with no scope confusion.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ffr-5-1`'s prescribed lessons are `conversational-skill-validation-discipline` and `deterministic-dispatch-vs-dynamic-execution`. The progress session (`session-015`) also records `cross-source-schema-parity`, `handoff-runtime-read`, and `spec-assumption-verification` as applied.

- **`conversational-skill-validation-discipline` (weight 4) — genuinely applied.** The `[browser]` road-test ran main-thread in the generator's own shell/tool context with no nested `Agent`/`Task` dispatch (verified: `validation-evidence.md` contains no subagent call and explicitly states main-thread execution). The evaluator *verified recorded evidence* rather than re-running the road-test (Phase Br: "VERIFIED, not re-run"), and independently re-hashed the screenshots and re-checked cleanup — the correct evaluator discipline for this lesson. Confirmed, not merely cited.
- **`deterministic-dispatch-vs-dynamic-execution` (weight 3) — genuinely applied.** The SKILL keeps the deterministic dispatch surface (`/frontend wireframe {target} {page}` → route file by name, positional arg resolution) as Context Loading step 1, distinct from the dynamic render facilitation, and states the split explicitly in Philosophy ("Do not fold arg resolution into the render facilitation"). Confirmed in the code.
- **`cross-source-schema-parity` (weight 5) — applied as the parity guard.** The rewrite restates no pin-field schema; the only pin token present is design-attributed negation, with an explicit self-guard. Confirmed.
- **`handoff-runtime-read` (weight 5) and `spec-assumption-verification` (weight 3) — applied.** Live-source reads drove the reuse-vs-lighter decision; the axis list was verified against the live contract at authoring time AND a runtime re-read instruction was embedded. Confirmed.

No discrepancies: no lesson claimed-but-contradicted, no prescribed-but-unmentioned lesson, no clear violation of a non-prescribed lesson.

### Suggested Actions

- **No new lessons recommended.** The patterns exercised this phase (main-thread behavioural validation, deterministic-vs-dynamic split, parity guard, runtime re-read) are all already captured as lessons and were applied well; nothing novel surfaced that is not already a lesson.
- **No weight adjustments.** `conversational-skill-validation-discipline` (4) and `deterministic-dispatch-vs-dynamic-execution` (3) both earned their prescription cleanly this phase, but a single successful single-task application is not grounds for a ±1 change.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ffr-5-1` (single task, no `task-creation-result.md` was present in the handoffs directory; assessment drawn from the generator/evaluator/documentation handoffs and the prompt's evident intent):

- **Prompt effectiveness.** The generator produced exactly what the render-route rewrite intended: a house-style SKILL rewrite that renders neutral grayscale variants, sheds the content stage, omits the design-only apparatus by explicit negation, and closes the two ffr-4-1-targeted coordination notes. The five pre-approved deviations (frontmatter rewrite, reuse-vs-lighter Astro, altitude write path, page-scaffold retirement, durable-notes shape) were all delegated latitude the prompt explicitly granted — no unapproved deviation.
- **Prompt issues.** None traceable to prompt ambiguity. The one genuinely open decision (reuse design's Astro conventions vs. author lighter) was pre-delegated and resolved against the live model with a documented rationale.
- **Template catalogue usage.** The evaluator template `evaluator/prompt-markdown-with-browser-roadtest.md` fit the deliverable shape (markdown + generator-recorded `[browser]` road-test) exactly — the evaluator verified rather than re-ran the road-test, which is the correct discipline for a conversational SKILL's behavioural validation.
- **Validations accuracy.** The `[browser]` validation was correct and sufficient: it forced a live render + determinism + cleanup proof, which is what closes A3. Nothing was too strict or too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-5-1 | generator + evaluator (markdown-with-browser-roadtest) + documentation | 5 pre-approved design-decision deviations (all `budget_counted: false`) | None structural — handoffs matched expected formats; all prescribed evaluator checks (Phase S/P/Q/Br/Po) ran |

### Pattern Observations

- **Customisation candidates**: None. A single-task phase cannot exhibit a 2+-task recurring customisation pattern.
- **Context removal candidates**: None observed unused.
- **Optional step candidates**: None skipped.
- **Handoff format candidates**: None — the `validation-evidence.md` road-test format was complete and downstream-parseable (the evaluator and this review both consumed it without gaps).

### Specific Recommendations

None. The single-task phase produced no cross-task template signal. The `evaluator/prompt-markdown-with-browser-roadtest.md` template performed exactly as intended for a render-route behavioural validation and needs no change.

---

## Phase 5-Specific Analyses

Per the review prompt, Phase 5 is a single-route scope/boundary review with no quantitative per-key or per-source matrix; no phase-specific appendix is warranted. The render-only-scope focus areas are routed into Sections 1–3 above. Recorded here only: the **open coordination-note sweep disposition**, which the base methodology requires be closed out.

**Coordination-note sweep disposition (base template step 9):**

- `[ffr-4-1] routes.md` — wireframe catalogue entry described a content stage → **Resolved-in-phase.** The entry was reworded to render-only scope (verified in the diff; content-stage triggers dropped). Source token flipped `(open)` → `(closed: phase-5-review)` in `session-013.md`.
- `[ffr-4-1] priority-guide.md` — footer referenced retiring `page-scaffold.md` → **Resolved-in-phase.** Footer repointed off the deleted template to wireframe's rendered variants + design's styling (verified in the diff). Source token flipped `(open)` → `(closed: phase-5-review)` in `session-013.md`.
- `[ffr-4-1] init/SKILL.md` — init does not scaffold the altitude structure → **Re-carried.** Belongs to Phase 7 / ffr-7-1; the interim ad-hoc-directory workaround is correctly documented in the wireframe SKILL.
- `[ffr-1-1] init/SKILL.md` DRIFT-GUARD playground-infra mirrors → **Re-carried.** Belongs to Phase 7 / ffr-7-1.
- `[ffr-5-1] design/SKILL.md` (new) — design still consumes "page-scaffold sections" and the flat `wireframes/{page}.md` path → **Re-carried.** Carry-forward integrity confirmed: `rg -c 'wireframes/\{page\}\.md' design/SKILL.md` → 10 hits, `rg -c page-scaffold design/SKILL.md` → 5 hits; both drifts are live at HEAD, correctly deferred to Phase 6 / ffr-6-1.
- `[ffr-5-1] init/SKILL.md` (new) — init lists the now-deleted `page-scaffold.md` among templates → **Re-carried.** Carry-forward integrity confirmed: `rg -c page-scaffold init/SKILL.md` → 2 hits; deferred to Phase 7 / ffr-7-1.

All open notes dispositioned; two closed, four re-carried with integrity confirmed. None silently carried past.

**Boundary integrity, frontmatter, road-test, and status-count (verified):**
- Commit scope is exactly the four framework deliverables + spec.md AVL-A3 + task bookkeeping; no leak into any sibling/later-phase file.
- Frontmatter: `name: wireframe`, `argument-hint: <target> <page>`, `user-invocable: true`, `model: opus`, `effort: max` all preserved; `description`/triggers rewritten to render nature (the old "two taste-free stages" description is gone).
- `page-scaffold.md` deleted (`ls` errors); `routes.md` `## Status` still reads "All six routes" (count undisturbed).
- Four verbatim phase gates present; two-level runtime re-read present; positive Boundaries statement naming playground + `agent-browser` infra-driving as the route's job present.
- Road-test: 3 screenshots present; determinism md5 re-verified byte-identical; throwaway `zzz-ffr51-rt` fixture confirmed removed.

---

## Recommendation: APPROVE

The render-only-scope verdict is clean. The route correctly renders neutral-token grayscale variants into the Astro playground, has genuinely shed the Priority-Guide content stage (now `content-hierarchy`'s), omits all four design-only apparatus pieces by explicit forward-guarding negation, writes to the altitude `pages/{page}/wireframes/` folder (not the flat path), restates no pin schema, states the non-enforced bidirectional movement, and preserves the frontmatter's non-`description` fields. The live `agent-browser` render road-test genuinely proved a grayscale render with byte-identical determinism (independently re-hashed) and clean fixture teardown, correctly closing AVL A3 to Confirmed without overclaim. Boundary integrity holds — no leak into any later-phase-owned file. The two ffr-4-1 Phase-5-targeted coordination notes are resolved-in-phase and their source tokens flipped to `(closed: phase-5-review)`; the remaining four open notes are legitimately re-carried to Phases 6–7 with carry-forward integrity confirmed.

No findings at any severity. None of the BLOCK conditions (content stage not shed / design-only apparatus leaked / render never proven / later-phase file leaked) is present, and there are no fixable findings warranting REQUEST_CHANGES.
