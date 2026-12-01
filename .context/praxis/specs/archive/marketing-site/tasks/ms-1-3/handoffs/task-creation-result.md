# Task Creation Result: ms-1-3

## Task overview

ms-1-3 self-hosts the two brand typefaces, Bitter (display) and Manrope (body), via the Astro Fonts API and wires them into the `--sek-font-family-*` design tokens, so the built site serves fonts from its own origin with no Google Fonts request. It replaces the playground's Google `@import` (a design-gate shortcut) with production self-hosting. It depends on ms-1-2 (the tokens and `global.css` it wires into) and — following a task-creation-time fix to a plan ordering defect — on ms-1-4 (which creates the `BaseLayout.astro` `<head>` where the `<Font>` tags live).

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as an astro-config + CSS brief, in the Mode-B empty-`context[]` + runtime-read-list shape. The template's "Verifying framework specifics" discipline is load-bearing and foregrounded: this is the first Fonts-API user in the repo, so the prompt mandates reading the installed `node_modules/astro` source and `npm view` rather than trusting memory or prose docs. The evaluator adapts `evaluator/prompt.md`'s Isolated Sub-Package Phase Profile and adds a mandatory `dist/` self-hosting sweep. Documentation uses `documentation/deviation.md`.

## Validations rationale

`validations: [marketing-build]`. The build proves the Fonts API configuration compiles and emits font assets; the marketing-scoped token is used for the isolated-sub-package reason. `marketing-type-check` is not added (no new `.ts` surface beyond config the build already exercises) and `marketing-test` is not (ms-1-5 owns the test gate). Crucially, the acceptance criterion is not "build green" but "built output self-hosts" — so the evaluator carries a mandatory `dist/` grep for `fonts.googleapis.com`/`gstatic.com` (must be zero) plus a positive check that self-hosted faces are actually emitted, run even though `browser` is not in `validations`.

## Prompt design choices

The prompt is optimised for two things: getting the exact Fonts-API identifiers right against installed source (the recurring WebFetch-summarization trap is called out), and proving self-hosting rather than assuming it. A documented fallback to `@fontsource-variable/{bitter,manrope}` packages is pre-authorised because spec assumption A2 is explicitly medium-confidence; the prompt tells the generator to take it if the API misbehaves and to record it as a pre-approved deviation with what failed. The prompt reads both predecessor handoffs (ms-1-2 for token locations, ms-1-4 for the `<head>` shape) and re-locates edit sites by structural marker per `handoff-runtime-read`. Boundaries keep the generator from restructuring BaseLayout (ms-1-4's deliverable) or authoring page content. No static context staged — all references are live files.

## Concerns and risks

The Fonts API is genuinely novel surface here, so an iter-1 → iter-2 course-correction to the Fontsource-package fallback is plausible; that is expected and pre-approved, not a defect (the deviation-budget reasoning in the plan flags this task specifically). The BaseLayout dependency is the sharpest risk: this task edits a file another task creates, which is why `ms-1-4` was added to its dependencies at task-creation time — if that dependency were dropped, ms-1-3 would run before BaseLayout exists and fail. The self-hosting evidence must be positive (faces present) as well as negative (no Google hits), or a site that emits no fonts at all could false-pass the sweep; the evaluator prompt guards both directions.
