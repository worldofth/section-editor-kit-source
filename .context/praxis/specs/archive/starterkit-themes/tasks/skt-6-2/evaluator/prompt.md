# Evaluator — skt-6-2: Classic PHP templates for sections 1-3 (hero, feature-highlights, showreel)

You are an evaluator. You run the task's browser parity check (and a conditional plugin
regression gate), plus a qualitative review of the three section templates, then write a
verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Read the task's `validations` array from `tasks/index.yaml` (it is `[lint-config, browser]`) and
the canonical commands from `.context/praxis/config/commands.json`. Run the lint-config + browser
gates, plus the conditional php-test gate below when it applies.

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
under `site/web/app/plugins/...`, or `.ts`/`.tsx` in the editor bundle):

- Run **php-test** (`make test`) — both free + premium suites must run and stay green
  (`premium-suite-default-test`); a red suite is `iterate`/`fail` even if it looks pre-existing
  (`test-failures-never-out-of-scope`). Run the Docker preflight first (`make up SITE=free`,
  `make isAccessible`).
- **If the fix touched `.ts`/`.tsx`:** also run `npm run type-check`, `npm run lint`,
  `npm run test --`, `npm run build:free && npm run build:premium`, and confirm the bundle was
  rebuilt before the browser re-check (`bundle-rebuild-precondition-for-typescript-regressions`):
  the `dist/assets/main-*.js` content hash advanced, or — for a deterministic byte-identical
  rebuild — a bundle-content grep shows the fix's new symbol present.

**If no deviation touched the plugin/bundle** (the common case — a pure template port), skip
this conditional gate (still run lint-config above) and state that explicitly. Do not run
php-test/TS checks for a theme-template-only change; the template files have no PHPUnit coverage
of their own and `make test` would only re-run the existing suite.

## Phase 2 — Browser parity check (agent-browser)

Use **agent-browser**, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-
playwright`). Free site (`config/commands.json` → `wordpress.free`); Docker pre-check + login
per `browser-testing.wp-login-flow`.

- Activate `fieldwork-classic`. For each of the three sections (hero, feature-highlights,
  showreel): add it in the editor (its handle is in the allowlist), enter the vocabulary's demo
  content (from the generator handoff), and confirm **both** preview and rendered output:
  - render with no PHP fatal / no blank compound fields;
  - **parity with the Sage rendering** — the classic output matches how the Sage `fieldwork`
    twin renders the same section (same fields populated, same structure), and matches the
    pinned `.astro` design;
  - `$sekAttr` (`data-section-id`) present on each section root in the preview markup (fragment-
    swap depends on it — spot-check the DOM);
  - showreel's `reel` oembed resolves to an embed (not a raw URL); `gallery` renders the grid.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore
  the previously-active theme after the check.

If a section fatals or renders blank where the Sage twin renders content, capture verbatim +
screenshot, set browser `failed`, verdict `iterate`/`fail`.

## Phase 3 — Qualitative review

- **Cross-source parity (the highest-value check).** For each section, grep the field access
  across the Blade/PHP pair and confirm byte-symmetry: the classic `blocks/<handle>.php` reads
  the same keys at the same nesting as the Sage `fieldwork/.../blocks/<handle>.blade.php`
  (`cross-source-schema-parity`, weight 5). A divergent key/nesting is a High finding — it
  renders blank silently AND breaks the two-theme parity contract. Confirm the generator's
  parity table names, per section/loop, the Sage line mirrored and the React component verified.
  Spot-check `features` (repeater `{icon,title,description}`) and `gallery`
  (`[{id,url,alt,thumbnail}]`) against their field components.
- **`$sekAttr` on every root.** `rg -Fn 'sekAttr' <classic-theme>/blocks/{hero,feature-highlights,showreel}.php`
  — each top-level `<section>` must emit `<?= $sekAttr ?>` (raw, no `esc_attr`, no added space).
  Missing it is a High finding.
- **Convention adherence.** Each template carries the three-part header comment (config link /
  field + data-shape list / inline threading) in fixed order, terse and accurate, with stored
  shapes matching the vocabulary doc + the Sage twin verbatim (A6, dual-engine test). Drift to
  verbose prose or a shape disagreeing with the vocabulary is a finding.
- **Block-include contract.** The templates reference only `$data` and `$sekAttr` (plus globals
  / helpers) — no leaked variables the preview path won't provide.
- **oembed + icon.** `reel` resolves theme-side via `wp_oembed_get()` (guarded); `<use
  href="…#icon-…">` refs resolve to symbols in the theme's sprite (no dangling `<use>`); if the
  manifest was extended, the sprite was regenerated by the build, not hand-edited.
- **New-theme boundary + registration.** All work lands under
  `site/web/app/themes/fieldwork-classic/`; no edits to `sage/`/`fieldwork/`; the post-type
  config was NOT edited (skt-6-1 owns the allowlist); any plugin edit is a recorded in-scope
  deviation, not an unexplained change.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git
staging/commits. Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
