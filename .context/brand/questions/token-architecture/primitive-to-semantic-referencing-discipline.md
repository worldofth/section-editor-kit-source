# When a semantic token resolves to a primitive token value, does it carry a hard-coded raw value or an alias chain that references the primitive token by name — and what is the rationale for that choice?

## Purpose

This question surfaces the brand's aliasing discipline: the structural decision about whether semantic tokens carry their resolved values as hard-coded literals (efficient, opaque, brittle under change) or as alias chains that reference primitive tokens by their token names (slightly heavier, transparent, enables upstream primitive changes to propagate automatically to all alias consumers). The choice has significant maintenance implications — a system that hard-codes values in semantic tokens requires two edits for every primitive change (the primitive value itself and every semantic token that consumed the old value), while an alias-chain system propagates changes automatically.

The question anchors in a concrete mechanism rather than in abstract preference. The answer shape is a specific technical choice plus a rationale: "our semantic tokens alias the primitive names" with the rationale that upstream primitive changes propagate without manual re-alignment; or "our semantic tokens carry hard-coded values" with the rationale that the build tooling does not support alias resolution at compile time, so the tradeoff was made in favour of build simplicity. Either answer is valid; the structural-form-fill discipline is the specific mechanism plus the specific rationale.

## Expectation

A good answer names the aliasing mechanism (whether DTCG `{token.path}` references, CSS custom property `var()` chains, or a build-tool-specific alias syntax) and the rationale. The facilitator should listen for whether the rationale is operational (build tooling) or architectural (deliberate coupling discipline). If the brand is beginning a new token system rather than documenting an existing one, the facilitator should present both options and prompt for which one fits the brand's toolchain and rebrand horizon. The answer naturally opens a follow-up about the lifecycle lens: if semantic tokens alias primitives by name, deprecating a primitive token requires updating the alias chain, not the hard-coded value — which connects directly to the deprecation-and-sunset-path question.

## Deployment hints

Deploy this question in the tier-model lens cluster, after the tier-model-consumer-routing question. For brands whose build tooling does not support alias resolution at compile time, this question may surface a tool-constraint finding worth documenting — the system design is constrained by tooling, not by preference. For brands adopting the DTCG v1 spec format, the alias syntax is part of the spec; confirming compliance at this question's answer is a useful artefact.

## History

- created: 2026-06-05
- source: W3C Design Tokens Community Group — *Design Tokens Specification* v1 (2025); the DTCG spec's alias reference syntax (`{token.path}`) is the formal mechanism for primitive-to-semantic aliasing; Nathan Curtis — *Naming Tokens in Design Systems* (EightShapes, 2020+); Curtis's naming grammar documentation discusses the alias-vs-hard-code tradeoff in the context of maintainability
- weight history: [initial: 2 at 2026-06-05; no prior changes]
- 2026-07-08: weight changed from 2 to 3 — the question surfaced the load-bearing toolchain contingency (alias-always adopted because Tailwind makes semantic tokens nearly free; under SCSS the subject would have pushed back), which now underwrites two Logic tags across the category. Retrospective session for subject wp-component-editor, category system. Usage signal: times-deployed=1, times-user-depth-flagged=1, confidence-distribution={high:1, medium:0, low:0}.
