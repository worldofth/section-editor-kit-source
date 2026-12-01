# Avoid Premature Utility Abstraction

**What we learned**: Don't create utility files with helper functions "just in case" they'll be needed. If a function is a one-liner that's used in one or two places, inline it. The function name doesn't add enough value to justify the indirection, import overhead, and maintenance burden.

**Origin story**: Phase 3 (wp-component-editor, 2026-01-28) created `src/lib/paths.ts` with 8 path manipulation functions and 29 tests. During human review, we discovered only 1 function (`pathToString`) was actually used, and it was just `path.join('.')`. The other 7 functions were never imported anywhere. 129 lines of code + 29 tests existed for functionality that was either unused or trivially inlinable. Deleted the file and replaced the single usage with `path.join('.')` inline.

**When it applies**:
- When tempted to create a utility file before you have multiple concrete usages
- When a "helper" function is a single expression (spread, slice, join, etc.)
- When the function name just describes what the code already clearly does
- E2E kitchen-sink chains: Page Object Model (POM) helper logic should remain inline until duplication reaches 3+ chains. Phase 7 of automated-e2e-tests (e2e-7-1) explicitly chose inline POM with rationale ("Phase 6 precedent is inline; each chain self-contained; premature-abstraction discipline recommends inline at current scale"). Phases 7.5 and 7.6 added chains 4.3, 4.4, and 5.1 without extracting; no extraction was recommended, and each chain remained self-contained and readable. Extract POM helpers only when concrete duplication emerges across multiple chains.

**Counter-examples**:
- Complex logic that genuinely benefits from a descriptive name and encapsulation
- Functions used in 3+ places where consistency matters
- Functions with non-obvious edge cases that benefit from centralized testing
- Domain-specific logic that may evolve (e.g., path parsing with special characters)

**Validation**: 2 validations — paths.ts deletion during Phase 3 review; inline-POM discipline applied and maintained across Phases 7, 7.5, and 7.6 of automated-e2e-tests (chains 4.1–4.4, 5.1) without triggering the 3+ usage extraction threshold.
