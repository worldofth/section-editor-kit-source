# Task Creation Result — rsh-5-2

## Task overview

- **ID**: rsh-5-2
- **Title**: Starter-kit template escaping sweep (esc_url hrefs, hex-validate color-in-style) across starterkit/-classic/sage
- **Phase**: 5 (CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene)
- **What it accomplishes**: An exhaustive output-escaping sweep across the three shippable starter-kit themes, bringing attribute-context output up to WordPress escaping standard — `esc_url()` on url-field values reaching `href`/`src` (closing the `javascript:` scheme gap), `sanitize_hex_color()` on color-field values in inline `style` — while leaving the deliberate raw `sek_text` content sinks untouched (annotated as save-sanitizer-backstopped). Pedagogy backstopped by the Phase 2 save sanitizer (rsh-2-2, the real security boundary). Depends on rsh-5-1. Server/template-only (A5).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, **adapted** to Mode-B (empty `context[]` + annotated runtime-read list). The sweep spans two template dialects across three themes with distinct roots/globs; all three are named explicitly in the prompt.
- **Evaluator**: `templates/evaluator/prompt.md`, **adapted** — retained `php-test` (both suites, non-regression) and `browser` (agent-browser spot-check, prescribed); stripped `type-check`/`lint`/`build` (A5). Qualitative review tuned to cross-theme/dialect completeness, dialect-correct fixes, intact raw sinks, and @foreach shape confirmation. `{working-directory}` substituted with the literal absolute path.
- **Documentation**: `templates/documentation/deviation.md` (NOT standard) — the sweep is a completeness contract with genuine discovery latitude; the deviation variant's plan-vs-reality register and coordination-note carry-forward fit the discovered surface.

## Path-reference verification preflight (run at task-creation time — load-bearing)

The plan's file references were verified against live source, surfacing two corrections the prompt bakes in:

- **starterkit-classic is a classic-PHP theme, not Blade.** Its block templates live at `site/web/app/themes/starterkit-classic/blocks/*.php` (13 blocks), NOT `resources/views/blocks/*.blade.php`. The plan named the theme as marketplace-relevant but never enumerated its tree, and it uses a different dialect (`<?= esc_html($x) ?>` / `<?= sek_text(...) ?>`), not Blade `{{ }}` / `{!! !!}`. Sweep roots per theme: sage `resources/views/blocks/*.blade.php` (6), starterkit `resources/views/blocks/*.blade.php` (13), starterkit-classic `blocks/*.php` (13).
- **The classic theme carries an `esc_html($url)`-in-href anti-pattern** (e.g. `starterkit-classic/blocks/hero.php` renders `href="<?= esc_html($url) ?>"`). `esc_html` on a URL does NOT strip `javascript:` — the same vulnerability class as Blade's escaped `{{ }}`, via a different idiom. The plan never named it; the prompt directs the generator to catch and fix it (`esc_url`).

All plan-named Blade files were confirmed present (sage: header-5, cta-1, kitchen-sink, feature-layout-3, content-22; starterkit: hero, callout, team, related-articles, pricing, job-listing).

## Predecessor output incorporated (rsh-2-2)

The prompt carries a Predecessor Output section describing the save-time sanitizer this sweep is backstopped by: `SectionDataSanitizer` neutralizes `url`/`oembed`→`esc_url_raw`, `color`→`sanitize_hex_color`, `wysiwyg`/`textarea`→`wp_kses_post`, scalars→`sanitize_text_field`, gated to non-`unfiltered_html` users; render stays pass-through (`sek_text` at `helpers.php:~85` byte-unchanged). This frames the template `esc_url`/`sanitize_hex_color` edits correctly as defense-in-depth pedagogy AND a second layer covering admin-authored content (which bypasses the save gate), not the primary control — and it is the reason the raw `sek_text` sinks must stay raw (the save boundary already ran; re-adding kses at render re-breaks wpi-6-4).

## Validations rationale

