# Code Review: sek-brand-application - Phase 4: Token Pipeline

## Summary

Phase 4 delivers the generative token pipeline that every later visual phase (5–8) builds on. Its one implementation task, `sba-4-1`, produced `scripts/generate-tokens.mjs` (CAM16/HCT regeneration of the six brand palettes from per-palette anchors, recursive cycle-guarded alias resolution, a two-layer AA gate — tone-delta construction via `Contrast.ratioOfTones` plus a hand-written WCAG relative-luminance check — that hard-fails the build), a surgical text-level write-back into `.context/brand/subjects/wp-component-editor/system/tokens.json` (24 of 32 primitive `$value` hexes regenerated plus the `notes[0]` provenance swap), the committed `src/styles/tokens.generated.css` `:root { --sek-* }` layer (light scheme only, NO `@theme` block — Phase 5's work), a side-effect-free `scripts/check-tokens-freshness.js` with `generate:tokens`/`check:tokens` npm keys, and a Vitest freshness test. The task carried `requires_human_review: true`; work-next paused on the value-diff table and the maker approved as-is (2026-07-11), accepting the flagged `--sek-motion-stagger-*` naming judgment call unchanged.

The phase landed in two evaluator iterations (iter-1's sole finding — a caret MCU range instead of the exact `0.4.0` pin — fixed in iter-2). This review independently reproduced the pipeline's determinism, proved both gates fire, audited the brand-file write-back against the Decisions-Register contract, verified the maker sign-off, and ran the full phase-exit gate set. Everything holds. The findings are three Lows (a narrative-prose inaccuracy in the sign-off surface, a diagnostic-message imprecision in the freshness test, and a durability note on the MCU import workaround) — none block. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/generate-tokens.mjs` | +479 (new) | PASS — clean pipeline; MCU APIs used as documented, only WCAG luminance hand-written (deliberate) |
| `scripts/check-tokens-freshness.js` | +63 (new) | PASS — side-effect-free, imports `computeArtifacts`, exit-1/2 contract mirrors `check-schema` |
| `scripts/generate-tokens.test.ts` | +20 (new) | PASS — mirrors schema-freshness Vitest block; discovered + green (see L2 for a message nuance) |
| `.context/brand/.../system/tokens.json` | 50 diff lines (25±) | PASS — only 24 `$value` hexes + `notes[0]`; layout/aliases/`$extensions`/`$description` intact |
| `src/styles/tokens.generated.css` | +89 (new) | PASS — single `:root`, all `--sek-` prefixed, light-only, zero `@theme`/`.dark`/`prefers-color-scheme` |
| `package.json` | +3 | PASS — `generate:tokens`/`check:tokens` keys + `@material/material-color-utilities: "0.4.0"` (exact pin) |
| `package-lock.json` | +8 | PASS — one new package block, no other version churn |

Scope containment confirmed: no `src/index.css`, no components, no other brand files, no config outside the sanctioned set were touched (the remaining diff is praxis bookkeeping — session-014, indexes, spec.md A8 row, handoffs).

## Validation Results

Full phase-exit gate set (Appendix D reproduces the per-gate table with exit codes). All green.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | exit 0 |
| Lint | PASS | exit 0 |
| Vitest | PASS | 131 files, 2049 tests; `generate-tokens.test.ts` discovered + green |
| Build (free) | PASS | exit 0, built in ~3s |
| Build (premium) | PASS | exit 0, built in ~3s |
| PHPUnit free | PASS | 462 tests, 1401 assertions, 1 skipped (baseline) |
| PHPUnit premium | PASS | 255 tests, 1358 assertions |
| CLI suite | PASS | 6 files, 51 tests |
| Config lint | PASS | `lint:config` + `lint:config:field-types` both exit 0 |
| Schema freshness | PASS | `check:schema` exit 0 |
| Token freshness | PASS | `check:tokens` exit 0 (NEW gate this phase) |
| Playwright spot-check-free | PASS | 25 passed, 2 skipped (27s wall) |
| Playwright spot-check-premium | PASS | 33 passed (45s wall) |

## What's Good

- **The two gates genuinely fire.** Both were independently reproduced (Appendix A): a synthetic AA violation on an independently-chosen pairing (`on-secondary-container`) exits 1, naming the pair, both resolved hexes, and both-layer ratios, and fails *before* CSS emission (no partial write); a perturbed committed CSS hex trips `check:tokens` to exit 1 with a regeneration directive and writes nothing. Gate integrity is real, not theatre.
- **Deterministic and idempotent.** From a clean HEAD, `node scripts/generate-tokens.mjs` leaves the tree byte-clean (zero `git status` lines). The `needsNoteUpdate` short-circuit correctly avoids re-stamping the provenance date on stable runs — the exact non-determinism trap the check exists to catch.
- **Surgical write-back.** The text-level per-hex replacement (fixed 7-char `#RRGGBB`, block-scoped regex per palette) preserved tokens.json's one-line-per-token layout, alias strings, `$extensions`, and `$description` annotations exactly — the maker's sign-off diff is pure single-line value replacements, no re-serialization churn.
- **Library math, not hand-rolled.** `Hct.fromInt`/`argbFromHex`/`hexFromArgb`/`TonalPalette.fromHueAndChroma`/`.tone(t)`/`Contrast.ratioOfTones` all come from MCU exactly as the research verified; only the WCAG relative-luminance belt-and-braces layer is hand-written, and it is deliberately MCU-independent per the code comment.
- **The Phase 5 seam stays closed.** Zero `@theme`, zero `.dark`, zero `prefers-color-scheme` in the generated CSS; the file is not imported anywhere yet. The no-`@theme`-in-generated-CSS pin (deliberately overriding spec.md's Architecture-Overview wording in favour of project-plan.md's two-layer shape) is honoured.
- **The evaluator's Phase T discipline was thorough and reproducible.** Its idempotence, gate-firing, freshness-tripwire, write-back-integrity, and scope-containment evidence all reproduced independently here.

---

## Section 1: Code Findings

Three Low findings; no Critical, High, or Medium. The pipeline is correct, deterministic, gate-proven, and scope-contained.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Sign-off narrative prose misidentifies the 8th unchanged token (`amber.10` cited, but it changed; the true 8th is `neutral.90`).** In `handoffs/generator-result-1.md` (the Maker Sign-Off Surface preamble, "…the six anchor tones plus lavender.80 and amber.10's neighbours which happened to land unchanged…") and echoed verbatim in `progress/session-014.md` ("8 unchanged: …lavender.80, and amber.10's coincidental match"), the prose names `amber.10` as an unchanged coincidental match. `amber.10` in fact changed (`#281900` → `#281800`, confirmed in the commit diff). The true set of 8 unchanged `$value`s is the six anchors + `lavender.80` + `neutral.90`. The machine-checkable per-row value-diff table is *correct* (it flags `amber.10` as `yes`/changed and `neutral.90` as `no`/unchanged), and the substance the maker signed off on (24 changed, all 1–3 digit shifts, 20/20 AA) is accurate — so this is a narrative-only defect with no correctness impact. It is a Low rather than higher because the authoritative artefact (the table) the maker's decision rests on is faithful; the prose summary above it is not. Failure scenario: a future reader trusting the prose over the table concludes `amber.10` was a fixed point of the pipeline and `neutral.90` shifted, the reverse of the truth.

**L2 — The freshness Vitest test collapses the exit-1 (stale) and exit-2 (contrast/computation failure) paths into a single "run generate:tokens" message.** `scripts/check-tokens-freshness.js` correctly distinguishes exit 1 (committed artefacts stale — regeneration fixes it) from exit 2 (the contrast gate caught a regression, or MCU failed to load — regeneration will *not* fix it, it will re-fail). But `scripts/generate-tokens.test.ts` wraps `npm run check:tokens` in a bare `try/catch` and rethrows `"Token files are stale — run npm run generate:tokens to update"` for any non-zero exit. If a future tokens.json edit introduced a genuine AA violation, the test would fail advising regeneration, which would itself exit 1 (gate fail, no write) before the developer saw the real cause. Impact is low — the developer reaches the true error one step later — and the shape mirrors the `check-schema` freshness-test precedent the pin required it to follow, so it is consistent with established pattern. Failure scenario: a contrast regression in committed tokens surfaces as a misleading "stale, regenerate" hint rather than a "contrast gate failed" one.

**L3 — The MCU direct-file-path import workaround couples to `0.4.0`'s internal file layout; its durability rests entirely on the exact pin.** `loadMcu()` imports four submodules by resolved path (`node_modules/@material/material-color-utilities/{hct/hct.js,palettes/tonal_palette.js,contrast/contrast.js,utils/string_utils.js}`) to sidestep the published package's broken barrel (an extension-less relative specifier that fails strict ESM). This is legal, necessary, and thoroughly documented inline and in the handoff — and the iter-2 exact pin (`"0.4.0"`, the resolved iter-1 finding) bounds the fragility. The residual risk is that any future MCU bump (e.g. a `0.4.x` that fixes the barrel and/or reorganises those files) would silently break `loadMcu()` for whoever runs the bump. It is worth an explicit forward marker: the four submodule paths must be re-verified whenever MCU is upgraded, and at that point the workaround should be retested against a plain bare-specifier import (the defect may be gone). Not actionable now; captured so the coupling is discoverable at upgrade time.

### Process Observations

#### Common Friction Points

Single implementation task, so "multiple agents across tasks" does not apply. The generator's own `process-reflection-generator.md` records five friction points, all cleanly handled and none systemic: (1) `npm install` ERESOLVE on a pre-existing, dependency-independent peer conflict (`@wordpress/e2e-test-utils-playwright` vs `@types/node`) — resolved by the prompt's pre-authorised `--legacy-peer-deps` fallback; (2) the MCU published-package ESM defect requiring a four-probe diagnostic loop before landing on file-path imports — a genuine package defect, not a prompt or research gap; (3) bash `node -e` `$value` shell-expansion mangling on DTCG-shaped identifiers — avoided by writing a scratch `.mjs`; (4) an Edit "file modified since read" race after `npm install` touched package.json; (5) a JSDoc block terminated early by a literal `*/` in prose. Only (2) cost real cycles, and it is a library defect.

#### Effective Patterns

- The `TonalPalette`/`Hct`/`Contrast`/`string_utils` API surface matched the research file's verified surface exactly once the import mechanism was fixed — no signature surprises. The research's up-front API verification paid off.
- The surgical text-surgery write-back worked first-try against the real file, including the `notes[0]` swap — the design pin ("per-hex string replacement, never full-file re-serialization") was correctly operationalised.
- Idempotence and negative-path freshness verification both passed on the first check — the generator built the verification discipline in, and the evaluator's Phase T reproduced it.

#### Prompt Improvement Recommendations

- **Research-authoring caveat: verify a pinned dependency resolves under plain Node ESM, not just under a bundler.** The generator's suggestion is sound: the MCU barrel defect would have surfaced at research time with a one-line `node -e "import('<pkg>')"` smoke check. Supported by `process-reflection-generator.md` tool_friction #2. Target: the research-authoring step / `templates/research` guidance (or the create-spec research checklist).
- **Spell out exact-pin manifest string form in generator prompts.** iter-1's caret-range finding traces to `npm install pkg@0.4.0` defaulting to `^0.4.0` in the manifest despite an exact requested version; the prompt said "install 0.4.0 exactly" in prose. An explicit "`\"0.4.0\"`, no caret, no tilde" instruction would have prevented the iterate round. Supported by `process-reflection-generator.md` suggestion #3. Target: `templates/generator/general.md` (and any prompt prescribing an exact devDependency pin).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`sba-4-1` — prescribed: `schema-generation-invariant` (weight 2).**

- **Prescribed**: the sole lesson on `sba-4-1` in `tasks/index.yaml`.
- **Self-reported**: `session-014.md` `lessons_applied: [schema-generation-invariant]` and both generator handoffs report it applied directly — all three generated artefacts (tokens.json `$value`s + `notes[0]`, `tokens.generated.css`, the freshness test) went through the generator only, never the Edit tool; idempotence (second run byte-identical) is cited as the mechanical proof of no hand-authored drift.
- **Code evidence confirms the self-report.** The commit diff shows every changed tokens.json line traces to a script-computed hex or the provenance string; the CSS is entirely `renderCss` output; the freshness test (`check-tokens-freshness.js` importing `computeArtifacts`, never duplicating logic) is the enforcement teeth mirroring `describe('schema freshness')`. My own reproduction independently confirms the invariant: regenerating from a clean HEAD leaves the tree byte-clean, and the freshness tripwire fires on a one-digit CSS perturbation. This is a clean, genuine application.

The lesson was **effective**: it directly shaped the pipeline into a script-generates / freshness-test-enforces / never-hand-edit shape, and the idempotence discipline it prescribes is exactly what makes the gate trustworthy for Phases 5–8.

### Suggested Actions

- **Promote `schema-generation-invariant` from weight 2 to 3.** `sba-4-1` is a clean third independent successful application of the pattern (after cef-5-2 and ftc-3-1, both cited in the lesson's own history), and its detail file names the third application as the 2→3 promotion trigger. Crucially, this application *extends* the pattern's reach: the prior applications were all about `generate:schema` emitting JSON schemas from TS types; `sba-4-1` applies the identical discipline (script-generates-committed-artefact, freshness-test-enforces, never-hand-edit, idempotence-as-proof) to an entirely new generator (`generate:tokens`) emitting a CSS artefact + a brand-file write-back. That the discipline transferred to a second generator pipeline without modification is the strongest possible evidence it is an established invariant rather than a `generate:schema` idiosyncrasy. Recommend the promotion **and** a one-line summary refinement noting the pattern now covers "any script-generated committed artefact (`generate:schema`, `generate:tokens`, …) guarded by a freshness test," not only TS→JSON-schema surfaces.

No new lessons are recommended: the friction this phase surfaced (a published-package ESM defect, an exact-pin manifest-string nuance) is prompt/research-process material routed to Section 1's Process Observations and Section 3, not durable-pattern material.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**`sba-4-1` (`generator/general.md` + `evaluator/prompt.md` + `documentation/deviation.md`, per `manifest.yaml`).**

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning intended — a bespoke Node pipeline mirroring `generate:schema`, the two-layer AA gate, the surgical write-back, and the light-only CSS. The eight documented manifest customisations (general.md stripped of WordPress/Playwright/TanStack sidebars; the design pins for no-`@theme`-in-CSS, surgical write-back, named anchors, the required sign-off table) all landed as specified. The one iterate round was a caret-vs-exact-pin manifest string, not a design miss.
- **Prompt issues**: The only traceable friction was the exact-pin instruction being prose rather than an explicit manifest-string form (see Section 1 Process Observations) — a one-round, low-cost correction, the correct workflow shape, not a generator defect.
- **Template catalogue usage**: The `general.md` adaptation for a Node build-script task (no JSX) was the right base; the design pins carried the WordPress-agnostic shape cleanly. The evaluator customisation (three task-specific verification phases — idempotence, gate-verification via sanctioned cp-backup perturbation, write-back integrity — atop the stripped mechanical set) was the standout: it produced Phase T evidence thorough enough that my post-commit reproduction found nothing it missed.
- **Validations accuracy**: The `[type-check, lint, test]` array was correct and complete for the task's own gate — the freshness Vitest test is TS source covered by root ESLint, justifying `lint`'s inclusion (a human-approved task-creation change). The pipeline-specific checks (`generate:tokens`, `check:tokens`) were correctly documented as task-specific mechanical checks with verbatim invocations rather than jammed into the array. Nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-4-1 | templates/base/standard-pipeline.yaml | 8 | None structural — general.md adapted for a Node build-script (no-JSX) target; evaluator gained three task-specific verification phases; documentation used deviation.md with A8-row + maker-sign-off overlays. All 8 are deliberate design pins, not template-fit failures. |

### Pattern Observations

Single-task phase — the 2+-task pattern categories (customisation candidates, context-removal candidates, optional-step candidates, handoff-format candidates) do not trigger. One forward-looking signal worth recording:

- **Handoff format — the "generative-artefact pipeline evaluator" Phase T shape is reusable.** The evaluator's three custom verification phases (idempotence via clean-tree re-run + checksum; gate-firing via sanctioned perturb-observe-restore with post-restore checksum re-verification; write-back-integrity via structural diff audit) form a coherent, phase-agnostic template for *any* task whose deliverable is a committed generated artefact guarded by a freshness gate. It reproduced flawlessly at review time. This is a candidate for codification (see Recommendation 2).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/config/commands.json`
- **Change**: Add a `check-tokens` key to the `validation` block: `"check-tokens": "npm run check:tokens"`. (Consider `check-schema` alongside it for symmetry, though only `check-tokens` is the evidence-backed lead here.)
- **Evidence**: The spec's Testing Strategy makes token freshness a phase-exit gate "from Phase 4 onward"; Phases 5–8 all need to invoke it. `generate:tokens`/`check:tokens` currently have no commands.json keys (the evaluator documented them as task-specific verbatim checks). This review itself had to invoke `npm run check:tokens` verbatim because there is no key. The `cli-test` key — added via `sba-3-3`'s Phase 3 review recommendation — is the exact precedent: a per-phase gate promoted into commands.json so downstream tasks/reviews reference it by key.
- **Rationale**: A named key makes the new phase-exit gate first-class for every subsequent generator, evaluator, and reviewer, matching the established pattern rather than leaving a verbatim-string gate that drifts.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/` (a new addendum or variant, e.g. `generative-artefact-pipeline-verification.md`)
- **Change**: Codify the three-phase verification shape this task's evaluator customisation produced — idempotence (clean-tree re-run + checksum), gate-firing (sanctioned perturb-observe-restore with per-restoration checksum re-verification), and write-back / artefact-integrity structural diff — as a reusable evaluator overlay for tasks whose deliverable is a committed generated artefact under a freshness gate.
- **Evidence**: `sba-4-1`'s evaluator built these three phases ad hoc via manifest customisation; they were thorough enough to reproduce post-commit with zero gaps. The same shape will recur for any future generator pipeline (the pattern already spans `generate:schema` and now `generate:tokens`).
- **Rationale**: Turns a one-off manifest customisation into a catalogue asset, so the next generative-pipeline task inherits the verification rigour rather than re-deriving it.

**Recommendation 3** (priority: low)
- **Template**: research-authoring guidance + `templates/generator/general.md`
- **Change**: (a) add a research-authoring caveat to smoke-test any pinned dependency under plain Node ESM (`node -e "import('<pkg>')"`), not only under a bundler; (b) have generator prompts prescribing an exact devDependency pin state the manifest string form explicitly (`"0.4.0"`, no caret/tilde).
- **Evidence**: `process-reflection-generator.md` tool_friction #2 (MCU barrel defect undetected at research time) and suggestion #3 (npm defaulting `pkg@0.4.0` to a caret range, causing the iter-1 iterate round).
- **Rationale**: Both are cheap, one-line preventions of the two frictions this phase actually hit.

---

## Phase 4-Specific Analyses

### Appendix A — Independent Pipeline Reproduction

Run post-commit at HEAD `04e37d1c`; restoration via `git checkout --` (not the evaluator's pre-commit cp-backups).

| Step | Command | Exit | Evidence |
|---|---|---|---|
| A1 idempotence — status before | `git status --porcelain=v1` | — | 0 dirty lines (clean HEAD) |
| A1 — run generator | `node scripts/generate-tokens.mjs` | 0 | "tokens.json already up to date." / css written / gate 20/20 |
| A1 — status after | `git status --porcelain=v1` | — | **0 dirty lines** — tree still byte-clean (deterministic) |
| A2 freshness green | `npm run check:tokens` | 0 | "Tokens are up to date." |
| A3 synthetic AA violation | perturb `light.on-secondary-container` → `{sek.color.lavender.80}`, `node scripts/generate-tokens.mjs` | **1** | "Contrast gate FAILED: [tone-delta] …on-secondary-container vs .secondary-container: ratio 1.318 < 4.5 (#DEB7FF vs #F0DBFF); [wcag-hex] …ratio 1.321 < 4.5" — names pair, both hexes, both ratios |
| A3 — CSS untouched on fail | `git diff --stat src/styles/tokens.generated.css` | — | empty — gate fails **before** emission (no partial write) |
| A3 — restore + re-run | `git checkout -- tokens.json; node scripts/generate-tokens.mjs` | 0 | tree clean (0 lines); regen exit 0 |
| A4 freshness tripwire | perturb `--sek-color-green-40` hex, `npm run check:tokens` | **1** | "tokens.generated.css is out of date. Run npm run generate:tokens to regenerate." |
| A4 — side-effect-free | `git status --porcelain=v1` after failing check | — | only the CSS perturbation itself is dirty; the check wrote nothing else |
| A4 — restore + re-check | `git checkout -- <css>; npm run check:tokens` | 0 | "Tokens are up to date."; final tree 0 dirty lines |

All four reproduction steps pass. The pipeline is deterministic at HEAD (idempotent — no committed-artefact drift), and **both** gates provably fire and are side-effect-free. Final `git status` clean; HEAD unchanged at `04e37d1c`.

### Appendix B — Write-Back Integrity and Brand-Contract Audit

Diffed tokens.json across the phase commit (`git show 04e37d1c`).

- **Only sanctioned changes.** 24 `$value` hex strings within the six primitive palettes changed, plus the single `$schema.metadata.notes[0]` provenance line. The new note names the script (`scripts/generate-tokens.mjs`), the spec+task (`sek-brand-application sba-4-1`), and a date (`2026-07-11`) — contract satisfied.
- **Nothing else moved.** No keys added/removed/reordered; alias strings (`{sek.color.*}`), `$extensions`, and `$description` annotations untouched; no semantic on-colour literal (`#FFFFFF`) regenerated; one-line-per-token layout intact (pure single-line replacements, no re-serialization churn). This is a surgical write-back, not a `JSON.stringify` round-trip.
- **Strict JSON.** `JSON.parse` → `PARSE_OK`.
- **CSS artefact contract.** `rg -F '@theme'` → exit 1 (zero matches); `prefers-color-scheme` → exit 1; `.dark` → exit 1; no non-`--sek-` property lines; single `:root` block; light-scheme only. The Phase 5 seam is closed.
- **Scope containment.** `git show --stat` confirms the phase touched only tokens.json, package.json/lock, the three new scripts, the generated CSS, and praxis bookkeeping (session-014, indexes, spec.md's A8 row, handoffs). No `src/index.css`, no components, no other brand files.

Write-back integrity: clean. tokens.json was hardened, not reinterpreted (Decisions Register item 4 honoured).

### Appendix C — Maker Sign-Off Verification

1. **Progress session records the pause and the decision.** `session-014.md` documents the orchestrator presenting three sign-off surfaces (value-diff table, recovered-coordinates table, contrast-gate summary), the one judgment call flagged (`--sek-motion-stagger-*` naming, not prescribed in the prompt), and the **maker's actual decision** — "approved as-is (2026-07-11, unchanged)." The `requires_human_review: true` pause was real and honoured; the decision is grounded in the record, not implied.

2. **Value-diff table is complete and faithful — with one narrative caveat.** I walked all six palettes exhaustively against the commit diff (not a 3-palette sample): every changed hex in the diff appears in `generator-result-1.md`'s per-row table with the correct old→new values and changed/unchanged flag (green ×5 changed, lavender ×4, amber ×5, red ×5, neutral ×1, neutral-variant ×4 = 24; 8 unchanged = 6 anchors + `lavender.80` + `neutral.90`). The recovered-coordinates table covers all six palettes with the anchors the prompt pinned (green.20, lavender.40, amber.40, red.40, neutral.95, neutral-variant.50) and reproduced identically in my own run (green 165.06/18.97, lavender 311.02/45.69, amber 76.59/26.21, red 26.17/60.02, neutral 109.77/3.13, neutral-variant 89.60/6.93). **Caveat (L1)**: the prose *summary* above the table misnames the 8th unchanged token as "amber.10's coincidental match" — `amber.10` in fact changed; the true 8th is `neutral.90`. The per-row table (the artefact the decision rests on) is correct, so faithfulness of the sign-off surface holds; the narrative summary is the only defect (Low).

3. **A8 carries the transition with concrete evidence.** spec.md's A8 row moved from "Assumed (medium)" to **Confirmed**, Validated When "Phase 4 (sba-4-1)", with a substantive Validation Method (shift magnitude: 24/32 hexes at 1–3 digit shifts, anchors fixed; contrast-gate result: 20/20 pass at ≥4.5:1, lowest margin 5.469:1 on dark `on-surface-variant`/`surface-variant`; idempotence byte-identical) and a grounded Outcome. No Review-Trigger escalation was improvised around — no pairing needed tone-movement or reclassification to reach AA, so the A8 brand-file-escalation trigger correctly did not fire. This is a proper closure, not a "Pending" row left stale.

### Appendix D — Phase-Exit Gate Set

Docker preflight run first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible` both → HTTP 200). Exit codes captured via logfile + `$?`.

| Gate | Command | Result | Notes |
|---|---|---|---|
| Type-check | `npm run type-check` | PASS (exit 0) | |
| Lint | `npm run lint` | PASS (exit 0) | |
| Vitest | `npm run test --` | PASS (exit 0) | 131 files, 2049 tests; `generate-tokens.test.ts` discovered + green |
| Build free | `npm run build:free` | PASS (exit 0) | built ~3.1s |
| Build premium | `npm run build:premium` | PASS (exit 0) | built ~3.1s |
| PHPUnit free | `make test` (free suite) | PASS (exit 0) | 462 tests, 1401 assertions, 1 skipped (baseline) |
| PHPUnit premium | `make test` (premium suite) | PASS (exit 0) | 255 tests, 1358 assertions — premium branch ran (`-d ../section-editor-kit-pro/tests` true) |
| CLI suite | `cd cli && npm test` | PASS (exit 0) | 6 files, 51 tests |
| Config lint | `npm run lint:config` | PASS (exit 0) | |
| Config lint (field-types) | `npm run lint:config:field-types` | PASS (exit 0) | |
| Schema freshness | `npm run check:schema` | PASS (exit 0) | |
| Token freshness | `npm run check:tokens` | PASS (exit 0) | NEW gate — joins the set this phase |
| Playwright spot-check-free | `npx playwright test --project=spot-check-free --output=test-results/sba-4-review-spot-check-free` | PASS (exit 0) | 25 passed, 2 skipped — 27s wall |
| Playwright spot-check-premium | `npx playwright test --project=spot-check-premium --output=test-results/sba-4-review-spot-check-premium` | PASS (exit 0) | 33 passed — 45s wall |

Every gate green. The PHP suites match the A5 baseline (`sba-2-2`: Free 462/1-skipped, Premium 255) and the Playwright spot-checks match A5's iteration-3 counts (free 25+2, premium 33) — consistent with a phase that touches no PHP and no runtime UI. No red gate; `test-failures-never-out-of-scope` is satisfied by construction. `test-results/` is gitignored, so the Playwright output left the tree clean.

---

## Recommendation: APPROVE

The Phase 4 token pipeline is correct, deterministic, gate-proven, and scope-contained. Independent reproduction confirmed idempotence at HEAD and that both gates fire and are side-effect-free (Appendix A); the brand-file write-back touched only the 24 `$value` hexes and the `notes[0]` provenance line with layout preserved (Appendix B); the maker sign-off pause was real, the value-diff table is complete and faithful, and A8 was confirmed with substantive evidence (Appendix C); the full phase-exit gate set — including the new token-freshness gate — is green (Appendix D). The three findings are all Low: a narrative-prose inaccuracy in the sign-off summary (the authoritative table is correct), a diagnostic-message imprecision in the freshness test that mirrors established precedent, and a forward durability marker on the MCU import workaround (bounded by the exact pin). None blocks Phase 5 consumption.

The standing rule holds: after this review returns, the orchestrator presents these findings at the human-decision gate and WAITS — no fix, including the trivial Lows, is pre-applied here. The two carried candidates are evidence-backed and ready for that gate: promoting `schema-generation-invariant` 2→3 (a clean third application extending the pattern to a second generator pipeline) and adding a `check-tokens` commands.json key (following the `cli-test` precedent).

- **APPROVE**: Changes are sound; the three Low findings can be addressed later or waived at the human-decision gate.
