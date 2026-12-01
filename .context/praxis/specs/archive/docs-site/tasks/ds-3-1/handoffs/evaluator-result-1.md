# Evaluator Result: ds-3-1

# Mechanical Results
status:
  typecheck: failed          # orchestrator-directed docs-site type-check (see note); root type-check is not-applicable
  lint: not-applicable        # not in validations array; root suites do not cover the isolated docs-site package
  test: passed                # docs-test — vitest, 16 pass (all three named cases ran)
  build: passed               # docs-build — astro build exit 0, dist/ produced, 43 fragments emitted
  browser: not-applicable     # not in validations array
  overall: failed

# Validations-array checks (the two tokens for this task: docs-build, docs-test)
#   docs-test  → `cd docs-site && npm test`      → exit 0  (PASS)
#   docs-build → `cd docs-site && npm run build` → exit 0  (PASS)
# Root tokens (type-check, lint, test, php-test, build, browser) = not-applicable:
#   the root suites do not traverse into the isolated docs-site sub-package.
# The non-blocking `[WARN] [@astrojs/sitemap] … requires the site` warning is expected (site key deferred) — NOT a failure.

# Errors
errors:
  - check: typecheck
    command: "cd docs-site && node_modules-absent → ran repo-root tsc: /data/projects/wp-component-editor/node_modules/.bin/tsc -p tsconfig.json --noEmit  (docs-site has no `typescript`/`@astrojs/check` installed and no `type-check` script; this is the orchestrator-directed docs-site type-check exercised via the repo's own tsc 5.9.3 against docs-site/tsconfig.json, which extends astro/tsconfigs/strict → strict:true → noImplicitAny)"
    exit_code: 2
    baseline: false
    output: |
      src/lib/field-reference/generate.test.ts(96,16): error TS7053: Element implicitly has an 'any' type because expression of type '"select"' can't be used to index type '{}'.
      src/lib/field-reference/generate.test.ts(128,16): error TS7053: Element implicitly has an 'any' type because expression of type '"text"' can't be used to index type '{}'.
      src/lib/field-reference/generate.test.ts(141,16): error TS7053: Element implicitly has an 'any' type because expression of type '"children"' can't be used to index type '{}'.
      src/lib/field-reference/generate.test.ts(174,12): error TS7053: Element implicitly has an 'any' type because expression of type '"global-section"' can't be used to index type '{}'.
      src/lib/field-reference/generate.test.ts(178,12): error TS7053: Element implicitly has an 'any' type because expression of type '"tab"' can't be used to index type '{}'.
      src/lib/field-reference/generate.test.ts(182,12): error TS7053: Element implicitly has an 'any' type because expression of type '"select"' can't be used to index type '{}'.
    # These are EXACTLY the 6 errors the orchestrator flagged, and they are the ONLY type errors in the entire
    # docs-site project (total `error TS` count across the whole tsc run = 6, all in generate.test.ts). vitest does
    # not type-check (esbuild transform strips types), which is why docs-test passed green while the type surface is red.

# Qualitative Feedback
feedback:
  - issue: >-
      generate.test.ts produces 6 `TS7053` implicit-'any' index errors under the docs-site strict tsconfig.
      `computeFragments()` returns the local `const byType = {}` / `const sorted = {}` and `generateFromSchema()`
      returns the same value, so TypeScript infers the return type as `{}` (an object literal with no index
      signature). The test then indexes those returns with string literals — `computeFragments(fixtureSchema())['select']`
      (line 96), `['text']` (128), `['children']` (141), and `generateFromSchema()`-derived `fragments['global-section']`
      (174), `fragments['tab']` (178), `fragments['select']` (182) — which trips `noImplicitAny` (enabled by
      `strict: true` in astro/tsconfigs/strict).
    why: >-
      Load-bearing project rule (lesson `test-failures-never-out-of-scope`, weight 5, repeatedly regressed):
      type-check / lint / test / build failures are NEVER out of scope and must be treated as task failures, even
      when the failing gate is not the one the runner happened to invoke. The generator's own self-check ran only
      `npm test` (vitest), which does not type-check, so the red type surface went unseen. The docs-site is a
      TypeScript project (tsconfig extends astro/tsconfigs/strict); shipping a `.ts` test that does not type-check
      leaves a genuine defect and a broken `astro check` for any later phase that wires one.
    suggestion: >-
      Give the two exported functions a string-indexable return type so the inference flows to the test's indexing.
      Minimal in-scope fix (no test change needed): add JSDoc to generate.mjs —
      `/** @returns {Record<string, string>} */` on `computeFragments` and on `generateFromSchema` (allowJs:true in
      the base config picks up the JSDoc types). Re-run the type-check to confirm 0 errors AND re-run `npm test`
      (still green) and `npm run build` (still exit 0). Optionally annotate the internal `byType`/`sorted` locals as
      `Record<string, string>` for clarity. Do NOT paper over it by casting in the test or loosening the tsconfig.
    files: ["docs-site/src/lib/field-reference/generate.mjs"]

