---
id: inconsistent-patterns
title: Inconsistent Patterns
applicability: language-agnostic
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Structural inconsistency across files: the same concern (error handling, async flow, naming convention) addressed with two or more different patterns across modules that share equivalent context. The inconsistency is the finding — not that one pattern is wrong, but that the codebase has silently diverged and future contributors cannot infer which pattern is canonical.

Three primary shapes:
1. **Error-handling inconsistency** — some modules use try/catch, others use `.catch()` chaining, others use a result-type wrapper; no single convention dominates across equivalent call sites.
2. **Async-flow inconsistency** — some modules use `async/await`, others use raw Promise chains, for the same underlying operation shape.
3. **Naming-convention inconsistency** — equivalent concepts named differently across modules (e.g., `getSection` / `fetchSection` / `loadSection` for the same retrieval intent).

This category requires multi-file judgement; the pre-filter intentionally produces a larger candidate set because inter-file inconsistency cannot be detected from a single file in isolation.

## Deterministic pre-filter

File-grouped grep for structural patterns. Run each command and group results by file before judging:

**Error-handling sites:**
```bash
rg -n 'try \{' src/ | head -100
```

Enumerate try/catch sites grouped by file. Files that handle similar errors with different shapes (some try/catch, some `.catch()`, some neither) are candidates.

**Async-flow sites:**
```bash
rg -n '\.then(' src/ | head -100
rg -n 'await ' src/ | head -100
```

Files that mix `.then()` and `await` on equivalent operation types are candidates.

**Naming-convention sites:**
```bash
rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/
```

Enumerate retrieval-function exports; group by the verb prefix (`get` vs `fetch` vs `load`). Files using different verb prefixes for equivalent operations are candidates.

The pre-filter is intentionally broader than other categories — the candidate set is larger. The finder's job is to group candidates by equivalent context and identify inter-file divergence, not to flag every variation in isolation.

## Exemplar findings

- GOOD: `src/data/sectionsApi.ts` uses `.then()` / `.catch()` Promise chains throughout, while `src/data/fieldsApi.ts` uses `async/await` throughout for equivalent fetch operations — both files perform the same kind of REST API call; the inconsistency is real and the finder should cite both files with representative line numbers.
- BAD: Flagging `src/utils/transform.ts` for using `try/catch` when `src/components/Editor.tsx` uses `.catch()` — if the two call sites handle structurally different error types (one is a parsing step, the other is a network step), the context is not equivalent and the inconsistency is not a finding.
- BAD: Flagging intra-file variation — a single file mixing styles is an intra-file issue, not the inter-file inconsistency this category targets.

## Prompt fragment

Given the candidate set produced by the pre-filter (try/catch sites, async/await vs .then() sites, naming-convention variation sites), apply inter-file judgement:

1. Group candidates by **equivalent context** — files that perform the same structural operation (e.g., all REST fetch wrappers, all save-path handlers, all field-value transformers).
2. Within each group, identify which pattern(s) are used. If all files in the group use the same pattern, no finding — the group is consistent.
3. If two or more files in the group use different patterns for equivalent operations, output one finding per group (not per file), citing the files and representative line numbers for each variant.
4. Name the dominant pattern (most files use it) and the divergent pattern(s). Do not prescribe which is correct — the finder surfaces the inconsistency; remediation is a separate step.

Do NOT flag intra-file inconsistency — only inter-file divergence within equivalent-context groups. Do NOT request whole-module context; read ±10 lines around each candidate site.

## Do NOT flag

- Don't flag intra-file style mixing — a single file using both `await` and `.then()` in different functions is an intra-file issue outside this category's scope.
- Don't flag genuinely different concerns with superficially similar structure — `try/catch` around a JSON parse is structurally different from `try/catch` around a network call, even if both are "error handling".
- Don't flag test files for inconsistency with source files — test infrastructure legitimately uses different patterns.
- Don't flag third-party or vendor code included in `src/` — only project-authored files are in scope.
- Don't speculate about which pattern is "better" — the finding is the inconsistency itself, not a quality judgement. Mandating a fix is out of scope for the audit phase.

## Lesson references

(none — inconsistent-patterns is a multi-file structural audit; it detects inter-file divergence rather than applying a single-discipline lesson. No existing lesson directly codifies an inter-file consistency requirement for this project.)
