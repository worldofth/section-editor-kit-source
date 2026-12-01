# Session 013 — qfb-4-review (Phase 4 review)

## Summary

Phase 4 review passed after remediation. The reviewer recommended APPROVE with one deferred Medium finding (M1: scripts/design-motion.mjs not self-contained w.r.t. agent-browser session media state); the human overrode to REQUEST_CHANGES with scope "fix all" (including Low findings). The review-fix step applied all remediation successfully: M1 was fixed in the script itself (explicit media setting + finally-block reset for idempotence), L1 was fixed via stagger-detection grouping by animation identity, all three template-catalogue recommendations (R1/R2/R3) were applied inline, and a documentation-accuracy follow-on corrected SKILL.md to reflect the now-self-contained script. All validation gates passed green (type-check, lint, tests 2109 passed). Phase 4 is now complete and clean.

## Review Findings

The reviewer found two findings in Phase 4 (qfb-4-1 and qfb-4-2):

- **M1 (Medium) — scripts/design-motion.mjs session-media non-idempotence**: The primary capture pass never reset `prefers-reduced-motion` media state to `light` and the reduced-motion probe left that emulation active after each call, causing consecutive bare runs to return different results (durationMs 400 then 1). The reviewer deferred this to qfb-5-1 per the phase-review defer-to-next-phase mechanism. **Status**: Fixed inline during review-fix (human override).

- **L1 (Low) — offLadderStaggers whole-variant over-fire**: The stagger-detection logic compared delay values across the entire variant rather than per semantic animation group, causing unrelated animations with distinct delays to register spurious inter-group stagger gaps. This was an accepted budget-counted deviation in qfb-4-1. **Status**: Fixed inline during review-fix (human override).

## Human Decisions

The human evaluated all three gates:

1. **Code Findings (Decision 1)**: Verdict REQUEST_CHANGES with scope "fix all findings (every severity, including Low)". The human overrode the reviewer's defer-M1-to-qfb-5-1 recommendation and directed both M1 and L1 to be fixed now. Rationale: M1's fix belongs in the script itself, not deferred to a downstream task, and the human wanted all findings addressed in this review cycle.

2. **Lessons (Decision 2)**: Verdict Approve. The reviewer recommended no new lessons, no weight changes, no summary rewrites. Human confirmed — no lesson-index edits.

3. **Template Catalogue (Decision 3)**: Verdict Approve all three recommendations:
   - **R1 (medium)**: Codify the agent-browser-driving playground-script variant in `templates/generator/node-subprocess-wrapper.md` as a named first-class shape.
   - **R2 (medium)**: Add upstream shared-session-state pre-flight guidance to `templates/generator/skill-implementation.md` behavioural validation section.
   - **R3 (low)**: Formally sanction the markdown-SKILL + `[browser]` road-test precondition path in `templates/evaluator/prompt-markdown-only.md`.

## Remediation Applied

All approved findings and template recommendations were applied by the review-fix step.

### M1: Session-Media Self-Containment

`scripts/design-motion.mjs` was modified to be self-contained and idempotent w.r.t. the shared `agent-browser` session's media emulation state:

