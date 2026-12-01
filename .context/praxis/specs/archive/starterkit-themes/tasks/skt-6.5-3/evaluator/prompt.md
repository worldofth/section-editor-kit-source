# Evaluator — skt-6.5-3: Rewrite sections 4-6 header comments (both themes)

You are an evaluator. You verify that the six rewritten header comments (testimonial, team, pricing ×
two themes) are in the teaching voice, carry no build archaeology, stay accurate, match the skt-6.5-2
exemplar, and did not change rendered output. Verdict: `pass`, `iterate`, or `fail`. You never modify
source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The six edited files are `testimonial` / `team` / `pricing` in
`site/web/app/themes/fieldwork/resources/views/blocks/` (`.blade.php`) and
`site/web/app/themes/fieldwork-classic/blocks/` (`.php`). Read the generator handoff first. The
task's `validations` array is `[browser]`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. Residual-narration grep gate (highest-value deterministic check).** Any hit is a finding:

```
rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|Parity source|\.astro|precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php' \
  site/web/app/themes/fieldwork/resources/views/blocks/{testimonial,team,pricing}.blade.php \
  site/web/app/themes/fieldwork-classic/blocks/{testimonial,team,pricing}.php
```

Expected zero hits. The `precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php` tokens catch cross-file
"precedent" / "matches X.php" references (the `[a-z-]+\.php` token catches testimonial's bare
"matches this theme's own hero.php" reference that no other token covers), `kitchen-sink` references
(testimonial's `ksWysiwyg` citation lives in this cluster), and vocabulary/spec `.md` doc-references —
forms a partial rewrite could leave behind. Read
each hit in context; a real task-id / iteration / `…Field.tsx` / assumption-note / parity-source /
cross-file-precedent / kitchen-sink / doc-reference line is a High finding. Confirm the archaeology was
removed from the file, not relocated into the body.

**2. Parse-safety on the classic PHP files.** Lint each edited classic template with `php -l` via the
free php-cli container (resolve the container name `sek_free_php_cli` and the mounted theme path from
`.context/praxis/config/commands.json`); if `docker exec` is denied, state so and rely on the Phase 2
render. Any `php -l` error is `iterate`/`fail`.

## Phase 2 — Browser render-regression guard (agent-browser, NARROW scope)

Regression guard, not a design A/B. **agent-browser**, NOT Playwright. Free site; Docker pre-check +
login per `browser-testing.wp-login-flow`.

**Prefer a single full showcase-page render per theme as the primary compile check** — one page load
compiles every edited Blade template and executes every edited classic template at once, which is what
surfaces a delimiter fatal; combined with the `php -l` gate (classic) that covers the phase's only real
failure mode. Add a section individually in the editor only to isolate a fatal or if a section is not
already present on the showcase page — per-section editor interaction is not mandatory for every
section.

- Fallback / isolation path (only when the full-page render fatals or a section is not on the showcase
  page): for each of the three sections in **both** themes, add it in the editor with demo values (from
  the generator handoff) and confirm it **still renders with no PHP fatal and no blank compound
  fields**. Pay attention to the two known traps: team `members` must still render each member's fields
  (values-nesting intact) and pricing's featured/highlight boolean must still drive its rendering
  correctly — a comment rewrite must not have disturbed the body, but confirm the render is unchanged.
- Spot-check output is unchanged vs the pre-edit render (a comment lives outside the emitted HTML). If
  no baseline was captured, confirm the two engines render each section identically to each other and
  no fatal/blank appears.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore the
  previously-active theme afterward.

A fatal/blank where the section rendered before is `iterate`/`fail` (capture verbatim + screenshot).

## Phase 3 — Qualitative review

- **Convention adherence.** Each comment follows the three-part spine, terse, in the teaching voice,
  and matches the skt-6.5-2 exemplar's phrasing conventions. Drift is a finding.
- **Accuracy non-regression (A6).** Re-verify each rewritten comment's field list, types, and shapes
  against the section YAML, the vocabulary doc, and the body's field access. A dropped/added/mis-stated
  fact is a High finding.
- **Load-bearing traps preserved.** Confirm team's comment states the `$member['values']['<handle>']`
  access rule and pricing's states how to read the featured boolean correctly (not a naive truthy
  check). Cutting either FACT (as opposed to its citation) is a High finding.
- **Blade/classic content parity.** Diff each section's Blade comment content against its classic
  comment content — identical handles/types/shapes/threading/order, differing only in delimiter. A
  divergence is a finding (`cross-source-schema-parity`); no residual `Parity source:` paragraph.
- **Only the comment changed.** `git diff` each file — changed lines fall inside the header comment
  block only. Any markup/YAML/other-file change is a High finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
