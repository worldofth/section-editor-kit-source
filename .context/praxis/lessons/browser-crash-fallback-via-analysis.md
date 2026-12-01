# Browser Crash Fallback via Code Analysis

## Weight: 2 (repeated)
## Category: testing

## The Pattern

When browser page crashes occur during validation testing, verdicts should not stop. Instead:

1. **Document the crash**: Record the PHP error, JavaScript error, or HTTP status code with full context.
2. **Use code analysis + meta data**: Switch from DOM-based inspection to code inspection (static analysis of templates, WP-CLI meta dumps, configuration inspection).
3. **Temporarily unblock if possible**: Option A (if the crash is in a fixture or test code) — temporarily comment out the problem code, re-test the unblocked fields, capture DOM evidence, then restore the original code to byte-identical state. Option B (if the crash is in production code) — document the blocker and continue with code analysis fallback.
4. **Ground verdicts in evidence**: DOM evidence (from temporarily unblocked regions) + WP-CLI meta (stored data inspection) + static Blade/template analysis are all valid grounding for verdicts, not just live page inspection.
5. **Document the fallback explicitly**: Record in the findings which verdicts came from code analysis vs DOM, so reviewers understand the evidence chain.

## When It Applies

- Any browser validation where the rendered page throws a 500 error, fatal JavaScript error, or other crash
- Round-trip save tests where page render verifies the saved data but the page itself is broken
- Fixture-based render validation where the fixture template has bugs that crash the page
- Any situation where "all-or-nothing" validation would lose signal vs structured fallback would preserve it

## Why This Matters

Without the fallback pattern:
- A crash on one field (e.g., ksFile) blocks verification of 34 other fields
- The entire validation halts and the task fails or requires a retry
- Context and effort are lost; re-running the scenario is expensive

With the fallback pattern:
- The crash is documented and temporary (in Option A) or understood (in Option B)
- The remaining fields are verified despite the crash
- Verdicts are grounded in available evidence (code analysis, meta data)
- The validation completes with full signal; findings guide follow-up tasks

## The Procedure (from cef-7-3)

1. Run the page, encounter crash (e.g., ksFile Blade `{{ }} on array` → 500 TypeError).
2. Record the crash error, identify the root cause.
3. In Option A: Comment the problematic Blade block with marker comments (e.g., `{# TEMP COMMENTED FOR TESTING: ksFile crashed page #}`).
4. Reload the page — verify other 33 fields render without error.
5. Capture full-page screenshot and DOM evidence for the unblocked fields.
6. Inspect stored data via WP-CLI: `wp post meta get <ID> _wce_data` → verify serialised shapes.
7. Restore the Blade file: remove the temporary comments, verify byte-identical state (`git diff` empty).
8. Record all 33 verdicts as DOM-verified (evidence: screenshot + DOM analysis).
9. Record the 2 crashed fields (ksFile, ksGallery) as fail-render with root cause (Blade type mismatch).
10. Document the procedure in the findings: "Temporary comment unblock in iteration 2, restored to byte-identical."

## Validation

**Origin**: config-editor-fixes Phase 7 (cef-7-3), iterations 1–2.

**Iteration 1**: Page crashed on ksFile Blade `{{ $data['ksFile'] }}` (array passed to htmlspecialchars). Verdicts determined by WP-CLI meta + static Blade analysis. Evaluator flagged missing DOM evidence as iteration-1 finding.

**Iteration 2**: Applied Option A: temporarily commented ksFile + ksGallery Blade blocks, reloaded page (success), captured full-page screenshot + DOM analysis for all remaining 33 fields, restored Blade file to byte-identical state. Evaluator verified all 5 checkpoint screenshots present and genuine. All verdicts grounded in DOM + meta evidence. Iteration 2 passed.

**Pattern status**: Repeated successfully; weight 2 (emerging to repeated).

## Counter-Examples

- A crash in production code that cannot be safely commented (e.g., core PHP framework exception) — use Option B (code analysis only, no temporary unblock).
- A crash that affects the entire page structure and prevents rendering any other fields — Option B only; cannot selectively unblock.
- Crashes in previously-passing code that regressed — the fallback is for expected/fixture-related crashes, not regressions (which should fail the task and be flagged).

## Related

- `fixture-isolation-for-round-trip-tests` — temporary modifications for unblocking are within bounds, as long as committed fixtures are restored.
- `out-of-scope-validation` — when blockers are unfixable in-scope, this fallback is not applicable; the test should fail instead.
- `acceptance-criteria` — verdicts must verify stated goals; fallback via code analysis is valid evidence for verification.
