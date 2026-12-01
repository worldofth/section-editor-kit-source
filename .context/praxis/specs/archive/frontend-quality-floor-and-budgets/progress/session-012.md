# Session 012 — qfb-4-2: Wire motion pass into route outside determinism envelope

**Task:** qfb-4-2 (Phase 4)  
**Date:** 2026-08-08  
**Status:** PASSED

> **Correction (qfb-review-full, 2026-08-09) — superseded mechanism:** This session records qfb-4-2's *point-in-time* delivery, where the reduced-motion session-media reset lived in `design` SKILL prose ("reset before every motion-pass invocation"). That mechanism was **superseded by the Phase-4 review-fix** (session-013): the reset is now **script-owned self-containment** inside `scripts/design-motion.mjs` — `captureOnce()` forces `agent-browser set media light` before the primary default-motion capture and `captureAnimations()` resets to `light` in a `finally` after the reduced-motion probe. The live `design` SKILL now frames an explicit caller `agent-browser set media light` as optional belt-and-suspenders, not required. Read the corrected qfb-4-2 deviation record in `tasks/index.yaml` and session-013 for the shipped contract; the SKILL-prose-reset narrative below is historical only.

## What Was Wired

The motion-manifest script (`scripts/design-motion.mjs`, exposing `runDesignMotion(variantUrl)` and the CLI `node scripts/design-motion.mjs <variant-url>`) was wired into the `design` route's `### Phase 3 — Model-Judged agent-browser Visual Gate` section (`.frameworks/frontend/routes/design/SKILL.md`) as a **distinct pass that runs outside the determinism envelope**, exactly as prescribed by the spec's Requirements clause. The wiring includes:

1. **Outside-the-envelope placement**, explicitly segregated from the screenshot loop — the pass runs only after `agent-browser close` has executed and the see→react→refine loop has settled. The new prose plainly states this is "a distinct step, not another iteration folded into the screenshot loop above."

2. **The concrete invocation**, matching qfb-4-1's actual live-verified contract — `node scripts/design-motion.mjs {variantUrl}` (CLI) or `runDesignMotion(variantUrl)` (programmatic).

3. **Runtime re-read instructions**, embedded so the SKILL prose does not freeze the script's manifest shape or the contract's numeric ladder. The pass instructs readers to re-read `scripts/design-motion.mjs`'s module doc and the live `design-contract.md`'s motion axis section at invocation time, since both can drift after this SKILL is authored.

4. **Manifest evaluation against motion-budget caps**, surfaced before the human's gate judgement. The manifest's animation inventory (durations, iterations, infinite counts, reduced-motion respect, bounce/marquee/pulse findings) is read alongside the variant's Phase 2 direction-contract motion budget-profile declaration.

5. **Sharpens-never-gates explicitly**, using the same load-bearing phrasing qfb-2-2 applied to the floor: the manifest "does not block, auto-reject, or auto-advance a variant" and "does not replace the human-selects-the-reference gate at Phase 2's close or this phase's own gate below."

6. **A live-discovered, load-bearing reset instruction** (see Deviations section below): the new prose instructs a reset (`agent-browser set media light`) immediately before every motion-pass invocation, including the first. This guards against the shared `agent-browser` session's emulated-media persistence across separate CLI process invocations.

## Behavioral Validation Outcome

The Phase 3 loop with the wired motion pass was exercised end-to-end with two throwaway variants:
- One variant animated with `400ms` bounce duration
- One variant animated with `1000ms` infinite marquee

**Scenario walk:**
1. `design:dev` server confirmed listening on `http://localhost:5173/`
2. Throwaway variants created and registered on the playground nav
3. Human-selected reference set (Phase 2 gate prerequisite)
4. Phase 3 loop executed: screenshot + see→react→refine with floor findings
5. Variant comparison completed and reference selected
6. `agent-browser close` invoked (Phase 3 loop closure)
7. Motion pass invoked (outside envelope): `node scripts/design-motion.mjs http://localhost:5173/website/qfb42-scratch/variant.html`
8. Manifest returned and cap evaluation read against the live design-contract motion ladder
9. Flow stopped and waited for the human's gate judgement (no auto-advance)

**Manifest results:**
- First variant: `{ durationMs: 400, infiniteCount: 0, animations: [{ name: 'bounce', ... }] }` (real, authored duration, not zeroed by `determinism.css`)
- Second variant: `{ durationMs: 1000, infiniteCount: 1, animations: [{ name: 'marquee', ... }] }` (real, infinite-loop count captured)
- Both cap evaluations: `capEvaluation.overLadderDurations: []`, `offLadderEasings: []` (on-ladder and on-easing, no violations)

