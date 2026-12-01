# Process Reflection — Evaluator, e2e-7.5-4 (Iteration 1)

## Structural-marker location across two spec files

The evaluator prompt's grep patterns for Phase 3 were authored against the static context's canonical body form (e.g., `rg -F "expect(wceData.sections"` for the Layer 2 assertion). The generator's deviations — specifically the field-handle indirection (`wceData[fieldHandle]` via `const sections = wceData[fieldHandle]`) — caused the literal-match pattern to return zero hits, which initially looks like the assertion is missing. The correct evaluation approach is: when a Phase 3 grep pattern returns zero hits, read the actual spec diff directly rather than treating no-hit as a hard finding. The search pattern encodes an assumption about naming; the diff encodes ground truth. For cross-environment structural checks, `git diff tests/e2e/` is the primary signal; the grep patterns are heuristics.

## JSON reporter parsing for cross-environment counts

The evaluator prompt's catch-verdict expectations stated "free: 11 passed + 1 skipped → 12 passed + 1 skipped". The actual baseline was 11 passed + 2 skipped (Chain 3.1 and Chain 5.1 both scope-skipped). This discrepancy surfaced only because the actual dispatch output was read directly — the expected counts in the prompt were stale relative to the actual spec state. For future evaluators: always extract counts from the dispatch output (`rg "passed\|skipped" /tmp/ks-*.txt`) rather than relying solely on the prompt's stated pre-task baseline. The baseline in the prompt may be from a static context authored before prior task iterations landed additional skips.

## Dispatch artefact collisions

The two Playwright dispatches share the `/tmp/` namespace for their output files (`/tmp/ks-free-e2e-7.5-4.txt`, `/tmp/ks-premium-e2e-7.5-4.txt`). Because they were run sequentially (per the prompt's "Sequential dispatch" instruction), no collision occurred. If the dispatches were ever parallelised, the output files would need namespacing. The current pattern is safe for sequential evaluation.

## Container `rg` unavailability

The container env-var propagation check (`docker exec wce_premium_php_fpm sh -c 'env | rg -F "WCE_E2E"'`) fails with `sh: 1: rg: not found` because `ripgrep` is not installed in the PHP-FPM container. The correct fallback is `grep` inside the container (aliased to `rp` only in the host zsh, not in container sh). This is not a blocking finding but future evaluator prompts should use `grep` (or `grep -F`) for container-side env checks rather than `rg`.
