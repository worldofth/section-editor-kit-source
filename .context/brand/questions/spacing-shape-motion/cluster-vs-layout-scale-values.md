# What spacing-scale values did you settle on for cluster spacing — the space within a component — versus layout spacing — the space between components — per the Atlassian and Polaris cluster-vs-layout pattern? Name the cluster scale steps and the layout scale steps separately.

## Purpose

This question opens the spacing-scale lens with the most structurally load-bearing distinction in modern spacing system design: the separation of cluster tokens (intra-component spacing) from layout tokens (inter-component spacing). The Atlassian and Shopify Polaris systems established this two-tier discipline because it prevents the most common spacing-system defect: a component that uses a layout-scale value for its internal padding produces an over-spaced component that crowds the layout when placed alongside other components that use layout-scale values for their gutters. The two tiers are intentionally incompatible in scale — cluster tokens are smaller than layout tokens, and the incommensurability is a feature, not a coincidence.

The question is a concrete form-fill question: the answer is two tables of values (cluster steps and layout steps), not a description of the concept. Teams that have not worked through the tier separation before this question are likely to realise during the answer that their current spacing practice conflates the two tiers, which is a valuable finding to surface at session time rather than at implementation time.

## Expectation

A good answer names the cluster scale steps as a list of values (e.g., 4, 8, 12, 16 px at the cluster tier) and the layout scale steps as a separate list (e.g., 16, 24, 32, 48, 64, 96 px at the layout tier), with the base unit that anchors both scales. The facilitator should listen for whether the cluster and layout scales share the same base unit — which is the common case — or whether the brand has chosen different base units for each tier, which is unusual but valid. The answer also naturally surfaces the boundary value: the spacing step that can serve as either the largest cluster step or the smallest layout step. Naming the boundary value and the rule for which tier it belongs to is a useful session artefact.

## Deployment hints

Deploy this question at the start of the spacing-scale lens, before the spacing-token-naming-and-base-unit question. The cluster-vs-layout distinction is the structural concept that the entire spacing-scale lens depends on; establishing the two-tier values before the naming convention means the naming question can reference the specific steps by value. For brands that have not yet adopted a two-tier spacing discipline, presenting the Atlassian cluster-layout separation visually (a component with intra-component padding vs the gutter between two components) before the question is the most productive entry point.

## History

- created: 2026-06-05
- source: Atlassian Design System — *Spacing* (Atlassian, 2021+); the cluster-vs-layout spacing-tier discipline is the Atlassian system's most-adopted contribution to design-system spacing vocabulary, named in research-summary.md's design-system section as the structural anchor for the spacing-scale lens; Shopify Polaris — *Spacing* (Shopify, 2020+); Polaris independently arrived at the same two-tier discipline through a different naming convention (space-100 through space-1000), reinforcing the pattern's generality
- weight history: [initial: 2 at 2026-06-05; no prior changes]
