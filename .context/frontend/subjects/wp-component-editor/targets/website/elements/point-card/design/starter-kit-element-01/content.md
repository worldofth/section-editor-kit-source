# Content — starter-kit-element-01

The unified `Card` is a content-agnostic element: it projects `title` and `body` (and an optional
`badge`) via slots, and takes its fill as data (`--sek-card-surface`, set by the composing band). It
carries no baked copy of its own. The render harness demonstrates it with sample content from the
starter-kit "what you get" grid, on the tinted band with the light fill set:

- **title:** A wired theme
- **body:** A theme already set up for SEK, running in production, not a sandbox.
- **badge:** (none — the numbered variant fills the badge slot with a lavender numeral, e.g. `1`)

Real copy, fill, and badges are supplied per instance by the composing `CardGrid` section and its band
(see `starter-kit-section-02` and the page pin `starter-kit-page-01`).
