# Content — E6 ArrowLink element

The arrow link is a primitive: its **label is content supplied by each instance**, not baked into the
element, and its colour is the caller's accent. This pin records the labels it carries across its
current site uses, grounded in the section content and the brand `voice.yaml` link register.

## Label (instance content)

The element renders whatever verb-led label the instance projects into its default slot, followed by
the trailing arrow. Current instances:

- **docs** — the compare matrix's per-capability-group jump to that area's documentation (six
  instances, one per group; `primary` accent, and `on-surface-variant` on the provisional Teams
  group). This is E6's canonical use and the extraction source.
- **Read the article** — the mechanism spine's link from each step to its supporting writing
  (`secondary` accent; not yet migrated to the element).
- **How it works** — the mechanism grid's link from each card to the how-it-works page
  (`on-surface-variant` accent; not yet migrated).

## Notes for reuse

Other surfaces project their own verb-led, term-bank-clean labels ("Browse the docs", "Read the
writing") into the same element. Labels stay short and lead with the action or the destination noun,
avoiding the banned CTA vocabulary (`powerful`, `easy`, `solution`, and the rest of the
terminology-bank ban). The destination `href` is a per-instance, production-port-time concern — the
element carries a `#` placeholder unless the caller passes one.
