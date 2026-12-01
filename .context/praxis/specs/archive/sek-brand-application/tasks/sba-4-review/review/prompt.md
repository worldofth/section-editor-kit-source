# Review Prompt — sba-4-review: Phase 4 (Token Pipeline)

You are conducting the Phase 4 boundary review for spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`.

## Base Template — Read It First, In Full

Read `.context/praxis/templates/review/phase-review.md` now, in full. That template owns the review's structure and is authoritative for everything structural: the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the severity-prefix numbering scheme (`C1`/`H1`/`M1`/`L1` — never `F-1, F-2, ...`), the sub-header enforcement inside Sections 2 and 3, the context-loading procedure, the analysis dimensions, the Task Design Assessment, Process Observations, Template Evolution Analysis, and the Lesson Alignment Verification. This prompt does not restate those contracts — it layers the Phase 4 specifics on top. Where this prompt and the base template overlap, the template wins on structure and this prompt wins on what to examine.

Output goes to `.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md` (or `phase-4-re-review.md` when a previous phase-4 report exists — follow the template's re-review procedure).

## Phase 4 Orientation

Phase 4 has one implementation task, `sba-4-1`, plus this review. Its deliverable is the generative token pipeline: `scripts/generate-tokens.mjs` (CAM16/HCT regeneration of the six brand palettes from per-palette anchors, alias resolution, a two-layer AA contrast gate that hard-fails the build), a surgical write-back into `.context/brand/subjects/wp-component-editor/system/tokens.json` (regenerated `$value` hexes plus a provenance note replacing the Lab-approximation caveat at `$schema.metadata.notes[0]`), the committed `src/styles/tokens.generated.css` `:root { --sek-* }` layer (light scheme only, NO `@theme` block — that is Phase 5's work in `src/index.css`; note this pin deliberately overrides spec.md's Architecture Overview wording in favour of project-plan.md's two-layer shape, a documented task-creation decision recorded in sba-4-1's manifest — do not flag the spec's `@theme inline`-in-generated-CSS phrasing as the contract), the side-effect-free `scripts/check-tokens-freshness.js` with npm keys `generate:tokens`/`check:tokens`, and a Vitest freshness test at `scripts/generate-tokens.test.ts`. The task carried `requires_human_review: true`: work-next paused on the generator handoff's value-diff table for maker sign-off before Phase 5 consumption.

Beyond the template's context-loading procedure, also read:

- `.context/praxis/research/sek-token-pipeline-tooling.md` — the verified MCU API surface and tone-delta rule the implementation must match.
- `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register item 4 (write-back contract), the Assumption Validation Log (row A8 is this phase's row; A6/A7 stay open for Phase 8), and Review Triggers (any pairing that could not reach AA by tone movement alone is a brand-file escalation — check none was improvised around).
- `.context/praxis/specs/sek-brand-application/tasks/sba-4-1/handoffs/` — the generator's value-diff table, recovered-coordinates table, and contrast-gate summary (the maker sign-off surface), and the evaluator's Phase T evidence.

## Phase-Specific Focus Areas

Layer these five concerns onto the template's standard analysis dimensions. Findings from them are routed into the spine per the template's rules — code-level findings into Section 1 (subsectioned by severity), lesson-flavoured observations into Section 2, template/catalogue-flavoured ones into Section 3; the mechanical verification procedures live in the appendices below.

1. **Pipeline correctness against the research-verified APIs.** The research file's API claims were verified against MCU's TypeScript source at spec time. Check the implementation uses `Hct.fromInt`/`argbFromHex`/`hexFromArgb`/`TonalPalette.fromHueAndChroma`/`.tone(t)` as documented, recovers per-palette hue/chroma from the pinned anchors (seed `green.20`; `lavender.40`; `amber.40`; `red.40`; `neutral.95`; `neutral-variant.50`), and does not hand-roll colour math the library provides. The WCAG relative-luminance layer is the one legitimately hand-written piece (deliberately MCU-independent).
2. **Write-back integrity vs brand-file authority.** tokens.json is the brand corpus's source of truth; this spec hardens it, never reinterprets it (Decisions Register item 4). The phase diff on tokens.json must touch ONLY primitive-palette `$value` hexes and the `notes[0]` provenance swap — no structural churn, no alias edits, no regenerated `#FFFFFF`-style literals, layout preserved (surgical write-back, not a `JSON.stringify` round-trip).
3. **Gate integrity — both gates proven to fire.** A contrast gate or freshness check that only ever passes is theatre. The evaluator was required to prove both fail correctly (synthetic AA violation → non-zero exit naming the pair; perturbed CSS → `check:tokens` failure). Verify that evidence exists in the evaluator handoff AND reproduce it independently (Appendix A).
4. **A8 disposition.** Spec.md's A8 row ("Regenerated CAM16 values shift only slightly; semantic pairings keep AA") is this phase's assumption. Verify the documentation step transitioned it with substantive evidence (shift magnitude, gate results) — an A8 still at "Pending" is a finding per the template's assumption-log dimension.
5. **Maker sign-off honoured.** The `requires_human_review` pause is standing feedback territory: the pipeline must have PRESENTED the value diff and WAITED. Verify the progress session records the pause and the maker's actual decision, and that the handoff tables the maker saw were complete and faithful (Appendix C).

## Phase 4-Specific Analyses

Per the base template's Phase-Specific Adaptation rules: these four appendices go under `## Phase 4-Specific Analyses`, AFTER Section 3 and BEFORE the final `## Recommendation`. They operationalise the focus areas; they do not compete with the spine.

### Appendix A — Independent Pipeline Reproduction

Do not trust the evaluator's Phase T evidence without reproduction (this review runs post-commit, so `git checkout -- <file>` is the correct restoration mechanism, unlike the evaluator's pre-commit cp-backup discipline):

