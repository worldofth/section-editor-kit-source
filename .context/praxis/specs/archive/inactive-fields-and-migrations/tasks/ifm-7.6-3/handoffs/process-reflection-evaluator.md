# Process Reflection — Evaluator (ifm-7.6-3)

## What worked

**Qualitative-first reading before mechanical dispatch**: Reading the generator handoff and architectural question before running any commands gave a clear mental model of what to look for. The three outcome paths (A/B/C) described in the architectural question made the evaluation criteria concrete. This reduced the risk of rubber-stamping passing tests without understanding what they actually cover.

**Cross-case analysis for "genuine coverage" audit**: Comparing case 11b (nested lostValues) and case 13 (flat-dotted-key lostValues) side-by-side revealed that their different expected `lostValues` outputs (`{ "tabs": { "seo": {} } }` vs `{}`) structurally rule out the "same wrong answer" scenario. This was the key move for qualitative audit item 3.

**PHPUnit testdox as case-discovery confirmation**: Using `--testdox` with the correct bootstrap path produced named test output for all 18 fixture cases, giving visual confirmation that cases 13 and 14 were genuinely discovered and not silently skipped. Finding the correct bootstrap required a container `find` because the prompt had a stale path (`wp-component-editor-pro/tests/bootstrap.php`). The Makefile `test` target showed the real bootstrap path: `tests/bootstrap.php` in the free plugin with `WP_TESTS_LOAD_WPCE_PRO=1`.

## The finding: conditional Layer 2

The Layer 2 conditional guard (`if (isHiddenPresent)`) was found by direct comparison with the precedent in `migrations-recursive-descent.spec.ts`, which uses `inputValue()` directly. The weight-4 `playwright-spec-multi-layer-assertion-shape` lesson makes this a feedback-level finding rather than a pass-through. The test did pass in the live run, so this is a testability/robustness issue rather than a correctness failure.

The verdict is `iterate` rather than `pass` because the lesson explicitly states Layer 2 must be unconditional where the input is present in the page topology. However, the production code (both runners), the parity fixture cases, the fixture yaml, and the mu-plugin registration are all clean.

## What to do differently

**Bootstrap path discipline**: The evaluator prompt's php-test command had a stale bootstrap path. A brief Makefile read (or `make test` output) would have surfaced the correct path immediately. In future, read the Makefile before crafting a custom PHPUnit invocation.

**Layer 2 conditional check as an evaluator checklist item**: The conditional-guard anti-pattern (`if (present) { Layer 2 }`) is subtle enough to merit its own checklist entry alongside the multi-layer assertion completeness check. The current checklist says "every new Playwright test exercises Layer 1 AND Layer 2" but does not specifically call out the unconditional requirement at the individual-layer level.
