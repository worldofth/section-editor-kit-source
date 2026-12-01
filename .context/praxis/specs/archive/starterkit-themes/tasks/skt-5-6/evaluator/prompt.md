# Evaluator — skt-5-6: Sage sections 11-12 (find-us with static map, reworked callout)

You are an evaluator. Run mechanical checks, a browser render/preview check, and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. This cluster closes assumptions A4 and A8, so your browser evidence is what the documentation step uses to close them — be precise. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read `validations` from `tasks/index.yaml` (`[lint-config, browser]`) and commands from `.context/praxis/config/commands.json`. Run only these — no TypeScript checks.

## Phase 1 — Mechanical

- **lint-config** (`npm run lint:config`) — validates the two new section YAMLs. If it doesn't reach the new theme tree, note it and check each YAML by hand against `cta-1.yaml`.

Red → skip Phase 2/3, verdict `iterate`/`fail`, output verbatim.

## Phase 2 — Browser (only if Phase 1 passed)

Honest bound: each section adds in the free editor and preview + render match the pinned `.astro` structure; media is synthetic (verify structure + threading). Two assumption-closure checks are load-bearing here:

- **A4 (find-us static map).** Add find-us, populate the demo `locationMap` `{lat,lng,address}`, render. Confirm the map renders **statically** (a static tile/card/pin) and that **no Google Maps JS SDK loads and no API key is used** on the render path. Verify by (a) inspecting the rendered markup/network for any `maps.googleapis.com` request (there must be none) and (b) grepping the find-us render path (`rg -i 'googleapis|google.maps|VITE_GOOGLE_MAPS' <theme>/resources/views/blocks/find-us.blade.php` and the static-map helper). A single Maps-SDK request or key read on this path fails the A4 check.
- **A8 (callout, block 12).** Add callout, populate `embeddedCta` (the cta-1 heading/description), `newsletterForm` (a shortcode tag), `primaryLink`. Render. Confirm block 12 renders as a **believable closing-CTA** against `Callout.astro` with the three-field set (no global-section): the embedded cta-1 copy appears in the left column, the shortcode expands (an unregistered demo tag yields its raw string — acceptable), the primary link renders. If block 12 does NOT hold as designed and the generator recorded a redesign, verify the redesign renders believably instead — either is a valid A8 outcome, but say which occurred.
- Root of each section carries `data-section-id` from `{!! $sekAttr !!}`. Screenshots to `<task-folder>/handoffs/screenshots/` with **absolute** paths. Do not round-trip-save through the shipped YAMLs.

## Phase 3 — Qualitative review

- **Stored-shape parity (keyed to the sweep table).** Confirm callout's `embeddedCta` (sections) loop accesses `$instance['values']['heading']` (NEVER `$instance['heading']`) — cross-check the sweep table + `SectionsField.tsx`. Confirm `address`/`locationMap` compound access matches `{formatted,lat,lng,placeId}`/`{lat,lng,address}`. A missing/incomplete sweep table is a finding.
- **No global-section anywhere** in block 12 (it stays premium — skt-4-1 A8). The callout config carries exactly `embeddedCta` (sections) + `newsletterForm` (shortcode) + `primaryLink` (link).
- **Shortcode expansion.** `newsletterForm` threads via `sek_text()` → `do_shortcode()`, not dumped as a raw `{tag,atts}` object.
- **Convention adherence.** Three-part header comment per template, terse, shapes matching the vocabulary, consistent with the running exemplar.
- **`{!! $sekAttr !!}`** on each section root.

## Boundaries

No source edits, no progress/status writes, no git. Do not edit the existing Sage theme's `cta-1` (it is only referenced as an embed target). Capture failing output verbatim.

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) with the A4 and A8 outcomes stated explicitly (they feed the documentation step's assumption closure), and a process reflection to `handoffs/process-reflection-evaluator.md`.
