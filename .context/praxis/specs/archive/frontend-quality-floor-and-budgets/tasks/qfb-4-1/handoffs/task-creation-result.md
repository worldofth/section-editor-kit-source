# Task Creation Result — qfb-4-1

## Task overview

- **ID**: qfb-4-1
- **Title**: Build the getAnimations motion-manifest script
- **Phase**: 4 (Motion-measurement pass)
- **What it accomplishes**: Introduces `scripts/design-motion.mjs` + `scripts/design-motion.test.ts` —
  a Node script that navigates a rendered variant OUTSIDE the determinism envelope, triggers its
  motion, reads `document.getAnimations()` via `agent-browser eval`, emits a deterministic per-variant
  motion manifest, and evaluates it against the committed numeric motion ladder. It ports Impeccable's
  bounce/marquee/pulse heuristics from source-text matching to rendered-computed matching. It gives the
  otherwise-static design gate a way to see motion. qfb-4-2 wires it into the route as a separate,
  outside-the-envelope pass.

## Template catalogue patterns referenced

- **Generator**: adapts `templates/generator/node-subprocess-wrapper.md` (departs from the plan's
  advisory `general.md`, mirroring the qfb-2-1 sibling — the script shells to `agent-browser`, so the
  four-pattern subprocess discipline is the load-bearing backbone). **Combined** with two task-specific
  design axes the template does not carry: the determinism-envelope escape (the pass runs OUTSIDE
  `determinism.css` and does NOT set reduced-motion — the inverse of `design-floor.mjs`), and the port
  of the three motion heuristics. Departure from qfb-2-1: no deps-pin / full-engine-live concern, because
  the heuristics are re-implemented in-script, not imported (no external detector, no `detectHtml`, no
  flattened-DOM temp file).
- **Static context**: `generator/motion-manifest-api.md`, mirroring qfb-2-1's `detector-api.md` — distils
  the manifest shape, the `eval → getAnimations()` form, the envelope-escape mechanisms, the three
  heuristic thresholds, and the getAnimations blind spots. Resolves the envelope-escape and heuristic-port
  unknowns enough that the generator does not re-derive them from ~1000 lines of Impeccable source, while
  leaving the live sources as authoritative runtime reads.
- **Evaluator**: composes `templates/evaluator/prompt.md` Phase 1 (mechanical) + Phase 2 (live
  agent-browser smoke, run outside the envelope) + Phase 3 (qualitative) with four task-specific audits
  (Subprocess-Injection, Determinism-Envelope-Escape, Heuristic-Port-Fidelity, Deterministic-Manifest +
  Cap-Evaluation). No Full-Engine-Live audit, no Phase T.
- **Documentation**: `templates/documentation/deviation.md` — the task carries genuine latitude.

## Validations rationale

`[type-check, lint, test, browser]` — confirmed against `.context/praxis/config/commands.json`
(`type-check`, `lint`, `test` present; no `build`/`php-test` because it is a node/TS deliverable). Matches
the qfb-2-1 sibling. `browser` is a **live evaluator smoke** (the script genuinely drives a browser to
read `getAnimations()`), NOT a generator-recorded road-test (that shape belongs to qfb-4-2). The
determinism-envelope escape makes the browser gate load-bearing: an empty `animations` inventory on an
animated variant is the behavioural signal that the escape failed.

## Prompt design choices

- The generator prompt is optimised for the two genuine unknowns: it makes the **determinism-envelope
  escape** the central, generator-owned design decision (choose a mechanism, verify it live, record it as
  a pre-approved deviation) rather than pinning a mechanism, and it grounds the **heuristic port** in the
  exact Impeccable thresholds while requiring runtime reads of the source. It pins the testability
  contract (pure exported evaluation functions + fixture-driven tests, browser only in the evaluator
  smoke) so `design-motion.test.ts` can prove determinism + heuristics + cap-evaluation without a live
  browser.
- The Predecessor Output section quotes qfb-2-1's carried-forward deviations (the `@types/node` peer
  conflict → `--legacy-peer-deps`; `puppeteer.skipDownload`; the already-committed `setup.ts` guard) and
  points the generator at the live `design-floor.mjs` as the structural sibling to copy the subprocess
  funnel / base64-eval / CLI-guard shape from — while diverging on reduced-motion and the envelope.
- The static context was chosen because the envelope-escape mechanism and the three heuristic thresholds
  are the two things the generator would otherwise re-derive at cost; everything else (the live sibling
  script, the Impeccable sources, the contract's motion axis) is a runtime read.

## Concerns and risks

- **The determinism-envelope escape is the concentrated risk** (the Phase-4 analogue of Phase 2's
  flatten step). If the override does not actually re-enable motion, the manifest is silently empty and
  looks like "no motion" rather than "measurement failed." Mitigation: the evaluator's Phase 2 requires a
  non-empty `animations` inventory on a genuinely-animated variant as the behavioural proof, and the
  Determinism-Envelope-Escape audit reads the mechanism directly.
- **Heuristic-port fidelity**: a silently-diverged threshold would systematically miss or over-fire a
  heuristic. Mitigation: the evaluator cross-checks thresholds against the two Impeccable sources; any
  intentional translation must be recorded as a Deviation.
- **getAnimations() blind spots** (rAF/canvas invisible; active-only) are a real coverage limit of the
  approach, not a defect — the manifest records them as `limitations` so downstream readers (the Phase-5
  pre-read) do not over-trust an empty inventory.
- **Cap-evaluation source** (clarified at the Phase-4 review, REQUEST_CHANGES fix): the contract's
  `### motion` budget-axis block is qualitative-only (no numeric caps); the numeric caps come from the
  separate committed motion ladder (`250/400/1000/1500ms`, ease-out family, staggers `25-150ms`) in the
  craft-floor prose. The prompts now direct the cap evaluation to read the numeric ladder (by scanning
  the live contract) and emit measured facts + ladder-adherence flags + orchestration counts, and NOT a
  level verdict (the script is URL-only, so the `restrained/considered/maxed` judgment is the human's
  read at the gate that qfb-4-2 surfaces). Without this the generator would have been told to read caps
  from a number-less block and would have improvised.
- Scope boundary: the escape must be a **runtime override**, not an edit to shared `determinism.css` /
  `playground.css` infra — the prompt forbids the infra edit and tells the generator to surface a blocker
  if a runtime override genuinely cannot work.
