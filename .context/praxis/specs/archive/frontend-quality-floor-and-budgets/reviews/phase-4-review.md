# Code Review: frontend-quality-floor-and-budgets - Phase 4: Motion-measurement pass

## Summary

Phase 4 gives the otherwise-static `design` gate a way to see motion. Two tasks:

- **qfb-4-1** authored `scripts/design-motion.mjs` (950 lines) + `scripts/design-motion.test.ts` (23 tests) + two plain-JSON fixtures. The script navigates a rendered variant OUTSIDE the determinism envelope, reads `document.getAnimations()` via `agent-browser eval`, ports Impeccable's bounce/marquee/pulse heuristics from source-text matching to rendered-computed matching, and evaluates the result against the committed numeric motion ladder read live from `design-contract.md`. It passed on iteration 2 after the iteration-1 evaluator found a real High-severity blind spot (finite/one-shot load-triggered animations were structurally invisible to the post-navigation CSSOM escape); iteration 2 replaced it with a pre-navigation filesystem-swap that serves a determinism-stripped CSS copy.
- **qfb-4-2** wired that script into the `design` route's Phase 3 gate as a distinct pass segregated from the byte-identical screenshot loop, explicitly outside the envelope, sharpening the human's read without gating. It passed on iteration 1, with one live-discovered deviation (a shared-session `reduced-motion` media leak, fixed at the SKILL-prose layer).

I independently re-ran the validation suite, the subprocess sweep, the heuristic-port cross-check against the two Impeccable source files, and the cap-source verification, rather than trusting the task evaluators' recorded passes. All the phase's highest-risk properties hold: the envelope escape is a genuine runtime override (not an infra edit), the cap evaluation reads the numeric ladder (not the number-less qualitative axis block) and emits no level verdict, and the wired pass runs outside the envelope with a non-empty animations inventory as behavioural proof.

**Deviation-trigger note.** The spec's "3+ tasks deviate from plan" review trigger has effectively fired: `deviation_tracking.tasks_with_deviations` now lists three tasks (`qfb-2-1`, `qfb-4-1`, `qfb-4-2`), `current_count: 10`. I weighed deviation coherence accordingly (per this review's prompt) and find the deviations coherent and well-documented — qfb-4-1's eight entries are almost entirely budget-counted threshold/precedence translations plus one pre-approved genuine-unknown design judgement (the envelope escape, the Phase-4 analogue of Phase 2's flatten step); qfb-4-2's single entry is a live-verified, in-scope, same-layer prose fix. None represents incoherent drift from the phase's intent.

One substantive finding (M1, below): `scripts/design-motion.mjs` is not self-contained with respect to the shared `agent-browser` session's emulated media state. Its idempotence — a named acceptance property — is conditional on the caller resetting media, and is currently guaranteed only by the qfb-4-2 SKILL prose, leaving the script fragile for any other caller. This is already captured in a qfb-4-2 coordination note and deliberately deferred to the next task that touches the script; it does not break the delivered pipeline, so it does not block approval.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/design-motion.mjs` | +950 (new) | PASS |
| `scripts/design-motion.test.ts` | +336 (new) | PASS |
| `scripts/__fixtures__/design-motion/bad-animated.json` | +92 (new) | PASS |
| `scripts/__fixtures__/design-motion/clean.json` | +56 (new) | PASS |
| `.frameworks/frontend/routes/design/SKILL.md` | +4 / -0 (two paragraphs into Phase 3) | PASS (see M1 — the surface being mitigated lives in the script, not this file) |
| `spec.md` (A1, A6 AVL rows) | +4 / -4 | PASS (correctly enriched at Pending, not overclaimed) |
| `tasks/index.yaml`, `progress/*` | bookkeeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) exit 0, clean. |
| Lint | PASS | `npm run lint` (`eslint .`) exit 0, clean. |
| Tests | PASS | `npm run test -- --run` exit 0 — **2106 passed (2106)**, including `scripts/design-motion.test.ts` (23 tests). |
| Build | N/A | Not in this phase's `validations` arrays (node/markdown deliverables). |

Independently run in this review; results match the two task evaluators' records exactly.

## What's Good

