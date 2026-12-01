# Review-Fix Result — qfb-4-review (Phase 4: Motion-measurement pass)

Execution path: **Inline Execution** (small, contained changes — a node-script + test fix, three template-catalogue edits, one documentation-accuracy follow-on). Scope taken verbatim from `handoffs/human-decision-result-1.md`: Decision 1 REQUEST_CHANGES / fix-all (M1 + L1), Decision 2 Approve (no lesson edits), Decision 3 Approve all three (R1/R2/R3).

## Outcome: all approved findings and recommendations applied; full validation suite green.

| Gate | Result |
|------|--------|
| `npm run type-check` | exit 0, clean |
| `npm run lint` | exit 0, clean |
| `npm run test -- --run` | exit 0 — **2109 passed (2109)**, 134 files (2106 baseline + 3 new stagger-grouping tests) |
| Subprocess-discipline sweep | `execSync`/`execFileSync`/`spawnSync`/`shell:true` → 0 executable hits; only `re.exec()` (regex) and doc-comment prose remain |

---

## Code fixes (Decision 1)

### M1 — `scripts/design-motion.mjs` is now self-contained w.r.t. session media state

The fix lands **in the script**, per the human's decision (overriding the reviewer's defer-to-qfb-5-1).

- **`captureOnce(captureUrl, { reducedMotion })`** now sets the emulated media **explicitly for every pass, before navigation**: `light` for the primary default-motion capture, `reduced-motion` only for the probe. The primary pass therefore no longer inherits whatever media state the shared session already carried (a prior run's probe, or a preceding `design-floor.mjs` run). The primary pass still never sets `reduced-motion`, honouring the module-doc rule — setting `light` is not the same as setting `reduced-motion`.
- **`captureAnimations(variantUrl)`** now resets media back to `light` in a `finally` (wrapped so temp-file cleanup runs regardless of whether the reset itself throws). Combined with the explicit `light` at the start of the primary pass, the script is idempotent for every caller — two consecutive bare runs, or a first run after `design-floor.mjs`, both report the variant's real authored timing instead of collapsing toward `durationMs: 1`. No caller-side `set media light` is required any more.
- **Module doc** gained a new "Session-media self-containment (idempotence for every caller)" section documenting the end-to-end media ownership; the existing "the only place `set media reduced-motion` runs" claim stays accurate (that command is still probe-only).

### L1 — `offLadderStaggers` no longer over-fires across the whole variant

A clean per-group fix WAS achievable using the one reliable grouping signal `getAnimations()` exposes — the animation identity.

- **`evaluateCaps`** now groups descriptors by **animation identity (`kind` + `animationName`)** and compares stagger gaps **only within a group**. The canonical staggered sequence (one `fade-in` applied to N list items at incremental delays) is grouped correctly; two unrelated animations that merely carried different delays no longer register a spurious inter-group gap. Each off-ladder finding now also carries the grouping `animationName` (additive manifest field; qfb-4-2 surfaces "whatever the live script emits" faithfully). Grouping is deterministic (groups iterated in sorted-key order; delays sorted ascending) — the manifest idempotence/order-independence tests remain green.
- **`limitations` disclosure** rewritten to describe the grouped behaviour honestly and name the two residual imperfections (two independent uses of the same animation name still share a group; a sequence built from differently-named keyframes is not grouped — a conservative miss), rather than the retired "compares across the WHOLE variant" text.

### Tests

`scripts/design-motion.test.ts`: the bad-fixture stagger assertion is strengthened to assert the new `animationName: 'fade-in'` field, and a new `off-ladder stagger grouping (L1)` describe block pins the corrected behaviour with three cases — (a) two UNRELATED animations produce **no** stagger flag (the over-fire is gone), (b) a real same-name group with an off-ladder gap still flags, (c) an in-ladder same-name sequence does not flag. 23 → 26 tests, all green.

---

## Documentation-accuracy follow-on (consequence of M1)

`.frameworks/frontend/routes/design/SKILL.md` — the qfb-4-2 wiring prose asserted that the script "leaves the same emulation active after each of its calls" and that a manual reset "is required before the first call." Both are now **false** because M1 made the script self-contained. Left unchanged, the approved SKILL would document behaviour the script no longer has. The media-reset paragraph is rewritten: the reset is now optional belt-and-suspenders (the script owns it), with a historical note on why the script took ownership. **No gate sentence, the sharpens-not-a-gate framing, the human-selects-the-reference gate, the qfb-2-2 floor paragraph, or the runtime re-read instruction was touched** — only the one now-stale media-reset paragraph.

## Lessons (Decision 2)

Approved with no action — no new lessons, no weight changes. No edit to `lessons/index.yaml` or any detail file.

## Template catalogue (Decision 3) — all three applied inline

- **R1 (medium) — `templates/generator/node-subprocess-wrapper.md`**: added a **`## When This Deviates From general.md`** section codifying the agent-browser-driving playground-script variant as a named first-class shape — the four-pattern subprocess funnel through a single `runAgentBrowser` entry, the pure/impure split (pure decision functions fixture-tested; browser only in the evaluator smoke), and the determinism-envelope relationship (floor inside; motion pass outside via a runtime override, with media reset in a `finally`; never an infra edit).
- **R2 (medium) — `templates/generator/skill-implementation.md`**: added an **`### Upstream Shared-Session State Pre-flight (agent-browser session wiring)`** subsection under How to Work — probe `matchMedia`/`set media` before authoring wiring prose when a second script joins a session an earlier script drives, because `agent-browser` persists media emulation across CLI invocations. (The template has no "Behavioural validation" heading; this How-to-Work subsection is the closest structural home.)
- **R3 (low) — `templates/evaluator/prompt-markdown-only.md`**: added a precondition-preamble paragraph sanctioning the **`[browser]`-road-test-on-markdown precondition path** as a recognised first-class shape (not a stop-and-flag), routing it to `evaluator/prompt-markdown-with-browser-roadtest.md` and citing the fr-6-1 / qfb-2-2 / qfb-4-2 precedent. (The file has no `## Preconditions` heading; the intro precondition preamble — where the single-trivial-gate exception already lives — is the correct home.)
- **`templates/composition-diagram.md`**: updated the "What it contains" entry for all three materially-changed templates with an "As of the qfb-4-review review-fix update" note, matching the codebase's existing per-template update-note convention. No template file was added/renamed/removed, so no registration surface changed.

## AVL

No AVL row was approved for advancement (the review kept A1/A6 at Pending and the human decisions named none), so `spec.md` is untouched.

## Files changed

- `scripts/design-motion.mjs` — M1 (captureOnce / captureAnimations media handling + module doc) and L1 (evaluateCaps stagger grouping + limitations text)
- `scripts/design-motion.test.ts` — strengthened bad-fixture stagger assertion; new L1 grouping describe block (3 tests)
- `.frameworks/frontend/routes/design/SKILL.md` — media-reset paragraph corrected to match the now-self-contained script
- `.context/praxis/templates/generator/node-subprocess-wrapper.md` — R1
- `.context/praxis/templates/generator/skill-implementation.md` — R2
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — R3
- `.context/praxis/templates/composition-diagram.md` — R1/R2/R3 catalogue-note updates

(Not committed — per the prompt, the orchestrator commits. `handoffs/index.yaml` shows as modified in `git status` but was not touched by this step.)

## Re-review recommendation

The remediation is non-trivial (a real code change to a script's live-capture path plus a manifest-shape addition, and a documentation-accuracy edit to an approved SKILL). **Recommend a re-review** — the highest-value checks are: (1) the M1 media handling genuinely re-verifies via the live agent-browser smoke (two consecutive bare runs, and a run after `design-floor.mjs`, both return real durations, not `durationMs: 1`) — that behavioural proof could not be exercised here without a running dev server; (2) the L1 grouping and the added `animationName` field read correctly in a live manifest; (3) the SKILL-prose accuracy edit stayed confined to the media-reset paragraph.
