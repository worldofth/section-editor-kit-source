## Session 016 - 2026-07-11T00:00:00Z

### Task: sba-4-review - Phase 4 review: token pipeline
**Status**: passed
**Complexity**: 1hr

### Review Outcome

Phase 4's review closed with a recommendation of **APPROVE**. The phase-4-review report (`.context/praxis/specs/sek-brand-application/reviews/phase-4-review.md`) independently reproduced the token pipeline's determinism, verified that both gates fire (a synthetic AA violation exits 1 before CSS emission; a committed CSS perturbation trips the freshness check), audited the brand-file write-back to confirm only the 24 primitive `$value` hexes and the `notes[0]` provenance line changed, and verified the maker sign-off pause was real and the value-diff table the maker approved was faithful. The full phase-exit gate set — including the newly-joined token-freshness check — ran green: type-check, lint, Vitest (131 files, 2049 tests), both builds, both PHPUnit suites (with Docker preflight), CLI suite (51 tests), both config lints, schema freshness, token freshness, and the Playwright spot-check projects (25+2 free, 33 premium).

Three findings were reported, all Low severity, none blocking Phase 5: L1 (a prose narrative misidentifying the 8th unchanged token as `amber.10` when the true 8th is `neutral.90` — the machine-checkable per-row value-diff table was correct, so the maker's decision rests on a faithful artefact), L2 (the freshness Vitest test collapsing exit 1/exit 2 into a single "regenerate" message, mirroring the `check-schema` precedent), and L3 (the MCU direct-file-path import coupling needing re-verification on any MCU version bump, bounded by the exact `0.4.0` pin).

### Human Decisions (Three Gates)

**Decision 1 — Code findings (REQUEST_CHANGES):** The human approved fixing all three Low findings as submitted. L1 required correcting the sign-off prose in `tasks/sba-4-1/handoffs/generator-result-1.md` (both the Files-changed line and the Maker Sign-Off preamble) and the echo in `progress/session-014.md` — the value-diff table was already correct. L2 required distinguishing the exit 1 (stale, run regenerate) and exit 2 (contrast/computation failure, regeneration will not fix) paths in `scripts/generate-tokens.test.ts` instead of collapsing both into a single message. L3 required adding an explicit forward marker comment near `loadMcu()` in `scripts/generate-tokens.mjs` noting that the four submodule-path imports must be re-verified on any MCU bump.

**Decision 2 — Lessons (APPROVE):** The human approved promoting `schema-generation-invariant` from weight 2 to weight 3, with a one-line summary refinement. The evidence was clean: `sba-4-1` is the third independent successful application of the pattern (after cef-5-2 and ftc-3-1), and critically, this application *extends* the pattern to a second generator pipeline (`generate:tokens` emitting CSS + brand-file write-back), proving the discipline is a durable invariant independent of the specific generator. The promotion trigger was named in the lesson's own detail file, confirming the two-step advancement protocol. The summary was refined to note the pattern covers "any script-generated committed artefact guarded by a freshness test" rather than only TS→JSON-schema surfaces.

**Decision 3 — Template catalogue (APPROVE):** The human approved three template recommendations. T1 (medium): add `"check-tokens": "npm run check:tokens"` to the `validation` block of `.context/praxis/config/commands.json`, following the `cli-test` precedent. T2 (low): codify the three-phase generative-artefact-pipeline verification shape (idempotence, gate-firing via sanctioned perturb-observe-restore, write-back integrity) as a reusable evaluator overlay, e.g. `templates/evaluator/generative-artefact-pipeline-verification.md`. T3 (low): add a research-authoring caveat to smoke-test pinned dependencies under plain Node ESM and update generator prompts to spell out exact-pin manifest strings explicitly (no caret/tilde).

### Remediation Applied (Review-Fix)

All three code findings were fixed inline without pre-existing errors:

**L1 — Sign-off prose correction.** Corrected both prose instances in `generator-result-1.md` and the echo in `progress/session-014.md` naming the true 8th unchanged token as `neutral.90` instead of the misnamed `amber.10` (which had changed `#281900`→`#281800`). The per-row value-diff table remained correct throughout — prose-only defect.

**L2 — Freshness test exit-code branching.** Updated `scripts/generate-tokens.test.ts` to branch on the caught `err.status`: exit 2 triggers "computation failed (contrast gate / MCU load), regeneration will NOT fix it"; any other non-zero triggers "stale, run generate:tokens". Mirrors the `check-schema` freshness-test precedent. Captured stderr is appended to both messages.

**L3 — MCU upgrade marker.** Added an `UPGRADE MARKER` comment block above `loadMcu()` in `scripts/generate-tokens.mjs` stating that the four resolved submodule-path imports must be re-verified on any MCU version bump, and the bare-specifier workaround should be retested (the barrel defect may be fixed upstream). Comment-only, no functional change.

**Lessons updated.** Applied the two-step lesson-promotion pattern: (1) `lessons/schema-generation-invariant.md` was updated with generalised "What we learned" opener, a new **"Third successful application — sba-4-1"** paragraph, broadened "When it applies" and "How to verify" sections, and a revised "Validation" footer for weight 3; (2) `lessons/index.yaml` was edited to set weight `3` and updated the summary to the generator-agnostic form ("any script-generated committed artefact guarded by a freshness test — `generate:schema`, `generate:tokens`, …").

**Template catalogue edits applied.** (1) `.context/praxis/config/commands.json`: added both `"check-schema": "npm run check:schema"` and `"check-tokens": "npm run check:tokens"` to the `validation` block for future consistency. (2) `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`: created a new reusable evaluator overlay parameterised on the six-sub-phase Phase T shape from `sba-4-1` (T0 perturbation sanction/restore, T1 idempotence, T2 inner-gate-on-synthetic-violation, T3 freshness-tripwire + side-effect-free proof, T4 write-back/artefact-integrity structural diff, T5 scope containment). (3) `.frameworks/praxis/routes/create-spec/SKILL.md` and `.context/praxis/templates/generator/general.md`: added dependency-import smoke-test caveat (verify pinned packages under plain Node ESM) and exact-pin manifest-string block (`"0.4.0"`, no caret/tilde). (4) `templates/composition-diagram.md`: updated with new H3 subsection for the T2 overlay under "Evaluator Templates", matching the Template Reference entry, softening the stale intro.

**Validation.** After applying all remediation: `node scripts/generate-tokens.mjs` (exit 0; 20/20 contrast green; zero drift), `npm run check:tokens` (exit 0), `npm run type-check` (exit 0), `npm run lint` (exit 0), Vitest full suite (131 files, 2049 tests, 0 failures). No pre-existing errors; no token values changed; maker sign-off surface did not re-open.

### Maker Sign-Off Surface

The maker's decision, recorded in session-014, was "approved as-is (2026-07-11, unchanged)." Session-014 documents the three sign-off surfaces presented (value-diff table, recovered-coordinates table, contrast-gate summary) and the one judgment call flagged (`--sek-motion-stagger-*` naming, not prescribed in the prompt). Because none of the review-fix remediation changed a regenerated token value, the maker sign-off surface did NOT re-open — no re-presentation to the maker was required. Phase 5 remains unblocked.

### Phase-Exit Gate Set (Appendix D Reproduction)

All gates green. The full phase-exit gate set (from Phase 4 onward, including the newly-joined token-freshness gate) passed:

| Gate | Result | Notes |
|---|---|---|
| Type-check | PASS (exit 0) | |
| Lint | PASS (exit 0) | |
| Vitest | PASS (exit 0) | 131 files, 2049 tests; `generate-tokens.test.ts` discovered + green |
| Build free | PASS (exit 0) | ~3.1s |
| Build premium | PASS (exit 0) | ~3.1s |
| PHPUnit free | PASS (exit 0) | 462 tests, 1401 assertions, 1 skipped (baseline) |
| PHPUnit premium | PASS (exit 0) | 255 tests, 1358 assertions — premium branch confirmed to run |
| CLI suite | PASS (exit 0) | 6 files, 51 tests |
| Config lint | PASS (exit 0) | `npm run lint:config` |
| Config lint (field-types) | PASS (exit 0) | `npm run lint:config:field-types` |
| Schema freshness | PASS (exit 0) | `npm run check:schema` |
| Token freshness | PASS (exit 0) | `npm run check:tokens` (NEW gate joining from Phase 4) |
| Playwright spot-check-free | PASS (exit 0) | 25 passed, 2 skipped — 27s wall |
| Playwright spot-check-premium | PASS (exit 0) | 33 passed — 45s wall |

### Phase 4 Closure and Phase Boundary

With the review passing and remediation complete, Phase 4 is now closed. The top-level task index has been updated to set `current_phase: 5` (advancing from 4) and `next_task: sba-5-1`. The dependencies for sba-5-1 are `sba-3-1` and `sba-4-1`, both now passed, so Phase 5 unblocks immediately. No further phase-4 work is needed.

### Lessons Applied

None prescribed to this documentation step. The lesson promotion (`schema-generation-invariant` 2→3) was recorded under review-fix in session-015, not in this documentation session.

### Next Action

Phase 5 (`sba-5-1`: Theme foundation) is now the next task and is unblocked.
