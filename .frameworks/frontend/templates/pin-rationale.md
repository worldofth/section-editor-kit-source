# Pin Rationale — {pin-id}

Schema anchor: the pin is a graph node whose durable half (this file plus `content.md` and
`meta.yaml`) lives under `.context/` and whose rendered half (the `.astro` artefact) lives in the
Astro tree, the two bound by `meta.yaml`'s `render-link` key. `meta.yaml` also carries the graph
edges in its `child-references` key (a page pin references its section pins, a section pin its
element pins), plus `page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, and
`budget-profile` — eight keys in all.
This pin schema stays byte-symmetric across six parity sources — both governing specs' Data Models, both pin templates, and the `design` and `library` SKILLs — audited at `frontend-flow-restructure` Phase 3 (`ffr-3-review`) under `cross-source-schema-parity` (weight 5).
Anchor split: the five original keys anchor to `frontend-framework` Data Models, `budget-profile` anchors to `frontend-quality-floor-and-budgets` Data Models, and the new `child-references` and `render-link` keys anchor to `frontend-flow-restructure` Data Models; any drift across the six sources is a finding.

This file is durable in a way the rest of the pin isn't: it travels with the component into the
production theme even after the rendered `.astro` is translated to the project's production templating language,
because the reasoning captured here
— why this variant won, and which decisions it embodies — stays true regardless of templating
language. Write it for a reader encountering this pin months later with no memory of the session that
produced it.

## Why this one won

Prose: what made this variant the one selected out of the fan-out, in the human's own terms where
possible. Name what it was judged against (the model-written recommendation, the other variants in
the same fan-out, the `agent-browser` visual-gate comparison) and what tipped the decision.

## Tokens and decisions it embodies

Prose: which brand tokens, voice choices, or component rules (from `tokens.json`, `voice.yaml`,
`rules.json`) this variant draws on, and any deliberate departure from them — call out an
out-of-box departure explicitly here even though `meta.yaml`'s `variant-basis` field also records it,
because this is where the *why* of the departure lives. This is also where the *why* of the
variant's `budget-profile` allocation lives — name the level chosen on each of the five expressive
axes and the reasoning behind it, even though `meta.yaml`'s `budget-profile` field also records the
levels themselves.

## Interactivity carried forward

Prose: point to `meta.yaml`'s `interactivity-flags` for the JS behaviour this pin's rendered `.astro`
assumes, and note anything a future production-templating-port session should know about intent or edge cases beyond
the flag's one-line description. Write "None" if this pin has no interactive behaviour.

## Provenance

Prose: the sibling-context artefacts (brand, discovery, marketing) that grounded this pin, and how
each one shaped the decision — the narrative form of `meta.yaml`'s `provenance` list. Name the
resolved paths, subject substituted in, not the portable placeholder form.