- **The envelope escape is honestly root-caused, not patched.** The iteration-1 CSSOM-`deleteRule()` blind spot (finite load-triggered animations garbage-collected before any post-navigation script can run) is diagnosed to its architectural cause in the module doc (lines 38-55), and iteration 2's filesystem-swap fixes it at the root. The module doc even records the two evaluator-suggested alternatives (`network route --body`, an init-script hook) that were tried and found non-viable in `agent-browser 0.9.1`, so a future iteration does not re-attempt dead ends — exemplary audit-trail discipline.
- **The pure/impure split is clean and genuinely testable.** Every decision function (`detectBounce`/`detectMarquee`/`detectPulse`, `evaluateCaps`, `buildManifest`, `resolveMotionLadder`, `resolveEaseOutFamilyValues`, `stripDeterminismRule`, `resolveStylesheetHref`, `urlToLocalPath`) is a pure exported function; only the `agent-browser`-driven capture path is impure. The new escape-mechanism helpers are drift-guard-tested against the REAL live `playground/determinism.css` and `playground/website/home/variant-a.html`, not just synthetic fixtures.
- **Subprocess discipline is uniform.** Every `agent-browser` call funnels through the single `runAgentBrowser(args)` → `execFileAsync('agent-browser', args, { maxBuffer: MAX_BUFFER })` (lines 652-654), args always an array, `maxBuffer` explicit (32 MB) on the eval call.
- **The heuristic port is faithful** (cross-checked against source below — Section 1 verifies zero divergence).
- **The qfb-4-2 wiring correctly inverts qfb-2-2.** The floor runs inside the envelope; the motion pass runs outside it, explicitly segregated ("a distinct step, not another iteration folded into the screenshot loop above"), with the failure mode named inline ("would measure nothing if the zeroing were still in effect"). All four gate sentences and the qfb-2-2 floor paragraph survive byte-identical.
- **Documentation avoided an overclaim.** The qfb-4-2 generator proposed AVL rows A6/A1 as "Confirmed (partial)"; the documentation step kept both at Pending, correctly declining to promote a row to Confirmed on two-throwaway-variant evidence.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — `scripts/design-motion.mjs` is not self-contained w.r.t. session media state; its manifest idempotence is conditional on the caller resetting `agent-browser` media.**

`captureOnce(url, { reducedMotion: false })` (the primary capture pass, `scripts/design-motion.mjs:871-884`) sets the viewport and navigates but never resets the session's emulated media to `light`. It therefore captures under whatever media state the shared `agent-browser` session already carries. The script's own secondary probe pass then calls `set media reduced-motion` (line 876) and never resets it, so `runDesignMotion` **leaves the session emulating `prefers-reduced-motion: reduce`**.

Consequence (reproduced live by qfb-4-2, `qfb-4-2/generator/validation-evidence.md:90, 124-128, 168`): two consecutive bare `node scripts/design-motion.mjs <url>` runs return `durationMs: 400` then `durationMs: 1` — the second run's primary pass inherits the reduced-motion emulation the first run left behind and silently collapses the manifest. The same collapse happens on the *first* run if it follows a `scripts/design-floor.mjs` call (which sets `reduced-motion` per its own convention, `design-floor.mjs:181`). This makes the script non-idempotent under repeated or after-floor invocation — the "deterministic per-variant manifest" acceptance criterion holds only when the caller resets media first.

This is currently mitigated **only** at the qfb-4-2 SKILL-prose layer (an explicit `agent-browser set media light` before every motion-pass call), which is correct and sufficient for the `design` route as delivered. But it leaves the script fragile for any other caller (a bare CLI run, a different route, the Phase-5 pre-read if it invokes the script directly). The robust fix belongs in the script: reset media to `light` at the start of the primary capture pass and/or restore it in a `finally` after the reduced-motion probe, so the script is self-contained and every caller gets correct behaviour without needing to know about the leak.

*Failure scenario:* any consumer that invokes `runDesignMotion`/the CLI twice in a row, or once after `design-floor.mjs`, without an intervening `agent-browser set media light` receives a manifest reporting near-zero durations (`durationMs: 1`) for a genuinely-animated variant — a false "no motion" read presented as fact.

*Disposition:* documented and deliberately deferred. qfb-4-2's Coordination notes (`documentation-result-1.md:144-153`, `generator-result-1.md:37-39`) already flag "whether the reset belongs, longer-term, inside one or both scripts themselves … is a design question for whichever task next touches either script." I re-carry that as an explicit finding here rather than opening a review-fix, because (a) the delivered pipeline (`design` route) is correct and live-verified, (b) all gates are green, and (c) the fix's natural home is the next task that touches `design-motion.mjs` (plausibly qfb-5-1, which consumes the manifest). Route to that task, not to a Phase-4 review-fix. See also the cross-iteration observation below.

