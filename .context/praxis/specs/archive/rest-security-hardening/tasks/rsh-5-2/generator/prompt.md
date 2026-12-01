# Generator — rsh-5-2: Starter-kit template escaping sweep (three themes, two dialects)

You are a generator performing an exhaustive output-escaping sweep across the shippable starter-kit themes. This is Phase 5 ("CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene") of the `rest-security-hardening` spec. The escaping here is **pedagogy backstopped by the Phase 2 save-time sanitizer** — the save sanitizer (rsh-2-2) is the real security boundary; these template edits make the shipped themes model correct escaping so a developer copying them inherits safe patterns. Your job is to bring attribute-context output (URL `href`s, color-in-`style`) up to WordPress escaping standard across every block template, while leaving the deliberate raw content sinks (`sek_text`) untouched.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

1. `esc_url()` (Blade) / `esc_url()` in the echo (classic PHP) on every url-field value rendered into an `href` / `src` attribute — closing the `javascript:` scheme gap that neither Blade's escaped `{{ }}` nor the classic theme's `esc_html()` neutralizes.
2. `sanitize_hex_color()` (or a hex-validated value) on every color-field value rendered into an inline `style` attribute — matching the Phase 2 sanitizer's color handling; prefer this over bare `esc_attr` where the field is a color picker.
3. A brief inline comment at each raw `sek_text` sink noting it is deliberately unescaped and save-sanitizer-backstopped, so the pedagogy is explicit — but NO escaping/kses added there.
4. A complete reconciliation sweep table in the generator-result handoff (one row per candidate site across all three themes), plus an agent-browser spot-check.

You do NOT touch any React/TypeScript (A5), any PHP outside the theme templates, the save sanitizer, or the `sek_text` helper itself.

## The sweep surface — THREE themes, TWO dialects (read this carefully; the plan is incomplete here)

The plan enumerated specific sites only in the two Blade themes and named the classic theme without enumerating it. The actual surface, verified at task-creation time:

- **sage** (Blade) — sweep root `site/web/app/themes/sage/resources/views/blocks/*.blade.php` (6 blocks). Blade dialect: escaped output `{{ $x }}`, raw output `{!! sek_text(...) !!}`.
- **starterkit** (Blade) — sweep root `site/web/app/themes/starterkit/resources/views/blocks/*.blade.php` (13 blocks). Same Blade dialect.
- **starterkit-classic** (classic PHP) — sweep root `site/web/app/themes/starterkit-classic/blocks/*.php` (13 blocks). **Classic-PHP dialect, NOT Blade**: escaped output `<?= esc_html($x) ?>` / `<?= esc_attr($x) ?>`, raw output `<?= sek_text(...) ?>`. Its block templates live in `blocks/`, not `resources/views/blocks/`, and end in `.php`, not `.blade.php`.

`sage` is the dev/test theme; `starterkit` + `starterkit-classic` are the marketplace-relevant pair (a Sage/Blade variant and a classic-PHP variant of the same starter kit). Fix all three for consistency. Ignore `twentytwentyfive` (stock WordPress, not ours).

### The two dialects have the SAME `javascript:`-in-href gap via different idioms

- **Blade**: `href="{{ $data['primaryCta']['url'] ?? '#' }}"`. The `{{ }}` runs `esc_html`-equivalent escaping — it blocks `<>&"'` but does NOT strip the `javascript:` (or `data:`) URL scheme. A stored `javascript:alert(1)` renders as a clickable script href. **Fix**: `href="{{ esc_url($data['primaryCta']['url'] ?? '#') }}"`.
- **Classic PHP**: `href="<?= esc_html($data['primaryCta']['url'] ?? '#') ?>"`. `esc_html` on a URL is the SAME anti-pattern — it entity-encodes but does not strip `javascript:`. This is a genuine escaping bug the plan never named; catch it wherever a url value reaches an `href`/`src`. **Fix**: `href="<?= esc_url($data['primaryCta']['url'] ?? '#') ?>"`.

For color-in-`style` (both dialects): a color-field value interpolated into an inline `style` attribute must be hex-validated. Blade: `style="color: {{ sanitize_hex_color($data['accent'] ?? '') }}"` (or an `esc_attr` fallback if the value is legitimately not a bare hex). Classic: `<?= sanitize_hex_color($data['accent'] ?? '') ?>`. `esc_attr` alone prevents attribute-breakout but not all CSS-value abuse; prefer `sanitize_hex_color` where the field is a color picker, matching the Phase 2 sanitizer.

### The raw `sek_text` sinks are INTENTIONAL — do NOT escape them

