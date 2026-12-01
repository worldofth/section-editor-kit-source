# Evaluator — skt-6-5: Classic PHP templates for sections 10-12 (related-articles, find-us, callout)

You are an evaluator. You run the task's browser parity check (and a conditional plugin
regression gate), plus a qualitative review of the section templates, then write a verdict:
`pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[lint-config, browser]`) and
the canonical commands from `.context/praxis/config/commands.json`. Note this task authors
**four** template+config pairs: `related-articles`, `find-us`, `callout`, and the embed-only
`cta`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. lint-config** (`npm run lint:config`) — validates this task's four section YAMLs
(related-articles, find-us, callout, cta). The block-schema pass globs
`site/web/app/themes/*/resources/views/blocks`, which does NOT reach the classic theme's
`blocks/<handle>.yaml` tree unless skt-6-1 extended the glob in `package.json` to include
`site/web/app/themes/fieldwork-classic/blocks` (read skt-6-1's handoff to check). If the glob was
extended, confirm `lint:config` runs green and actually validates the four new section YAMLs
(including `cta.yaml`). **If it was NOT extended**, `lint:config` will silently not validate these
files — flag it as a coverage finding (carried from the Phase-5-flagged gap) AND hand-validate
each section YAML structurally against a known-valid Sage section YAML (e.g.
`fieldwork/resources/views/blocks/<handle>.yaml`, and `cta.yaml` against `fieldwork`'s `cta.yaml`)
as the schema reference, so the configs are actually checked. A red `lint:config` is
`iterate`/`fail` (`test-failures-never-out-of-scope`).

**2. Conditional plugin regression gate.** Read the generator handoff's Deviations. **If any
in-scope fix touched the plugin** (`.php`
under `site/web/app/plugins/...`) **or the editor bundle** (`.ts`/`.tsx`):

- Run **php-test** (`make test`) — both suites must run and stay green
  (`premium-suite-default-test`); a red suite is `iterate`/`fail` (`test-failures-never-out-of-
  scope`). Docker preflight first.
- **If the fix touched `.ts`/`.tsx`:** also run `type-check`, `lint`, `test`,
  `build:free && build:premium`, and confirm the bundle-rebuild freshness signal
  (`bundle-rebuild-precondition-for-typescript-regressions`).

**If no deviation touched the plugin/bundle** (the common pure-template-port case), skip this
conditional gate (still run lint-config above) and state so explicitly.

## Phase 2 — Browser parity check (agent-browser)

Use **agent-browser**, NOT Playwright. Free site; Docker pre-check + login per `wp-login-flow`.

- Activate `fieldwork-classic`. For related-articles, find-us, callout: add each in the editor,
  enter the vocabulary demo content, and confirm **both** preview and rendered output:
  - render with no PHP fatal / no blank compound fields;
  - **parity with the Sage rendering** — matches the Sage `fieldwork` twin and the pinned
    `.astro`;
  - **related-articles' four relational fields render** — post-object/taxonomy/user/menu each
    resolve to content (a blank on any of the four is the signature of a wrong relational key —
    a High finding);
  - **find-us renders the map statically with NO Google Maps JS/key** — grep the find-us render
    path + `sek_static_map()` for `googleapis` / `google.maps` / an API-key read (expect zero);
    confirm no `maps.googleapis.com` network request in the preview (A4 classic-side closure);
  - **callout holds the A8 three-field set** (`sections` + `shortcode` + `link`, no
    `global-section`): `rg -n -i 'global-section' <classic-theme>/blocks/callout.*` → zero field
    usage; the **embedded `cta` renders** (the `embeddedCta` sections resolve the theme-local
    `cta` block by handle) and the shortcode expands via `sek_text()`→`do_shortcode()`;
  - `$sekAttr` (`data-section-id`) present on each section root in the preview markup.
- Save screenshots to `<task-folder>/handoffs/screenshots/` (absolute paths). Restore the prior
  theme after.

If a section fatals, renders blank where the Sage twin renders content, or the callout→cta embed
fails to render, capture verbatim + screenshot, set browser `failed`, verdict `iterate`/`fail`.

## Phase 3 — Qualitative review

- **Cross-source parity (highest-value).** Grep field access across the Blade/PHP pair per
  section; confirm byte-symmetry with the Sage twin (`cross-source-schema-parity`, weight 5).
  **Spot-check each of the four relational fields** against its `.tsx` component
  (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`) — kitchen-sink can't certify
  these — and the callout `embeddedCta` sections at `$instance['values'][...]` against
  `SectionsField.tsx`. A divergent key/nesting is a High finding. Confirm the generator's parity
  table gives each relational field its own row.
- **A4 (find-us static map).** Confirm zero `googleapis`/`google.maps`/key reads in the find-us
  path + helper; `address.formatted` renders as a single line (not a forced `<br/>` split).
- **A8 (callout).** Confirm the three-field set with no `global-section`; the theme-local `cta`
  embed target exists (`blocks/cta.php` + `cta.yaml`), is NOT in the top-level allowlist, and
  renders through the `sections` field.
- **`$sekAttr` on every root.** `rg -Fn 'sekAttr' <classic-theme>/blocks/{related-articles,find-us,callout,cta}.php`
  — each root emits `<?= $sekAttr ?>` (raw). Missing it is a High finding.
- **Convention adherence.** Three-part header comment per template (incl. cta), terse +
  accurate, shapes matching the vocabulary + Sage twin (A6). Drift is a finding.
- **Block-include contract.** Only `$data`/`$sekAttr` (plus globals/helpers) referenced.
- **Icon.** `<use href="…#icon-…">` refs resolve to sprite symbols; manifest extensions were
  built, not hand-edited.
- **New-theme boundary + registration.** All work under `fieldwork-classic/`; no edits to
  `sage/`/`fieldwork/`; post-type config not edited; `cta` not added to the top-level allowlist;
  any plugin edit is a recorded in-scope deviation.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git
staging/commits. Capture failing output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
