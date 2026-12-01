# Evaluator — skt-6.5-6: Sweep the non-section comment surfaces (both themes)

You are an evaluator. You verify that the non-section comment surfaces (render loop, helpers, functions,
envelope, config YAML) in both themes are in the teaching voice, carry no build archaeology, kept their
load-bearing technical contracts, and did not change theme behaviour. Verdict: `pass`, `iterate`, or
`fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff and the surface map (`.../tasks/skt-6.5-6/generator/comment-surface-map.md`)
first. The task's `validations` array is `[browser]`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. Residual-narration grep gate (highest-value deterministic check).** Extended with this task's
infra archaeology forms. Run across every non-section theme file the generator edited (and, as a
backstop, the whole non-`blocks` theme tree):

```
rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|discovered missing|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|phase-3-preview-contract|contract\.md|weight [0-9]|reconciliations-recursive-descent|Plain-PHP port|Parity source|\.astro|precedent|kitchen-sink|vocabulary|\.md' \
  site/web/app/themes/fieldwork/app site/web/app/themes/fieldwork/functions.php \
  site/web/app/themes/fieldwork/resources/views/layouts site/web/app/themes/fieldwork/resources/views/partials \
  site/web/app/themes/fieldwork-classic/inc site/web/app/themes/fieldwork-classic/functions.php \
  site/web/app/themes/fieldwork-classic/header.php site/web/app/themes/fieldwork-classic/footer.php \
  site/web/app/themes/fieldwork-classic/page.php site/web/app/themes/fieldwork-classic/index.php
```

Expected zero hits. Read each hit in context — a bare `spec A5`-style token or a `weight 5` lesson
citation is a finding; a legitimately-kept technical term is not (but the forbidden forms above should
not survive). A real archaeology line is a High finding. `inc/render.php` is the heaviest target —
scrutinise it.

**2. Parse-safety on every edited classic PHP file.** Lint each with `php -l` via the free php-cli
container (`sek_free_php_cli`; resolve path from `commands.json`); if `docker exec` is denied, state so
and rely on the Phase 2 render. `render.php` especially — a broken docblock delimiter there fatals every
page. Any `php -l` error is `iterate`/`fail`.

## Phase 2 — Browser render-regression guard (agent-browser, NARROW scope)

`render.php`/helpers/envelope drive every page, so the guard is a full-page render. **agent-browser**,
NOT Playwright. Free site; Docker pre-check + login per `browser-testing.wp-login-flow`.

- Activate `fieldwork-classic` and load the showcase page: it must render a full page with no PHP fatal
  (the render loop's comment edit did not break it). Then activate `fieldwork` and confirm the same.
- Spot-check that the rendered output is unchanged vs pre-edit (a comment sweep must not alter render).
  If no baseline, confirm both themes render the showcase without fatal/blank and the section list is
  intact.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore the
  previously-active theme afterward.

A fatal/blank anywhere is `iterate`/`fail` (capture verbatim + screenshot).

## Phase 3 — Qualitative review

- **Teaching-voice adherence.** The rewritten infra comments read as teaching notes for a developer
  copying the theme, not as build records. Match the section comments' voice.
- **Load-bearing contracts preserved (the sharp check here).** Confirm these survived as teaching
  notes: `render.php`'s recursive-descent-by-discriminators contract + `__global_wrapper__` + allow-path
  gate + block-include-only-`$data`+`$sekAttr`; `sek-section.blade.php`'s "print `$sekAttr` or preview
  fragment-swap breaks"; `footer.php`'s literal `</body>` injection anchor; each helper's what-it-does /
  how-to-call. Cutting a load-bearing contract (as opposed to its praxis citation) is a High finding —
  it would leave a copying developer unable to safely modify the theme.
- **CLEAN surfaces untouched.** Confirm the map's CLEAN files (all YAML, both `.sek.yml`, Blade
  `sek-sections`/`content-page`/`index`/`page`, Blade `functions.php`, classic `index.php`) were NOT
  commented. `git diff` should show no changes to them. An invented comment on a CLEAN file is a
  finding (scope creep); a CLEAN file that actually carried narration the generator missed is also a
  finding (re-grep them to confirm).
- **Only comments changed.** `git diff` every edited file — the changed lines must be comment text
  only. Any change to executable code, a helper body, loop logic, or YAML data is a High finding.
- **Cross-theme parity.** Where surfaces mirror (the two `helpers.php`; the render-loop teaching note),
  the kept teaching content is consistent across themes, dialect aside (`cross-source-schema-parity`);
  no "port of the other theme" sentence reintroduced.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
