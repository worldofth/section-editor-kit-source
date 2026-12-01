# Does the brand's CSS toolchain already provide the spacing vocabulary — and if so, what does the brand add on top: control rules, semantic aliases, or nothing at all?

## Purpose

This question surfaces a decision the spacing-scale lens otherwise assumes away: whether a custom spacing scale should exist at all. Utility-first toolchains (Tailwind chief among them) ship a complete, well-tested spacing scale natively; authoring a parallel brand-namespaced ramp duplicates that vocabulary, doubles the maintenance surface, and — per the lean-tier discipline most token architectures commit to — adds tokens without adding brand. The brand-relevant deliverable in that situation is not a scale but a control discipline: which bands of the native scale serve which spatial relationships (cluster vs layout), how the brand's density registers select band ends per surface, and what test any spacing choice must answer to.

The question also guards the opposite failure: a brand whose toolchain provides no scale (hand-rolled CSS, SCSS without a system) genuinely needs the custom ramp, and a brand whose spacing decisions are load-bearing enough to name (a canonical section gap, a signature rhythm) may warrant one or two semantic aliases into the native scale even when the primitives are skipped. The answer shape is a toolchain fact plus a scoped decision, not a preference.

## Expectation

A good answer names the toolchain and its native spacing provision, then makes an explicit three-way choice: custom scale (with the toolchain gap that justifies it), control-rules-only (with the usage bands and their governing test), or control rules plus a small named semantic set (with the load-bearing decisions that earned naming). The facilitator should listen for whether the subject connects the choice to their token-architecture tier discipline — skipping the custom scale is the lean-tier rule applied to spacing, and the connection being made explicitly is a coherence signal. The answer should also record the supersession consequences: if the token-architecture session's worked examples assumed a custom spacing scale, the skip decision voids them and the artefact trail should say so.

## Deployment hints

Deploy this question at the opening of the spacing-scale lens, before presenting any candidate scale values — presenting a drafted two-tier ramp first anchors the subject toward authoring one. If the subject chooses control-rules-only, the cluster-vs-layout discipline still applies: capture it as usage bands over the native scale rather than dropping the tier separation along with the tokens.

## History

- created: 2026-07-08
- source: surfaced during retrospective for subject wp-component-editor, category system. The spacing-shape-motion session's most instructive spacing outcome was a decision not to author: the subject declined a fully drafted two-tier ramp because Tailwind's native scale already provided the vocabulary, and the deliverable became the control discipline (cluster band ~1–6, layout band 8+, density registers selecting band ends). The corpus had no question capable of surfacing that outcome; the drafted ramp had to be declined rather than never proposed.
- weight history: [initial: 2 at 2026-07-08]
