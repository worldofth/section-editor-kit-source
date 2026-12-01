# Evaluator Result: sba-4-1

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: failed
```

Commands run (from `.context/praxis/config/commands.json` `validation` key):
- `npm run type-check` → exit 0
- `npm run lint` → exit 0
- `npm run test --` → exit 0 (131 test files, 2049 tests, all passed; `scripts/generate-tokens.test.ts` confirmed discovered and green, both in the full run and a scoped `npm run test -- scripts/generate-tokens.test.ts` run: `✓ scripts/generate-tokens.test.ts (1 test)`)
- `node scripts/generate-tokens.mjs` → exit 0 (see Phase T evidence below; this run doubled as T1's idempotence check)
- `npm run check:tokens` → exit 0 — `Tokens are up to date.`

No mechanical check failed. `overall: failed` reflects the one qualitative finding in Phase 3 below, per the verdict rules (qualitative issues alone push `overall`/verdict off `pass`).

## Phase T: Pipeline Verification Evidence

### T0 — Perturbation sanction and restore discipline

- Pre-perturbation checksum: `git diff | sha1sum` → `cfb5686b026194dff86eb5efb8923f6b89f6e263`
- Post-restore (final) checksum: `cfb5686b026194dff86eb5efb8923f6b89f6e263` — **matches**.
- Final `git status --porcelain=v1`:
  ```
   M .context/brand/subjects/wp-component-editor/system/tokens.json
   M .context/praxis/specs/sek-brand-application/tasks/sba-4-1/handoffs/index.yaml
   M package-lock.json
   M package.json
  ?? .context/praxis/specs/sek-brand-application/tasks/sba-4-1/handoffs/generator-result-1.md
  ?? .context/praxis/specs/sek-brand-application/tasks/sba-4-1/handoffs/process-reflection-generator.md
  ?? scripts/check-tokens-freshness.js
  ?? scripts/generate-tokens.mjs
  ?? scripts/generate-tokens.test.ts
  ?? src/styles/
  ```
  No stray files beyond the generator's own change set. Backups (`/tmp/sba41-backup-tokens.json`, `/tmp/sba41-backup-css`) were copy-based, never git-based, per the sanctioned procedure.

### T1 — Idempotence

```
git diff | sha1sum      → cfb5686b026194dff86eb5efb8923f6b89f6e263
node scripts/generate-tokens.mjs → exit 0, "tokens.json already up to date." / css written / gate: 20/20 passed
git diff | sha1sum      → cfb5686b026194dff86eb5efb8923f6b89f6e263
```
Checksums match — deterministic re-run, no drift. The provenance-note date (`2026-07-11`) was not rewritten on the second run (the write-back's `needsNoteUpdate` gate correctly short-circuits once the Lab-approximation caveat is gone and no value changed), which is exactly the non-determinism trap this check exists to catch.

### T2 — AA gate fires on a synthetic violation

Perturbation: `sek.color.light.on-surface` changed from `{sek.color.neutral.10}` to `{sek.color.neutral.90}` (near-surface tone, `surface` = `{sek.color.neutral.95}`).

```
node scripts/generate-tokens.mjs
exit=1
Contrast gate FAILED:
  [tone-delta] sek.color.light.on-surface vs .surface: tone-construction ratio 1.139 < 4.5 (#E6E2DB vs #F4F0E9)
  [wcag-hex] sek.color.light.on-surface (#E6E2DB) vs .surface (#F4F0E9): ratio 1.137 < 4.5
```
Exit non-zero; log names the failing pair, both resolved hexes, and the measured ratio (both layers). `git diff --stat` immediately after the failed run showed only the perturbation line changed in `tokens.json` (26 lines: 1 hunk) — `tokens.generated.css` was untouched, confirming the gate fails **before** any artefact emission (no partial-write finding).

Restored via `cp /tmp/sba41-backup-tokens.json .context/brand/subjects/wp-component-editor/system/tokens.json`; checksum immediately re-verified at `cfb5686b026194dff86eb5efb8923f6b89f6e263`.

### T3 — Freshness tripwire fires on drift

Perturbation: `src/styles/tokens.generated.css` line 3, `--sek-color-green-10: #042015;` → `#042016;` (one hex digit).

```
npm run check:tokens
exit=1
tokens.generated.css is out of date.
Run "npm run generate:tokens" to regenerate.
```
Side-effect check: `git status --porcelain=v1` immediately after the failing run showed no changes beyond the perturbation itself (`diff /tmp/sba41-backup-css src/styles/tokens.generated.css` showed only the one perturbed line) — the check did not "helpfully" regenerate anything.

Restored via `cp /tmp/sba41-backup-css src/styles/tokens.generated.css`; re-run:
```
npm run check:tokens
exit=0
Tokens are up to date.
```
T0 closing discipline: final `git diff | sha1sum` = `cfb5686b026194dff86eb5efb8923f6b89f6e263` (matches pre-perturbation checksum); `git status` clean of stray files (see T0 listing above, captured after both T2 and T3 restorations).

### T4 — Write-back integrity audit

- `git diff .context/brand/subjects/wp-component-editor/system/tokens.json`: changed lines are exclusively (a) `$value` hex strings inside the six primitive palettes (green, lavender, amber, red, neutral, neutral-variant — 24 of 32 changed, 8 anchor/coincidental-match unchanged) and (b) the `$schema.metadata.notes[0]` provenance line. No keys added/removed/reordered, no alias strings touched, no `$extensions` touched, no semantic literal (`#FFFFFF` etc.) regenerated, one-line-per-token layout intact (diff is pure single-line replacements, no re-serialization churn).
- `node -e "JSON.parse(...)"` → `PARSE_OK`.
- Cross-checked all 24 changed hexes across all six primitive palettes (exhaustive, not just 3) against the generator's Value Diff Table in `handoffs/generator-result-1.md` — every row matches exactly (old hex, new hex). No missing or wrong rows.

### T5 — CSS artefact audit

- `rg -F '@theme' src/styles/tokens.generated.css` → `SWEEP_DONE exit=1` (zero matches — correct, `@theme` is Phase 5's scope).
- Single `:root { ... }` block (89 lines total); every property carries the `--sek-` prefix; no `.dark`, `prefers-color-scheme`, or dark-token emission (`rg -F 'prefers-color-scheme'` also zero matches); raw palettes + semantic (light-scheme only) + radius/font/motion groups all present; durations emitted as plain `--sek-duration-*`; do-not-edit header comment present on line 1.
- T1's byte-identical re-run doubles as the direct freshness/byte comparison for this file.

### T6 — Scope containment

`git status` change set: `.context/brand/subjects/wp-component-editor/system/tokens.json`, `package.json` + `package-lock.json`, `scripts/generate-tokens.mjs` (new), `scripts/check-tokens-freshness.js` (new), `scripts/generate-tokens.test.ts` (new), `src/styles/` (new, contains `tokens.generated.css`), and task-folder handoff artefacts (`handoffs/index.yaml`, `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`). No edits to `src/index.css`, components, other brand files, or other config — scope fully contained.

## Phase 3: Qualitative Code Review

Reviewed `git diff` plus the three new script files against the task-tuned dimensions. All dimensions passed except one:

- Precedent parity (ESM, `import.meta.dirname`, exit-code 1/stale-2/failure contract): confirmed in both `generate-tokens.mjs` and `check-tokens-freshness.js`. Neither script uses temp resources, so the precedent's `finally`-cleanup pattern doesn't apply here — correctly omitted, not a gap.
- No hand-rolled colour math where MCU provides it: confirmed. `Hct`, `TonalPalette.fromHueAndChroma`, `Contrast.ratioOfTones` all come from MCU; only `relativeLuminance`/`wcagRatio` (the belt-and-braces WCAG check) is hand-written, and it is deliberately independent per the code comment.
- Alias resolver: `resolveAlias` in `generate-tokens.mjs` (lines 108–133) is recursive with a real `seen` Set cycle guard, throwing `Alias cycle detected: ${[...seen, path].join(' -> ')}` naming the chain — not a depth counter.
- Pairing derivation: `derivePairings` (lines 135–143) derives `on-<name>`/`<name>` pairs from the live object's own keys, not a hardcoded list.
- Freshness check purity: `check-tokens-freshness.js` contains no `writeFileSync` or other mutation call — only `readFileSync` and console output; it imports `computeArtifacts` from `generate-tokens.mjs` rather than duplicating logic.
- `child_process` usage: only appears in `scripts/generate-tokens.test.ts` (`execSync('npm run check:tokens', ...)`), a fixed literal string matching the precedent pair's shape — no interpolated values anywhere.
- Handoff completeness: the recovered-coordinates table and contrast-gate summary in `handoffs/generator-result-1.md` are present and match what Phase T's own `node scripts/generate-tokens.mjs` run measured (identical hue/chroma per palette, identical "20/20 pairings passed" result).

**Finding:**

- **issue**: `@material/material-color-utilities` is declared in `package.json` devDependencies as `"^0.4.0"` (a caret range), not an exact pin.
- **why**: The generator's own prompt (`generator/prompt.md` line 21) explicitly instructs "You install `0.4.0` exactly, as a devDependency," and this task's evaluator review dimension states "MCU pinned at 0.4.0 in devDependencies." The generator's handoff documents (Deviation 2) a real, version-specific defect in the published `0.4.0` package — the barrel's `index.js` transitively imports extension-less relative specifiers that break Node's strict ESM resolution — worked around by importing four MCU submodules directly by resolved file path (`hct/hct.js`, `palettes/tonal_palette.js`, `contrast/contrast.js`, `utils/string_utils.js`). A caret range permits npm to silently resolve any future `0.4.x` patch release on a bare `npm install` with no manifest change and no signal in the diff; if a patch release reorganizes those internal files (plausible, since the current release is already known-buggy and a fix is likely to touch that very code path), the hand-rolled file-path workaround breaks silently for the next developer who runs `npm install` fresh, with no version-control trail explaining why. This is not a hypothetical: the lockfile currently resolves to exactly `0.4.0` (confirmed via `rg -n "material-color-utilities" package-lock.json`), so the risk is latent, not yet realized — but the caret leaves it open. This deviation from the generator's own explicit instruction was not documented in the handoff's Deviations section.
- **suggestion**: Change `package.json`'s devDependencies entry to `"@material/material-color-utilities": "0.4.0"` (no caret), then run `npm install` to sync `package-lock.json` (the lockfile already resolves to `0.4.0`, so this should be a no-op beyond the manifest range string and any accompanying lockfile bookkeeping).
- **files**: `package.json`

## Verdict

```yaml
verdict: iterate
iteration: 1
```

All mechanical checks and all Phase T pipeline-verification checks (idempotence, AA gate firing, freshness tripwire firing, write-back integrity, CSS artefact shape, scope containment) passed cleanly with no findings. The sole issue is the qualitative MCU version-pinning finding above, which is a specific, actionable deviation from an explicit generator-prompt instruction, not a style preference. Per the verdict rules ("Qualitative issues only, iteration < 3" → `iterate`), the task should iterate once to fix the pinning and resubmit.
