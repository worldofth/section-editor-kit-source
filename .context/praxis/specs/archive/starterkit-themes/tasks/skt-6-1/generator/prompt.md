# Generator — skt-6-1: Scaffold the classic PHP starter-kit theme + preview conformance

You are a generator scaffolding a **new, classic (non-Blade) PHP** WordPress theme that
renders the same twelve-section "Fieldwork" showcase as the Sage kit — through plain PHP
instead of Blade. This task builds the theme skeleton, the visible plain-PHP render loop, the
helper functions, and the build-optional asset toolchain; the twelve section templates
themselves are authored by the tasks that follow (skt-6-2 … skt-6-5). It is also the **first
live conformance test of the Phase 3 theme-agnostic preview refactor** — you drive live
preview against this theme and fix latent preview/plugin bugs in scope.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Read first

- `generator/phase-3-preview-contract.md` (static context, in this task folder) — the
  plugin-side classic-branch API surface you code against. Read it before writing any render
  or preview code. It carries the load-bearing gotchas: the `sek/render_mode` flip, the
  `includeClassicTemplate` `($__file, $data, $sekAttr)`-only closure scope, the
  `_sek_data`-is-NOT-view-shared difference in classic full-page render, the literal
  `</body>` injection anchor, and the five-part traversal gate.

## The boundaries that matter

The deliverable is a **NEW classic theme** at `site/web/app/themes/fieldwork-classic/` — the
plain-PHP twin of the Blade `fieldwork` kit. `fieldwork-classic` is the pinned default name;
if a stronger name is warranted, that is a recordable deviation.

- It is **distinct from** both `site/web/app/themes/sage/` (the old dev/test theme) and
  `site/web/app/themes/fieldwork/` (the Phase 5 Blade kit). The `fieldwork` Blade theme is
  your **parity source to mirror**, never a file to edit. Do not modify `sage/` or
  `fieldwork/`. Every theme file you write lands under `site/web/app/themes/fieldwork-classic/`.
- **The plugin is fixable in scope here** — unlike the Phase 5 scaffold, which was forbidden
  from touching the plugin. This is the conformance crucible: Phase 3's preview surgery meets
  a real non-Blade theme for the first time, and latent preview/plugin bugs it surfaces are
  fixed here as Deviations (see "Live preview conformance" below), not deferred to a later
  phase. A fix that needs an architectural reshape (new class, new REST route) is a stop-and-
  surface, not a silent in-scope fix.
- **`.gitignore` negation:** `site/.gitignore` excludes `web/app/themes/*` and negates only
  the shipped themes (`!web/app/themes/sage/`, `!web/app/themes/fieldwork/`). Add
  `!web/app/themes/fieldwork-classic/` the same way, or the whole theme is invisible to git
  (`git add` silently stages nothing). This follows the exact precedent skt-5-1 set for
  `fieldwork`; record it as a bounded infrastructure deviation (`pre_approved: true`,
  `budget_counted: false`). **But** because this theme ships pre-compiled assets (A5, below),
  do NOT blanket-gitignore its `public/`/build output the way `fieldwork` does — the compiled
  CSS/JS must be committed.

## What to build

Scaffold a classic PHP theme with these parts. Read the `fieldwork` (Blade) equivalents first
(listed under "Predecessor Output & current state") and mirror their structure/behaviour into
plain-PHP idiom.

1. **Theme headers + bootstrap** — `style.css` header block (Theme Name `Fieldwork Classic`,
   text domain `fieldwork-classic`, `Requires PHP`), `functions.php`. No Acorn/Sage bootstrap
   — this is a plain classic theme. `functions.php` does the setup a classic theme needs:
   `after_setup_theme` supports, `require`s the helper file(s), registers menus if the
   showcase needs them, and **registers the render-mode flip**:
   `add_filter('sek/render_mode', fn() => 'classic');` (see the contract doc §1). The theme
   must activate cleanly on a free-plugin install.

2. **The render-mode flip** — the single line above is the load-bearing wiring. Without it,
   preview stays on the Sage/Blade path and cannot render this theme. Verify it is registered
   unconditionally at theme load.

