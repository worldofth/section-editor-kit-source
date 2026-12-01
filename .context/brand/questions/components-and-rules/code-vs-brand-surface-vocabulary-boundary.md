# Where does the terminology bank's banned-terms list stop applying — which vocabulary is code surface, exempt from the bans, and which is brand surface that must comply?

## Purpose

This question draws a boundary the terminology bank cannot draw for itself. Brand-language bans (a banned product term, a banned register) govern what users read; they do not automatically govern what developers name. A term banned in brand language may be the technically correct word in code — a React "component" is a component regardless of what the product's user-facing vocabulary calls its content units — and renaming code internals to comply with a brand ban smears the product's data concepts across the implementation layer, creating precisely the confusion the terminology bank exists to prevent. The reverse failure also exists: treating user-facing strings, admin page titles, and error copy as "just code" leaves banned terms live on brand surface.

The boundary decided here scopes every rename pass, every do/don't rule that names vocabulary, and every AI-facing instruction about term usage. Without it, an automated enforcement of the term bank (a lint, an AI reviewer) cannot distinguish a legitimate identifier from a violation.

## Expectation

A good answer states the boundary as a rule (for example: code identifiers, file names, hook names, and schema keys are code surface and exempt; UI labels, page titles, marketing, docs prose, and error copy are brand surface and comply), names at least one concrete case on each side, and records any known violations on the brand-surface side as work orders. The facilitator should listen for consistency with the token-naming precedent — if the token-architecture session committed code-register spelling for token names, the same code-vs-brand logic should govern here, and the subject making that connection unprompted is a coherence signal.

## Deployment hints

Deploy this question during the component-inventory lens, when the real component names are on the table — the inventory is where banned-term-shaped identifiers (a ComponentCard, a ContentType) surface naturally and force the boundary question. Check server-rendered surfaces (PHP admin pages, emails) as well as the primary app: brand-surface strings outside the main codebase are the ones most often missed.

## History

- created: 2026-07-08
- source: surfaced during retrospective for subject wp-component-editor, category system. The components-and-rules session's most important finding was the subject's correction that "component" is banned as brand language, not React vocabulary — React identifiers keep their names while UI strings follow the term bank — which narrowed the planned product rename pass and echoed the token-architecture code-English spelling precedent. Two live brand-surface violations were found in PHP admin page titles during the same session.
- weight history: [initial: 2 at 2026-07-08]