# ─────────────────────────────────────────────────────────────────────────────
# Phase 1 evidence (validations array) — verbatim
# ─────────────────────────────────────────────────────────────────────────────
# docs-test (`cd docs-site && npm test`) exit=0:
#   Test Files  2 passed (2)   Tests  16 passed (16)
#   Verbose reporter confirmed the three PRESCRIBED cases ran and passed:
#     ✓ computeFragments — options-bearing type (select)   (heading+table, $ref expanded to rows, per-option
#        descriptions preserved, enum values surfaced, schema-required option marked required)
#     ✓ computeFragments — optionless type (text)          (header-only fragment, `_No configuration options._`, no table)
#     ✓ computeFragments — non-options config type (children) (inline sections/multiple captured, base props subtracted, no `type` row)
#   plus the real-committed-schema completeness block (arm-count parity, bare-$ref → `tab` not `null`,
#   global-section **Premium**, tab arm-description, real select enum values).
# docs-build (`cd docs-site && npm run build`) exit=0:
#   11:39:22 [sek-field-reference] emitted 43 field-type fragment(s) from the committed schema
#   ... 34 page(s) built ... [build] Complete!  dist/ produced.
#   [WARN] [@astrojs/sitemap] The Sitemap integration requires the `site` astro.config option. Skipping.  (expected, non-blocking)