*Cross-iteration observation (not a separate finding).* qfb-4-1's iteration-2 evaluator recorded an idempotence proof — "ran the script twice against the same live URL … diffed the two JSON outputs — zero diff" (`qfb-4-1/handoffs/evaluator-result-2.md:175-177`). That is in tension with qfb-4-2's live control showing consecutive bare runs diverge (400 → 1). The most likely reconciliation is that the qfb-4-1 evaluator's two runs shared a uniform ambient media state (both clean, or both already polluted), so the leak did not surface as a *diff* between them even though it was present. The idempotence check as run did not exercise the after-floor / after-own-probe sequence that qfb-4-2's integration road-test did — which is exactly why the integration gate, not the unit idempotence check, is what surfaced the real failure mode. No action beyond M1; noted so the full-spec review understands why two green evaluators can co-exist with a real robustness gap.

### Low (L)

**L1 — `offLadderStaggers` compares delay values across the whole variant, not per semantic animation group (known false-positive shape).**

`evaluateCaps` (`scripts/design-motion.mjs:552-561`) computes stagger gaps over the whole-variant set of distinct `delayMs` values, so two unrelated animations with different delays can register a spurious inter-group gap. This is an accepted, budget-counted deviation (`tasks/index.yaml`, qfb-4-1 deviation 3) and is honestly disclosed in the manifest's `limitations` array (line 637) — `getAnimations()` carries no signal to group animations into semantic sequences, so the simplest defensible interpretation is reasonable for v1. Recorded as Low only because the surfaced signal can over-fire; the manifest correctly frames it as "a measured signal to review at the human gate, not an infallible per-sequence violation." No change required.

### Process Observations

#### Common Friction Points

- **Tool-behaviour surprises in `agent-browser 0.9.1` cost real investigation time in both tasks.** qfb-4-1 spent significant time discovering `network route --body` is silently non-functional and that Vite serves compiled CSS as `text/javascript` unless `?direct` is appended (`process-reflection-generator.md:9-15`). qfb-4-2 discovered the cross-invocation `reduced-motion` media persistence only via the full road-test (`process-reflection-generator.md:9-12`). These are genuine environment discoveries, not agent errors, and both were recorded in the module doc / SKILL prose so the next task inherits them.
- **zsh unmatched-glob aborts chained cleanup scripts** (qfb-4-2, `process-reflection-generator.md:13-15`): an `ls <possibly-absent-glob>` mid-chain exited the whole cleanup script (code 144) before `pkill`/`curl` ran. This echoes an existing MEMORY note about keeping `pkill`/`rm` as separate statements.

#### Effective Patterns

- **Empirical timing verification with `time (...)`** isolated a second, independent latency bug hiding behind the first (qfb-4-1) — a discipline worth amplifying whenever a browser round-trip races a fast animation.
- **Reading the iter-2 (passing) predecessor handoff, not iter-1** (qfb-4-2, `process-reflection-generator.md:3-5`) surfaced the script's actual "session lifecycle stays the caller's responsibility" contract — the exact property whose omission caused the live-discovered finding. `handoff-runtime-read` earned its keep here even though it was not in qfb-4-2's prescribed `lessons` array.

#### Prompt Improvement Recommendations

- **Add an "upstream shared-session state" pre-flight to the SKILL-wiring generator template.** qfb-4-2's own suggestion (`process-reflection-generator.md:20-21`) is well-taken: any task wiring a second script into an `agent-browser` session an earlier script already touched should probe `matchMedia`/emulated state before authoring the wiring prose, rather than discovering a leak only via the full road-test. This is a concrete addition to `templates/generator/skill-implementation.md` (see Section 3, Recommendation 2).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**qfb-4-1** — prescribed `[subprocess-injection-via-args-array, test-failures-never-out-of-scope]`.