`{!! sek_text(...) !!}` (Blade) and `<?= sek_text(...) ?>` (classic) are deliberate raw content sinks. `sek_text` runs `do_shortcode` and returns rich content that must render (CF7 forms, wysiwyg HTML). Wrapping them in `wp_kses_post`/`esc_html` re-introduces the `wpi-6-4` bug (kses strips `<form>`/`<input>`, breaking CF7 and all shortcodes). These are backstopped at save time by the Phase 2 sanitizer (see Predecessor Output). Leave them raw; add only a brief inline comment marking each as save-sanitizer-backstopped so the pedagogy is explicit. Do NOT touch `site/web/app/plugins/section-editor-kit/includes/helpers.php` `sek_text()` (line ~85) — it is byte-frozen and pinned by `test_wce_text_preserves_form_elements`.

**A note on the spec's wording**: the spec's Phase 5 row and acceptance criterion mention `wp_kses_post` "at wysiwyg sites, nested `sek_text` sites" among the escaping targets. That refers to the **Phase 2 save-time** `wp_kses_post` layer (`SectionDataSanitizer`, already landed in rsh-2-2), NOT a render-time kses wrap at these `sek_text` sinks. Do not read that spec line as an instruction to kses the render sinks — doing so is exactly the `wpi-6-4` regression. The render sweep touches attribute contexts (`href`/`src`/`style`) only; the wysiwyg/`sek_text` content path stays raw at render because its kses happened at save.

## Predecessor Output — the save-time sanitizer this sweep is backstopped by (rsh-2-2, passed)

rsh-2-2 wired `SEK\SectionDataSanitizer` into every `_sek_data`/`section_data` write callsite, gated to users lacking `unfiltered_html`. What it neutralizes at save (so the template escaping is defense-in-depth pedagogy, not the sole boundary):

- `url`, `oembed` → `esc_url_raw` (kills `javascript:`/`data:` schemes at save)
- `color` → `sanitize_hex_color`
- `wysiwyg`, `textarea` → `wp_kses_post` (strips `<script>`, keeps safe rich HTML)
- `text` and other scalars → `sanitize_text_field`
- Render stays a pure pass-through: `sek_text` at `helpers.php:~85` is byte-unchanged (no render-time kses) — this is the deliberate render-time decision. Your sweep must preserve that: escaping goes in attribute contexts, never around `sek_text`.

Because the save sanitizer already strips `javascript:` from url fields for non-admin authors, the template `esc_url` is a second layer (and it also covers admin-authored content, which bypasses the save gate). Frame the sweep this way in the handoff: the `esc_url`/`sanitize_hex_color` edits are correct-by-standard pedagogy AND a defense-in-depth second layer, not the primary control.

## Step 1 — Enumerate independently, then reconcile (the completeness contract)

This is an exhaustive-coverage sweep, so completeness cannot be certified by working the plan's named-file list — that list is a floor whose gaps are invisible to an inventory-anchored check (lesson `enumerate-then-reconcile-for-completeness-contracts`, weight 3). Run an inventory-INDEPENDENT enumeration per theme and reconcile every match:

- For each of the three sweep roots above, run `rg -n 'sek_text|href=|src=|style=' <root>` (use the Grep tool or `rg`; `grep` is aliased to `rp` and will fail — glob with `-g`, e.g. `rg -n 'href=' -g '*.blade.php' site/web/app/themes/sage/resources/views/blocks/`). Also sweep for `esc_html(` inside `href`/`src` attributes in the classic theme (the anti-pattern above).
- Reconcile EVERY match to exactly one disposition. Do not sample; do not stop at the plan's named files.

Emit the reconciliation in the handoff using this **exact** table header (pinned verbatim — do not paraphrase the column names; cross-task parity audits read by structure):

```
| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |
```

Disposition classes for the Decision column: `fix` (attribute-context escaping added), `intentional-backstopped` (raw `sek_text` sink left raw + commented), `n/a` (not a user-controlled value / static markup), `exempt` (e.g. a `#` fallback literal, a docblock reference). Every enumerated match gets a row; a match present in the enumeration but absent from the table is an unfinished deliverable.

**Confirm `@foreach` / loop-variable shapes against the source-of-truth React field component before classifying a loop var as safe** (lesson `sweep-table-in-handoff` refinement). A Blade/PHP `@foreach ($data['articles'] as $article)` over a repeater or a `sections`/`children` value is NOT safe to assume is an array of strings — the stored shape is often `[{id, handle, templatePath, values, order}]`. Read the relevant React field component (`src/components/fields/SectionsField.tsx`, `ChildrenField.tsx`, the repeater field component, or the compound-field component for `link`/`post-object`) to confirm the stored shape, and record which component you checked in the "Source-of-truth checked" column. Blade/PHP static analysis alone is insufficient (cef-7-4 crashed a verification pass on exactly this miss).

## Step 2 — Apply the fixes

