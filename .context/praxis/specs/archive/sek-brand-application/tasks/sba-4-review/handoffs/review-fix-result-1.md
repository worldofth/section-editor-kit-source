# Review-Fix Result — sba-4-review: Phase 4 (Token Pipeline)

## Scope (confirmed from human-decision handoff — not re-asked)

- **Decision 1 — Code:** REQUEST_CHANGES, fix all → the three Low findings L1, L2, L3.
- **Decision 2 — Lessons:** approved → promote `schema-generation-invariant` 2→3 with summary refinement.
- **Decision 3 — Templates:** approved all three → T1 commands.json `check-tokens` key, T2 evaluator overlay template, T3 research-authoring caveat + generator exact-pin manifest-string guidance.

Complexity: **inline** (contained edits across a handful of files; no test rewrites, no architectural change). All items applied inline.

## Routing-critical outcome: maker sign-off NOT re-opened

No fix changed a regenerated token value. After the only script edit (L3, a comment), `node scripts/generate-tokens.mjs` re-ran clean — `tokens.json` and `tokens.generated.css` stayed byte-clean (absent from `git status`), and `npm run check:tokens` exited 0. The value diff the maker signed off on is unchanged; no re-presentation to the maker is required. Phase 5 (`sba-5-1`) remains unblocked.

## Findings Addressed

| Finding | Severity | Status | Fix |
|---------|----------|--------|-----|
| L1 | Low | Fixed | Corrected the sign-off prose that misnamed the 8th unchanged token as `amber.10` (it changed `#281900`→`#281800`); the true 8th is `neutral.90`. Fixed both prose spots in `tasks/sba-4-1/handoffs/generator-result-1.md` (Files-changed line + Maker Sign-Off preamble) and the echo in `progress/session-014.md`. The value-diff table was already correct — prose-only. |
| L2 | Low | Fixed | `scripts/generate-tokens.test.ts` now branches on the caught exit code (`err.status`): exit 2 → a "computation failed (contrast gate / MCU load), regeneration will NOT fix it" message; any other non-zero → the "stale, run generate:tokens" message. Captured stderr is appended to both. Distinguishes the two paths the freshness script already separates. |
| L3 | Low | Fixed | Added an `UPGRADE MARKER` comment block above `loadMcu()` in `scripts/generate-tokens.mjs`: on any MCU version bump, re-verify the four resolved submodule paths and retest a plain bare-specifier import first (the barrel defect may be fixed upstream). Comment-only. |

Deferred: none.

## Lesson Changes Applied

- **`schema-generation-invariant` 2 → 3** (two-step: detail file, then index).
  - `lessons/index.yaml`: weight `3`; summary rewritten to the generator-agnostic form ("any script-generated committed artefact guarded by a freshness test — `generate:schema`, `generate:tokens`, …").
  - `lessons/schema-generation-invariant.md`: generalised the "What we learned" opener; added a **"Third successful application — sba-4-1"** paragraph naming it the 2→3 trigger (discipline transferred to a second generator emitting a CSS artefact + brand-file write-back, unmodified); broadened "When it applies" and "How to verify" to the token pipeline; rewrote the "Validation" footer for weight 3.

## Template Catalogue Changes Applied

- **T1** — `.context/praxis/config/commands.json`: added `"check-schema": "npm run check:schema"` and `"check-tokens": "npm run check:tokens"` to the `validation` block (existing keys untouched). `check-schema` added for symmetry per the report's option; `check-tokens` is the evidence-backed phase-exit gate. Valid JSON confirmed.
- **T2** — created `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`: a reusable evaluator **overlay** codifying the six-sub-phase Phase T shape from `sba-4-1` (T0 perturbation-sanction/restore, T1 idempotence, T2 inner-gate-on-synthetic-violation, T3 freshness-tripwire + side-effect-free proof, T4 write-back/artefact-integrity structural diff, T5 scope containment). Generator-agnostic, parameterised; composed over `evaluator/prompt.md` or `evaluator/prompt-markdown-only.md`, strictly additive.
- **T3** — (a) `.frameworks/praxis/routes/create-spec/SKILL.md`: added a dependency-import smoke-test caveat under the Documentation Review research category (verify a pinned package resolves/imports under plain Node ESM, not just that its API looks right). (b) `.context/praxis/templates/generator/general.md`: added an exact-pin manifest-string block (`--save-exact` or hand-correct + confirm `"0.4.0"` no caret/tilde with `rg`) after the peer-dependency section.
- **Composition diagram sync**: `templates/composition-diagram.md` updated in the same pass — new H3 subsection for the T2 overlay under "Evaluator Templates", matching `## Template Reference` entry, and the stale "Three evaluator templates" intro softened. Verified: all 7 evaluator H3 subsections resolve to existing files; Template Reference agrees with the per-category subsections.

## Validation

| Check | Result |
|-------|--------|
| `node scripts/generate-tokens.mjs` | PASS (exit 0; 20/20 contrast; zero drift) |
| `npm run check:tokens` | PASS (exit 0) |
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| Vitest full suite | PASS (131 files / 2049 tests, 0 failures) |

No pre-existing errors encountered. Progress recorded at `progress/session-015.md` (type `review-fix`), registered in `progress/index.yaml` (total_sessions 15).

## Recommend

Optional phase re-review to confirm remediation; all findings were Low and surgical, and no token value changed, so no maker re-sign-off is required. Documentation step next records the outcome.