- `subprocess-injection-via-args-array` (weight 3): **applied, code-confirmed.** I re-ran the forbidden-pattern sweep myself: `execSync(`/`execFileSync(`/`spawnSync(` → 0 executable hits; the only `spawn(`/`shell:true` matches are in the file's own doc-comment prose naming the forbidden patterns (lines 192/196). The sole subprocess site is `execFileAsync('agent-browser', args, { maxBuffer })` at line 653, args-array, no shell, no Sync, explicit `maxBuffer`. `prepareMotionCaptureHtml`'s live reads use plain `fetch()` (no subprocess) and are correctly documented as outside this discipline's surface. Clean, uniform, not partial.
- `test-failures-never-out-of-scope` (weight 5): **applied, exemplary.** The iter-1 evaluator's `iterate` verdict on a live-behaviour finding is precisely this lesson's target; the bug was fixed at root in scope (not documented-and-shipped), and the full suite is green (2106 tests).

**qfb-4-2** — prescribed `[conversational-skill-validation-discipline]`.

- `conversational-skill-validation-discipline` (weight 4): **applied, all three layers present.** Layer 1 (generator's `validation-evidence.md`) records a main-thread road-test with verbatim source-cited SKILL excerpts, a 13-row observation checklist, and the live-discovered finding. Layer 2 (evaluator's Phase Behavioural-S / Phase Br) verified quote-source, no-auto-dispatch, and the outside-the-envelope proof. Layer 3 (this review's Appendix A) reconciles both against the live source — see below. The sharpens-not-gates framing is honoured structurally in both the SKILL prose and the recorded scenario.
- `handoff-runtime-read` and `test-failures-never-out-of-scope` (loaded universally, not prescribed): both fired — the generator read qfb-4-1's iter-2 handoff and cross-checked the live script before authoring prose, and re-ran the suite after the markdown-only edit as a no-regression guard.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The one substantive finding (M1) is a specific robustness gap, not a recurring pattern needing a lesson; it is already captured as a coordination note with a clear owner path.
- **No weight adjustments recommended.** `subprocess-injection-via-args-array` (3), `test-failures-never-out-of-scope` (5), and `conversational-skill-validation-discipline` (4) all continue to earn their weights; none is over- or under-firing this phase.
- **Effective-prescription note (no action):** `conversational-skill-validation-discipline`'s three-layer contract is precisely what surfaced M1's mitigation — the live road-test (not a unit fixture) exposed the session-state leak. This is the fourth demonstration in this codebase of the behavioural-validation appendix pattern working as designed; it is well-established and needs no change.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**qfb-4-1** (task-creation-result present):

- *Prompt effectiveness:* high. The prompt correctly made the determinism-envelope escape the central generator-owned design decision (choose + verify live + record as deviation) rather than pinning a mechanism — which is exactly why iteration 2 could pivot cleanly to the filesystem swap when the CSSOM approach proved architecturally incomplete. The generator produced what the task-creation reasoning intended.
- *Prompt issues:* none traceable to prompt ambiguity. The friction (agent-browser `--body`, Vite `?direct`, the second latency bug) was environmental discovery, not prompt-induced.
- *Template catalogue usage:* `node-subprocess-wrapper.md` (departing from the plan's advisory `general.md`, mirroring qfb-2-1) matched the task shape well; the "no full-engine-live / deps-pin" simplification (heuristics re-implemented, not imported) was correctly identified up front.
- *Validations accuracy:* `[type-check, lint, test, browser]` correct — the `browser` gate as a live evaluator smoke was load-bearing (it caught the iter-1 finite-animation blind spot).
- *Notable:* the task-creation handoff records a prior **create-tasks-review REQUEST_CHANGES** that corrected an unsatisfiable "read caps from the number-less axis block" instruction to "scan the live numeric ladder, emit measured facts + ladder-adherence flags, no level verdict." That correction landed cleanly and the delivered script implements exactly it (`resolveMotionLadder` scans the parenthetical shape, `evaluateCaps` emits no `restrained/considered/maxed` key) — a good example of a pre-dispatch review catching a real contract defect.

**qfb-4-2** (task-creation-result present):

- *Prompt effectiveness:* high. The determinism-envelope *inversion* was made the load-bearing property with the failure mode named explicitly; the generator delivered a segregated, outside-the-envelope pass with gates preserved.
- *Prompt issues:* none. The one deviation (reset-before-every-call) was a genuine live discovery the plan could not have anticipated; the prompt's boundaries (SKILL prose only, both scripts read-only) correctly constrained the fix to the owned layer.
- *Template catalogue usage:* `skill-implementation.md` + `prompt-markdown-only.md` (+ borrowed Phase Br) matched the surgical-edit shape.
- *Validations accuracy:* `[browser]` realised as generator-recorded-road-test evidence-verification (not a re-executed run) — correct for a markdown deliverable, but see the recurring catalogue gap below.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| qfb-4-1 | `templates/base/standard-pipeline.yaml` | 8 (node-subprocess-wrapper adaptation; motion-manifest-api static context; cap-source clarification; 4-audit evaluator; deviation docs; validations; working-dir) | Generator departs from advisory `general.md` to `node-subprocess-wrapper.md`; no Full-Engine-Live / Phase T (in-script heuristics, not imported) |
| qfb-4-2 | `templates/base/standard-pipeline.yaml` | 7 (skill-implementation adaptation; markdown-only evaluator + Phase Br; precondition override; deviation docs; main-thread behavioural validation; validations; working-dir) | `prompt-markdown-only.md` precondition override (a `[browser]` gate on a markdown deliverable) |

### Pattern Observations

- **Customisation candidates:** The `node-subprocess-wrapper.md`-for-agent-browser-driving-script adaptation now appears in **2 tasks** (qfb-2-1, qfb-4-1), both departing from the advisory `general.md`, both carrying the four-pattern subprocess discipline as the backbone. This crosses the 2+ threshold for a template-variant candidate (Recommendation 1).
- **Handoff/precondition candidates:** The `prompt-markdown-only.md` **precondition override** (a markdown SKILL deliverable carrying a `[browser]` validation realised as recorded-road-test evidence-verification) has now recurred **three times** — fr-6-1, qfb-2-2, qfb-4-2 — each independently re-deriving the same override. This is a well-attested catalogue gap (Recommendation 3).
- **Context removal candidates:** none — qfb-4-1's single static context (`motion-manifest-api.md`) was used; qfb-4-2 deliberately ran with an empty context array (a live route + a just-authored predecessor script would stale in a frozen snapshot), which was the right call.
- **Optional step candidates:** none.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/node-subprocess-wrapper.md` § (new) `## When this deviates from general.md` and § the subprocess-discipline block.
- **Change**: Codify the "agent-browser-driving playground script" shape as a named, first-class variant of this template: the four-pattern subprocess funnel (execFile / args-array / no-shell / no-Sync, single `runAgentBrowser` entry with explicit `maxBuffer`), the pure/impure split (exported pure decision functions + fixture tests; browser only in the evaluator smoke), and the determinism-envelope relationship (`design-floor.mjs` inside; the motion pass outside).
- **Evidence**: qfb-2-1 and qfb-4-1 both adapted this template the same way and both recorded the same customisation reasoning in their task-creation handoffs.
- **Rationale**: two independent tasks re-derived the same adaptation; naming it removes the per-task re-derivation and makes the discipline visibly uniform.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/skill-implementation.md` § `## Behavioural validation` (or the road-test guidance sub-section).
- **Change**: Add an explicit "upstream shared-session state pre-flight" step: when wiring a script into an `agent-browser` session that an earlier-wired script already drives, probe the session's emulated state (`matchMedia`/`set media`) before authoring the wiring prose, since `agent-browser` persists media emulation across separate CLI process invocations.
- **Evidence**: qfb-4-2 discovered the `reduced-motion` cross-invocation leak only via the full road-test (`process-reflection-generator.md:20-21`), and it was load-bearing for whether the wiring worked at all.
- **Rationale**: a cheap pre-flight would have surfaced the leak before the road-test and shortened the iteration loop; the gap will recur for the Phase-5 pre-read wiring, which touches the same session.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` § `## Preconditions` (the `validations` expectation) and its selection-guidance note.
- **Change**: Formally sanction the "markdown SKILL deliverable + `[browser]` validation realised as generator-recorded-road-test evidence-verification (not a re-executed mechanical run)" shape as a recognised, first-class precondition path, with a pointer to the fr-6-1 / qfb-2-2 / qfb-4-2 precedent, so the next task does not re-derive the override from scratch.
- **Evidence**: the same override was independently re-derived in fr-6-1, qfb-2-2, and now qfb-4-2 (all three task-creation handoffs record it).
- **Rationale**: three re-derivations of one override is a clear signal the template's precondition guidance should carry it explicitly.

---

## Phase 4-Specific Analyses

### Appendix A — Behavioural-Evidence Reconciliation (qfb-4-2)

This is Layer 3 of `conversational-skill-validation-discipline`: I reconcile the generator's recorded evidence (`qfb-4-2/generator/validation-evidence.md`, Layer 1) and the evaluator's Phase Behavioural-S / Phase Br verification (Layer 2) against the live source files, rather than trusting either. Only qfb-4-2 feeds this appendix (qfb-4-1 is a code task with no behavioural-validation surface).

- **A.1 Quote-source verified verbatim — OK.** The motion-pass-wiring paragraph and the reset-instruction sentence quoted in `validation-evidence.md:70` appear verbatim in the authored `.frameworks/frontend/routes/design/SKILL.md` (confirmed against the phase `git diff` of that file; every included span matches byte-for-byte, ellipses mark omitted spans only). The gate sentence and the manifest-surfacing paragraph likewise match. No fabricated or paraphrased excerpt in a quote-attributed context.
- **A.2 Outside-the-envelope proof — OK.** The recorded road-test manifest for `variant.html` carries a non-empty `animations` inventory with `durationMs: 400` (the fixture's real authored duration), and `variant-b.html` returns `durationMs: 1000` (`validation-evidence.md:134-162`). Non-zero authored durations are the behavioural proof the pass ran outside the determinism envelope — a zeroed manifest would report `0`/`1`.
- **A.3 No-auto-dispatch / waits-for-human — OK.** The recorded flow surfaces the manifest + cap read as prose and then stops at the re-read gate sentence with no simulated approval turn ("The flow **stops here and waits**", `validation-evidence.md:86`). No branch blocks, rejects, or auto-advances on manifest content.
- **A.4 Recording-vs-execution drift spot-check — OK.** The longest recorded response (the surfacing turn, `validation-evidence.md:78`) honours the sharpens-not-a-gate contract in the recording as well as the prose — it states the read, explicitly tags it "None of this blocks anything," and inserts no acknowledge-gate. No drift from the SKILL's prose contract.
- **A.5 Cross-layer parity — OK, with one benign divergence noted.** The generator's recorded per-scenario verdict (PASS, 13/13 observations) matches the evaluator's Phase Behavioural-S verdict (no findings). The one divergence is *conservative, not contradictory*: the generator proposed AVL rows A6/A1 as "Confirmed (partial)"; the documentation step wrote them as Pending (partial). Keeping Pending on two-throwaway-variant evidence is the correct anti-overclaim call, so this divergence is a strengthening, not a finding.

All Appendix-A checks pass. The `REQUEST_CHANGES` re-record path did not run for qfb-4-2 (it passed iteration 1), so there is no re-recorded iteration to reconcile against.

### Coordination-Note Sweep

`rg` for `COORDINATION-NOTE` across the spec's `progress/` and `tasks/` returned only qfb-4-2's documentation handoff stating that **no** greppable `COORDINATION-NOTE (open)` marker was warranted (the session-media reset is an architecture question for a future touch, not a deferred out-of-scope drift finding). There are therefore **no open coordination-note markers to disposition**. The underlying architecture question (should the media reset live inside `design-motion.mjs`?) is surfaced here as **M1** and **re-carried explicitly** to the next task that touches the script — it is legitimately still deferred because the surface that must change belongs to a not-yet-run task, per the review template's disposition (c).

---

## Recommendation: APPROVE

Phase 4 delivers exactly what the spec's Requirements and Acceptance Criteria name: a deterministic per-variant motion manifest emitted outside the determinism envelope, evaluated against the motion-budget caps, wired into the Phase 3 gate as a sharpening read that never gates. I independently verified the phase's highest-risk properties rather than trusting the evaluators — the envelope escape is a genuine runtime filesystem swap (no infra edit), the cap evaluation reads the live numeric ladder and emits no level verdict, the three ported heuristics match the Impeccable source thresholds byte-for-byte, the subprocess discipline is clean and uniform, the manifest is deterministic under prescribed usage, and the behavioural evidence reconciles across all three layers. All gates are green (2106 tests).

The single substantive finding (M1) is a script self-containment / conditional-idempotence gap that is (a) fully mitigated in the delivered `design`-route pipeline, (b) already documented and deliberately deferred with a clear owner path, and (c) non-blocking for any acceptance criterion as delivered. It is recorded and re-carried to the next task that touches `scripts/design-motion.mjs` (plausibly qfb-5-1). L1 is an accepted, disclosed limitation. No Critical or High findings. Approve, with M1 and the three Section-3 template recommendations carried forward.
