# Evaluator — skt-6-4: Classic PHP templates for sections 7-9 (job-listing, event, faq)

You are an evaluator. You run the task's browser parity check (and a conditional plugin
regression gate), plus a qualitative review of the three section templates, then write a
verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[lint-config, browser]`) and
the canonical commands from `.context/praxis/config/commands.json`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. lint-config** (`npm run lint:config`) — validates this task's three section YAMLs. The
block-schema pass globs `site/web/app/themes/*/resources/views/blocks`, which does NOT reach the
classic theme's `blocks/<handle>.yaml` tree unless skt-6-1 extended the glob in `package.json` to
include `site/web/app/themes/fieldwork-classic/blocks` (read skt-6-1's handoff to check). If the
glob was extended, confirm `lint:config` runs green and actually validates the three new section
YAMLs. **If it was NOT extended**, `lint:config` will silently not validate these files — flag it
as a coverage finding (carried from the Phase-5-flagged gap) AND hand-validate each section YAML
structurally against a known-valid Sage section YAML (e.g. `fieldwork/resources/views/blocks/
<handle>.yaml`) as the schema reference, so the configs are actually checked. A red `lint:config`
is `iterate`/`fail` (`test-failures-never-out-of-scope`).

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

- Activate `fieldwork-classic`. For each of job-listing, event, faq: add it in the editor, enter
  the vocabulary demo content, and confirm **both** preview and rendered output:
  - render with no PHP fatal / no blank compound fields;
  - **parity with the Sage rendering** — matches the Sage `fieldwork` twin and the pinned
    `.astro`;
  - **faq `detailTabs` renders** — each tab's inner fields appear, confirming the
    `['detailTabs']['<tab>']['<handle>']` nesting (a blank tab body is the wrong-nesting
    signature — a High finding);
  - event `date-range` renders as a start–end range (from the `"start,end"` string split), not
    a raw comma string or a blank;
  - `$sekAttr` (`data-section-id`) present on each section root in the preview markup.
- Save screenshots to `<task-folder>/handoffs/screenshots/` (absolute paths). Restore the prior
  theme after.

If a section fatals or renders blank where the Sage twin renders content, capture verbatim +
screenshot, set browser `failed`, verdict `iterate`/`fail`.

## Phase 3 — Qualitative review

- **Cross-source parity (highest-value).** Grep field access across the Blade/PHP pair per
  section; confirm byte-symmetry with the Sage twin (`cross-source-schema-parity`, weight 5).
  **Spot-check the faq `detailTabs` access at `$data['detailTabs']['<tab>']['<handle>']`**
  against `TabsField.tsx`, and the event `date-range` as a `"start,end"` string split. A
  divergent key/nesting is a High finding. Confirm the generator's parity table names the Sage
  line + React component per section/loop/tab.
- **`$sekAttr` on every root.** `rg -Fn 'sekAttr' <classic-theme>/blocks/{job-listing,event,faq}.php`
  — each root `<section>` emits `<?= $sekAttr ?>` (raw). Missing it is a High finding.
- **Convention adherence.** Three-part header comment per template, terse + accurate, shapes
  matching the vocabulary + Sage twin (A6). Drift is a finding.
- **Block-include contract.** Only `$data`/`$sekAttr` (plus globals/helpers) referenced.
- **Icon.** `<use href="…#icon-…">` refs resolve to sprite symbols; manifest extensions were
  built, not hand-edited.
- **New-theme boundary + registration.** All work under `fieldwork-classic/`; no edits to
  `sage/`/`fieldwork/`; post-type config not edited; any plugin edit is a recorded in-scope
  deviation.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git
staging/commits. Capture failing output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
