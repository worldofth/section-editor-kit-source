## Session 6 - 2026-08-05T00:00:00Z DEVIATION SESSION

### Task: fr-2-2 - Navigation device — generated nav shell (target/page/variant) roamable by human + deterministic for agent-browser, determinism config
**Status**: passed
**Complexity**: 2hr -> actual: 2hr

### What was done

Built the navigation device that completes Phase 2 (Playground infrastructure): a generator script that scans the `playground/` tree and writes the `target → page → variant` nav shell to `playground/index.html`, plus a determinism config that neutralises CSS transitions/animations globally.

**Files changed:**
- `scripts/generate-playground-nav.mjs` — new. Scans `playground/<target>/<page>/<variant>.html`, builds the nav tree, writes `playground/index.html`.
- `playground/determinism.css` — new. Unconditional animation/transition/scroll-behaviour neutralisation.
- `playground/playground.css` — added `@import "./determinism.css";` after the existing `@import "tailwindcss";` line.
- `playground/index.html` — regenerated. Now the generated nav shell with documented direct-route convention and determinism guidance.
- `package.json` — added `"design:nav": "node scripts/generate-playground-nav.mjs"` and changed `"design:dev"` to call `npm run design:nav && vite --config playground/vite.config.ts`.

### Deviations from Plan

**Expected approach:**
The task prompt explicitly left the nav-generation mechanism and the determinism mechanism as open design decisions for the generator to resolve and document.

**Reality required:**
The generator resolved both design decisions and implemented them:
- **Nav-generation approach**: On-demand script (`scripts/generate-playground-nav.mjs`), wired into `design:dev` as a pre-step, not as a Vite plugin or static hand-authored file.
- **Determinism mechanism**: Unconditional CSS neutralisation (`playground/determinism.css`), not gated behind `@media (prefers-reduced-motion: reduce)`.

**Why the deviation:**
These are not deviations from a specified approach — they are design resolutions that the spec explicitly delegated to the generator. Both choices are grounded in the task's constraints:
- The on-demand script approach regenerates fresh on every dev-server start, keeping the index in sync with whatever variants exist on disk without a human remembering a separate step.
- Unconditional CSS neutralisation is required because headless browser contexts do not reliably carry the OS `prefers-reduced-motion` signal by default, so a media-query gate would silently fail under the automated-capture consumer.

**What assumption was wrong:**
None — the spec's design latitude was correct and necessary. The generator's choices directly address the spec's stated constraints and are well-motivated.

**What this teaches us:**
- **Dual-consumer addressing (A3)**: A single artefact (the generated nav index) successfully serves two consumers with different navigation semantics — a human clicks through nested elements to roam, and `agent-browser` constructs URLs directly from a documented `./<target>/<page>/<variant>.html` convention. Both paths were verified by the browser evaluator.
- **Generated-artefact convention**: The nav generator mirrors the project's existing pattern for generated files (`tokens.generated.css`, `*.schema.json`) with a "do not hand-edit" marker and a documented regeneration command, ensuring the automation intent is visible in the artifact itself.

**Impact on remaining tasks:**
- Phase 3's `init` route can now scaffold a full playground for a target, knowing the nav device is ready.
- Phase 6's `design` route depends on fr-2-2 and can use the deterministic playground as the visual-gate validation surface.

### Disposition Shifts

**Reinforced patterns:**
- **Spec design latitude works**: The spec correctly delegated nav/determinism shapes to the generator rather than prescribing an exact approach. The generator's choices are load-bearing and well-reasoned.
- **Runtime-read discipline saves rework**: The generator read fr-2-1's actual `playground/` files and their directory structure before writing the scanner, confirming the exact path pattern (`<target>/<page>/<variant>.html`) rather than trusting the prompt's prose description alone.
- **Determinism hygiene is critical**: Disabling animations unconditionally (rather than conditionally via media query) ensures the playground produces byte-identical screenshots under headless capture, which is load-bearing for the visual gate in Phase 6.

**Challenged patterns:**
- None — both design resolutions and all validations passed.

**New patterns emerged:**
- **Dual-consumer route construction**: A static file path convention can serve both human navigation (via HTML links) and agent-browser determinism (via direct URL construction) as long as the convention is documented adjacent to the artefact. This validates A3's assumption that one generated nav index serves both audiences.

### Assumption Validation Log Audit

**A3: One generated nav index serves both human roaming and agent-browser determinism**

The evaluator's browser checkpoints directly exercised A3:
1. **Checkpoint 1** (nav index): The human roamed via `<a>` clicks through the generated `<ul>` tree, demonstrating human navigation.
2. **Checkpoint 2** (roamed-variant): Clicking a link loaded the variant page, confirming the links resolve to actual files.
3. **Checkpoint 3** (agent-deterministic path): `agent-browser open http://localhost:5173/website/home/variant-b.html` (constructed directly from the documented convention, no click) loaded the same variant, proving the routes are addressable without scraping or executing JavaScript.
4. **Checkpoint 4** (determinism): Two screenshots of the same page are byte-identical, confirming animations are neutralised.

**Evidence on record**: Passing browser checkpoints + documented convention in generated file header + working determinism CSS.

**Status change deferred**: Per the spec's Review Triggers, A3 is formally closed at the `fr-2-review` gate (Phase 2 review), not here. This session's evidence is now on the record; the status shift from Pending to Confirmed happens at phase review, not at task close. Recording as-is: A3 Pending, evidence-ready.

### Validations

- Type-check: PASS
- Lint: PASS
- Test: not-applicable (playground is static HTML + CSS/config, no unit tests)
- Build: PASS
- Browser: PASS (all four checkpoints passed; determinism verified via byte-identical screenshots)

### Lessons Applied

- **`handoff-runtime-read`** (weight 5, prescribed): The generator read fr-2-1's `generator-result-1.md` and all five live `playground/` files before writing the nav-generator script. The live tree matched the handoff's description, but the read was load-bearing for pinning the exact directory-depth shape (`playground/<target>/<page>/<variant>.html`) that the script scans. The fixture's actual on-disk layout (confirmed by reading the variant files directly) is what the script's two-level scan is built against, not a guessed pattern from the prompt's prose alone.
- **`agent-git-discipline`** (universal, load-bearing): All new files follow the project's conventions — ESM scripts at `scripts/` with the same style as `generate-tokens.mjs`, CSS at `playground/` root, generated artefact convention matching `tokens.generated.css`. No git state-changing commands were run; changes are committed by the orchestrator.
- **`out-of-scope-validation`** (universal, load-bearing): The generated `playground/index.html` and `playground/determinism.css` are artefacts produced by this task, not an edit to fr-2-1's files (which remains as-is except for the single determinism import line). The gen/eval loop stayed within task scope.

### Next action

All validations passed; the navigation device is complete and ready for Phase 3's `init` route and Phase 6's `design` route. The next task is `fr-2-review` (Phase 2 gate), which will formally close A3 and A6 assumptions with the evidence now collected.
