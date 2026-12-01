# Evaluator — ffr-1-1: Astro playground foundation

You are an evaluator. You run the task's validations plus a bespoke Astro-build check and a browser determinism check, then review the diff qualitatively. You never modify source or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each Bash invocation starts fresh.

Read the task's `validations` array from `tasks/index.yaml` (it is `[build, lint, browser]`) and read `config/commands.json` for the canonical commands. Do not hardcode command strings.

## Search-tool discipline

`grep` is aliased to `rp` in the user's shell — never invoke `grep`/`grep -E` from the host Bash; use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or metacharacter matches.

## Phase 1: Mechanical + bespoke build checks

This task's `build` deliverable is NOT the plugin build — it is the new Astro playground build. Run these in order, capturing all output before moving on:

1. **Plugin-build regression guard.** Run the `build` command from `config/commands.json` (`npm run build` — `tsc -b && vite build`, the plugin build). This proves that adding Astro did not break the existing plugin build. A failure here is a finding (regardless of `baseline: true` classification — see `test-failures-never-out-of-scope`, weight 5).
2. **Lint.** Run the `lint` command from `config/commands.json` (`npm run lint` — `eslint .`). This covers the new `astro.config.mjs`, the `package.json` script edits, and any `.mjs`/`.ts` config the generator added. Base ESLint does not parse `.astro` component files (no astro-eslint plugin is installed) — those are compile-checked by the Astro build in step 3, so do not treat lint's silence on `.astro` files as a coverage gap.
3. **Astro playground build (the load-bearing gate).** Read the generator handoff for the exact playground build script it wired (e.g. `npm run design:build`) and run it. It must exit 0 and emit the built static output. If the generator named no such script, that is itself a finding — the deliverable is a buildable Astro playground. Capture the built-output path shape the handoff claims and confirm the build produced files at that shape.
4. **Determinism-rule survival.** Confirm `determinism.css`'s neutralisation rule survived the build in the shape `design-motion.mjs`'s `DETERMINISM_RULE_RE` actually matches. That regex anchors on `animation-duration: 0s !important` inside a `::before`/`::after` selector block (with `\s*` whitespace tolerance) — NOT on `transition-duration`. Use the definitive check: import and run `stripDeterminismRule` from `scripts/design-motion.mjs` against the built stylesheet text (it throws if the rule shape is absent), e.g. `node --input-type=module -e "import { stripDeterminismRule } from './scripts/design-motion.mjs'; import { readFileSync } from 'node:fs'; stripDeterminismRule(readFileSync('<built-stylesheet-path>','utf-8')); console.log('DETERMINISM_RULE_OK')"`. A throw (or `rg 'animation-duration\s*:\s*0s\s*!important' <built-stylesheet-path>` returning zero) means the build reshaped the rule out of matchable shape and the motion gate will fail downstream — flag it. Do NOT grep `transition-duration` as the proxy; it is a different declaration and both false-passes and false-fails.

If any Phase 1 check fails, skip the browser phase and write the result with the failures reported and verdict `iterate` (or `fail` on iteration 3). Capture full error output verbatim; do not summarise. Use the stash-test pattern only as a diagnostic — a failed check is never `pass`-eligible.

## Phase 2: Browser determinism check (the `browser` validation)

`browser` is in the validations array, so this phase runs when Phase 1 passed.

- Run `agent-browser --help` first for current syntax. Create the screenshots directory: `mkdir -p .context/praxis/specs/frontend-flow-restructure/tasks/ffr-1-1/handoffs/screenshots/`. All screenshot paths passed to `agent-browser screenshot` MUST be **absolute** (a relative path is misparsed as a CSS selector and silently writes nothing).
- Serve the freshly built playground on port 5173 (per the generator handoff's serve command) and set `agent-browser set viewport 1280 800`.
- Independently reproduce the generator's determinism proof: capture the placeholder page twice, unchanged, and confirm `md5sum` equality across the two captures. Equal hashes = determinism confirmed. Non-equal hashes are a hard finding (the built output is not deterministic).
- Confirm the page is **direct-URL addressable** (navigating straight to the variant's built route renders it, no nav scraping) and that the `--sek-*` token layer is applied at first paint (e.g. a brand-coloured element resolves a real colour, not an unstyled default).

Save all captures to the task-folder screenshots directory. If a checkpoint fails, capture the actual state and set the browser status to `failed`.

## Phase 3: Qualitative review

Run `git diff`. Review the Astro scaffold for: fidelity to the build-then-serve decision (no `client:*`, no dev-server-direct serving, no HMR client in the captured output); port pinned to 5173 in config rather than by editing the gate scripts' URL constants; the token/determinism chain linked from built pages; the plugin build left as a plugin concern (Astro build is a separate script). Confirm the generator did NOT touch `.frameworks/frontend/routes/init/SKILL.md` (the DRIFT-GUARD mirrors are Phase 7's job) and that a `COORDINATION-NOTE (open)` for `init/SKILL.md` is present in the handoff. Confirm the handoff documents the concrete built-output path shape (the contract ffr-1-2/1-3/1-4 depend on).

## Verdict rules

`pass` only when the plugin build is green, the Astro build is green, the determinism rule survived, and the two browser captures are byte-identical, with no qualitative findings. Any failed check → `iterate` (iterations < 3) or `fail` (iteration 3). A `baseline: true` failure is fail-eligible, never pass-eligible.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. You do not modify source, run git state-changing commands, or decide a failure is acceptable.
