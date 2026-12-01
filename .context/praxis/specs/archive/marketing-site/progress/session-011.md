## Session 11 - 2026-09-30

### Task: ms-2-5 - Lift signature/media sections; convert screenshots to astro:assets; port per-component motion

**Status**: passed
**Complexity**: 4hr

### What was done

Lifted seven signature/media section components from the playground into the marketing-site tree, converting the embedded screenshot references to optimized `astro:assets` imports and wiring the shared Lightbox component (ms-2-4) into the two media sections. The seven sections — `ProductShowcase`, `LivePreview`, `StarterKitHero`, `MechanismSpine`, `CompareMatrix`, `ArticleHero`, and `ArticleReadingBody` — were re-derived with identical markup, classes, and props from their playground sources. The five non-media sections required only comment-prose voice-gate mechanical pass (em dash → ASCII hyphen, "component" → "element"). The two media sections (`ProductShowcase` and `LivePreview`) required substantial rewiring: replaced the playground's checkbox-hack lightbox pattern with real `<button type="button">` elements carrying the Lightbox trigger contract (`data-lightbox-full` and `data-lightbox-alt` attributes), converted inline `<img>` to `astro:assets` `<Image>` components with build-time optimization, and mounted a single `<Lightbox />` instance per section (safe because the two compose onto different pages — home and starter-kit respectively — per the design research).

**Files changed:**
- `/marketing-site/src/components/sections/ProductShowcase.astro` — new; re-derived with checkbox-hack lightbox replaced by Lightbox trigger contract, screenshot optimized via `astro:assets`
- `/marketing-site/src/components/sections/LivePreview.astro` — new; re-derived with screenshot optimized via `astro:assets`, new enlarge affordance added (playground source had none)
- `/marketing-site/src/components/sections/StarterKitHero.astro` — new; re-derived verbatim (comment-prose voice-gate pass only)
- `/marketing-site/src/components/sections/MechanismSpine.astro` — new; re-derived with em-dash→ASCII substitution in body copy, "component" reworded to "element" in comments
- `/marketing-site/src/components/sections/CompareMatrix.astro` — new; re-derived with comment-prose voice-gate pass
- `/marketing-site/src/components/sections/ArticleHero.astro` — new; re-derived with comment-prose and one placeholder-text em-dash voice-gate pass
- `/marketing-site/src/components/sections/ArticleReadingBody.astro` — new; re-derived with comment-prose and body-copy em-dash voice-gate pass, "component-scoped" reworded
- `/marketing-site/src/assets/screenshots/editor-fullscreen-midedit.png` — new; copied from playground source
- `/marketing-site/src/assets/screenshots/editor-live-preview-midedit.png` — new; copied from playground source
- `/marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png` — new; copied from playground source (not referenced by these seven sections; included per brief's unconditional instruction)
- `/marketing-site/src/components/Lightbox.astro` — modified; comment-only change to example paths in header comment (see Deviations)
- `/marketing-site/src/lib/__checks__/no-emdash.test.ts` — modified; added four `BANNED_TERM_ALLOWLIST` entries for genuine Tailwind `block` utility collisions

### Deviations

Three deviations, all fixed in scope per `test-failures-never-out-of-scope`:

**Deviation 1: Voice-gate banned-term collision on Tailwind `block` display utility.** The literal `block` display class (CSS `display: block`, not hyphenated) appears on `ProductShowcase` and `LivePreview`'s new lightbox trigger `<button>` and `<Image>` elements (`class="block ..."`). The banned-term gate's regex pattern (`(?<!-)\bblock\b(?!-)`) matches it — a genuine collision the gate's own inline comment anticipates ("A legitimate ... mention still matches ... and needs an explicit per-line allowlist entry"). Fixed by adding four `BANNED_TERM_ALLOWLIST` entries (`ProductShowcase.astro:24,29`; `LivePreview.astro:36,41`) with inline reason citing the playground source's identical precedent. Re-ran `npm test`: 46/46 pass.

**Deviation 2: Residual-path sweep collision in comment prose and pre-existing file.** The brief's exact sweep command (`rg -n '/screenshots/' marketing-site/src`) initially returned four hits: two newly-authored header-comment prose lines in `ProductShowcase.astro` and `LivePreview.astro` (describing the old mechanism being replaced, not live paths), and two in ms-2-4's already-committed `Lightbox.astro` header comment's generic trigger-contract *example* (`data-lightbox-full="/screenshots/full.png"`). Reworded my own two comment lines to drop the literal path example; made a minimal two-line, comment-only edit to `Lightbox.astro` (`/screenshots/full.png` / `/screenshots/thumb.png` → `/media/full.png` / `/media/thumb.png` in the example markup). No logic, markup, or styling in `Lightbox.astro` was touched. Re-ran the sweep: two hits remain (both the `import shot from '../../assets/screenshots/...png'` ES-module import specifiers in the two new sections), which are relative import paths into the new `src/assets/screenshots/` astro:assets directory — the exact destination the brief names — not absolute `public/`-style URLs.

**Deviation 3: One body-copy em-dash-delimited aside mechanically substituted.** `MechanismSpine.astro`'s payoff paragraph contained a sentence with an em-dash pair bounding a parenthetical aside (using the HTML entity `&mdash;`). Followed the established mechanical-substitution precedent (ASCII ` - ` in place of the dash) rather than rewriting the sentence structure, consistent with how every other lifted component in this and prior phases handled the same situation.

All three deviations were caught by the automated voice-gate (`npm test`), the residual-path sweep, and the browser road-test; none represent hidden complexity. The generator handoff "Deviations" section and the Sweep table document the full decision logic and reconciliation for each.

### Decisions Made

- **Reuse ms-2-4's existing Lightbox trigger contract exactly.** Read the live ms-2-4 handoff and `Lightbox.astro` source at runtime (not the task prompt's paraphrase) to get the exact attribute names (`data-lightbox-full` / `data-lightbox-alt`), the "one instance per page" id-collision constraint, and the `.src`-usage sanction. This constraints shaped both the wiring of the two media sections and the two-round browser spot-check design (mounted sections in isolation to avoid the id collision).

