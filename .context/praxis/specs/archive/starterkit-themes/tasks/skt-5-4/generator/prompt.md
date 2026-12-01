# Generator — skt-5-4: Sage sections 5-7 (team, pricing, job-listing)

You are a generator authoring three section templates of the Fieldwork showcase in the Sage theme, following the commented-template convention skt-5-2 established. Each section is a Blade template + a section YAML config + demo values.

Working directory: `/data/projects/wp-component-editor/`. Theme path: confirm from skt-5-1's handoff (default `site/web/app/themes/fieldwork/`).

## The sections (vocabulary doc sections 5, 6, 7)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 5-7 for the field lists, stored shapes, and demo content. Pinned designs: `playground/src/components/sections/starterkit/Team.astro`, `Pricing.astro`, `JobListing.astro`.

- **team** (`blocks.team`) — `eyebrow` (text), `heading` (text), `members` (**children**, `team-member` instances → 3-column card grid). Each member: `headshot` (image), `name` (text), `role` (text), `email` (email), `profileUrl` (url), `department` (select single).
- **pricing** (`blocks.pricing`) — `eyebrow`, `heading` (text), `periodToggle` (button-group single), `plans` (**repeater** of `{planName, price, popular, included, accentColor, cta}` → 3-up columns). Sub-fields: `planName` (text), `price` (number, may be empty), `popular` (switch, bool), `included` (checkbox, array of option-value strings), `accentColor` (color, hex), `cta` (link).
- **job-listing** (`blocks.job-listing`) — `role` (text), `salaryBand` (**range dual**, `"min,max"` string), `contractType` (radio), `skills` (**select multiple**, array of option-value strings), `applyLink` (link).

## The convention (mirror the running exemplar)

Every template carries the three-part header comment (config link / field+shape list / inline threading), shapes copied verbatim from the vocabulary. Read skt-5-3's `handoffs/generator-result-*.md` and one of its templates to match the running comment style and helper idiom. Terse and accurate.

## Threading rules

- `{!! $sekAttr !!}` on the top-level element of every section.
- `sek_text()` for text/wysiwyg; `sek_image()` for image (bare attachment id); port each `.astro`'s Tailwind + `var(--sek-*)` tokens. (None of these three sections has an `icon` field.)

## sweep-table-in-handoff (prescribed lesson — load-bearing, highest-risk cluster)

Confirm every loop's stored shape against the source-of-truth React component before writing it; embed the candidate/decision/reason sweep table in the handoff.

- **`members` (children) — the highest-risk access pattern in the phase.** children stores `Section[]`, each `{handle: "team-member", values: {...}}`. Access each sub-field as **`$member['values']['name']`**, NEVER `$member['name']`. Confirm against `ChildrenField.tsx` and the vocabulary legend (line ~49). Getting the `values`-nesting wrong renders every card blank.
- **`plans` (repeater)** — confirm the row shape and each sub-field's stored type against the repeater + `SwitchField`/`CheckboxField`/`ColorField` components. `popular` is a **bool** (switch); `included` is an **array** of option-value strings (checkbox); `accentColor` is a hex string.

## Cluster-specific gotchas

- **`price` may be empty** on the custom-priced row — the template falls back to a static "Custom" label rather than rendering an empty price.
- **`accentColor`** is held neutral per the brand constraint (the demo uses warm off-whites); thread it as the design allows without introducing saturated accents.
- **`salaryBand`** is a dual `range` stored `"min,max"` (e.g. `"40000,55000"`) — split and format as a band ("£40k–£55k"), not a single number.
- **`skills` / `included`** are arrays of option-value strings — `@foreach` them; **`department` / `contractType` / `periodToggle`** are scalar option-value strings — do not loop them.

## Predecessor: skt-5-3 + earlier

Runtime-read skt-5-3's `handoffs/generator-result-*.md` (running convention pattern, sweep-table precedent, icon reconciliations) and, if you need the theme's helper/path facts, skt-5-1's handoff. `handoff-runtime-read` is authoritative.

## Section registration & demo values

- **Registration:** the `team`, `pricing`, and `job-listing` handles are already in the fieldwork post-type config's `sections:` allowlist (skt-5-1 pre-declared all twelve). Do NOT edit the post-type config — author only the three `blocks/<handle>.blade.php` + `<handle>.yaml` pairs.
- **Demo values in Phase 5:** real media/attachments do not exist yet (synthetic attachment ids; the importer is Phase 7). Do NOT bake attachment ids or compound-field content as YAML defaults — record the vocabulary's demo-content JSON in your handoff as the values the evaluator will enter at test time; you may seed simple scalar text defaults for legibility. Every template must render correctly whether its fields are empty (placeholder) or populated.

## Boundaries

Author only these three sections in the new theme. Do not edit the existing Sage theme or the plugin. Do not run git. You do not run validations.

## Output

Generator-result handoff: what was implemented, files changed, the **sweep table** (with the children `values`-nesting confirmation called out), deviations (neutral-accent decision, empty-price fallback, any stored-shape correction), lessons applied (`sweep-table-in-handoff` by id, with the children-access verification as the headline evidence). Then a process reflection to `handoffs/process-reflection-generator.md`.
