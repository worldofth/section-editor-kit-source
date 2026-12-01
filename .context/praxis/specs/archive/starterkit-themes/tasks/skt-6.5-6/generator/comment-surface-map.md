# Non-section comment-surface map (both themes)

This map is the pre-computed result of the Phase 6.5 recon survey. It classifies every non-section
comment surface in the two starter-kit themes by how much build/decision narration it carries, so you
sweep the real work and do not spend cycles re-deriving the tree. **Verify each entry against the live
file before editing** (a file may have shifted since the survey) — but treat the CLEAN list as
"verify-clean, do not comment," not as "surfaces to go hunt for something to write."

All paths are relative to the repo root (`/data/projects/wp-component-editor/`).

## HEAVY — real rewrite work (one file)

- `site/web/app/themes/fieldwork-classic/inc/render.php` — the visible plain-PHP render loop. Its
  docblock narrates the build: it names `generator/phase-3-preview-contract.md`, the
  `.../skt-6-1/generator/prompt.md` path, the lesson
  `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), and "see this task's
  handoff for the explicit cross-check". **Cut all of that.** KEEP, rephrased as a teaching note, the
  genuinely load-bearing contract a developer copying the loop needs: that the loop recurses the
  config/data tree by its `sections` / `children` / `tabs` discriminators (it does not enumerate fixed
  section locations); the `__global_wrapper__` handling; the allow-path gate; and that a block is
  included with only `$data` + `$sekAttr` in scope. Those are how-to-use facts; the task-ids,
  contract-doc paths, and lesson-id/weight citation are archaeology.

## MILD — sweep-ups (stray refs inside otherwise-fine comments)

- `site/web/app/themes/fieldwork/app/helpers.php` — stray `(skt-4-2)`, `see skt-5-1 handoff's
  icon-name reconciliation note`, `skt-5-6 (find-us) is the consumer; this task only builds the
  helper`, plus a "this is a design choice among the acceptable options the spec names" paragraph on
  `sek_static_map`. Cut the task-ids and the design-choice/spec-menu narration; keep what each helper
  does and how to call it.
- `site/web/app/themes/fieldwork-classic/inc/helpers.php` — same stray refs (`skt-4-2`, `see skt-5-1's
  … note`) plus a "Plain-PHP port of the Blade fieldwork theme's app/helpers.php" parity paragraph.
  Cut the task-ids and the parity paragraph; each helper's comment stands on its own.
- `site/web/app/themes/fieldwork/resources/views/layouts/app.blade.php` — one stray build ref in the
  fonts comment: `Discovered missing during skt-5-2 (see tokens.css)`. Cut the "discovered missing
  during skt-5-2" clause; keep the fact that the fonts are loaded here.
- `site/web/app/themes/fieldwork/resources/views/partials/sek-section.blade.php` — inline contract
  comments citing the spec: `$sekAttr contract (spec Data Models)`, `spec A5`. The `$sekAttr` contract
  itself is LOAD-BEARING (keep it as a teaching note — "every top-level element must print `$sekAttr`
  or live-preview fragment-swap breaks"); drop the bare `spec A5` / `spec Data Models` cross-reference
  tokens (a copying developer has no praxis spec to open).
- `site/web/app/themes/fieldwork-classic/functions.php` — mostly ordinary bootstrap doc; one spec ref:
  `The render-mode flip (phase-3-preview-contract.md §1)`. Cut the contract-doc path; keep the fact
  that the theme registers the classic render mode.
- `site/web/app/themes/fieldwork-classic/header.php` — cites `PreviewController::renderClassicTemplate()`,
  `phase-3-preview-contract.md §3`. Keep the fact that the envelope is split for the preview buffer;
  cut the contract-doc path (the class-name reference is a judgment call — keep it only if it helps a
  copying developer understand why header/footer are split, phrased as a teaching note, not a build
  citation).
- `site/web/app/themes/fieldwork-classic/footer.php` — explains the literal `</body>` anchor for the
  plugin's `injectDetectionWarnings()`. This is **LOAD-BEARING** (a copying developer who removes the
  literal `</body>` silently breaks preview injection). Keep the teaching note; drop only the
  spec/contract-doc citation tokens if present.
- `site/web/app/themes/fieldwork-classic/page.php` — cites `PreviewController`,
  `phase-3-preview-contract.md §3`; describes the preview-context data-fetch. Keep the data-fetch
  teaching note; cut the contract-doc path.

## CLEAN — verify-clean, do NOT comment (no-op is correct)

Grep confirmed zero build/decision narration on these. Confirm they are still clean; do not add
comments to them.

- All section/config YAML: `site/web/app/themes/fieldwork/.sek.yml`,
  `site/web/app/themes/fieldwork-classic/.sek.yml`, and every `blocks/*.yaml` in both themes.
- `site/web/app/themes/fieldwork/resources/views/partials/sek-sections.blade.php`
- `site/web/app/themes/fieldwork/resources/views/partials/content-page.blade.php`
- `site/web/app/themes/fieldwork/functions.php` (standard Acorn/Composer boilerplate)
- `site/web/app/themes/fieldwork-classic/index.php` (plain "main template fallback")
- Blade `resources/views/index.blade.php` / `page.blade.php` if present (no narration)

## The razor for this sweep

Non-section infra carries more genuinely load-bearing technical prose than a section comment does, so
do not blanket-cut. Apply the same test the convention doc defines: does a developer copying the theme
need this line to understand, render, or safely modify the theme? If yes, keep it (rephrased into the
teaching voice, dropping any praxis-build citation). If it only records how the kit was built (task
ids, iteration notes, contract-doc paths, lesson-id/weight citations, "discovered missing during",
cross-theme port paragraphs), cut it.
