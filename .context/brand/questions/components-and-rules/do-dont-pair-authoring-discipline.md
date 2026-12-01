# For the do/dont pairs the session-close generation will produce, what is the structured JSON shape of each pair — and for each dont entry, how does the generator know which distilled-principles id it enforces?

## Purpose

This question closes the components-and-rules session by establishing the do/dont-pair authoring discipline: the specific structured-JSON shape that every do/don't pair in the deliverable must satisfy, and the principle-reference-id mechanism that connects each dont rule to the principle it enforces. The structured-JSON shape is the forward-compatibility contract between the components-and-rules deliverable and its downstream consumers — AI agents that read the synthesis bundle, design tools that render the do/don't pairs as documentation, and engineering teams that implement the component rules. Without a consistent shape, the generation produces pairs that cannot be reliably consumed or audited.

The principle-reference-id discipline is the structural connection that makes the do/don't pairs auditable rather than assertive. A dont rule that says "do not use the button at substrate weight in a hero context" is an assertion; a dont rule that says "do not use the button at substrate weight in a hero context — enforces principle: [principle-id-from-distilled-principles]" is an auditable rule that downstream consumers can trace back to the principle source. The traceability also enables future principle-set evolution to propagate: when a Logic-tagged principle is revised in a later distilled-principles update, the component rules that enforce it can be identified and updated by querying the principle-reference id.

## Expectation

A good answer names the structured JSON shape (with the required fields: `do`, `dont`, `principle_id`, and optionally `context` and `component`) and the mechanism for assigning the principle id (which distilled-principles output the ids come from and the id format). The facilitator should listen for whether the principle-id field is understood as a reference to the distilled-principles corpus (a specific named principle) or as a freeform string — the former is the structural discipline; the latter produces a deliverable that is not traceable to its principle source. For brands that have not yet completed the distilled-principles session, the facilitator should note that the components-and-rules generation is blocked until distilled-principles ids are available.

## Deployment hints

Deploy this question as the final question in the components-and-rules session. The authoring discipline is the methodological close of the session — once the inventory scope, brandWeight vocabulary, carry-over discipline, and do/don't shape are all established, the session-close generation can proceed. For brands whose AI agent will perform the session-close generation automatically, this question's answer is the instruction-set that constrains the generation; recording the shape and principle-id mechanism explicitly makes the generation auditable and reproducible across runs.

## History

- created: 2026-06-05
- source: shadcn — *Registry Schema* (2023+); the registry schema's structured-data-per-component shape is the delivery format for component metadata, including do/don't rules; Zeroheight — *Do/Don't structured data pattern* (Zeroheight, 2021+); Zeroheight's do/don't format is the documentation-side precedent; distilled-principles framework (bcf-3-1 deliverable) — the principle ids are the reference targets for the dont entries' principle_id field
- weight history: [initial: 2 at 2026-06-05; no prior changes]
