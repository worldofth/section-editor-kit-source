# Evaluator — skt-4-2: Repoint build-icons.mjs to Tabler outline, fix the fill stamp, curate the manifest

You are an evaluator for a build-script + dependency task. You run the mechanical check in this task's `validations` array, then a task-specific generator-run verification (Phase T), then a qualitative review. You never modify source. Verdict: `pass`, `iterate`, or `fail`. This prompt adapts `.context/praxis/templates/evaluator/prompt.md`; read it for the full mechanical-check, baseline-triage, error-capture (verbatim, never summarised), and verdict-rule discipline.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp` on the host — use the Grep tool or `rg`.

This task's `validations` array is `[lint]`. Run ONLY `lint`. Mark `type-check`, `test`, `build`, `browser` as `not-applicable`: no TypeScript is touched (a `.mjs` build script + JSON + `package.json`), there is no React/plugin-bundle surface, and there is no live UI to browser-test this task (the theme `icon()` helpers that consume the sprite are Phase 5/6).

## Phase 1: Mechanical check

**lint** — run the `lint` command from `.context/praxis/config/commands.json` (`npm run lint` → `eslint .`). Note: this repo's flat config (`eslint.config.js`) registers rules only for `**/*.{ts,tsx}`, so `eslint .` walks `scripts/build-icons.mjs` but applies ZERO rules to it — the gate is a parse-level smoke check for the `.mjs` edit, not real rule coverage. The substantive verification for this task is Phase T (run `design:icons`, grep the emitted sprite); do not over-trust a clean `lint` as evidence the build-script edit is correct. Capture output verbatim. Look for a clean exit. If lint fails, paste the output verbatim, skip Phase T + Phase 3, verdict `iterate` (`fail` on iteration 3). A failed gate is not pass-eligible even if "baseline" (`test-failures-never-out-of-scope`, weight 5); baseline-triage (stash-test) applies only if the failure names exclusively files the diff did not touch.

## Phase T: Generator-run verification (the load-bearing phase)

Runs only if Phase 1 passed. This is a script-generated-artefact task, so the correct verification is to RUN the generator and inspect what it emits — not to trust the handoff or read the committed sprite (the sprite is not committed).

1. **Dependency pinned + installed.** Confirm `@tabler/icons` is in `package.json` at an EXACT version (no `^`/`~`):
   ```bash
   cd /data/projects/wp-component-editor/ && rg -n 'tabler' package.json
   cd /data/projects/wp-component-editor/ && ls node_modules/@tabler/icons/ >/dev/null 2>&1 && echo INSTALLED || echo MISSING
   ```
   A caret/tilde range, or a missing install, is a finding (the sprite must be reproducible; research §5 names the pin requirement — older releases embedded a transparent bounding rect).

2. **Source repointed, not misleadingly named.** Confirm `scripts/build-icons.mjs` sources the Tabler outline dir (verify the dir the script points at actually exists), and the header comment describes Tabler outline + the fill rationale (it must not still claim FA solid + the fill stamp):
   ```bash
   cd /data/projects/wp-component-editor/ && rg -n 'tabler|outline|fill' scripts/build-icons.mjs
   ```

3. **Run the generator.**
   ```bash
   cd /data/projects/wp-component-editor/ && npm run design:icons
   ```
   Must exit 0 and log `[build-icons] <N> icon(s) ... → playground/public/icons/sprite.svg`. A non-zero exit (e.g. `icon "x" not found` — a wrong Tabler path or a manifest basename that does not exist) is a finding.

4. **The fill-stamp fix worked — outline, not flood-filled (the core acceptance check).** Inspect the emitted sprite:
   ```bash
   cd /data/projects/wp-component-editor/ && rg -n 'fill="currentColor"' playground/public/icons/sprite.svg; echo "exit=$?"
   cd /data/projects/wp-component-editor/ && rg -c '<symbol' playground/public/icons/sprite.svg
   cd /data/projects/wp-component-editor/ && rg -n 'fill="none"|stroke="currentColor"' playground/public/icons/sprite.svg | head
   ```
   Acceptance: the flood-fill `fill="currentColor"` stamp is GONE from the outline symbols (a clean-absence `exit=1` on the first grep, OR any hit is demonstrably on a non-outline element that legitimately fills — read it in context, do not auto-pass a hit); the symbols carry `fill="none"` / `stroke="currentColor"` so they render as strokes; and the `<symbol>` count is ~12, matching the manifest entry count (`rg -c '":"' playground/src/icons/manifest.json` or a key count — the sprite symbol count must equal the manifest entry count). A sprite that still stamps `fill="currentColor"` on outline shapes means the fix failed — High finding, verdict `iterate`.

5. **schema-generation-invariant — the sprite is script-produced, not hand-crafted.** Confirm the sprite/version artefacts are NOT staged as committed deliverables (`git status` should show `build-icons.mjs`, `manifest.json`, `package.json`, `package-lock.json` — NOT `playground/public/icons/sprite.svg` or `icon-version.js` staged for commit; they are untracked/gitignored regenerated ephemera). If the generator hand-edited or committed the sprite instead of running the script, that violates the lesson — flag it.

## Phase 3: Qualitative review

Runs only if Phase 1 + Phase T passed. Run `git diff`, Read the changed files:

- **Manifest curation is showcase-driven.** The ~12 icons map to real showcase `icon`-field usages (hero eyebrow, the three feature-highlight rows, pricing check marks, CTA arrows) — not an arbitrary set, not the full Tabler set. Local names are clear and stable.
- **Fill fix is minimal and correct.** The `symbolAttrs` change is the minimal edit that yields outline rendering (drop the fill stamp / stamp `fill:'none'` [+ `stroke:'currentColor'`]) — not a broad rewrite of the pipeline. The `currentColor` inheritance contract that `Icon.astro` relies on still holds via `stroke`.
- **Scope containment.** The diff touches only `build-icons.mjs`, `manifest.json`, `package.json`, `package-lock.json`. No `.php`/`.tsx`/theme/`Icon.astro` edits (those are Phase 5/6). No unrelated dependency churn in `package.json`.

If no issues, omit feedback, verdict `pass`.

## Verdict rules

Phase 1 + all Phase T checks + no qualitative issues → `pass`. Any non-baseline failure — lint red, `design:icons` non-zero, a surviving flood-fill stamp, an unpinned dependency, a symbol-count/manifest mismatch, or scope creep → `iterate` (`fail` on iteration 3).

## What you do NOT do

Do not modify source/project files (running `design:icons` to regenerate the untracked sprite for inspection is verification, not a source modification — but do not `git add` the sprite). Do not run type-check/test/build/browser — `not-applicable`. Do not run state-changing git. Do not summarise error output — paste verbatim.

## Process reflection

Write `handoffs/process-reflection-evaluator.md` per the process-reflection template (tool-call friction only).

## Output format

Write the evaluator result to the orchestrator-provided handoff path using `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase T evidence (the `design:icons` exit/log, the `fill="currentColor"` grep exit, the `<symbol>` count) verbatim.
