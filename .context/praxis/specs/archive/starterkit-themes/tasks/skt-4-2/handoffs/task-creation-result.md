# Task Creation Result — skt-4-2

## Task overview

- **ID**: skt-4-2
- **Title**: Repoint build-icons.mjs to Tabler outline, fix the fill stamp, curate the ~12-icon manifest
- **Phase**: 4 (Canonical vocabulary + shared assets)
- **What it accomplishes**: Repoints the svgstore icon pipeline from Font Awesome solid to Tabler outline, fixes the `symbolAttrs` fill stamp that flood-fills outline glyphs into solid blobs, curates the manifest to the ~12 icons the showcase uses, and adds the pinned `@tabler/icons` dependency — so both themes' `icon()` helpers (Phases 5/6) resolve icon fields to correctly-rendered outline SVGs.
- **Deliverables (git-tracked)**: `scripts/build-icons.mjs`, `playground/src/icons/manifest.json`, `package.json`, `package-lock.json`. The emitted sprite + version stamp are regenerated ephemera (not git-tracked).

## Template catalogue patterns referenced

- **Generator**: adapts `generator/general.md` for a build-script + dependency change, with an explicit runtime-verification step for the Tabler package path (spec-assumption-verification shape) and a run-the-generator verification loop for the fill fix.
- **Evaluator**: adapts `evaluator/prompt.md` — Phase 1 = `lint`, a task-specific Phase T (generator-run verification: run `design:icons`, grep the emitted sprite for the removed flood-fill + symbol count + pinned dependency), Phase 3 qualitative. The full `evaluator/generative-artefact-pipeline-verification.md` overlay was deliberately NOT used verbatim: its T1 idempotence check false-fails on the by-design `Date.now()` cache-buster in `icon-version.js`, and there is no committed artefact/freshness-gate for the sprite.
- **Documentation**: `documentation/standard.md` — well-specified change, no design departure expected.

## Validations rationale

`validations: [lint]`. Confirmed against `commands.json`: `lint` = `eslint .`. Caveat (surfaced in the Phase 4 prompt review): this repo's flat `eslint.config.js` registers rules only for `**/*.{ts,tsx}`, so `eslint .` walks `scripts/build-icons.mjs` but applies zero rules to it — `[lint]` is a parse-level smoke check on the `.mjs` edit, not real rule coverage. It is kept as a cheap, trivially-green gate, but the SUBSTANTIVE verification lives in the evaluator's Phase T (run `design:icons`, grep the emitted sprite). `type-check` (tsc) does not cover `.mjs`; `test`/`build`/`browser` have no surface here (no TS, no React, no plugin bundle, no live UI — the sprite-consuming `icon()` helpers are Phase 5/6). `design:icons` is a build script, NOT a `commands.json` validation key, so it is exercised via Phase T rather than placed in the `validations` array.

## Prompt design choices

- The fill-stamp fix is written as the explicit load-bearing acceptance check, with the emitted-sprite greps (`fill="currentColor"` absent on outline shapes, `<symbol>` count == manifest count) as replayable evidence, because the whole point of the Tabler switch is defeated if outline glyphs still flood-fill.
- The prompt mandates runtime verification of the actual installed Tabler outline path rather than trusting the research's presumed `icons/outline/`, because Tabler's package layout changed across major versions — a stale path assumption would throw for every icon and burn an iteration.
- `schema-generation-invariant` is embedded as "verify by running `design:icons`, never hand-craft the sprite," adapted to the fact that the sprite is uncommitted ephemera (no committed artefact to corrupt, no freshness gate) — so the discipline is run-the-generator verification, not the generative-artefact freshness machinery.
- No static context files: `build-icons.mjs`, `manifest.json`, and `Icon.astro` are live files the generator reads; research §5 is named by path.

## Concerns and risks

- **Tabler path drift**: the single most likely iter-1 friction is the outline dir path differing from the research's assumption; mitigated by the mandatory `ls node_modules/@tabler/icons/icons/...` verification before wiring.
- **Manifest curation latitude**: choosing the ~12 icons involves bounded judgment (which Tabler glyph for each showcase icon); the evaluator's Phase 3 checks the set is showcase-driven, not arbitrary. Not expected to produce a deviation.
