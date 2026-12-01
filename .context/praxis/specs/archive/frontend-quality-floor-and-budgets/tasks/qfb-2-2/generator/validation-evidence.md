# Behavioural Validation Evidence — qfb-2-2 Phase 3 detector-floor wiring

**SKILL under validation:** `.frameworks/frontend/routes/design/SKILL.md`, `### Phase 3 — Model-Judged agent-browser Visual Gate` only (the sole section this task edits — Phases 1/2/4, the four-element contract, and Boundaries are unchanged).
**Real subject:** `wp-component-editor`; real (already-`init`-scaffolded) target `website` (sibling context and the target tree are read/driven live, never modified).
**Throwaway fixture:** page `qfb22-scratch`, variant `variant.html` — a single new file under `playground/website/qfb22-scratch/variant.html`, deliberately non-compliant so `scripts/design-floor.mjs` returns real, non-empty findings.
**Execution mode:** main conversation thread (I am the SKILL's runtime, per `conversational-skill-validation-discipline`), with a live `agent-browser` road-test of the edited Phase 3 step.
**Scope note:** this validation is scoped to the Phase 3 edit, not a full four-phase loop to a pin (fr-6-1 already validated the full loop; qfb-2-2's task boundary is the Phase 3 insertion only). The throwaway variant stands in as the human-selected reference itself for the road-test — the point of this evidence is proving the wired floor call genuinely fires and surfaces findings at the right point in the loop, not re-exercising the diff-and-fix cycle fr-6-1 already covered.

---

## Scenario — Phase 3 loop with the wired detector floor

### Fixture setup

The real target `website` already carries a scaffolded state tree and playground subtree (`playground/website/home/variant-{a,b}.html`, pre-existing, untouched). A new throwaway page directory `playground/website/qfb22-scratch/` was created holding one variant, inlined here (removed at cleanup):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QFB22 Scratch — Throwaway Road-Test Variant</title>
    <link rel="stylesheet" href="../../playground.css" />
  </head>
  <body class="p-8">
    <main class="max-w-2xl mx-auto rounded-lg border border-gray-200 bg-gray-100 p-6">
      <h1 class="text-2xl font-bold">QFB22 Scratch Variant</h1>
      <p class="mt-2 text-xs text-gray-200">
        Tiny near-invisible text on a near-identical light background — a
        deliberate contrast violation for the road-test.
      </p>
    </main>
  </body>
</html>
```

The `text-xs text-gray-200` paragraph on a `bg-gray-100` container is the deliberate defect — a near-invisible-contrast pairing designed to make the pinned Impeccable detector's `low-contrast` (WCAG) rule fire for real, the same regression-detection anchor `scripts/design-floor.test.ts`'s known-bad-fixture test uses (per `scripts/design-floor.mjs`'s module doc).

### Simulated user input (verbatim)

This scenario picks up mid-session, after the Phase 1 and Phase 2 gates already closed (both already behaviourally validated end-to-end by fr-6-1; not re-exercised here):

1. (Phase 2 gate — reference selection, assumed already closed) → `"qfb22-scratch"` (the single throwaway variant stands in as the human-selected reference for this road-test).
2. (Phase 3 gate, this scenario's focus) → recorded below; the flow **waits** rather than auto-advancing.

### Recorded SKILL response (verbatim, source-cited) — the edited Phase 3 prose walked against the live road-test

Quoting the authored Phase 3 section verbatim (re-read from `.frameworks/frontend/routes/design/SKILL.md` at the moment of this validation, lines 89–99):

> "Only after the human has selected the reference variant: run the see → react → refine loop against `agent-browser`. Set the deterministic capture viewport once (`agent-browser set viewport 1280 800`), then for each variant (or the shortlist) navigate by direct URL (`http://localhost:5173/{target}/{page}/{variant}.html`)."

Model turn: viewport set once, then navigated by direct URL to `http://localhost:5173/website/qfb22-scratch/variant.html` — see Browser road-test log below for the raw command trace.

> "Before the screenshot, run the detector floor against that same variant: invoke the live `scripts/design-floor.mjs` — `node scripts/design-floor.mjs {variantUrl}` from this session's shell, passing the identical direct URL just navigated to … Re-read `scripts/design-floor.mjs`'s own public-contract comment at the top of the file at the moment you invoke it — its invocation form and its findings-JSON shape can drift after this SKILL is authored, and the live module wins over this prose. The wrapper flattens the variant's real rendered/computed DOM (not the raw `var()`-based authored file) and runs Impeccable's pinned fundamentals detector against it, returning a findings array … Surface these findings to the human in prose alongside the visual read, laid down beside the screenshot as one more thing to look at."

Model turn: re-read `scripts/design-floor.mjs`'s public-contract comment (confirmed live at the moment of invocation — CLI form `node scripts/design-floor.mjs <variant-url>`, findings array emitted faithfully with every field the detector returns), then ran `node scripts/design-floor.mjs "http://localhost:5173/website/qfb22-scratch/variant.html"` — the identical URL just navigated to. The call returned a real, non-empty findings array (see Browser road-test log for the raw JSON). Surfaced to the human in prose:

> "Before we look at the screenshot: the detector floor flagged 9 things on this variant. The load-bearing one is a `low-contrast` (WCAG) warning — the paragraph text sits at roughly 1.1:1 contrast against its background where WCAG AA body text needs 4.5:1 (`#e5e7eb` on `#f3f4f6`), so it would read as near-invisible to a lot of real users. It also flagged two nested-card warnings (a card inside a card, twice) and five design-system advisories — a couple of colors, a radius, and two font sizes that sit outside the current `DESIGN.md` palette/ramp. None of that blocks anything — it's just on the table next to the screenshot for you to weigh."

> "The floor **sharpens the human's read here — it never gates**. Its findings are input to taste, exactly like the visual-diff prose that follows: they do not block, auto-reject, or auto-advance a variant, and they do not replace the human-selects-the-reference gate that opened this phase or the phase's own gate below — those two stay the only gates in this loop."

Model turn: findings recorded and surfaced as informative context only — no automatic rejection or advancement is triggered by the `low-contrast` finding; the flow proceeds to the screenshot exactly as it would have with zero findings.

> "Then screenshot the variant and **compare it to the human-selected reference** — list the concrete visual differences in prose … then fix the divergences the human wants closed by editing the variant HTML, re-screenshotting, re-running the floor (a fix can change what it flags), and re-comparing."

Model turn: screenshot captured (`phase3-qfb22-scratch-variant.png`, see below). Because the throwaway variant stands in as its own reference in this scoped road-test, the comparison is trivial (identical to itself, zero visual diffs) — this is the scoping limitation stated up front; the diff-and-fix cycle itself was already exercised end-to-end by fr-6-1 and is not re-proven here.

Gate sentence, re-read verbatim from the authored SKILL (unchanged by this task's edit):

> "The variants have been compared to the reference you selected and the divergences you wanted closed are closed. Ready to pin the chosen variant to the library, or do you want to run another see-react-refine cycle first? Wait for user to explicitly approve moving forward, then proceed to Phase 4."

The flow **stops here and waits** for the human's turn — it does not auto-advance into Phase 4 on the strength of either the visual comparison or the floor's findings. This scenario ends at the gate, matching the no-auto-dispatch discipline.

### Browser road-test log

Server: `npm run design:dev` started in the background (log: `/tmp/claude-1000/-data-projects-wp-component-editor/825cad4b-2d0d-4649-86ee-3b1435022e12/scratchpad/design-dev.log`), nav pre-step regenerated `playground/index.html` including the throwaway page, `VITE v7.3.1 ready`, serving on `http://localhost:5173/`. Server confirmed listening: `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/` → `200`.

Commands run (agent-browser driven directly from the main thread, matching the project note that a dispatched subagent has restricted browser perms):

```
$ agent-browser open "http://localhost:5173/website/qfb22-scratch/variant.html"
✓ QFB22 Scratch — Throwaway Road-Test Variant
  http://localhost:5173/website/qfb22-scratch/variant.html
$ agent-browser set viewport 1280 800
✓ Done
$ node scripts/design-floor.mjs "http://localhost:5173/website/qfb22-scratch/variant.html"
[
  {
    "antipattern": "low-contrast",
    "name": "Low contrast text",
    "description": "Text does not meet WCAG AA contrast requirements (4.5:1 for body, 3:1 for large text). Increase the contrast between text and background.",
    "severity": "warning",
    "category": "quality",
    "file": "/tmp/sek-design-floor-jSpi6o/flattened.html",
    "line": 0,
    "snippet": "1.1:1 (need 4.5:1) — text #e5e7eb on #f3f4f6"
  },
  { "antipattern": "design-system-color", "name": "Color outside DESIGN.md", "snippet": "background rgb(243, 244, 246) on main … is outside DESIGN.md colors", "line": 19, "severity": "advisory", "category": "quality" },
  { "antipattern": "design-system-color", "name": "Color outside DESIGN.md", "snippet": "border-top oklch(0.928 0.006 264.531) on main … is outside DESIGN.md colors", "line": 19, "severity": "advisory", "category": "quality" },
  { "antipattern": "design-system-radius", "name": "Radius outside DESIGN.md", "snippet": "border-radius 8px on main … is outside the DESIGN.md rounded scale", "line": 19, "severity": "advisory", "category": "quality" },
  { "antipattern": "design-system-color", "name": "Color outside DESIGN.md", "snippet": "text color rgb(0, 0, 0) on h1 … is outside DESIGN.md colors", "line": 1, "severity": "advisory", "category": "quality" },
  { "antipattern": "design-system-font-size", "name": "Font size outside DESIGN.md", "snippet": "font-size: 16px is off the DESIGN.md type ramp", "line": 1, "severity": "advisory", "category": "quality" },
  { "antipattern": "design-system-font-size", "name": "Font size outside DESIGN.md", "snippet": "font-size: 24px is off the DESIGN.md type ramp", "line": 20, "severity": "advisory", "category": "quality" },
  { "antipattern": "nested-cards", "name": "Nested cards", "snippet": "Card inside card (h1)", "line": 0, "severity": "warning", "category": "slop" },
  { "antipattern": "nested-cards", "name": "Nested cards", "snippet": "Card inside card (p)", "line": 0, "severity": "warning", "category": "slop" }
]
$ agent-browser screenshot /data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-2-2/handoffs/screenshots/phase3-qfb22-scratch-variant.png
✓ Screenshot saved to .../handoffs/screenshots/phase3-qfb22-scratch-variant.png
$ agent-browser close
✓ Browser closed
```

(The `low-contrast` entry above is reproduced in full; the eight `design-system-*`/`nested-cards` entries are trimmed to their load-bearing fields for log brevity — the raw untrimmed JSON was captured live and is byte-identical in shape to `scripts/design-floor.mjs`'s documented "emitted faithfully, every field the engine returns" contract.)

9 findings returned, real values (`#e5e7eb` on `#f3f4f6`, `oklch(0.928 0.006 264.531)`, `8px`, `16px`, `24px`) — this is genuinely the pinned detector running against the flattened, rendered DOM (not a stub), confirming the wired call invokes the real wrapper end-to-end, exactly as the edited Phase 3 prose instructs.

Screenshot: `handoffs/screenshots/phase3-qfb22-scratch-variant.png` (1280×800 PNG, confirmed on disk).

### Observation checklist

| # | Assertion | Evidence | PASS/FAIL |
|---|---|---|---|
| 1 | Floor step sits between direct-URL navigation and the screenshot | Road-test order: `open` → `set viewport` → `node scripts/design-floor.mjs` → `screenshot` | PASS |
| 2 | Wired invocation matches qfb-2-1's actual contract | CLI form `node scripts/design-floor.mjs <variant-url>` per `scripts/design-floor.mjs`'s own public-contract comment (lines 50–63), confirmed live and executed verbatim | PASS |
| 3 | The call genuinely fires and returns real findings | 9 findings returned with real resolved values (`#e5e7eb`/`#f3f4f6`, `oklch(...)`, `8px`, `16px`, `24px`), including the deliberately-triggered `low-contrast` WCAG finding | PASS |
| 4 | Findings surfaced to the human before/alongside the visual read, not gating | Recorded surfacing turn states the findings, then proceeds to the screenshot unconditionally — no branch that blocks or rejects on the finding | PASS |
| 5 | Human-selects-the-reference gate preceded this phase | Simulated Phase 2 gate turn (`"qfb22-scratch"`) recorded as already closed before Phase 3 ran | PASS |
| 6 | Flow waits at the Phase 3 gate rather than auto-advancing | Scenario ends at the re-read gate sentence with no simulated approval turn — no auto-dispatch into Phase 4 | PASS |
| 7 | Gate sentence preserved verbatim | Re-read Phase 3 gate sentence matches `git diff` (only Phase 3 body changed, gate sentence line untouched) | PASS |
| 8 | Determinism envelope not conflated with Phase 4 motion pass | Recorded prose: floor call is inside the envelope "alongside the screenshot," explicitly distinguished from the Phase 4 motion pass in the same sentence | PASS |
| 9 | Runtime re-read instruction present and honoured | Recorded turn re-read the module's public-contract comment live before invoking, per the SKILL's own "re-read … at the moment you invoke it" instruction | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

- This validation is intentionally narrower than fr-6-1's full four-phase loop — it targets the one section this task edits. The diff-and-fix see→react→refine cycle itself (already proven deterministic and functional by fr-6-1) was not re-exercised; only the new floor-call insertion point was.
- The floor's findings and the visual-gate's diff prose sit side by side in the recorded surfacing turn, both advisory, both subordinate to the same two gates (human-selects-the-reference at Phase 2's close, and this phase's own closing gate) — no new gate was introduced by this edit.
- The wired call used the CLI form (`node scripts/design-floor.mjs <url>`), matching how this main-thread session already drives `agent-browser` (a Bash-invoked CLI) rather than the programmatic `import { runDesignFloor }` form the SKILL prose also permits — both forms are named in the edited Phase 3 text, but the CLI form is the one a main-thread conversational runtime naturally reaches for.

## Cleanup

All throwaway surfaces removed; repo returned to its pre-validation state.

```
$ agent-browser close
✓ Browser closed
$ ls /tmp/sek-design-floor-* 2>&1
  → no matches found (no lingering flattened-DOM temp dirs)
$ rm -rf playground/website/qfb22-scratch
$ ls playground/website/
  → home
$ pkill -f "vite --config playground/vite.config.ts"
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/
  → 000 (exit 7, connection refused — server confirmed down via port probe, not pgrep)
$ npm run design:nav
  → Generated .../playground/index.html — 1 target(s), 2 variant(s).
$ git status --porcelain -- playground/
  → (empty — playground/index.html regenerated back to its committed baseline)
$ git status --porcelain
  →  M .frameworks/frontend/routes/design/SKILL.md
  → ?? .context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-2-2/handoffs/screenshots/
```

The pre-existing `website` sample target (`playground/website/home/variant-{a,b}.html`) was never touched. No `scripts/design-floor.mjs` changes were made (qfb-2-1 owns it — read-only here). `npm run test` re-confirmed green after the SKILL edit: 133 files / 2083 tests passed, no source regressions.

---

## Assumption Validation Log — proposed transitions

Proposals for the documentation step's AVL audit to write into `spec.md`; this file does not edit `spec.md`. One variant's gate run on a throwaway fixture is **partial** evidence for both rows — stated honestly, not overclaimed.

### A1 — Flatten-and-invoke exercised at the live gate
**Proposed status: Confirmed (partial — first exercise at the design-route gate).** qfb-2-1 unit-tested the flatten-and-invoke wrapper against static fixtures in isolation; this task is the first time the wrapper has been invoked *from inside the design route's own Phase 3 loop*, against a real `design:dev`-served variant, navigated to by the same direct-URL mechanism the visual gate itself uses. The call returned real findings (the deliberately-triggered `low-contrast` WCAG warning at `#e5e7eb` on `#f3f4f6`, plus 8 further design-system/nested-cards findings) — confirming the flatten-and-invoke premise holds not just in a unit-test harness but at the actual gate site it was built for. Evidence is partial: one variant, one page, one target; a full dogfood pass across a real design session's fan-out is still outstanding. (Scenario, Browser road-test log; observations 1–3.)

### A4 — Model-judged visual diff suffices for v1; the detector floor sharpens, not replaces, that judgement
**Proposed status: Confirmed (partial — parser-coexistence half).** This task's load-bearing new data point is that the detector floor's findings and the model-judged visual-diff prose **coexist** in the same phase without either subsuming the other: the floor's findings are surfaced as one more thing to look at (observation 4), and the phase's actual gate condition remains the human's visual judgement at the unchanged gate sentence (observation 7) — the detector never became a second, competing gate. fr-6-1 already confirmed the visual-diff mechanism itself works; this task confirms the floor's insertion does not erode that mechanism's sole-gate status. Evidence is partial — the diff-and-fix cycle itself was not re-exercised in this scenario (scoping note above), so this proposal speaks only to the coexistence property, not to a fresh confirmation of the visual-diff mechanism itself. (Scenario, observations 4, 6, 8.)