- **`captureOnce(captureUrl, { reducedMotion })`** now explicitly sets the emulated media state before each navigation: `light` for the primary default-motion capture pass, `reduced-motion` only for the reduced-motion probe. This ensures the primary pass does not inherit whatever media state the shared session already carried (a prior run's probe, or a preceding `design-floor.mjs` invocation).

- **`captureAnimations(variantUrl)`** now resets media back to `light` in a `finally` block (wrapped so temp-file cleanup runs regardless of whether the reset throws). Combined with the explicit `light` at the start of the primary pass, the script is now idempotent for every caller — consecutive bare runs return the variant's authored durations, not collapsed values.

- **Module documentation** gained a new "Session-media self-containment (idempotence for every caller)" section describing end-to-end media ownership; the existing "the only place `set media reduced-motion` runs" claim remains accurate (still probe-only).

### L1: Off-Ladder Stagger Grouping

`offLadderStaggers` was fixed to group stagger detection by animation identity rather than comparing across the whole variant:

- **`evaluateCaps`** now groups animation descriptors by animation identity (`kind` + `animationName`) before comparing stagger gaps, so unrelated animations that carry distinct delays no longer trigger spurious inter-group findings. A properly staggered sequence (e.g., a `fade-in` applied to N list items at incremental 25-50ms delays) is grouped and evaluated correctly; off-ladder findings now carry the grouping `animationName` as an additive manifest field.

- **`limitations` disclosure** was rewritten to describe the grouped behaviour honestly and name two residual imperfections (two independent uses of the same animation name still share a group; a sequence built from differently-named keyframes is not grouped — a conservative miss) rather than the retired "compares across WHOLE variant" claim.

### Tests

`scripts/design-motion.test.ts`: the bad-fixture stagger assertion was strengthened to expect the new `animationName: 'fade-in'` field; a new `off-ladder stagger grouping (L1)` describe block pins the corrected behaviour with three cases — (a) two unrelated animations produce no stagger flag (the over-fire is gone), (b) a real same-name group with an off-ladder gap still flags, (c) an in-ladder same-name sequence does not flag. Test count increased from 23 to 26; all passed.

### Documentation-Accuracy Follow-On

`.frameworks/frontend/routes/design/SKILL.md` media-reset paragraph was corrected to reflect that `scripts/design-motion.mjs` is now self-contained. The paragraph that previously stated the reset "is required before the first call" now documents it as optional belt-and-suspenders (the script owns it), with a historical note on why the script took ownership. No other SKILL prose was touched (gate sentence, sharpens-not-a-gate framing, human-selects-reference gate, Phase 2 floor paragraph, runtime re-read instruction all remain unchanged).

### Template Catalogue (Decision 3)

All three approved template-catalogue recommendations were applied inline:

- **R1 — `templates/generator/node-subprocess-wrapper.md`**: Added a **`## When This Deviates From general.md`** section codifying the agent-browser-driving playground-script variant as a named first-class shape. Documented the four-pattern subprocess funnel (execFile / args-array / no-shell / no-Sync through a single `runAgentBrowser` entry), the pure/impure split (pure decision functions fixture-tested; browser only in evaluator smoke), and the determinism-envelope relationship (floor inside; motion pass outside with media reset in finally; never an infra edit).

- **R2 — `templates/generator/skill-implementation.md`**: Added an **`### Upstream Shared-Session State Pre-flight (agent-browser session wiring)`** subsection under How to Work. Documents that when a second script joins a session an earlier script drives, `agent-browser` persists media emulation across CLI invocations, so probe `matchMedia`/`set media` before authoring wiring prose.

- **R3 — `templates/evaluator/prompt-markdown-only.md`**: Added precondition-preamble paragraph sanctioning the **`[browser]` road-test on markdown precondition path** as a first-class recognised shape (not a stop-and-flag). Routes it to `evaluator/prompt-markdown-with-browser-roadtest.md` and cites the fr-6-1 / qfb-2-2 / qfb-4-2 precedent. (The file has no `## Preconditions` heading; the intro precondition preamble is the correct home.)

- **`templates/composition-diagram.md`**: Updated "What it contains" entry for all three materially-changed templates with "As of the qfb-4-review review-fix update" note, matching the codebase's existing per-template update-note convention.

## Validation

All gates passed green:

- `npm run type-check` exit 0, clean
- `npm run lint` exit 0, clean
- `npm run test -- --run` exit 0 — 2109 tests passed (2106 baseline + 3 new L1-grouping tests)
- Subprocess-discipline sweep (execSync / execFileSync / spawnSync / shell:true) → 0 executable hits; only regex.exec() and doc-comment prose remain

**Orchestrator Live Verification (behavioural evidence for M1)**: The orchestrator ran a live agent-browser proof against a throwaway animated variant on the design:dev server. It deliberately polluted the session with `set media reduced-motion`, then ran scripts/design-motion.mjs and verified the script returned real durations [400, 1200] (not collapsed to [1]). A second consecutive bare run returned [400, 1200] again (idempotence — the `finally` reset holds). A run immediately after scripts/design-floor.mjs (which leaves the session in reduced-motion) also returned [400, 1200]. Post-run `matchMedia(prefers-reduced-motion: reduce).matches === false` confirmed the session was left clean. The M1 fix is live-confirmed working, not assumed. All throwaway fixtures were removed, the dev server was stopped (port probe: connection refused), and playground nav was regenerated to committed baseline.

## Deferrals

None. All findings approved for remediation were fixed in this review cycle.

## Assumptions Validation Log

The reviewer evaluated the spec's Assumption Validation Log in spec.md and found:

- **A1 (flatten-step reliability)**: Remains Pending pending full cross-variant certification, but Phase 2–4 partial evidence (live render-on-demand flatten paths confirmed across four tasks) is solid.
- **A2 (five-axis orthogonality)**: Remains Pending pending full fan-out authoring and human/model grading, but Phase 3 illustrative variants exercised independent per-axis allocation.
- **A3 (leveled-value producibility/gradeability)**: Remains Pending pending live variant authoring and human/model grading.
- **A4 (dual-audience contract coexistence)**: Confirmed at Phase 2 review (qfb-2-review). Detector's YAML-subset parser correctly ingests the frontmatter; unknown keys are inert.
- **A5 (out-of-box=maxed-with-fundamentals-intact expressibility)**: Remains Pending pending full variant authoring and human grading, but Phase 3 illustrative out-of-box variant passed fundamentals checks while maxing all five axes.
- **A6 (delight budgetability)**: Remains Pending pending live variant authoring and human/model grading for remaining delight dimensions (compositional boldness, moment concentration), but Phase 4 confirmed motion-measurement half works end-to-end.

The review kept all rows at their current status and approved no new advancement. The human's decisions did not name any AVL row for advancement, so `spec.md` remains unchanged.

## Lessons Applied

The reviewer recommended no new lessons, no weight changes. No lesson-index edits were made.

## Follow-On Items

The review-fix step did not flag any follow-on tasks. The three template-catalogue recommendations were applied inline. Deviations tracking: the current deviation count remains stable (three tasks with deviations: qfb-2-1, qfb-4-1, qfb-4-2). The deviation trigger "3+ tasks deviate" has fired; deviations were judged coherent and well-documented.

## Re-Review Recommendation

The remediation is non-trivial (a real code change to the script's live-capture path plus a manifest-shape addition, and a documentation-accuracy edit to an approved SKILL). The review-fix step recommended a re-review; highest-value checks would be: (1) the M1 media handling re-verified via live agent-browser smoke (consecutive runs returning real durations, not collapsed), (2) the L1 grouping and added `animationName` field read correctly in a live manifest, (3) the SKILL-prose accuracy edit stayed confined to the media-reset paragraph.
