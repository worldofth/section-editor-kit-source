# Which icon set is the brand adopting as its reference or base — and if the brand will extend or customise beyond the base set, what are the specific rules that govern when a custom icon may be added and what grammar constraints it must satisfy?

## Purpose

This question surfaces the icon-set sourcing decision and the extension discipline. The sourcing decision is consequential because it determines the brand's maintenance commitment: an off-the-shelf icon library (Material Symbols, Phosphor, Lucide) offers breadth and maintenance but constrains grammar flexibility; a custom icon set offers complete grammar control but requires internal authoring resources; a hybrid (base library plus custom extensions for brand-specific concepts) offers a middle ground but requires an extension governance rule to prevent drift. Without an extension rule, teams add custom icons on an ad-hoc basis, producing a set that is inconsistent in grammar after eighteen months.

The extension-governance rule is the depth-surface component: not "we use Phosphor," but "we use Phosphor Regular as the base set, and custom extensions may only be added when a concept has no adequate Phosphor representation, must satisfy the stroke-weight and grid-size parameters from the icon-grammar definition, and require design-team approval before production use." That level of specificity produces a rule that a practitioner can apply without a human decision for each candidate icon.

## Expectation

A good answer names the base icon set (library name + style variant), a clear binary on whether custom extension is in scope, and if it is, at least two extension governance rules: a conceptual criterion (what makes a new icon concept warranted) and a grammar criterion (what stroke and grid parameters it must satisfy). The facilitator should listen for whether the extension criteria are specific enough to produce a binary verdict on a candidate icon, or whether they are general enough to be permissive for any candidate. The testable-rule discipline from distilled-principles applies here: a governance rule that cannot produce a pass/fail verdict is not a governance rule.

## Deployment hints

Deploy this question after the icon-stroke-style-and-grid-spec question. The grammar specification is needed before the extension rule can be stated: the extension rule references the grammar parameters. For brands adopting a third-party icon set, the facilitator should prompt for whether the brand has already customised the base set and, if so, what rules (if any) governed those customisations — this surfaces whether an extension governance rule already exists informally.

## History

- created: 2026-06-05
- source: Brad Frost — *Atomic Design* (2016); Frost's component-governance vocabulary (atoms, molecules, organisms) provides the structural framing for icon-set scope decisions; Lucide icon-set documentation (lucide.dev, 2021+) and Phosphor icon-set documentation (phosphoricons.com, 2020+) provide the base-set reference vocabulary; distilled-principles framework (bcf-3-1 deliverable) — the testable-rule discipline applied to governance rules is the methodological source for the extension-rule specificity requirement
- weight history: [initial: 2 at 2026-06-05; no prior changes]
