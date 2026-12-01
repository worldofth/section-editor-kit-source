## Session 2 - 2026-09-30T00:00:00Z

### Task: ms-1-2 - Internalize design tokens + build the Tailwind v4 global layer
**Status**: passed
**Complexity**: 1hr

### Implementation audit

The generator internalized design tokens into `marketing-site/` and built the Tailwind v4 global CSS layer, achieving the self-containment boundary required before Phase 8 extraction can proceed.

**In-repo changes (git-tracked):**
- `/data/projects/wp-component-editor/marketing-site/src/styles/tokens.generated.css` — new file: byte-identical copy of the canonical `src/styles/tokens.generated.css` (89 lines, all `--sek-*` custom properties), copied via `cp` and verified identical via `diff`.
- `/data/projects/wp-component-editor/marketing-site/src/styles/global.css` — new file: Tailwind v4 global layer mirroring `playground/playground.css`'s structure (`@import "tailwindcss"`, then local token import, then six-entry `@theme` map). Deliberately omitted: `determinism.css` import (screenshot-capture artefact, wrong for a deployable site), `.sek-editor`/`.sek-admin` scoping wrapper (playground never used one at top level), and body font-family rule (deferred to ms-1-3).
- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — modified: added `import tailwindcss from '@tailwindcss/vite'` and wired the plugin into a new `vite.plugins` array, so Tailwind v4's `@import` and `@theme` processing actually runs during the build.
- `/data/projects/wp-component-editor/marketing-site/src/pages/index.astro` — modified: added frontmatter importing `../styles/global.css` and changed the placeholder `<h1>` to `class="text-primary"` to exercise a real Tailwind utility class through the full token chain.

### Validations

The evaluator ran `cd marketing-site && npm run build` and confirmed:
- **Build**: PASS (exit 0; output: "1 page(s) built in 288ms", "Complete!")
- **Mechanical checks** (typecheck, lint, test): not-applicable (root suite does not cover the isolated marketing-site package)
- **Qualitative review**: PASS on all six points:
  1. Token copy fidelity: `diff src/styles/tokens.generated.css marketing-site/src/styles/tokens.generated.css` produced no output (byte-identical).
  2. Local import, no cross-tree reach: `global.css` imports `./tokens.generated.css` (local, same-directory); no `../../` or `../../../` escapes found in the marketing-site tree.
  3. `@theme` map present: `global.css` contains `@import "tailwindcss"`, the local token import, and a six-entry `@theme` block mapping the same tokens as `playground/playground.css`.
  4. `determinism.css` absent: No import or copy of the file; only a comment in `global.css` documenting the deliberate omission.
  5. No editor/admin scoping: No `.sek-editor` or `.sek-admin` wrapper in the actual CSS (only a comment explaining the omission).
  6. Layer actually compiles (non-vacuous): The built artefact (`marketing-site/dist/_astro/index.*.css`) contains `.text-primary{color:var(--color-primary)}` in the compiled utilities layer, `--color-primary:var(--sek-color-primary)` in the compiled theme layer, and the full copied token block — the entire chain from Tailwind utility through `@theme` mapping through to the literal generated color value is present in the emitted CSS, confirming the layer was genuinely exercised, not left as an orphaned import.

### Lessons Applied

`schema-generation-invariant` — The task prompt prescribed this lesson. The canonical `src/styles/tokens.generated.css` was copied byte-for-byte into `marketing-site/src/styles/tokens.generated.css` via `cp`, never hand-edited, reformatted, or pruned. The generator verified this with `diff` (no output). This approach preserves the invariant: if the canonical token source needs regenerating, that must be done by re-running `scripts/generate-tokens.mjs` against the canonical location and re-copying — never by hand-editing either copy. This discipline prevents drift and keeps the token tree a faithful mirror of the canonical source.

### Assumption Validation Log audit

Reviewed the Assumption Validation Log in `spec.md` (A1–A6) against this task's evidence:

**A4 — Copy-by-copy token internalization is right vs a sync step**: The log initially marked this as "Assumed (medium)" and "Pending". This task is the first to exercise token internalization. The generator created a byte-identical copy of `tokens.generated.css` (verified via `diff`), and the evaluator confirmed "Token copy fidelity: pass" with zero diff output. This provides grounded partial evidence: the copy landed cleanly without hand-editing, and the build chain processes it correctly. However, one task's evidence does not fully validate an assumption about whether copy-by-copy is "right" vs a hypothetical sync step — deeper validation (discovering whether drift actually occurs if the canonical source changes, whether re-copying is reliable at scale) lies in downstream tasks and real maintenance. Per the template's partial-evidence disposition, I updated the row with validated evidence without overclaiming full confirmation:

Updated A4:
- **Current Status**: Pending (no change — full validation requires evidence from later phases or maintenance)
- **Validated When**: Phase 1 (ms-1-2)
- **Validation Method**: Generator created `marketing-site/src/styles/tokens.generated.css` via `cp` from canonical source; evaluator confirmed byte-identical via `diff` (zero output). Build chain processes the copied file correctly; utilities resolve through the full token chain.
- **Outcome**: Copy mechanism is fidelity-safe at this scale; copy-by-copy approach landed without hand-editing or reformatting.

**Other rows (A1, A2, A3, A5, A6)**: No change this phase. A1 (Sage pre-build), A2 (Astro Fonts API), and A3 (banned-word gate) are targeted by later tasks in Phase 1. A5 (cookieless PostHog) is scoped to a follow-up spec and not exercised here. A6 (kit non-functional until wp.org is live) is confirmed and unaffected.

### Next action

ms-1-3 unblocks: "Self-host Bitter + Manrope via the Astro Fonts API". This task depends on ms-1-2 and ms-1-4; both ms-1-2 (this task) and ms-1-4 ("BaseLayout.astro + external-URL config module") must pass before Phase 1's font wiring can proceed.