- **`[php-test]`** — template edits could touch a block a PHPUnit render test exercises; `make test` runs both suites (lesson `premium-suite-default-test`) as a non-regression gate. Confirmed present in `commands.json`.
- **`[browser]`** — user-facing render behaviour must be verified: a `javascript:` url must not render clickable, color must render bounded, and the intentional raw sinks must still render rich content (the wpi-6-4 regression check). Via agent-browser (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`), NOT Playwright — any Playwright regression spec is carved to a downstream task.
- **No `type-check`/`lint`/`build`** — Blade/PHP templates only; zero TypeScript/JSX (A5).

## Prompt design choices

- **The completeness sweep is inventory-independent and lands in the greppable table.** The prompt mandates `rg` enumeration per sweep root reconciled row-by-row in the handoff sweep table with the pinned header verbatim (lesson `enumerate-then-reconcile-for-completeness-contracts` + `sweep-table-in-handoff`). The plan's named files are explicitly a floor; the classic-PHP tree and the `esc_html`-in-href anti-pattern are the surfaces an inventory-anchored check would miss.
- **Both dialects are made explicit with the same security goal.** The prompt teaches the Blade vs classic-PHP escaping idioms side by side and states that both `{{ }}` and `esc_html` fail to strip `javascript:`, so both fix to `esc_url`. Color-in-style fixes to `sanitize_hex_color` (matching Phase 2), not bare `esc_attr`.
- **The intentional raw sinks are protected with a bright line.** The prompt repeatedly forbids adding kses/escaping around `sek_text` (wpi-6-4), requires only a backstop-annotation comment, and forbids touching `helpers.php`. The evaluator treats kses-around-sek_text as a correctness finding and the browser check verifies rich content still renders.
- **The spec's loose `wp_kses_post` wording is pre-empted (phase-review L2 fix).** The spec's Phase 5 row and acceptance criterion mention `wp_kses_post` "at wysiwyg sites, nested `sek_text` sites" among escaping targets — wording that, read literally, contradicts the wpi-6-4 render-sink decision this task honours. The prompt now carries an explicit note that this refers to the Phase 2 **save-time** `wp_kses_post` layer (already landed in rsh-2-2), NOT a render-time kses wrap at the `sek_text` sinks, so neither the generator nor a downstream reviewer mis-reads the spec line as an instruction to kses the render sinks.
- **@foreach shapes confirmed against React components.** The prompt requires confirming loop-variable stored shapes against the source-of-truth React field component (SectionsField.tsx / ChildrenField.tsx / repeater / compound-field) before classifying a loop var safe (cef-7-4 precedent), recorded in the sweep table's "Source-of-truth checked" column.
- **Context files: none.** All theme templates and React components are read live at runtime (Mode-B); the sweep roots and dialects are named in the prompt.

## Predecessor deviations

rsh-5-1 (this task's direct dependency) is a confirmation + docs task and touches no theme template or sanitizer surface — nothing from it constrains rsh-5-2's edits. rsh-2-2 (the backstop) landed cleanly with no deviations affecting the render path (`sek_text`/`helpers.php` byte-unchanged, confirmed). The plan-vs-reality findings (classic-PHP tree un-enumerated, `esc_html`-in-href anti-pattern) are reconciliation discoveries this task is expected to surface, not predecessor deviations.

## Concerns and risks

- **Completeness is the main risk.** The value of this task is exhaustive coverage; the biggest failure mode is a sweep that stops at the Blade themes / the plan's named files and misses the classic-PHP tree. The prompt and evaluator both hard-gate on inventory-independent enumeration across all three roots and independent evaluator re-enumeration.
- **Over-escaping the intentional sinks is the correctness risk.** Wrapping a `sek_text` sink in kses re-introduces wpi-6-4. Guarded three ways: prompt bright line, evaluator correctness finding, browser rich-content render check.
- **Legitimate non-url href values.** A url field that legitimately holds a fragment/anchor (`#section`) is fine through `esc_url` (it preserves fragments), but a genuinely non-URL value in an href-like attribute could be a false-positive `fix` — the prompt asks the generator to record any such per-site judgement as a deviation with rationale.
- **A3 refinement is optional.** Phase 5 is where A3 (save-time-only sanitization acceptable for v1) bears on evidence, but this task is template-side pedagogy; the documentation prompt permits an A3 refinement only if the evidence genuinely bears on the save-time-vs-migration choice, else leaves it Pending for Phase 6. Flagged so the phase review does not expect a mandatory A3 flip here.
