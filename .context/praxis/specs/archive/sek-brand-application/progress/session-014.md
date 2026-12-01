## Session 14 - 2026-07-11T00:00:00Z DOCUMENTATION SESSION

### Task: sba-4-1 - Token pipeline: generate:tokens script (CAM16 regeneration, AA-by-construction + hex contrast gate), tokens.json write-back with provenance, tokens.generated.css, freshness test; PAUSE for maker sign-off on the value diff
**Status**: passed
**Complexity**: 4hr (estimate achieved)

### What was done

The token pipeline task completed in two iterations, both passing the full mechanical validation suite and Phase T/Phase 3 qualitative review. The orchestrator paused after pipeline completion and presented the maker with three sign-off surfaces: the value-diff table (24 of 32 hexes changed, all within expected slight-shift range), the recovered-coordinates table (hue/chroma extracted from each palette's anchor tone via HCT round-trip), and the contrast-gate result summary (all 20/20 semantic pairings pass at ≥4.5:1 threshold, lowest margin 5.469:1).

**Iteration 1**: Generator produced the complete pipeline (`scripts/generate-tokens.mjs`, `scripts/check-tokens-freshness.js`, `scripts/generate-tokens.test.ts`, tokens.json write-back, src/styles/tokens.generated.css, package.json scripts). All mechanical checks passed (type-check, lint, test, build n/a). Phase T verification (idempotence, synthetic AA-gate violation firing, freshness tripwire firing, write-back integrity, CSS artefact audit, scope containment) all confirmed. Phase 3 qualitative review found one finding: `@material/material-color-utilities` declared as `"^0.4.0"` (caret range) instead of exact pin `"0.4.0"` per generator prompt line 21.

**Iteration 2**: Generator fixed the MCU version pinning in package.json and package-lock.json (exact pin, no caret; lockfile diff minimal, only the manifest range string changed, no other package churn). Idempotence re-verified (byte-identical regeneration under the corrected pin). All Phase T and Phase 3 checks re-passed. Evaluator confirmed: no new issues, sole iter-1 finding fixed, verdict: pass.

**Maker sign-off**: Orchestrator presented the sign-off surfaces (value-diff table, recovered-coordinates table, contrast-gate result summary) to the maker. One judgment call flagged for maker decision: CSS var naming for motion stagger — the prompt did not prescribe a short form like `--sek-stagger-*`, so the generic rule produced `--sek-motion-stagger-xs` etc. The generator flagged this to the maker as a judgment call. **Maker decision**: approved as-is (2026-07-11, unchanged, accepting the `--sek-motion-stagger-*` naming without shortening).

### Sign-Off Surfaces Cited

**1. Value Diff Table** (from `handoffs/generator-result-1.md` "Maker Sign-Off Surface" section 1):
- 24 of 32 primitive `$value` hexes changed (slight shifts, 1-3 hex-digit changes)
- 8 unchanged: green.20, lavender.40, amber.40, red.40, neutral.95, neutral-variant.50, lavender.80, and neutral.90
- `$schema.metadata.notes[0]` replaced Lab-approximation caveat with CAM16-certain provenance note (dated 2026-07-11)
- Idempotence confirmed: second `node scripts/generate-tokens.mjs` run produced byte-identical output

**2. Recovered-Coordinates Table** (from `handoffs/generator-result-1.md` section 2):
- green.20: Hue 165.06, Chroma 18.97 (matches documented "HCT 165/19/20" annotation)
- lavender.40: Hue 311.02, Chroma 45.69
- amber.40: Hue 76.59, Chroma 26.21
- red.40: Hue 26.17, Chroma 60.02
- neutral.95: Hue 109.77, Chroma 3.13
- neutral-variant.50: Hue 89.60, Chroma 6.93
- All six anchor tones' regenerated values came back byte-identical to current values (fixed points of the pipeline, as expected)

**3. Contrast-Gate Result Summary** (from `handoffs/generator-result-1.md` section 3):
- All 20 declared pairings (10 in sek.color.light, 10 in sek.color.dark) pass at 4.5:1 text threshold
- No pairing reclassified to 3:1 UI threshold
- Lowest margin: dark `on-surface-variant`/`surface-variant` at 5.469:1 WCAG ratio (sitting on Δ=50 tone-delta boundary, comfortably above 4.5:1 from resolved hexes)
- No brand-file escalation needed; all pairings green

### Assumption Validation Log Audit: A8

**A8**: "Regenerated CAM16 values shift only slightly; semantic pairings keep AA"
- **Initial Status**: Assumed (medium)
- **New Status**: Confirmed
- **Validated When**: Phase 4 (sba-4-1)
- **Validation Method**: 
  - Value-diff magnitude: 24 of 32 hexes changed; all changes are 1-3 hex-digit shifts (slight, within expected rounding precision from Lab-approximation → CAM16 certainty)
  - Largest observable shift: no value moved substantially; all are minor corrections (e.g., green.10 #052014 → #042015, a single-digit shift in blue channel)
  - Contrast-gate result: all 20 pairings pass at ≥4.5:1, with lowest margin at 5.469:1 (dark on-surface-variant/surface-variant pairing, sitting exactly on Δ=50 boundary but confirmed through both tone-delta and hex-level WCAG checks)
  - Idempotence: second generation run byte-identical, confirming stability and that no further drift is expected from the pipeline
- **Outcome**: Confirmed. The regenerated CAM16 values shifted only slightly from their Lab-approximated predecessors (1-3 hex digits per token); all anchor tones remained fixed points; semantic pairings kept AA compliance at 4.5:1 threshold with no need for tone movement or reclassification. The assumption that "only slight shift + AA held" proved exactly correct — the evidence is the value-diff table (24/32 changed, all minor), the recovered-coordinates table (anchors stable), and the contrast-gate result (20/20 green, lowest margin 5.469:1).

### Deviations from Plan

**Expected approach:**
The prompt specified Design Pins for palette regeneration, alias resolution, AA enforcement (tone-delta construction rule Δ≥50 plus hex-level WCAG check), write-back surgery, and CSS emission. All deliverables were to follow these pins exactly.

**Reality required:**
Generator encountered three technical latitude items within scope, all documented and none expanding scope:

1. **npm install fallback to --legacy-peer-deps** (pre-approved): The new `@material/material-color-utilities` dependency triggered a pre-existing, unrelated peer-conflict (between `@wordpress/e2e-test-utils-playwright@1.45.0` wanting `@types/node@^20.17.10` and already-installed `@types/node@24.10.9`/`20.19.43` via `msw`/`@inquirer/*`/`vitest`). The conflict surfaces only when npm re-walks the graph for a new devDependency; it was not surfaced at rest. The prompt documented `--legacy-peer-deps` as the approved fallback; the script was installed with this flag, and the resulting lockfile diff is minimal (one new package, no other version churn), confirming the flag did not cause broader resolution drift. ✓ Pre-approved, not a scope change.

2. **MCU submodule direct-file-path imports instead of the package barrel**: The published `@material/material-color-utilities@0.4.0` npm package has a real defect — its `index.js` barrel transitively imports files with extension-less relative specifiers (`../dynamiccolor/dynamic_scheme` without `.js`), which fails under Node's strict ESM resolution the instant anything imports the bare `@material/material-color-utilities` specifier (verified by direct test: `node -e "import('@material/material-color-utilities')"` fails with `ERR_MODULE_NOT_FOUND`). The four symbols the script needs (`Hct`, `TonalPalette`, `Contrast`, `hexFromArgb`/`argbFromHex`) do not transitively touch the broken scheme/dynamiccolor chain, so `scripts/generate-tokens.mjs` imports each submodule directly by resolved file path (`node_modules/@material/material-color-utilities/{hct/hct.js,palettes/tonal_palette.js,contrast/contrast.js,utils/string_utils.js}`) via `pathToFileURL(...).href` + dynamic `import()`. This is legal because the package's `exports` map gates resolution through the *bare specifier* only, not direct file paths. The public API surface used is unchanged from the research's verified surface — only the import mechanism differs. Documented inline in the script. ✓ Necessary technical adaptation, not scope expansion.

3. **CSS var-naming judgment call on sek.motion.stagger.*** (flagged to maker, approved as-is): The prompt's worked example covered the generic flatten (`sek.color.neutral-variant.30` → `--sek-color-neutral-variant-30`) and the `--sek-ease-*` case. The generator derived three flattening rules mechanically: (a) Generic (join path segments minus leading sek, prefixed `--sek-`), (b) `sek.color.light.<name>` → `--sek-color-<name>` (drops redundant `light` since CSS is light-scheme-only), (c) `sek.motion.easing.<key>` → `--sek-<key>` (collapses redundant `motion`+`easing`). For `sek.motion.stagger.*`, no abbreviated form was prescribed in the prompt, so the generic rule produced `--sek-motion-stagger-xs` etc. This is a judgment call within scope — the maker could override to prefer `--sek-stagger-*` (shorter). Flagged explicitly to maker for sign-off surface review. **Maker decision**: approved as-is; the longer form stands. ✓ Design decision within scope, maker-approved.

**Why the deviations:**
1. Pre-existing npm peer conflict surfaced only at new-dependency-resolution time; fallback documented and pre-approved by prompt.
2. Published MCU package defect (extension-less imports in barrel, not anticipated at research time); worked around via legal direct file-path imports that preserve API surface.
3. Incomplete prompt-specified rule for motion stagger (prompt didn't name an abbreviated form); generic rule applied, flagged to maker for decision.

**What assumption was wrong:**
None. The assumption that MCU would "just work" via bare-specifier import turned out to be wrong, but the published package's defect is a runtime discovery, not a planning error. The npm peer conflict is genuinely pre-existing and unrelated. The CSS naming judgment call was correctly scoped to the maker's decision gate.

**What this teaches us:**
- Pin exact versions of dependencies with real defects (the evaluator's iter-1 finding of the caret range on MCU was correct; iter-2 fixed it to exact `"0.4.0"` per prompt).
- When a published library has known issues, document the workaround and confirm it doesn't expand scope (direct file-path imports are legal and preserve the API).
- Design judgment calls within scope should be flagged to decision makers (maker approved the motion-stagger naming unchanged).

**Impact on remaining tasks:**
None. All deviations are contained within this task; the MCU workaround is documented inline and pinned exactly in package.json; the CSS naming is committed and immutable (Phase 5's `@theme inline` just references the variables); the maker's approval closes the sign-off gate.

### Disposition Shifts

**Reinforced patterns:**
- The `schema-generation-invariant` lesson is load-bearing: tokens.json and tokens.generated.css are script-only output, verified idempotent (second run byte-identical), never hand-edited. The freshness test enforces this at every regeneration.
- The two-layer contrast gate (tone-delta construction + hex-level WCAG) is sound; all 20 pairings passed at ≥4.5:1 threshold without need for pairing reclassification or tone-movement escalation.
- HCT's tone-delta property (Δ≥50 guarantees ≥4.5:1 regardless of hue/chroma) makes AA enforceable by construction, as the research documented.

**Challenged patterns:**
- None. The slight value shifts (1-3 hex digits) and stable anchors confirm the Lab-approximation values were already sound; CAM16 certainty is not a major palette rework, just a precision improvement.

**New patterns emerged:**
- Published npm packages can have real defects (extension-less imports in strict ESM); direct file-path imports are a legal workaround when the defect doesn't touch the API surface you need.
- Judgment calls within scope (CSS naming, pairing defaults) should be flagged explicitly to decision makers during sign-off; the maker's approval becomes part of the audit trail.

### Validations

- Type-check: PASS (both iterations)
- Lint: PASS (both iterations)
- Tests: PASS (131 test files, 2049 tests, all green; scripts/generate-tokens.test.ts confirmed discovered and green both in full run and scoped run)
- Build: NOT APPLICABLE
- Phase T Pipeline Verification:
  - T0 (Perturbation sanction/restore): checksums match pre/post restoration ✓
  - T1 (Idempotence): second run byte-identical, no provenance-note date rewrite ✓
  - T2 (AA gate fires on synthetic violation): gate correctly failed with exit 1 and named the pairing + ratios ✓
  - T3 (Freshness tripwire fires on drift): freshness check correctly failed with exit 1 on CSS perturbation, no side-effect regeneration ✓
  - T4 (Write-back integrity): all 24 changed hexes match generator's value-diff table, no keys added/removed/reordered, JSON parse OK ✓
  - T5 (CSS artefact audit): single `:root { ... }` block, 89 lines total, all properties carry `--sek-` prefix, no `@theme`/dark/prefers-color-scheme emission ✓
  - T6 (Scope containment): only tokens.json, package.json/lock, three new scripts, src/styles/tokens.generated.css, and task-folder handoffs changed; no src/index.css, components, or other brand files touched ✓
- Phase 3 Qualitative Review:
  - Iteration 1: all dimensions passed except MCU version-pinning finding (caret range instead of exact pin)
  - Iteration 2: pinning fixed (`"0.4.0"` exact, no caret); re-run confirmed no new issues, all dimensions green ✓

### Lessons Applied

- `schema-generation-invariant` (prescribed) — Applied directly across all three generated artefacts (tokens.json `$value`s and `notes[0]`, src/styles/tokens.generated.css, freshness test). Verified by reading `git diff` immediately after runs and confirming every changed line traces to a script-computed hex or the provenance-note string. Idempotence check (second run, byte-identical output) is the mechanical proof that no hand-authored drift exists. Files never opened in Edit tool for manual adjustments; all values produced by the script's `TonalPalette.fromHueAndChroma(...).tone(...)` computation.

### Next Action

- Task sba-4-1 passes; Phase 4 implementation surface complete (this is the phase's only implementation task)
- Next task: sba-4-review (Phase 4 review gate)
- Orchestrator will commit the changes (tokens.json write-back, package.json/lock updates, three new scripts, generated CSS, handoff artefacts)
- Phase 5 (sba-5-1) now unblocked; it depends on sba-4-1 passing and will apply the generated tokens via `@theme inline`
