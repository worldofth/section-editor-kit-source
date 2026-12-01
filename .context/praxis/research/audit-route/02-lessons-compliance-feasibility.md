# Research: Lessons-Compliance Audit Feasibility

Conducted during create-spec Phase 2 for the `audit-route` spec. Investigates whether the praxis lessons corpus can be checked against source code by an audit agent.

## Sample

Sampled 19 lessons spanning all five categories (platform, architecture, testing, process, react) with mixed weights (8 high-weight ≥4, 11 lower-weight).

## Classification

**Grep-checkable (~38% of corpus)** — Lesson names a concrete bad pattern an agent could literally search for. Examples: `barrel-files`, `subprocess-injection-via-args-array`, `wp-apifetch-parse-false-rejects`, `strict-mode-mounted-ref`, `portal-container-radix`, `schema-generation-invariant`, `wp-cross-plugin-hook-contract`.

**Read-checkable (~42% of corpus)** — Lesson describes a pattern an agent could find by reading carefully but not by simple grep. Examples: `data-layer-context-flow` (structural invariant across multiple files), `acceptance-criteria` (requires reading task notes alongside code), `mock-referential-stability` (mock-shape verification), `fixture-isolation-for-round-trip-tests`, `refactors-replace`, `fix-all-errors`, `out-of-scope-validation`, `handoff-runtime-read`.

**Process-only (~15% of corpus)** — Lesson is about workflow/agent behaviour/orchestration, not code shape. An agent reading source can't find violations. Examples: `conversational-vs-autonomous`, `agent-git-discipline`, `review-fix-all-scope`, `test-failures-never-out-of-scope`.

**Project-historical (~5% of corpus)** — Lesson cites a specific prior incident. Checking requires understanding history rather than pattern matching. Examples: `bundle-rebuild-precondition-for-typescript-regressions`, `parallel-mode-debt`.

## Recommendation

Implement `lessons-compliance` for the ~12 highest-confidence checkable lessons in v1, not the full 53. Suggested initial set:

1. `barrel-files`
2. `subprocess-injection-via-args-array`
3. `wp-apifetch-parse-false-rejects` (with caveats about 2xx discrimination)
4. `strict-mode-mounted-ref`
5. `portal-container-radix`
6. `schema-generation-invariant`
7. `wp-cross-plugin-hook-contract` (priority + comment discipline)
8. `fixture-isolation-for-round-trip-tests`
9. `mock-referential-stability`
10. `subprocess-injection-via-args-array` (already listed; high precision)
11. `refactors-replace` (intent-detectable via dual-path search)
12. `out-of-scope-validation` (evaluator-verdict-detectable)

The corpus is ~80% checkable in principle; a reasonable v1 starting subset is ~12 lessons. Future iterations can expand as the agent gains practice.

## Limits and value assessment

A lessons-compliance agent fundamentally misses:
- Semantic behaviour violations (lesson describes what code should *do*, not what it should not contain)
- Process-only lessons (agent can't detect orchestration violations from source)
- Conditional/contextual violations (lesson applies only in specific contexts the agent must discriminate)
- Multi-layer invariants where verification requires correlating multiple files (read-checkable but cognitively expensive and error-prone)

The category is highest-value for **pattern-based** lessons (clear grep, low false-positive rate) and **structure-based** lessons (visible in code structure without behaviour interpretation).

## Implication for the audit catalogue

The `lessons-compliance` category file declares its checkable subset explicitly, names which lessons it skips and why, and includes a do-NOT-flag list that captures known false-positive shapes (e.g., "do not flag `wp-apifetch-parse-false-rejects` for 2xx mocks; only for non-2xx").

A future enhancement worth considering: tag each lesson in `lessons/index.yaml` with `checkable: grep | read | process | historical` so the catalogue can derive its scope automatically rather than maintaining a separate list.
