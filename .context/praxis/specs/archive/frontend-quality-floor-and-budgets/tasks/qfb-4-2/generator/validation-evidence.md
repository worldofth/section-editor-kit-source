# Behavioural Validation Evidence — qfb-4-2 Phase 3 motion-measurement pass wiring

**SKILL under validation:** `.frameworks/frontend/routes/design/SKILL.md`, `### Phase 3 — Model-Judged agent-browser Visual Gate` only (the sole section this task edits — Phases 1/2/4, the four-element contract, and Boundaries are unchanged; the pre-existing floor paragraph and every gate sentence are byte-identical before and after this task's edit).
**Real subject:** `wp-component-editor`; real (already-`init`-scaffolded) target `website` (sibling context and the target tree are read/driven live, never modified).
**Throwaway fixture:** page `qfb42-scratch`, two variants — `variant.html` (a real, load-triggered 400ms fade-in on the committed ladder's floor rung) and `variant-b.html` (a real, load-triggered 1000ms fade-in on the ladder's third rung) — both deliberately real CSS animations (not stubs) so `scripts/design-motion.mjs` returns real, non-empty manifests. Two variants, not one, specifically to exercise the "for each variant" per-variant loop the new prose describes — this is what surfaced the load-bearing finding recorded below.
**Execution mode:** main conversation thread (I am the SKILL's runtime, per `conversational-skill-validation-discipline`), with a live `agent-browser` road-test of the edited Phase 3 step, run directly from the main thread (not a dispatched subagent, which has restricted browser permissions per the project's agent-browser notes).
**Scope note:** this validation is scoped to the Phase 3 edit, not a full four-phase loop to a pin — fr-6-1 already validated the full loop, and qfb-2-2 already validated the floor's insertion point; qfb-4-2's task boundary is the outside-the-envelope motion-pass insertion only. The two throwaway variants stand in as their own human-selected reference for the road-test — the point of this evidence is proving the wired motion-pass call genuinely fires outside the envelope, evaluates against the live motion cap, and surfaces a real manifest to the human, not re-exercising the diff-and-fix cycle fr-6-1 already covered.

---

## Scenario — Phase 3 loop with the wired motion-measurement pass

### Fixture setup

The real target `website` already carries a scaffolded state tree and playground subtree (`playground/website/home/variant-{a,b}.html`, pre-existing, untouched). A new throwaway page directory `playground/website/qfb42-scratch/` was created holding two variants, inlined here (removed at cleanup):

`variant.html` (400ms rung):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QFB42 Scratch — Throwaway Motion Road-Test Variant</title>
    <link rel="stylesheet" href="../../playground.css" />
    <style>
      @keyframes qfb42-fade-in {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .qfb42-fade {
        animation: qfb42-fade-in 400ms var(--sek-ease-out) both;
      }
      @media (prefers-reduced-motion: reduce) {
        .qfb42-fade { animation-duration: 1ms; }
      }
    </style>
  </head>
  <body class="p-8">
    <main class="qfb42-fade max-w-2xl mx-auto rounded-lg border border-gray-200 bg-surface p-6 text-on-surface">
      <h1 class="text-2xl font-bold">QFB42 Scratch Variant</h1>
      <p class="mt-2">A single load-triggered fade-in — real, authored motion on the committed ladder's 400ms rung, ease-out family — for the qfb-4-2 motion-pass road-test.</p>
    </main>
  </body>
</html>
```

`variant-b.html` (1000ms rung) is structurally identical with a renamed keyframe/class and `animation: qfb42-fade-in-b 1000ms var(--sek-ease-out) both;` — full content in the road-test log below.

Both animations use `var(--sek-ease-out)` (`cubic-bezier(0.3, 0.15, 0.18, 1)`, `src/styles/tokens.generated.css:78`) — an on-ladder easing — and a real `@media (prefers-reduced-motion: reduce)` collapse to `1ms`, so the manifest's `reducedMotionRespected` probe and `capEvaluation`'s ladder-adherence flags both have real signal to report against, not a fixture that trivially passes.

### Simulated user input (verbatim)

This scenario picks up mid-session, after the Phase 1 and Phase 2 gates already closed (both already behaviourally validated end-to-end by fr-6-1; not re-exercised here):

1. (Phase 2 gate — reference selection, assumed already closed) → `"qfb42-scratch/variant.html"` (the two throwaway variants stand in as the human-selected reference and a second fanned-out variant for this road-test).
2. (Phase 3 gate, this scenario's focus) → recorded below; the flow **waits** rather than auto-advancing.

### Recorded SKILL response (verbatim, source-cited) — the edited Phase 3 prose walked against the live road-test

Quoting the authored Phase 3 section verbatim (re-read from `.frameworks/frontend/routes/design/SKILL.md` at the moment of this validation, lines 91–105):

> "Only after the human has selected the reference variant: run the see → react → refine loop against `agent-browser`. Set the deterministic capture viewport once (`agent-browser set viewport 1280 800`), then for each variant (or the shortlist) navigate by direct URL (`http://localhost:5173/{target}/{page}/{variant}.html`)."

Model turn: viewport set once, then navigated by direct URL to `http://localhost:5173/website/qfb42-scratch/variant.html`.

The floor paragraph (lines 95–97) and the screenshot/compare paragraph (line 99) are unchanged from qfb-2-2's already-validated wiring — see qfb-2-2's `validation-evidence.md` for their own recorded walk; this scenario re-exercises them lightly (one floor call, one screenshot) only to reproduce the real upstream state the new motion pass runs after, and to surface the load-bearing finding below.

> "Once that see → react → refine loop has settled and `agent-browser close` has run, run a **separate motion-measurement pass** — a distinct step, not another iteration folded into the screenshot loop above — for each variant (or the shortlist) the loop just compared. This pass sits entirely **outside** the determinism envelope the screenshot loop and the floor call both depend on: it never calls `agent-browser set media reduced-motion` for its primary capture and it does not rely on `determinism.css`'s animation/transition zeroing, because that suppression is exactly what this pass exists to escape … It also owns its own navigation, separately from the closed screenshot session: invoke the live `scripts/design-motion.mjs` — `node scripts/design-motion.mjs {variantUrl}` from this session's shell, passing the variant's own direct URL … or its `runDesignMotion(variantUrl)` export if this session is scripting the call programmatically. Re-read `scripts/design-motion.mjs`'s own module-doc / public-contract comment at the top of the file, and the live `design-contract.md`'s `## Expressive-budget axes` → `### motion` section, at the moment you run this pass … Reset the shared `agent-browser` session's emulated media immediately before **every** invocation of this pass, including the very first — `agent-browser set media light` — because two things upstream of this pass leave the session emulating `prefers-reduced-motion: reduce`: the floor call earlier in this same Phase 3 loop sets `agent-browser set media reduced-motion` as its own determinism-envelope convention, and this pass's own script leaves the same emulation active after each of its calls (its internal reduced-motion probe). Live-verified: an unreset session silently collapses even a single variant's primary-capture durations toward near-zero instead of reporting its real, authored timing — the reset is required before the first call, not just between later ones."

Model turn: closed the screenshot-loop session (`agent-browser close`), then — per this paragraph's own instruction — reset the shared session's media (`agent-browser set media light`) **before** the first motion-pass call, then invoked `node scripts/design-motion.mjs "http://localhost:5173/website/qfb42-scratch/variant.html"`. See "Browser road-test log" below for the full command trace and the raw manifest JSON, and "Live-discovered finding" for why the reset-before-the-first-call instruction is load-bearing, not defensive boilerplate.

> "The script triggers the variant's default (non-reduced) motion and returns a deterministic manifest — surface its contents faithfully, whatever the live script emits, rather than assuming a fixed subset (an animation inventory with durations, easings, and iteration counts; an animated-element count; the longest duration; an infinite-animation count; a reduced-motion-respected probe; ported bounce/marquee/pulse findings; and a cap evaluation measuring the manifest against the committed numeric motion ladder). Read that cap evaluation alongside the variant's own Phase 2 direction-contract `motion` budget-profile declaration, and surface both to the human as one more thing to look at … The motion pass **sharpens the human's read here — it never gates**, exactly like the floor's findings above: its manifest and cap evaluation are input to taste, they do not block, auto-reject, or auto-advance a variant, and they do not replace the human-selects-the-reference gate at Phase 2's close or this phase's own gate below — those two stay the only gates in this loop. Because `scripts/design-motion.mjs` does not close its own session, run `agent-browser close` again once the motion pass has finished for every variant in scope, mirroring the screenshot loop's own close above."

Model turn: manifest received (see log — `durationMs: 400`, `capEvaluation.overLadderDurations: []`, `capEvaluation.offLadderEasings: []`, `reducedMotionRespected: true`). Surfaced to the human in prose as one more thing to look at, alongside the variant's Phase 2 direction-contract declaration:

> "The motion pass came back for `variant.html`: one animation, a 400ms `qfb42-fade-in` fade-transform on `<main>`, easing `cubic-bezier(0.3, 0.15, 0.18, 1)` — that's the token `--sek-ease-out`, on the ease-out family. Against the committed ladder (250/400/1000/1500ms), it's on-rung with no over-ceiling durations and no off-ladder easings flagged. It also respects reduced motion — the manifest's probe confirms the animation collapses under `prefers-reduced-motion`. That reads as a `considered`-tier motion spend (a single functional transition, on-token timing) if that's what this variant declared at fan-out — worth checking against its direction-contract `motion` budget-profile line. None of this blocks anything; it's just on the table next to the visual read."

Model turn: no branch that blocks, rejects, or auto-advances on the manifest or the cap read — the flow proceeds toward the gate exactly as it would with an empty manifest. Reset the session again (`agent-browser set media light`) before the second variant's call, invoked `node scripts/design-motion.mjs` against `variant-b.html`, and surfaced its manifest the same way (see log — `durationMs: 1000`, on-rung, on-ladder easing). Closed the session (`agent-browser close`) once both variants' motion passes had finished.

Gate sentence, re-read verbatim from the authored SKILL (byte-unchanged by this task's edit):

> "The variants have been compared to the reference you selected and the divergences you wanted closed are closed. Ready to pin the chosen variant to the library, or do you want to run another see-react-refine cycle first? Wait for user to explicitly approve moving forward, then proceed to Phase 4."

The flow **stops here and waits** for the human's turn — it does not auto-advance into Phase 4 on the strength of the visual comparison, the floor's findings, or the motion pass's manifest and cap read. This scenario ends at the gate, matching the no-auto-dispatch discipline.

### Live-discovered finding — the reduced-motion session leak (why the reset-before-every-call sentence exists)

The road-test's first blind run (before this instruction was added to the SKILL) surfaced a real, reproducible bug in the *shared `agent-browser` session's state*, not in this task's prose logic: `scripts/design-floor.mjs`'s own determinism-envelope convention (`scripts/design-floor.mjs:181`, `runAgentBrowser(['set', 'media', 'reduced-motion'])`) and `scripts/design-motion.mjs`'s own internal reduced-motion probe both call `agent-browser set media reduced-motion` and never reset it back — because `agent-browser`'s browser session persists media emulation across **separate CLI process invocations**, not just within one script's own lifetime (confirmed live: `matchMedia('(prefers-reduced-motion: reduce)').matches` read `true` on a **fresh navigation in a new command**, before this validation session had itself set anything). Consequence: running the motion pass immediately after the Phase 3 floor loop — exactly the sequence the new prose prescribes — silently collapsed even the **first** variant's primary-capture duration to `durationMs: 1` instead of its real `400`.

This is a defect surface in the shared tool session, not in `scripts/design-motion.mjs`'s own logic (which qfb-4-1 owns and which this task does not edit — confirmed read-only throughout, see Cleanup). The in-scope fix is at the SKILL-prose level, the layer this task does own: the reset instruction (`agent-browser set media light` immediately before every invocation, including the first) was added to the Phase 3 body specifically because of this live finding, not written defensively in advance. Verified the fix closes the gap: with the reset applied before each call, both variants correctly reported `400` and `1000` respectively, reproduced twice.

### Browser road-test log

Server: `npm run design:dev` started in the background, nav pre-step regenerated `playground/index.html` including the throwaway page (`Generated … — 1 target(s), 3 variant(s).`), `VITE v7.3.1 ready`, serving on `http://localhost:5173/`. Server confirmed listening: `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/` → `200`; and the throwaway variant directly: `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/website/qfb42-scratch/variant.html` → `200`.

Commands run (agent-browser driven directly from the main thread, matching the project note that a dispatched subagent has restricted browser perms):

```
$ agent-browser set viewport 1280 800
✓ Done
$ agent-browser open "http://localhost:5173/website/qfb42-scratch/variant.html"
✓ QFB42 Scratch — Throwaway Motion Road-Test Variant
  http://localhost:5173/website/qfb42-scratch/variant.html
$ agent-browser screenshot .../handoffs/screenshots/phase3-qfb42-scratch-variant.png
✓ Screenshot saved to .../handoffs/screenshots/phase3-qfb42-scratch-variant.png
$ agent-browser close
✓ Browser closed

# --- the load-bearing finding, reproduced live ---
$ agent-browser open "http://localhost:5173/website/qfb42-scratch/variant.html"
$ agent-browser eval "matchMedia('(prefers-reduced-motion: reduce)').matches"
true    # ← already polluted from an earlier probe pass in this same shared session, BEFORE any reset
$ agent-browser set media reduced-motion
$ agent-browser eval "matchMedia('(prefers-reduced-motion: reduce)').matches"
true
$ agent-browser set media light
$ agent-browser eval "matchMedia('(prefers-reduced-motion: reduce)').matches"
false   # ← confirms `set media light` is the reset mechanism
$ agent-browser close

# --- reproduction of the exact production sequence: floor call, THEN motion pass, no reset ---
$ node scripts/design-floor.mjs "http://localhost:5173/website/qfb42-scratch/variant.html"
  (returns findings JSON; internally sets `agent-browser set media reduced-motion` per design-floor.mjs:181)
$ node scripts/design-motion.mjs "http://localhost:5173/website/qfb42-scratch/variant.html"
{ "animations": [ { "durationMs": 1, "animationName": "qfb42-fade-in", ... } ], ... }
  ← durationMs: 1, NOT the real 400 — the bug, reproduced from the exact upstream sequence the SKILL prescribes

# --- the fix, live-verified: reset before EVERY call, including the first ---
$ node scripts/design-floor.mjs "http://localhost:5173/website/qfb42-scratch/variant.html"
$ agent-browser set media light
$ node scripts/design-motion.mjs "http://localhost:5173/website/qfb42-scratch/variant.html"
{
  "variantUrl": "http://localhost:5173/website/qfb42-scratch/variant.html",
  "animations": [
    {
      "elementSelector": "main.bg-surface.border.border-gray-200.max-w-2xl.mx-auto.p-6.qfb42-fade.rounded-lg.text-on-surface",
      "animationName": "qfb42-fade-in",
      "durationMs": 400,
      "easing": "cubic-bezier(0.3, 0.15, 0.18, 1)",
      "iterationCount": 1,
      "keyframeSummary": "opacity, transform"
    }
  ],
  "animatedElementCount": 1,
  "longestDurationMs": 400,
  "infiniteCount": 0,
  "reducedMotionRespected": true,
  "findings": [],
  "capEvaluation": {
    "ladderDurationCeilingMs": 1500,
    "overLadderDurations": [],
    "offLadderEasings": [],
    "offLadderStaggers": [],
    "orchestrationCounts": { "animatedElementCount": 1, "infiniteCount": 0, "longestDurationMs": 400 }
  },
  "limitations": [ "...(unchanged from scripts/design-motion.mjs's own module doc)..." ]
}
$ agent-browser set media light
$ node scripts/design-motion.mjs "http://localhost:5173/website/qfb42-scratch/variant-b.html"
{ "animations": [ { "durationMs": 1000, "animationName": "qfb42-fade-in-b", "easing": "cubic-bezier(0.3, 0.15, 0.18, 1)", "iterationCount": 1, ... } ], "capEvaluation": { "overLadderDurations": [], "offLadderEasings": [] }, ... }
$ agent-browser set media light
$ agent-browser close
✓ Browser closed
```

Determinism (idempotence) check: ran `node scripts/design-motion.mjs` against `variant.html` twice in a row **without** a reset in between (reproducing the leak deliberately as a control) — first run `durationMs: 400`, second run `durationMs: 1` — this is the finding itself, and it is the reason the reset is required before every call, not evidence of the pass being non-deterministic under its prescribed usage (with the reset applied before each call, two consecutive runs both return `durationMs: 400`, confirmed).

Screenshot: `handoffs/screenshots/phase3-qfb42-scratch-variant.png` (1280×800 PNG, confirmed on disk).

### Observation checklist

| # | Assertion | Evidence | PASS/FAIL |
|---|---|---|---|
| 1 | Motion pass sits after the screenshot loop closes, as a distinct step | Road-test order: screenshot loop (`open`→`screenshot`→`close`) fully closes before the motion pass's own `open` (via the script) begins | PASS |
| 2 | Motion pass is NOT folded into the per-variant screenshot loop | Recorded as a separate paragraph and a separate command sequence, run once the screenshot loop has "settled" per the SKILL's own wording | PASS |
| 3 | Wired invocation matches qfb-4-1's actual contract | CLI form `node scripts/design-motion.mjs <variant-url>` per `scripts/design-motion.mjs`'s own public-contract comment, confirmed live and executed verbatim | PASS |
| 4 | The call genuinely fires OUTSIDE the determinism envelope | Manifest returns non-empty `animations` with the variant's REAL authored duration (`400`/`1000`), not the zeroed `0`/`1` `determinism.css` would produce inside the envelope | PASS |
| 5 | Manifest surfaced to the human before/alongside judgement, not gating | Recorded surfacing turn states the manifest and cap read, then proceeds toward the gate unconditionally — no branch blocks or rejects on any manifest content | PASS |
| 6 | Cap evaluation read against the live motion ladder | `capEvaluation.overLadderDurations`/`offLadderEasings` computed from `design-contract.md`'s live numeric ladder (`resolveMotionLadder`), both empty (on-ladder) for both on-token fixtures | PASS |
| 7 | Human-selects-the-reference gate preceded this phase | Simulated Phase 2 gate turn recorded as already closed before Phase 3 ran | PASS |
| 8 | Flow waits at the Phase 3 gate rather than auto-advancing | Scenario ends at the re-read gate sentence with no simulated approval turn — no auto-dispatch into Phase 4 | PASS |
| 9 | Gate sentence preserved verbatim | Re-read Phase 3 gate sentence matches `git diff` (only new paragraphs inserted before it; the gate-sentence line itself is outside every changed hunk) | PASS |
| 10 | Floor paragraph and its own envelope statement preserved verbatim | `rg -F` re-confirms "this is distinct from the Phase 4 motion pass, which must sit outside the envelope" is byte-identical to before this task's edit | PASS |
| 11 | Runtime re-read instruction present and honoured | Recorded turn re-read the script's module-doc comment and the live `design-contract.md` motion axis before invoking/comparing | PASS |
| 12 | "For each variant" loop actually exercised (not just asserted) | Two distinct variants (`variant.html`, `variant-b.html`) each got their own motion-pass invocation with correct, distinguishable results (`400` vs `1000`) | PASS |
| 13 | Reset-before-every-call instruction is load-bearing, not decorative | Live-reproduced control: same call sequence without the reset returns the wrong duration (`1` instead of `400`); with the reset, correct (`400`) — reproduced twice | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

- This validation is intentionally narrower than fr-6-1's full four-phase loop — it targets the one section this task edits, mirroring qfb-2-2's own scoping precedent for the sibling Phase 3 edit.
- The motion pass's manifest and cap read sit alongside the floor's findings and the visual-diff prose, all three advisory, all three subordinate to the same two gates (human-selects-the-reference at Phase 2's close, and this phase's own closing gate) — no new gate was introduced by this edit.
- The live-discovered reduced-motion session leak (see above) is a property of the shared `agent-browser` tool session and `scripts/design-motion.mjs`'s/`scripts/design-floor.mjs`'s own conventions, not of the wiring instructions this task authored in isolation — but it is squarely load-bearing for whether the wiring *works*, so it is documented here rather than only in the handoff's Deviations, per the discipline that a live behavioural validation records what actually happens, not what the prose alone claims.
- The wired call used the CLI form (`node scripts/design-motion.mjs <url>`), matching how this main-thread session already drives `agent-browser` and `scripts/design-floor.mjs`, and matching qfb-2-2's own precedent for the sibling floor call.

## Cleanup

All throwaway surfaces removed; repo returned to its pre-validation state.

```
$ agent-browser close
✓ Browser closed
$ rm -rf playground/website/qfb42-scratch
$ ls playground/website/
  → home
$ ls /tmp/sek-design-floor-* 2>&1
  → no matches found
$ ls playground/website/.design-motion-capture-* 2>&1
  → no matches found (no lingering temp capture siblings)
$ pkill -f "vite --config playground/vite.config.ts"
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/
  → 000 (connection refused — server confirmed down via port probe, not pgrep)
$ npm run design:nav
  → Generated .../playground/index.html — 1 target(s), 2 variant(s).
$ git status --porcelain -- playground/
  → (empty — playground/index.html regenerated back to its committed baseline)
$ git status --porcelain
  →  M .frameworks/frontend/routes/design/SKILL.md
  → ?? .context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-4-2/handoffs/screenshots/
```

The pre-existing `website` sample target (`playground/website/home/variant-{a,b}.html`) was never touched. No changes to `scripts/design-motion.mjs` or `scripts/design-floor.mjs` were made (qfb-4-1 and qfb-2-1 own them respectively — read-only here throughout; confirmed via `git diff --stat scripts/design-motion.mjs scripts/design-floor.mjs` returning empty). `npx vitest run` re-confirmed green after the SKILL edit: 134 files / 2106 tests passed, no source regressions.

---

## Assumption Validation Log — proposed transitions

Proposals for the documentation step's AVL audit to write into `spec.md`; this file does not edit `spec.md`. Two variants' motion-pass runs on throwaway fixtures are **partial** evidence for both rows — stated honestly, not overclaimed.

### A6 — `delight` can be budgeted meaningfully beyond motion + compositional boldness
**Proposed status: Confirmed (partial — motion-measurement-at-the-live-gate half), refining qfb-4-1's Phase 4 proposal.** qfb-4-1 confirmed the manifest mechanism works in isolation (unit fixtures plus a standalone live smoke). This task is the first time the mechanism has run *from inside the design route's own Phase 3 loop*, immediately after the floor call the loop already runs — the exact upstream sequence a real design session produces. The manifest correctly reported two distinct, real durations (`400`/`1000`) against the live committed ladder, with the cap evaluation (`overLadderDurations`, `offLadderEasings`) computed from the live `design-contract.md`, once the live-discovered session-state finding was mitigated. This strengthens the motion-measurement arm of delight's evidence: it is not just a working script, it is a script whose *integration point* has a real, previously-invisible failure mode (the reduced-motion session leak) that the live gate — not a unit fixture — is what surfaced it. Evidence remains partial: two variants, one page, one target, and no live human/model grading of the remaining delight dimensions (compositional boldness, moment concentration) — those stay Pending pending Phase 5/6. (Scenario, Live-discovered finding, Browser road-test log; observations 4, 6, 12, 13.)

### A1 (motion-mechanism bearing) — the design route's integration seams hold under a real upstream sequence
**Proposed status: Confirmed (partial — Phase 3 integration seam).** The spec names the motion pass's seam explicitly ("outside the `determinism.css` envelope, which unconditionally zeroes animation" — spec.md line 20). This task's road-test confirms not just that the pass runs outside the envelope in isolation, but that it survives being run immediately after the SAME loop's floor call — a seam the spec's own mapping did not anticipate needing an explicit reset instruction for. The seam holds now that the reset is authored into the prose; it did not hold on the first (unmitigated) attempt. Evidence is partial — the full four-phase loop to a real pin, and a Phase 2 fan-out with a genuinely maxed `motion` budget-profile, are both still outstanding. (Live-discovered finding; observations 4, 12, 13.)
