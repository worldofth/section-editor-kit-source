# Review Result Handoff — qfb-4-review (Phase 4: Motion-measurement pass)

## Recommendation: APPROVE

Report written to `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-4-review.md`.
Process reflection written to `tasks/qfb-4-review/handoffs/process-reflection-review.md`.

## Outcome

Phase 4 (qfb-4-1 `scripts/design-motion.mjs` + test; qfb-4-2 the SKILL wiring) is sound and approved. All highest-risk properties were verified independently (not trusted from the task evaluators). One Medium finding, no Critical/High.

## Independent verifications performed

- **Validation gates (re-run):** `npm run type-check` exit 0, `npm run lint` exit 0, `npm run test -- --run` exit 0 — **2106 tests passed**. Matches both evaluator records.
- **Subprocess discipline (re-swept):** `execSync`/`execFileSync`/`spawnSync` → 0 executable hits; `spawn(`/`shell:true` hits are doc-comment prose only. Single funnel `execFileAsync('agent-browser', args, { maxBuffer })` at `scripts/design-motion.mjs:653`, args-array, explicit maxBuffer. Clean and uniform.
- **Determinism-envelope escape:** confirmed a genuine runtime override — a pre-navigation filesystem swap serving a determinism-stripped CSS copy (`prepareMotionCaptureHtml`, lines 738-768). No `set media reduced-motion` in the primary capture path. No edit to `playground/determinism.css` / `playground.css` infra (git diff of phase touches neither).
- **Cap source:** `resolveMotionLadder` scans the live `design-contract.md` numeric ladder (`250/400/1000/1500ms…`) by regex, not a hardcoded literal or line number; `evaluateCaps` emits measured facts + ladder-adherence flags + orchestration counts and NO `restrained/considered/maxed` level verdict. Correct per the two-motion-layer contract.
- **Heuristic-port fidelity (cross-checked against `node_modules/impeccable/cli/engine/...`):** bounce (cubic-bezier y1/y2 outside [-0.1,1.1] + name set + `animate-bounce`), marquee (infinite + ≥20% X-travel), pulse (2-16px round + infinite opacity/box-shadow/scale or pulse|blink|ping name + header/nav error promotion) all match source byte-for-byte. Zero silent divergence.
- **Appendix A behavioural reconciliation (qfb-4-2):** A.1-A.5 all OK — verbatim quote-source, non-empty animations inventory (400/1000ms) as outside-the-envelope proof, waits-for-human at the gate, no recording-vs-execution drift, cross-layer parity (the one divergence is documentation conservatively keeping A6/A1 Pending vs the generator's "Confirmed (partial)" — a correct anti-overclaim, not a finding).
- **Coordination-note sweep:** no open `COORDINATION-NOTE (open)` markers to disposition.

## Findings

- **M1 (Medium) — `scripts/design-motion.mjs` is not self-contained w.r.t. `agent-browser` session media state.** The primary capture pass never resets media to `light` and the script leaves `reduced-motion` emulation active after its own probe, so consecutive bare runs (or a run after `design-floor.mjs`) return `durationMs: 400` then `durationMs: 1` — non-idempotent unless the caller resets. Mitigated ONLY at the qfb-4-2 SKILL-prose layer (correct for the `design` route), leaving the script fragile for any other caller. Already documented in a qfb-4-2 coordination note and deliberately deferred. **Re-carried explicitly** (review template disposition (c)) to the next task that touches the script (plausibly qfb-5-1); recommend the fix land in the script (reset media at start of primary pass and/or restore in a `finally`). Non-blocking. Report also notes the tension between qfb-4-1's evaluator "ran twice, zero diff" idempotence claim and qfb-4-2's live 400→1 control.
- **L1 (Low)** — `offLadderStaggers` whole-variant scope over-fires (accepted budget-counted deviation, disclosed in the manifest `limitations`). No change required.

## Section 2 (lessons)

No new lessons, no weight changes. `subprocess-injection-via-args-array` (3), `test-failures-never-out-of-scope` (5), `conversational-skill-validation-discipline` (4) all applied and code-confirmed; `handoff-runtime-read` fired usefully in qfb-4-2 though not prescribed.

## Section 3 (templates) — three recommendations carried forward

1. (med) Codify the "agent-browser-driving playground script" variant of `templates/generator/node-subprocess-wrapper.md` (2+ tasks: qfb-2-1, qfb-4-1).
2. (med) Add an upstream shared-session-state pre-flight to `templates/generator/skill-implementation.md` behavioural-validation guidance (the reduced-motion leak was found only via full road-test).
3. (low) Formally sanction the markdown-deliverable-+-`[browser]`-road-test precondition override in `templates/evaluator/prompt-markdown-only.md` (recurred 3×: fr-6-1, qfb-2-2, qfb-4-2).

## Notes for the decision gate

- Deviation trigger "3+ tasks deviate" has effectively fired (tasks_with_deviations = qfb-2-1, qfb-4-1, qfb-4-2; current_count 10). Deviations judged coherent and well-documented — no incoherent drift.
- `requires_human_review: true` for qfb-4-review — this APPROVE with one deferred Medium should go to the human-decision gate (do not pre-apply). The three sections and Appendix A are all present per the spine, so the downstream `human-decision.md` three-gate walk is intact.