# ─────────────────────────────────────────────────────────────────────────────
# Phase T evidence — Generative-artefact pipeline verification (verbatim)
# GENERATOR_CMD  = cd docs-site && node src/lib/field-reference/generate.mjs   (standalone entry; same command both T1 runs)
# FRESHNESS_CMD  = cd docs-site && node scripts/check-field-reference.mjs
# SOURCE_OF_TRUTH= site/web/app/plugins/section-editor-kit/schemas/section.schema.json
# INNER_GATE     = none
# ─────────────────────────────────────────────────────────────────────────────
#
# T0 — perturbation sanction + restore discipline
#   Baseline (repo root):
#     git diff | sha1sum        = 863ad6334e8529abd7577260679a6e065792b03c
#     _generated tree sha256    = 898f26ba5a49f0c79be35d6947bf416c4c59335495bed654a3739a2dae541328  (43 files)
#     (fragments are UNTRACKED on iteration 1, so the tree is checksummed directly IN ADDITION to `git diff`;
#      all T0/T1 tree checksums computed from repo root for a stable path basis.)
#   Perturbation backups: `cp` to scratchpad; restored by reverse `cp` (NEVER `git checkout --` on the uncommitted deliverable).
#   T0 CLOSE (repo root):
#     git diff | sha1sum        = 863ad6334e8529abd7577260679a6e065792b03c   (MATCHES baseline)
#     _generated tree sha256    = 898f26ba5a49f0c79be35d6947bf416c4c59335495bed654a3739a2dae541328  (MATCHES baseline)
#     git status --porcelain    = only the deliverable's own change set (see T5); NO stray files.
#   Note: an intermediate tree checksum computed from INSIDE docs-site/ read 98ec2807… — this is a PATH-PREFIX
#   artefact of `sha256sum` embedding the filename (docs-site/… vs src/… prefixes), NOT content drift; confirmed by
#   re-computing from the repo-root path basis (→ 898f26ba…) and by `diff select.mdx backup` = IDENTICAL.
#
# T1 — idempotence (also counts as Phase 1 generator-exit-0)
#   git diff|sha1sum before = 863ad633…;  ran GENERATOR_CMD → "Wrote 43 field-type fragment(s)…", exit=0
#   git diff|sha1sum after  = 863ad633…  (MATCH)
#   _generated tree sha256 after = 898f26ba…  (MATCH)  → byte-identical output; deterministic (sorted keys/rows, no timestamps).
#
# T2 — SKIPPED by contract. T2 not applicable: INNER_GATE=none (pipeline's only invariant is staleness /
#   recompute-and-diff; no domain gate beyond "committed fragments == fresh generation").
#
# T3 — freshness tripwire + side-effect-freeness
#   cp select.mdx <backup>; appended "\nPERTURBED-BY-EVALUATOR\n"
#   FRESHNESS_CMD on perturbed tree → exit=1:
#     Fragment out of date: select.mdx
#     Field-type reference fragments are out of date.
#     Run "cd docs-site && npm run generate:field-reference" to regenerate them, then commit the result.
#   Side-effect-free: after the FAILING run, select.mdx STILL held "PERTURBED-BY-EVALUATOR" (check did NOT
#   regenerate) and every other fragment was byte-unchanged. Restored select.mdx from backup (diff = IDENTICAL);
#   re-ran FRESHNESS_CMD → exit=0: "Field-type reference fragments are up to date (43 fragment(s))."
#   Exit-code contract honoured: exit 1 = stale (regeneration fixes it); exit 2 reserved for generation failure.
#
# T4 — artefact integrity + completeness
#   Independent arm enumeration (jq, resolving the one bare-$ref arm #/definitions/TabFieldConfig → const "tab"):
#     43 distinct types, zero `null`/empty remainder.
#   Reconciliation vs emitted fragment filenames (43): symmetric difference EMPTY in both directions → SET-EQUAL.
#     Every arm maps to exactly one fragment; `tab` resolved correctly (no `null` type); no arm dropped, none orphaned.
#   Content fidelity (three tested types):
#     select.mdx     — options table; enum values `dropdown`/`transfer`/`combobox`; per-option descriptions preserved;
#                      `options` marked Required=Yes, others No.  ✓
#     text.mdx       — header-only `_No configuration options._`, no table.  ✓
#     children.mdx   — inline `sections` (`SectionConfig[] or string`) + `multiple` rows; NO base props; NO `type` row.  ✓
#     global-section.mdx — `**Premium**` tier label; header-only.  ✓
#     tab.mdx        — arm-level description "…used exclusively inside a tabs field's `fields` array." emitted.  ✓
#   do-not-edit header: present on ALL 43 fragments (sweep found 0 missing). Header names generator + source arm + regenerate cmd.
#
# T5 — scope containment (`git status --porcelain`)
#    M .context/praxis/specs/docs-site/tasks/ds-3-1/handoffs/index.yaml
#    M docs-site/astro.config.mjs
#    M docs-site/package.json
#   ?? .context/praxis/specs/docs-site/tasks/ds-3-1/handoffs/generator-result-1.md
#   ?? .context/praxis/specs/docs-site/tasks/ds-3-1/handoffs/process-reflection-generator.md
#   ?? docs-site/scripts/                     (only check-field-reference.mjs)
#   ?? docs-site/src/lib/field-reference/     (generate.mjs, integration.mjs, generate.test.ts, _generated/*.mdx)
#   All within SCOPE_SET (generator + integration + freshness script + test + _generated tree + one-line astro.config.mjs
#   integration addition + package.json script wiring + ds-3-1 handoffs). NO skin/sidebar/site-key/upstream-schema edits.
#
# ─────────────────────────────────────────────────────────────────────────────
# Phase 3 qualitative — all clean (the ONLY finding is the type-check failure above)
# ─────────────────────────────────────────────────────────────────────────────
#  Pure-module discipline: ✓ generate.mjs exports pure fns; main-module guard (import.meta.url === pathToFileURL(argv[1]).href);
#    importable by the test and re-importable by the freshness check with NO generation side effect.
#  oneOf not anyOf: ✓ keys on schema.definitions.SectionConfigField.oneOf (deriveBaseProperties + computeFragments).
#  Base-prop subtraction by SCHEMA property names: ✓ deriveBaseProperties computes a ≥90%-frequency set of schema
#    property names (currently the 8 present in 100% of arms: adornment/description/handle/label/showWhen/
#    triggersPreviewRefresh/type/validation) + force-adds `type`; NOT FieldRenderer's COMMON_OPTION_HANDLES. The
#    frequency approach yields exactly the prescribed base set and self-adjusts upstream — satisfies intent, not a finding.
#  Freshness semantics: ✓ compares committed fragments to a fresh generation from the COMMITTED schema; does NOT
#    re-run/re-verify upstream generate:schema or section.schema.json (explicitly scoped out in the script header).
#  Integration thin + additive: ✓ hooks the REAL astro:config:setup (confirmed present in
#    docs-site/node_modules/astro/dist/types/public/integrations.d.ts); prepended to integrations[] with starlight(...)'s
#    title/customCss/sidebar untouched; all work delegated to the pure module + addWatchFile(schema).
#  Premium = tier label only: ✓ tier-mechanics sweep (build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin)
#    over _generated → SWEEP_DONE exit=1 (zero matches).
#  _generated placement: ✓ under docs-site/src/lib/field-reference/_generated/, OUTSIDE src/content/docs/; no fragment
#    under the routed collection; 0 .mdx leaked into dist/ (fragments never become/shadow pages).

# Verdict
verdict: iterate
iteration: 1
next_step: generator

# Rationale
# Phase 1 validations (docs-build, docs-test) PASS. Phase T (T0/T1/T3/T4/T5; T2 not applicable, INNER_GATE=none)
# all PASS — deterministic, idempotent, freshness tripwire fires and is side-effect-free, completeness set-equal
# (43=43), scope contained. Phase 3 qualitative is clean on every domain axis. The SINGLE blocking issue is the
# orchestrator-flagged docs-site type-check: 6 TS7053 implicit-'any' index errors in generate.test.ts, reproduced
# exactly and confirmed to be the only type errors in the project. Per `test-failures-never-out-of-scope` (weight 5),
# a red type surface is a task failure regardless of the green vitest/build gates. Fix is trivial and in-scope
# (Record<string,string> return typing on generate.mjs's exports). Iteration 1 → verdict `iterate`.
