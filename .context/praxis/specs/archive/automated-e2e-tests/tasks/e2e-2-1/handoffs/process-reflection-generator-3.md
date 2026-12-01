# Process Reflection — Generator e2e-2-1 (iteration 3)

## Tool friction

None. Both edits applied cleanly on the first attempt using `Edit`. The `old_string` values were unambiguous single-occurrence strings in the file.

## What went smoothly

- The evaluator's feedback was precise: two surgical fixes, both named with exact before/after values. No ambiguity in scope.
- The WHATWG URL resolution proof (`node -e "console.log(new URL(...))"`) was a useful one-command confirmation pattern — running it locally before writing the handoff confirmed the fix was correct without requiring a browser test.
- Re-reading the config after each edit (Read tool) before running verification commands eliminated any risk of "wrote the wrong thing and reported the right thing."

## What could be improved

- The trailing-slash rule for WHATWG URL resolution is a well-known footgun, but it was not surfaced in the generator prompt or the cross-source-schema-parity lesson. It would be worth adding to the lessons index as a short note: "A base URL containing a subpath must end with `/` for relative-path resolution to nest rather than replace the last segment."
- The gitignore miss (root `test-results/` vs `tests/e2e/test-results/`) was a Phase 1 oversight that only surfaced when the browser tests actually ran and produced output. Static analysis of `playwright.config.ts` cannot catch this — it requires knowing Playwright's default `outputDir` convention and checking the existing `.gitignore` against it. A checklist item for setup-spec tasks: "Verify Playwright outputDir is covered by .gitignore."

## Iteration count reflection

This was iteration 3 of 3 (at the failure-budget limit). Both previous iterations addressed pieces of the same root cause — the need for `/wp` in the setup baseURL — but missed the trailing-slash nuance. The root cause was correctly diagnosed in iteration 2 but the fix was incomplete. The lesson: when fixing a URL path issue, always verify with an actual `new URL()` resolution check, not just visual inspection of the string.
