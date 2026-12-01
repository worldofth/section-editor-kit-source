# Task Creation Result — ds-10-4

## Task overview

ds-10-4 adds a lightbox/zoom affordance so any docs image opens a larger, readable popup on
click (dismissed by Escape / click-outside). The docs are dense with admin screenshots that
are unreadable at inline width; a human review asked for click-to-enlarge. It is wired once
(a Starlight component override or a rehype image-wrapper + a small local client script and
CSS) so it applies to every existing plain-Markdown embed with zero per-page authoring.

## Template catalogue patterns referenced

`generator/general.md` reshaped as an Astro/Starlight integration brief; the local
`fieldReferenceIntegration` is the in-repo precedent for a build-time hook. The evaluator
adapts `evaluator/prompt.md` with a browser behaviour road-test phase (VERIFY recorded
evidence) plus a verify-against-installed-source phase and a no-external-asset grep.
Documentation is `deviation.md` (a mechanism decision + finding-corrects-assumption records).

## Validations rationale

`[docs-build, browser]`. `docs-build` gates that the integration compiles and the site
builds. `browser` gates the actual behaviour — click-to-open, Escape/click-outside-close,
readable enlargement, reduced-motion respected — which only a live road-test can confirm; the
evaluator verifies the recorded evidence per the capture/road-test discipline. Both commands
are in `commands.json`. No unit surface (docs-test omitted).

## Prompt design choices

The prompt is optimised for a correctly-grounded, self-contained mechanism. Load-bearing
instructions: (1) `verify-framework-specifics-against-installed-source` — the mechanism must
be verified against `docs-site/node_modules` (the real Starlight 0.42.0 component-override
slot name or the astro 7.3.2 rehype API), never WebFetch/memory, because this lesson
originated here from WebFetch identifier-loss; (2) the self-contained/CSP-safe constraint —
no CDN script/font/fetch, to preserve the static-deploy drift-resistance spine; (3)
wired-once, so it applies to existing `![]()` embeds without a per-page sweep; (4)
reduced-motion + keyboard accessibility, consistent with the project determinism rule.
Context files: none — astro.config.mjs, a sample embedding page, and the installed Starlight
source are runtime reads.

## Concerns and risks

The mechanism is genuinely uncertain until the generator reads the installed source —
Starlight's overridable-component set is version-specific, and the rehype route needs the
astro 7.3.2 API shape; a wrong guess is the main failure mode, which is why verify-against-
installed-source is pinned and re-checked by the evaluator. The lightbox needs client JS on
an otherwise-static Starlight site; the risk is reaching for an external library (CDN) —
forbidden here, so the prompt requires a local/bundled implementation and the evaluator greps
for external hosts. Reduced-motion handling is easy to overlook and is explicitly required.
Scope is contained to `docs-site/` config + one component/rehype + CSS/JS.