1. **Idempotence at HEAD**: confirm `git status` is clean, run `node scripts/generate-tokens.mjs`, confirm `git status` is STILL clean (zero diff). A dirtied tree is a High finding (non-deterministic pipeline or committed-artefact drift).
2. **Freshness green**: `npm run check:tokens` exits 0.
3. **Synthetic AA violation**: perturb one semantic pairing in tokens.json into violation, run the generator script, confirm non-zero exit naming the failing pair with both hexes and the ratio; restore with `git checkout -- .context/brand/subjects/wp-component-editor/system/tokens.json` and re-confirm clean status plus a green re-run.
4. **Freshness tripwire**: perturb one hex in `src/styles/tokens.generated.css`, confirm `npm run check:tokens` exits non-zero directing regeneration, restore via `git checkout --`, re-confirm green. Also confirm the failing check wrote nothing (side-effect-free).

Record each step's command, exit code, and one-line evidence in a table.

### Appendix B — Write-Back Integrity and Brand-Contract Audit

Locate the phase's commit(s) via `git log --oneline` and diff tokens.json across them. Verify: only `$value` hexes within the six primitive palettes changed, plus the `notes[0]` replacement (provenance note names the script, this spec, and a date); alias strings, `$extensions`, key order, and the one-line-per-token layout are untouched; literal on-colour hexes in the semantic groups are unchanged; the file parses as strict JSON; the CSS artefact is `:root`-scoped, `--sek-`-prefixed, light-scheme-only, and contains zero `@theme` occurrences (`rg -F '@theme' src/styles/tokens.generated.css; echo "SWEEP_DONE exit=$?"` — expect `exit=1`). Confirm nothing outside the sanctioned file set changed in the phase (no `src/index.css`, no components, no other brand files).

### Appendix C — Maker Sign-Off Verification

Three checks: (1) the progress session for sba-4-1 records that the value diff was presented to the maker and what the maker decided — a session implying sign-off that the conversation record does not support is a High finding; (2) the generator handoff's value-diff table is complete against the actual tokens.json diff (walk at least three palettes exhaustively; every changed hex must appear with correct old/new values) and the recovered-coordinates table covers all six palettes; (3) spec.md's A8 row carries the transition with concrete evidence in its Validation Method and Outcome columns.

### Appendix D — Phase-Exit Gate Set

The spec's Testing Strategy requires the full gate set green at every phase exit, and from Phase 4 onward that set includes token freshness. Run each gate, capture exit codes via the logfile-and-`$?` discipline, and record a table (gate, command, result, notes):

| Gate | Command |
|---|---|
| Type-check | `npm run type-check` |
| Lint | `npm run lint` |
| Vitest | `npm run test --` |
| Build free | `npm run build:free` |
| Build premium | `npm run build:premium` |
| PHPUnit (both suites) | `make test` — run the Docker preflight first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`) |
| CLI suite | `cd cli && npm test` (commands.json key `cli-test`) |
| Config lint | `npm run lint:config` and `npm run lint:config:field-types` |
| Schema freshness | `npm run check:schema` |
| Token freshness | `npm run check:tokens` (NEW — joins the gate set from this phase onward) |
| Playwright | Fresh builds first, then each non-setup project individually: `npx playwright test --project=<name> --output=test-results/sba-4-review-<name>`. Read `playwright.config.ts` for the canonical project names before dispatching; `setup-*` projects ride along as declared dependencies. Record per-project wall-clock. |

Any red gate is fail-eligible per `test-failures-never-out-of-scope` (weight 5) — "baseline" is not an absolution; a red gate routes to REQUEST_CHANGES or BLOCK, never a pass-with-caveats.

## Section 2 / Section 3 Leads (candidates to assess, not conclusions to copy)

For Section 2: sba-4-1 is potentially the THIRD independent successful application of `schema-generation-invariant` (after cef-5-2 and ftc-3-1) and its detail file names exactly that as the weight 2→3 promotion trigger — assess whether the application was clean and recommend accordingly. For Section 3: `generate:tokens`/`check:tokens` have no commands.json keys (the evaluator documented them as task-specific checks); assess recommending a `check-tokens` validation key, following the `cli-test` precedent that landed via sba-3-3's recommendation. Treat both as leads to evaluate against the evidence, and surface anything else the evidence supports.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale. Remember the standing rule: after you return, the orchestrator presents your findings at the human-decision gate and WAITS — do not pre-apply any fix, including trivial ones.
