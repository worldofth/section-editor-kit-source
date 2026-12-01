# Task Creation Result: disc-5-2

## Task overview

disc-5-2 authors `.frameworks/discovery/routes/discovery-audience/SKILL.md` — the third category-session skill in the discovery framework, second of three Phase 5 sibling-replication tasks. It replicates the canonical pattern from `discovery-identity` (Phase 4) with the audience category's three frameworks (ideal-client, empathy-map, cx-journey) substituted for the identity category's. The first Phase 5 sibling (disc-5-1's discovery-positioning) provides a secondary canonical reference; the generator runtime-reads it to confirm the canonical schema held through one replication.

The task is 1hr complexity, sonnet default model, requires_human_review false. The four-element contract is enumerable and load-bearing; the cross-source schema parity discipline applies across all three siblings in the Phase 5 batch.

## Template catalogue patterns referenced

Generator template: **adapting** `generator/session-skill.md`. Same template choice as disc-5-1, with audience-specific category context. The static context files `predecessor-output.md` and `category-context.md` carry the canonical schema citation, the prior-sibling reference, the audience framework names, the default sequence rationale, the trigger-phrase candidates, and the per-framework facilitator-note seeds. The cx-journey seed includes the user's UX/CX background as licence for deeper facilitation than the defaults — this is a category-specific affordance documented in the cx-journey framework definition file.

Evaluator template: **adapting** `evaluator/prompt-markdown-only.md`. Phase A two-pass acceptance audit fires (acceptance-criteria + two-pass-acceptance-audit prescribed). Phase Q includes the cross-source schema parity grep across three files (discovery-identity, discovery-positioning, discovery-audience) **with a `diff` step against the deduplicated key set so the parity check is mechanical rather than visual** (any non-empty diff is a HIGH parity finding), and a stale-reference grep that includes both prior siblings' identifiers (`identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word`).

Documentation template: `documentation/standard.md`.

Template approach: **adapting** the session-skill template with two static context files for the cross-source schema parity discipline and the audience-specific framework definitions.

## Validations rationale

`validations: []` — single SKILL.md file, markdown-only deliverable, no automated runtime check applies. The evaluator's S/P/Po/Q/A phases collectively provide assurance.

## Prompt design choices

- **Two-source canonical mirroring.** discovery-identity is the canonical source; disc-5-1's discovery-positioning is a secondary structural reference (read at runtime to confirm canonical schema held through one replication). The prompt instructs the generator to flag any divergence between the two predecessors as a finding rather than silently propagate it. This is the Phase 5-specific discipline that protects against drift compounding across siblings.

- **Cross-source schema parity discipline embedded** (same shape as disc-5-1): canonical-source pin in Element 4, evaluator parity grep across all three files, divergent-key grep against the underscore-form variants.

- **Stale-reference grep extended.** disc-5-1's grep covered `identity|ikigai|dharma|golden-circle|archetypes`. disc-5-2's grep adds the prior sibling's identifiers (`positioning|dunford|jobs-to-be-done|three-word`) because the most likely failure mode for a second sibling is a leak from the first sibling, not from the canonical.

- **CX-journey background-licence call-out.** The cx-journey facilitator-note seed explicitly notes the user's UX/CX background as licence for deeper facilitation. This is a substantive category-specific affordance that would not be obvious from the framework definition file alone — surfacing it in the seed ensures it lands in the SKILL.md.

- **Per-framework facilitator notes seeded but not boilerplate** (same pattern as disc-5-1): three short seed paragraphs in `category-context.md`, generator told to flesh them out by reading the definition files in full, evaluator's Phase Q spot-checks against the definition files.

- **Default sequence rationale specified for audience.** ideal-client → empathy-map → cx-journey: ideal-client narrows the addressable population, empathy-map builds interior texture for that population, cx-journey animates the textured ideal-client across the relationship lifecycle. This parallels discovery-identity's documented sequence rationale.

## Concerns and risks

The drift-compounding risk: if disc-5-1's discovery-positioning landed with any divergence from discovery-identity (the Phase 4 review-fix should have prevented this, but the disc-5-1 evaluator is the first check), and disc-5-2 mirrors discovery-positioning instead of discovery-identity, the divergence propagates. The prompt explicitly tells the generator to prefer discovery-identity over discovery-positioning when they disagree, and the evaluator's parity grep checks all three files.

The cx-journey background-licence call-out is a deliberate category-specific instruction. A generator that ignores it produces a generic cx-journey paragraph that under-uses the user's expertise. The evaluator's Phase Q reads for it and the prompt's per-framework note explicitly requires it.

The stale-reference grep is broader for disc-5-2 than for disc-5-1 because it has two prior siblings to leak from. The trade-off is that the grep may surface false positives if a legitimate audience-category passage happens to use a token like "purpose" or "positioning" in a generic sense; the evaluator's reading of context against the hit list is the qualitative judgement.

Trigger-phrase discrimination: "audience" alone is borderline-generic, similar to "positioning" alone. The cluster including framework names plus the `discovery audience` form provides discrimination. The evaluator reads for this qualitatively.

Generator model choice: `sonnet`. Same reasoning as disc-5-1.

No blocking concerns. The pattern is now twice-validated (Phase 4 + disc-5-1), the static context files concentrate the load-bearing signal, and the evaluator's checks are calibrated for the second-sibling drift-compounding risk.
