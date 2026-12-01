---
id: premature-abstraction-and-overengineering
title: Premature Abstraction & Overengineering
applicability: language: ts
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Abstractions that exist before their usage justifies the abstraction cost: interfaces implemented exactly once, factory functions that construct a single concrete type, generic type parameters used in exactly one place, and utility files created speculatively for future reuse. The `premature-abstraction` lesson states the rule: extract only when three or more concrete usages exist; inline one-liners; don't create utility helpers "just in case".

The three canonical shapes:
1. **Interface with one implementation** — an exported `interface Foo` paired with exactly one class or object that satisfies it.
2. **Factory of one** — a factory function (`createFoo`, `makeFoo`, `FooFactory`) that returns exactly one concrete type.
3. **Generic used in one place** — a type parameter `<T>` that is only instantiated at one call site across the entire codebase.

## Deterministic pre-filter

The ideal pre-filter is an AST query via `ts-morph`; if unavailable, fall back to a documented multi-step grep approach.

**Primary approach (requires `ts-morph`):**

`ts-morph` is not currently a project devDependency. If unavailable, skip the primary approach and use the fallback below.

**Fallback grep approach (always available):**

Step 1 — enumerate exported interfaces and types:
```bash
rg -n '^export (interface|type) ' src/
```

Step 2 — for each `<TypeName>` in the output, count implementation sites:
```bash
rg -n '<TypeName>' src/
```

Candidates with exactly one or two matches (declaration + one usage) are pre-filter hits for the finder agent to judge intent.

Step 3 — enumerate factory-shaped exports:
```bash
rg -n '^export (function|const) (create|make|build|factory)[A-Z]' src/
```

Step 4 — for each factory name, count call sites:
```bash
rg -n '<factoryName>(' src/
```

Candidates where the count is ≤ 2 (declaration + one call) enter the candidate set.

Declare this fallback explicitly: the finder notes in its output whether the primary ts-morph approach was used or the grep fallback was applied, because the grep fallback has higher false-positive rates (it may count string occurrences in comments or type positions).

## Exemplar findings

- GOOD: `src/utils/fieldHelpers.ts` exports `formatFieldLabel` — a one-liner string transformation with zero usages elsewhere in `src/`; the `premature-abstraction` lesson requires inline, not extracted, for single-use one-liners.
- GOOD: `interface SectionRenderer` exported from `src/renderers/types.ts` with exactly one implementing class `DefaultSectionRenderer` — interface-with-one-impl is the canonical premature-abstraction shape.
- BAD: Flagging a generic utility type `Result<T, E>` used in five places across the codebase — three or more concrete usages justify extraction.
- BAD: Flagging an interface that is a public contract used by a consuming WordPress plugin — cross-plugin contracts require explicit interfaces regardless of implementation count.

## Prompt fragment

Given the candidate set produced by the pre-filter (exported types / factories with ≤ 2 usage sites), judge each candidate:

1. Count actual usage sites across `src/` — discount the declaration site itself.
2. If usage count ≥ 3, dismiss — the extraction is justified.
3. If the interface or type is part of a public cross-plugin contract (exported from an entry-point file or documented in a cross-plugin hook contract), dismiss — the `wp-cross-plugin-hook-contract` lesson requires explicit interfaces regardless of implementation count.
4. For surviving candidates: read the declaration and all usage sites. Confirm the abstraction provides no value beyond naming (i.e., removing it would not change any behaviour, type-safety guarantees, or cross-module contract).
5. Output one finding per confirmed premature abstraction, citing file:line for the declaration and each usage site, and naming the shape (interface-with-one-impl / factory-of-one / generic-used-once).

Do NOT suggest a fix — audit only. Do NOT request whole-file context; read ±20 lines around each candidate declaration.

## Do NOT flag

- Don't flag types or interfaces with three or more usage sites across `src/` — the extraction threshold is met.
- Don't flag public cross-plugin contracts — explicit interfaces are required there regardless of local implementation count.
- Don't flag generic types that are abstract by design (e.g., `Result<T, E>`, `Maybe<T>`) even if they appear at fewer than three sites — foundational algebraic types are not premature abstractions.
- Don't flag types declared in `.d.ts` files — those are declaration-only and not subject to usage-count thresholds.
- Don't speculate about whether an abstraction "will be needed when feature X is added" — findings must be grounded in the current import graph, not hypothetical futures.

## Lesson references

- `.context/praxis/lessons/premature-abstraction.md` — defines the three-usage extraction threshold, the inline-one-liner rule, and the "just in case" anti-pattern this category enforces