- **Port each section's own `prefers-reduced-motion` block verbatim.** Matched the ms-2-2/ms-2-3/ms-2-4 precedent of "per-section reduced-motion collapse is the production motion model" rather than reaching for shared utilities or a centralized gate.

- **Mount a single `<Lightbox />` instance per section, not per page.** The two media sections compose onto different pages (home and starter-kit), so a per-section mount keeps each section self-contained and independently testable while respecting ms-2-4's fixed `id="sek-lightbox"` constraint.

### Implementation audit

**Browser spot-check (agent-browser, viewport 1280×900).** Ran two rounds against `npm run preview` of the built `dist/`, each with `src/pages/index.astro` temporarily wired to mount the section(s) under test (reverted after both rounds).

Round 1: Mounted `StarterKitHero`, `ArticleHero`, `ProductShowcase`, `MechanismSpine`, `CompareMatrix`, `ArticleReadingBody` together (safe: only `ProductShowcase` mounts a `<Lightbox />`). Build succeeded, emitting optimized `editor-fullscreen-midedit.CGxkL-1N_1ojTdg.webp` (386 kB → 96 kB). Validated: all six sections rendered correctly with interactive elements intact; screenshot resolved to the optimized build asset; clicking "Enlarge screenshot" opened the Lightbox with focus moved into the dialog; Escape closed it with focus restored to the trigger button; reduced-motion suppressed both `.sek-in` / `.sek-in-slow` / `.sek-boundary-free` shared classes and `CompareMatrix`'s boundary-sweep animation.

Round 2: Mounted `LivePreview` alone (its own independent `<Lightbox />` instance, its own inline reduced-motion `<style>` block). Build succeeded, emitting `editor-live-preview-midedit.CebOqBnE_Z22PgYV.webp` (291 kB → 58 kB). Repeated the open/close/focus cycle and reduced-motion suppression: all passed. Cleanup: closed `agent-browser`, stopped the preview server via PID (not `pgrep -f`, which false-matches the probe command itself), confirmed down via port-probe `curl` → connection refused, reverted `src/pages/index.astro` to pre-task content (byte-identical via `git diff`).

**Mechanical checks:**
- `cd marketing-site && npm run type-check` → 0 errors, 0 warnings, 0 hints
- `cd marketing-site && npm run build` → Complete (1 page built — the reverted placeholder; the seven sections were validated during the two probe rounds above)
- `cd marketing-site && npm test` → 46/46 pass (confirms `BANNED_TERM_ALLOWLIST` additions are correct)
- `rg -n '/screenshots/' marketing-site/src` → 2 hits (both the `import` statements in the two new media sections — the correct astro:assets import paths, not absolute `/screenshots/` URL paths)
- `git status --porcelain=v1 -- marketing-site` → 7 new sections, 3 new screenshot PNGs, 1 modified `Lightbox.astro`, 1 modified test file; `src/pages/index.astro` absent (reverted cleanly)

### Coordination notes

This task's implementation touches one file owned by ms-2-4: `marketing-site/src/components/Lightbox.astro`. The edit is a two-line, comment-only change to an illustrative example path in the header comment — no change to markup, `<script>` logic, CSS, or the trigger-contract attribute semantics. ms-2-4's deliverable (the `<dialog>` mechanism, the trigger contract, the focus-trap/Escape/backdrop-close behaviour) is unchanged and was re-verified working end-to-end during this task's browser spot-check.

### Lessons Applied

- **`test-failures-never-out-of-scope`** (weight 5) — The `block` banned-term collision and the residual-path sweep's comment-line false positives were both fixed in scope rather than deferred; `type-check` / `build` / `test` / the sweep were all confirmed green on the final, reverted tree before finishing.

- **`handoff-runtime-read`** (weight 5) — Read the live ms-2-4 generator-result handoff and `Lightbox.astro` source at runtime (not the task prompt's paraphrase) to get the exact trigger-contract attributes, the "one instance per page" id-collision constraint that shaped the two-round browser spot-check design, and the `.src`-usage sanction.

- **`spec-assumption-verification`** (weight 3) — Verified the banned-term allowlist was genuinely empty before adding entries (not assumed no prior collision existed), and verified via direct grep of the seven playground sources for every banned term and em dash before authoring.

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — Ran an inventory-independent banned-term + em-dash sweep across all seven source files up front and reconciled every hit to an explicit fix/allowlist/no-action disposition, rather than relying on `npm test` failure output alone.

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** — The browser spot-check used `agent-browser` directly against the built `dist/` via `npm run preview`, per the brief's explicit Verify-section instruction.

### Next action

Phase 2 implementation is now complete (all five implementation tasks ms-2-1 through ms-2-5 have `status: passed`). The next task is `ms-2-review`, the Phase 2 review gate.

---