Work theme-by-theme, dialect-correct:

- **Blade themes (sage, starterkit)**: wrap url-in-href/src with `esc_url(...)` inside the `{{ }}`; hex-validate color-in-style with `sanitize_hex_color(...)`. Leave `{!! sek_text(...) !!}` raw; add a one-line Blade comment `{{-- raw: save-sanitizer-backstopped (SectionDataSanitizer); do not kses — wpi-6-4 --}}` (or similar concise wording) at each such sink, or a single per-file note if a file has many.
- **Classic-PHP theme (starterkit-classic)**: replace `esc_html($url)` with `esc_url($url)` in href/src echoes; hex-validate color-in-style with `sanitize_hex_color(...)`. Leave `<?= sek_text(...) ?>` raw; add a one-line PHP comment marking it save-sanitizer-backstopped.

Keep edits surgical — only the attribute-context escaping and the backstop comments. Do not restructure templates, rename variables, or change markup/classes. This is a cross-cutting escaping change; apply it uniformly to every reconciled `fix` site in the same pass (do not leave siblings un-fixed).

## Step 3 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` and note it. If you brought the stacks up, `make down` afterward (but keep the stack up for the browser spot-check — sequence: `make test`, then browser, then `make down`).
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json`; do not hardcode). Both free and premium suites must be green (lesson `premium-suite-default-test`); no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5). This is a non-regression gate — a theme block that a PHPUnit render test exercises must still render. If any test fails, even one classified pre-existing, fix it in scope or escalate as a blocker.
- **agent-browser spot-check** (`browser` validation; lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4 — agent-browser, NOT Playwright; carve any Playwright regression spec to a downstream task). On the docker site, verify a representative set (at minimum one Blade block and one classic-PHP block):
  - A `javascript:` URL stored in a url field does NOT produce a clickable script href in the rendered page (the `esc_url` neutralizes it — inspect the rendered `href`).
  - A stored color renders as a bounded, valid style value (no attribute breakout, no arbitrary CSS injection).
  - A raw wysiwyg / `sek_text` site still renders legitimate rich content (and a shortcode/CF7 form still materializes) — proving you did NOT over-escape the intentional sinks.
  - Follow `browser-testing.wp-login-flow` and the agent-browser patterns from `.context/praxis/config/commands.json` (quote query-string admin URLs; screenshots need `--full <absolute-path>`). Seed stored `_sek_data` per the `classic-theme-testing.sek-data-manual-seed` guidance (full `{id, handle, templatePath, values}` envelope, plain JSON string, `content_tab` tab key). Close the agent-browser session (`agent-browser close`) before finishing.
  - PHP/theme changes need NO plugin bundle rebuild (PHP-FPM reads source at request time). If the theme has its OWN Vite build and you changed a theme JS/CSS source (you should NOT — this task is template-only), that would need the theme build; template `.blade.php`/`.php` edits do not.
- Confirm with `git diff --name-only` that zero `.ts`/`.tsx` files are in your diff (A5) and that only theme template files (+ the handoff) changed.

## Boundaries — what you do and do not do

- You DO: add `esc_url`/`sanitize_hex_color` to attribute-context outputs across all three themes (both dialects); annotate the intentional raw `sek_text` sinks; produce the full reconciliation sweep table; run the agent-browser spot-check.
- You do NOT: add kses/escaping around any `sek_text` sink (wpi-6-4); touch `helpers.php`; touch the save sanitizer or any plugin PHP; touch React/TypeScript (A5); author a Playwright spec (agent-browser only for this task); restructure templates; run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths), grouped by theme.
- The **full reconciliation sweep table** (pinned header) covering all three themes and both dialects — this is the load-bearing completeness deliverable. State explicitly that the enumeration was inventory-independent and name what it surfaced beyond the plan's Blade-only list (expect: the entire starterkit-classic PHP tree, and the `esc_html($url)`-in-href anti-pattern).
- Confirmation the raw `sek_text` sinks were left raw and annotated (not escaped) — quote one before/after showing the sink unchanged + the added comment.
- The **agent-browser spot-check** result: the `javascript:` url neutralized, color bounded, and rich `sek_text` content still rendering (with a screenshot path or the inspected rendered `href`).
- Confirmation of the final `make test` counts across both suites.
- **Deviations** — record any site where the fix departed from the simple `esc_url`/`sanitize_hex_color` pattern (e.g. a url that is legitimately a fragment/anchor and must NOT be `esc_url`'d, or a `@foreach` whose confirmed shape changed your disposition). The discovery of the un-enumerated classic-PHP tree and the `esc_html`-in-href anti-pattern is expected reconciliation work, not a deviation you introduced — but note it as a plan-vs-reality finding for the phase review.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