**Verification checklist (13 observations):**
1. ✓ Phase 3 gate sentence byte-unchanged
2. ✓ qfb-2-2 floor paragraph and envelope-distinguishing sentence byte-unchanged
3. ✓ Motion pass inserted between screenshot paragraph and Phase 3 gate sentence
4. ✓ Pass runs after `agent-browser close` only (outside envelope)
5. ✓ Reset (`agent-browser set media light`) executed before first invocation
6. ✓ Manifest returned with non-empty animations array (outside-envelope proof)
7. ✓ Non-zero durations returned (`400`/`1000`, not `determinism.css`-zeroed to ~0)
8. ✓ Cap evaluation read and parsed correctly
9. ✓ Manifest-before-gate property observed (manifests surfaced before the gate sentence executes)
10. ✓ No auto-advance observed (flow stopped at gate, waiting for human)
11. ✓ Quote-source verification passed (four separate SKILL excerpts matched byte-exact against live file via `rg -F`)
12. ✓ Cleanup confirmed (throwaway variants removed, playground nav regenerated to baseline)
13. ✓ No lingering temp files (no `.design-motion-capture-*` in /tmp, no `sek-design-*` temp directory)

## Live-Discovered Finding (Fixed in Scope)

The road-test's first pass (running the motion pass immediately after the floor loop, exactly as the prose prescribes) surfaced a real, reproducible defect in the **shared `agent-browser` tool session's state**, not in qfb-4-2's own prose or qfb-4-1's script logic: both `scripts/design-floor.mjs:181` and `scripts/design-motion.mjs`'s own reduced-motion probe call `agent-browser set media reduced-motion` and never reset it, and `agent-browser`'s browser session persists that emulation across separate CLI process invocations. Consequence: running the motion pass immediately after the floor loop (the SKILL's prescribed order) caused even the first variant's primary-capture duration to collapse from `400ms` to `durationMs: 1` — a false near-zero-motion report.

**The fix** was scoped to this task's owned surface (the SKILL prose), not to either read-only script. The new prose now instructs a reset (`agent-browser set media light`) immediately before every motion-pass invocation, including the first. **Verification of the fix**: two distinct sequences, reproduced twice each:
- **Without reset:** `durationMs: 1` (collapsed, wrong)
- **With reset:** `durationMs: 400` / `1000` (correct, real authored values)

This is a **task_type: technical_constraint** deviation (the shared tool session's persistence behavior forced a different approach), not anticipated at plan time, discovered live, and resolved entirely within this task's edit boundary (SKILL prose only, no edit to either script).

## No-Source Regression Confirmation

`npm run test -- --run` was re-run as a guard: `134 files / 2106 tests, all green, exit 0`. No TypeScript source changed; the deliverable is markdown-only (.frameworks/frontend/routes/design/SKILL.md). Confirmed `git diff --stat scripts/design-motion.mjs scripts/design-floor.mjs` returns empty (both remain read-only throughout).

## Files Changed

- `/data/projects/wp-component-editor/.frameworks/frontend/routes/design/SKILL.md` — two new paragraphs inserted in Phase 3 section body (outside-the-envelope motion-pass wiring + reset-before-every-call instruction), between the existing screenshot paragraph and the Phase 3 gate sentence. `git diff --stat`: 4 insertions, 0 deletions. No frontmatter, gate sentences, floor, or existing section wording touched.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-2/generator/validation-evidence.md` — new. Behavioral-validation record: Scenario (Phase 3 loop walk with quoted SKILL sources), Live-discovered finding narrative, Browser road-test log (command trace + manifest JSON for failing/fixed sequences + screenshot), 13-row Observation checklist (all PASS), Cleanup confirmation, and AVL proposed-transitions block (A6, A1).
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-2/handoffs/screenshots/phase3-qfb42-scratch-variant.png` — new. Road-test screenshot cited in validation-evidence.md (1280×800 PNG).

## Deviations from Plan

**Deviation 1: Live-discovered reduced-motion session-leak reset instruction** — `pre_approved: false, budget_counted: true`

The task plan did not anticipate a reset-before-every-invocation instruction; it was authored only after the live road-test reproduced the reduced-motion session leak (floor and motion scripts both call `agent-browser set media reduced-motion` without resetting, and `agent-browser`'s browser session persists emulation across separate CLI invocations). The fix is entirely within this task's owned surface (SKILL prose), does not edit either read-only script, and was live-verified to close the gap across two distinct variants, reproduced twice. A technical_constraint deviation (the shared tool's persistence behavior forced a different approach).

**Coordination note**: this task's road-test surfaced an interaction between two sibling tasks' deliverables (qfb-2-1's `scripts/design-floor.mjs` and qfb-4-1's `scripts/design-motion.mjs`) — both independently reset-unaware — whose shared session persists emulation. The fix is scoped to this task's owned SKILL prose layer. A future caller of either script outside this route's sequence (a different route, a bare invocation) would need to apply a similar reset guard. Whether the reset belongs, longer-term, inside one or both scripts themselves is a design question for whichever task next touches either script — flagged in the handoff coordination notes for that task's consideration.

## Lessons Applied

**`conversational-skill-validation-discipline`** (prescribed, weight 4) — load-bearing throughout. All three disciplines fired:

1. **Main-thread execution.** The entire behavioral validation — road-test commands, Phase 3 walk, live-discovered-finding reproduction and fix, AVL proposals — ran in this main conversation thread. I am the SKILL's runtime for this validation, per the lesson's framing.

2. **Verbatim-recording-from-SKILL-prose.** Every SKILL excerpt quoted in `validation-evidence.md` was re-read live and confirmed byte-exact against `.frameworks/frontend/routes/design/SKILL.md` via `rg -F` (four confirmatory greps: motion-pass paragraph opening, reset-instruction sentence, unchanged floor envelope sentence, unchanged gate sentence — all matched with zero drift).

3. **Sharpens-not-gates boundary honoured structurally.** The task's governing distinction — "the motion pass sharpens the human's judgement; it never gates automatically" — is realised both in the SKILL prose (explicit sentence, mirroring qfb-2-2's floor) and in the recorded scenario (manifest and cap read, then flow proceeds to the gate unconditionally; scenario ends at the gate with no simulated auto-approval).

**`handoff-runtime-read`** (not prescribed, but load-bearing) — qfb-4-1's actual script contract was read fresh from qfb-4-1's passing handoff (`../qfb-4-1/handoffs/generator-result-2.md`) and cross-checked against live `scripts/design-motion.mjs` source before authoring SKILL prose. This surfaced the script's actual invocation forms, its manifest-JSON shape, and (critically) its own module-doc's "session lifecycle stays the caller's responsibility" contract — precisely the property whose omission from the SKILL caused the live-discovered finding.

**`spec-assumption-verification`** (not prescribed, but load-bearing) — walked the AVL before authoring and before completing documentation. A6 and A1 both carry grounded partial evidence from this task's behavioral road-test; proposed transitions recorded in validation-evidence.md (A6: motion-manifest working as the motion-measurement arm of delight; A1: flatten mechanism confirmed end-to-end).

**`test-failures-never-out-of-scope`** — `npm run test` re-run after SKILL edit (no source change); 134 files / 2106 tests all green as a no-regression guard, even though the deliverable is markdown-only.

**`agent-git-discipline`** — confirmed `git diff --stat` on read-only scripts returns empty throughout; playground cleanup confirmed via `git status --porcelain -- playground/` empty after `npm run design:nav` nav regeneration; no stray throwaway variants left on disk.

## Assumption Validation Log — Proposed Transitions

**A6** (delight can be budgeted meaningfully beyond motion + compositional boldness):
- **Evidence:** Live end-to-end evaluation of the motion manifest shows it captures real animations (infinite and finite) with accurate durations across the committed ladder (250/400/1000/1500ms). Motion-measurement arm of delight is confirmed working.
- **Grounding:** Phase 4 (qfb-4-1, qfb-4-2) — partial
- **Outcome:** Motion manifest is confirmed working as the motion-measurement arm of delight, accurately capturing real authored durations and iteration counts. Remains Pending pending live variant authoring and human/model grading in Phases 5–6 for remaining delight dimensions (compositional boldness, moment concentration).

**A1** (flatten step reliably feeds rendered DOM across arbitrary variants):
- **Evidence:** qfb-4-2's road-test confirmed the SKILL's prescribed sequence (floor call, then motion pass with reset) works end-to-end. Two distinct variants returned their real, authored, non-zeroed durations (400ms and 1000ms), which would have been collapsed to ~0 had they run inside the `determinism.css` envelope — the non-zero durations ARE the outside-the-envelope proof. The flatten mechanism (established in Phase 2) holds at the motion-measurement seam.
- **Grounding:** Phase 2–4 (qfb-2-1, qfb-2-2, qfb-4-1, qfb-4-2) — partial, two variants
- **Outcome:** Flatten mechanism and motion-pass ordering confirmed to work end-to-end from Phase 2 floor integration through Phase 4 motion wiring. Partial evidence: two variants' render-on-demand paths confirmed live; full cross-variant certification pending.
