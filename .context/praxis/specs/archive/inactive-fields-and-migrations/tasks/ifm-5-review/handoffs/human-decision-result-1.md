# Human Decision — ifm-5-review

**Verdict from review**: REQUEST_CHANGES (4 Medium, 3 Low findings)

**Human decisions per finding**:

## Code Findings

| ID | Decision | Notes |
|----|----------|-------|
| M1 | **Fix** | Update spec.md A4 row from `Pending` to `Confirmed` with Phase 5 / ifm-5-2 citation. |
| M2 | **Fix — Option 3** | Add `tests/fixtures/migrations` bind mount to `docker/premium-site/docker-compose.yml`. Collapse two fixture files back to one canonical source; delete the site-tree mirror at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. Update `RunnerTest.php`'s fixture-path resolution to read from the new mounted location, and update its docblocks accordingly (this also subsumes M4). |
| M3 | **Fix** | Add a 16th fixture case exercising "same key present in both lostValues and values; lostValues wins". |
| M4 | **Fix** | Update `RunnerTest.php` class docblock to describe the actual path resolution. (Likely subsumed by M2 option-3 since the resolution path changes.) |
| L1 | **Fix** | Add a docblock comment to `nestedPathExists` noting the empty-tail case is unreachable from `pathExists` but the guard is defensive. |
| L2 | **Defer to Phase 6** | Record as a Phase-6 carry-forward; do not fix in this review. The pathExists+getAtPath double-traversal is sound; revisit only if Phase 6 scale-tests reveal latency impact. |
| L3 | **Fix** | Expand the `REASON_SOURCE_MISSING` docblock to detail the "future use" framing (what would trigger emission, when, why). |

## Lesson Recommendations

**Decision: approve all changes** — apply the lesson recommendations as proposed in the review:
- `cross-source-schema-parity`: stay at weight 5; add "Fixture authoring under N-source strict-comparator parity" sub-section citing case 2 as worked example
- `premium-suite-default-test`: stay at weight 2 for now
- `host-vs-container-path-discipline`: increase to weight 3; extend with "briefing-side container-path verification" sub-section

## Template Catalogue Recommendations

**Decision: approve all changes** — apply the template recommendations as proposed in the review:
1. Add `templates/evaluator/php-cross-source-parity.md` evaluator template variant (priority medium)
2. Extend `templates/generator/cross-source-parity-table.md` with "single-line pin discipline" instruction (priority high)
3. Extend `templates/generator/cross-source-parity-table.md` with "container-path anchor live-verification" sub-discipline (priority medium)
4. Extend `templates/documentation/deviation.md` with "Cross-language encoding edge cases" section (priority medium)
5. (item 5 was already closed — `cross-source-parity-table.md` is already a first-class template)

## Process Observations / Prompt Improvements

These are also approved for action where they map to concrete edits — specifically:
- Update evaluator prompt template-path references to absolute paths (`.context/praxis/templates/handoff/...`)
- Update `rg -F` multi-pattern negative filter discipline in evaluator prompts (split into N `rg -v` invocations or drop `-F`)

## Out of scope for this review-fix

- The `tsconfig.app.json` Vitest fixture-loading convention note (process observation 6) — already implicitly captured by ifm-5-1's iter-2 fix; no template edit required since `cross-source-parity-table.md` is a generator-side template and the fix lived in the generator's own prompt latitude.