3. **The plain-PHP render loop, VISIBLE in the theme** — the classic mirror of `fieldwork`'s
   `resources/views/partials/sek-sections.blade.php` + `sek-section.blade.php` descent, written
   in plain PHP (e.g. `inc/render.php` with `fieldwork_render_sections($sections)` +
   `fieldwork_render_section($section, $sekAttr = null)`, or an equivalent visible loop). The
   visible in-theme loop is part of what the kit teaches — do NOT replace it with a plugin
   render primitive. It must reproduce the reference walker **exactly**:
   - the outer `data-sek-sections` wrapper;
   - the per-section branch on `handle === '__global_wrapper__'` (fire
     `do_action_ref_array('sek/render_global_section', [&$resolved, $uniqueId])` and recurse
     per resolved child with `sekAttr => ''`) — mirror it even though Fieldwork's own content
     does not use global-section, so the loop stays correct if a global wrapper ever appears;
   - the allow-gate: `\SEK\SectionRenderer::isAllowedPath($templatePath)` AND the resolved
     `.php` file exists (resolve through `\SEK\SectionRenderer::resolveTemplateFile()` — reuse
     the plugin gate, do not hand-roll a weaker check; see contract §4);
   - include each block passing **only** `$data` (`$section['values'] ?? []`) and `$sekAttr`
     — matching the plugin's `includeClassicTemplate` closure contract (contract §2), so the
     same `blocks/<name>.php` renders identically whether reached via this loop or the
     plugin's preview branch;
   - the `$sekAttr` default-vs-passed contract: compute the default (`''` normally,
     ` data-section-id="…"` in preview via the plugin's preview-context check) but let an
     explicitly passed-in `$sekAttr` win, forcing `''` on resolved global children;
   - the fallback `sek-preview-error` div (still carrying the raw `$sekAttr`) for a section
     that fails the gate.

   **`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, prescribed).**
   Section instances live wherever the page-type config places them — flat `content[]`,
   `page_tabs.content_tab.content[]`, or nested inside `children`/`sections`/`tabs` at
   arbitrary depth. Your loop must **recurse the config/data tree driven by the same
   discriminators the reference walker uses** — do NOT enumerate "the places sections can
   live" or write a find-paths-then-loop walker; both drift silently the moment a new wrapper
   nesting appears. If `fieldwork`'s `sek-section` partial recurses through it, your PHP loop
   recurses through it the same way. `fieldwork`'s `sek-section.blade.php` and the plugin's
   `SectionRenderService::descendFields` are the reference walkers to mirror.

4. **Full-page templates + envelope** — `page.php`, `index.php` (and `single.php` if the
   showcase post type needs it). Because classic full-page preview does NOT `view()->share`
   the section data (contract §3), each of these must fetch its own data via
   `sek()->getData(get_the_ID())` and run the render loop from (3). Each must emit a complete
   HTML document with `wp_head()`, `wp_footer()`, and a **literal `</body>`** — without it the
   preview injectors silently no-op (contract §3). This is the WP-native template hierarchy the
   plugin's `renderClassicTemplate()` resolves through `locate_template()`.

5. **Helper functions** (plain PHP, loaded via `require` in `functions.php` — no Acorn
   autoload). Port `fieldwork`'s `app/helpers.php` five helpers with **behavioural parity**
   (same signatures, same output) so the two themes render identically:
   - `sek_resolve_attachment_id($value)`, `sek_image($attachmentId, $size, $attr)`,
     `sek_image_url($attachmentId, $size)` — delegate to `sek()` (the plugin global), exactly
     as `fieldwork` does.
   - `icon(string $name, string $class = '…'): string` — resolves a stored icon symbol to an
     inline `<svg><use href="{spriteUri}?v={mtime}#icon-{name}"></use></svg>`, degrading to
     `''` for an empty/uncurated name or a missing sprite. Membership-checks a theme-local
     `manifest.json`, not sprite parsing (mirror `fieldwork`'s approach).
   - `sek_static_map(array $map): string` — renders the `map` field's `{lat,lng,address}`
     **statically, with zero Google Maps JS and no API key** (spec Requirement + A4): a
     deterministic inline card (address + coords + the `map-pin` sprite glyph), returning `''`
     when lat/lng is null. Mirror `fieldwork`'s `sek_static_map()` output.
   - **Do NOT invent a `sek_url` helper.** The plan's task line names one, but `fieldwork` has
     no such helper — links are read inline as `$data['field']['url']` / `['label']` (label
     threaded through `sek_text()`). Mirror that. If a link helper proves genuinely necessary,
     that is a recordable deviation, not a silent addition.

   `sek_text()`, `sek_compose_shortcode_value()`, and `sek()` come from the **plugin**
   (`includes/helpers.php`), not the theme — they are already global; do not redefine them.

6. **Icon sprite for the theme** — its own `sprite.svg` + a curated `manifest.json`, built via
   the svgstore pipeline (mirror `fieldwork`'s `bin/build-icons.mjs` + `resources/icons/
   manifest.json`; the 12 curated Tabler-outline symbols and their `icon-<name>` ids are
   pinned by skt-4-2). Because the theme ships pre-built assets (A5), decide and document
   whether `sprite.svg` is committed (recommended, for build-optional install) or regenerated;
   name the regenerate command in your handoff either way. If you extend the manifest,
   regenerate the sprite by running the build — never hand-edit the sprite artefact
   (`schema-generation-invariant`).

7. **Build-optional Tailwind + shipped assets (A5)** — set up a Tailwind toolchain mirroring
   `fieldwork`'s token/font layer (the `--sek-*` tokens, the Bitter/Manrope webfont, the
   `@theme` mapping — `fieldwork` carries these in `resources/css/`), but **commit the compiled
   CSS/JS output** so the theme runs with **no build step required**. Enqueue via standard
   `wp_enqueue_style`/`wp_enqueue_script` (NOT Acorn `@vite`). This shipped-assets, build-
   optional path is what A5 tests — it is the key thing distinguishing this theme from the
   Sage kit. Document the (optional) rebuild command; the committed assets must be sufficient
   on their own.

8. **Config discovery + the section allowlist** — `.sek.yml` (mirror `fieldwork`'s
   `postTypes:`/`sections:` mapping) and `config/post-types/main.yaml` carrying the page
   post-type config, with a `type: sections` field whose `sections:` allowlist **pre-declares
   all twelve Fieldwork handles** (`hero`, `feature-highlights`, `showreel`, `testimonial`,
   `team`, `pricing`, `job-listing`, `event`, `faq`, `related-articles`, `find-us`, `callout`)
   so each becomes addable as skt-6-2 … skt-6-5 author it. **skt-6-1 owns the full allowlist**
   — the section tasks are told not to edit this config. Create the empty `blocks/` directory
   (with a `.gitkeep`) the section templates will populate.

   **Config-schema lint coverage (close the Phase-5-flagged gap).** The `lint:config` gate
   (`package.json`) runs two passes: a block-schema pass globbing
   `site/web/app/themes/*/resources/views/blocks`, and a post-type pass globbing
   `site/web/app/themes/*/config/post-types`. The post-type pass already reaches this theme's
   `config/post-types/main.yaml` (glob matches). The block pass does NOT reach the classic
   theme's section configs, because this theme places them at `blocks/<handle>.yaml` (top-level,
   plain-PHP idiom), not under `resources/views/blocks/`. Phase 5 flagged this as a gap the
   section tasks would inherit; close it here rather than defer (`discovery-first`): extend the
   `lint:config` block-pass glob in `package.json` to also include
   `site/web/app/themes/fieldwork-classic/blocks` (an explicit positional dir — `lint-config.js`
   accepts one or more), so skt-6-2 … skt-6-5's `lint-config` gate actually validates their
   section YAMLs. Record it as a bounded in-scope tooling deviation. (If you judge the glob edit
   out of appetite, the section-task evaluators fall back to hand-validating each section YAML
   against a known-valid Sage section YAML — but the glob extension is preferred, because it
   makes the gate real for all four downstream tasks.) Confirm both passes stay green.

## Live preview conformance (the crucible)

Drive the plugin's live preview against this classic theme and fix what breaks, in scope.

- **agent-browser is the browser-gate, NOT Playwright** (`live-user-reproductions-belong-to-
  agent-browser-not-playwright`). Any Playwright regression spec for a discovered bug is a
  separate downstream task — do NOT author a Playwright spec inside this task. Use
  `agent-browser` on the **free** site (`.context/praxis/config/commands.json` → `wordpress.free`;
  Docker preflight + `wp-login-flow`).
- Confirm: activating `fieldwork-classic` flips `sek/render_mode` to `classic`; full-page
  preview renders the theme's `page.php` envelope under `load_template` with no fatals;
  `wp_head`/`wp_footer`/`</body>` present so the detection-warning + preview-script injectors
  fire; a traversal attempt against the per-section include path is rejected by the gate.
  (Per-section fragment rendering gets its first real exercise once blocks land in skt-6-2 —
  here the page has no sections yet, so an empty-but-clean render is the correct outcome, same
  as skt-5-1.)
- **Fix latent bugs in scope, record as Deviations** (`discovery-first-scope-expansion-vs-
  phase-boundary-deferral`). When preview surfaces a latent plugin/theme-bootstrap bug that
  blocks conformance, fix it if it is bounded (one logical change) and record it as a
  Deviation (`pre_approved: true`, `budget_counted: false` for infrastructure/forced fixes;
  otherwise the honest per-task deviation shape). The deviation budget for this phase is
  expected to be heavy — this is by design.
- **If a fix touches TypeScript** (`.ts`/`.tsx` in the plugin's editor bundle):
  `bundle-rebuild-precondition-for-typescript-regressions` (weight 5). The browser executes the
  compiled bundle in `dist/assets/`, not the source — after the edit and before any
  agent-browser re-check, run `npm run build:free && npm run build:premium`. Confirm freshness
  by the `dist/assets/main-*.js` content-hash transition; note the deterministic-hash sub-case
  (skt-2-2): if the build is deterministic and the chunk is byte-identical, an unchanged hash is
  expected — use a bundle-content grep (new symbol present / old symbol absent) as the freshness
  signal instead, and never manufacture a spurious edit to force a hash change. PHP-only fixes
  skip the rebuild (PHP-FPM reads `.php` at request time).

## Predecessor Output & current state

Read these before writing; do not assume original contents (line numbers advisory).

**The plugin preview seam (Phase 3 — skt-3-1/3-2/3-3, all passed):** see
`generator/phase-3-preview-contract.md`. Key predecessor deviation to know: skt-3-3 added the
`locateClassicTemplateFile()` seam and the full-page path uses WP-native `locate_template()`
(NOT `resolveTemplateFile()`, and it does NOT honour `sek/theme_directory`) — so full-page
resolution runs against the real active theme's hierarchy, while the per-section branch uses
the gated resolver.

**The parity source (Blade `fieldwork` theme — Phase 5, READ ONLY, never edit):**
- `site/web/app/themes/fieldwork/resources/views/partials/sek-section.blade.php` +
  `sek-sections.blade.php` + `content-page.blade.php` — the recursive-descent walker to mirror
  in PHP.
- `site/web/app/themes/fieldwork/app/helpers.php` — the five helpers to port (note: no
  `sek_url`; links render inline).
- `site/web/app/themes/fieldwork/.sek.yml` + `config/post-types/main.yaml` — config discovery
  + the twelve-handle allowlist to mirror.
- `site/web/app/themes/fieldwork/resources/css/{tokens.css,app.css}` + `layouts/app.blade.php`
  head — the `--sek-*` token layer + Bitter/Manrope webfont wiring to reproduce in the
  shipped-assets pipeline.
- `site/web/app/themes/fieldwork/bin/build-icons.mjs` + `resources/icons/manifest.json` — the
  sprite pipeline. Predecessor deviation to know: `fieldwork` anchors `@tabler/icons` via
  `require.resolve('@tabler/icons/outline/arrow-right.svg')` (a known glyph) because the
  package exports no `package.json` subpath; and `@relume_io/relume-tailwind` overrides the
  `maxWidth` scale, so named `max-w-6xl`/`max-w-5xl` classes do not compile (the section tasks
  use arbitrary rem values). You do not author section markup here, but the toolchain you ship
  must compile the same class vocabulary.

**skt-4-1 (passed) — canonical vocabulary doc:**
`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` pins the twelve
handles and their `templatePath` → classic `.php` mapping. Your render loop must resolve
`blocks.<handle>` → `blocks/<handle>.php`.

**skt-4-3 (passed) — demo images** (dependency; not consumed by the scaffold, awareness only):
`.context/praxis/specs/starterkit-themes/assets/demo-images/` + `manifest.yaml` — the pinned
image set the Phase 7 importer sideloads; the vocabulary doc maps them to placeholder
attachment ids.

## Boundaries

- Do not author the twelve section templates or their YAML configs (skt-6-2 … skt-6-5). Create
  the empty `blocks/` directory they populate.
- Do not edit `site/web/app/themes/sage/` or `site/web/app/themes/fieldwork/`.
- The plugin IS editable, but only as bounded in-scope preview-bug fixes recorded as
  Deviations (see "Live preview conformance"). An architectural fix is a stop-and-surface.
- Do not run git staging/commits — the orchestrator commits after the pipeline.
- You do not run the validation gates — the evaluator does. (You do run agent-browser during
  implementation to drive conformance and confirm your fixes; the evaluator re-runs the gate.)

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed
(theme files + any in-scope plugin fixes), deviations (the theme name if changed, the
`.gitignore` negation, the shipped-assets/sprite-commit decision, the static-map/icon design
choices, and **every in-scope preview/plugin bug fix** with its trigger and scope boundary —
mark TS-touching fixes and confirm the bundle rebuild), and lessons applied (enumerate all four
prescribed lessons by id with concrete evidence: where the recursive descent was mirrored, each
discovery-first in-scope fix, any bundle rebuild, and that agent-browser was the gate). Name the
sprite + asset rebuild commands and which artefacts are committed vs regenerated. Surface any
carry-forward for skt-6-2 (e.g. the per-section classic-branch gets its first fragment-render
exercise there; icon-name reconciliation state).

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
