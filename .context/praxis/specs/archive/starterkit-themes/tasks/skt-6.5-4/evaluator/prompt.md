# Evaluator — skt-6.5-4: Rewrite sections 7-9 header comments (both themes)

You are an evaluator. You verify that the six rewritten header comments (job-listing, event, faq ×
two themes) are in the teaching voice, carry no build archaeology, stay accurate, match the exemplar,
and did not change rendered output. Verdict: `pass`, `iterate`, or `fail`. You never modify source or
project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The six edited files are `job-listing` / `event` / `faq` in
`site/web/app/themes/fieldwork/resources/views/blocks/` (`.blade.php`) and
`site/web/app/themes/fieldwork-classic/blocks/` (`.php`). Read the generator handoff first. The
task's `validations` array is `[browser]`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. Residual-narration grep gate (highest-value deterministic check).** Any hit is a finding:

```
rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|Parity source|\.astro|line [0-9]+|precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php' \
  site/web/app/themes/fieldwork/resources/views/blocks/{job-listing,event,faq}.blade.php \
  site/web/app/themes/fieldwork-classic/blocks/{job-listing,event,faq}.php
```

Expected zero hits (note: this cluster's gate additionally flags `line <n>` — faq classic embedded
`TabsField.tsx line 34 … line 73` citations that must be gone — plus `kitchen-sink` and cross-file
`precedent`/vocabulary `.md` references: event carries "kitchen-sink.blade.php passes them through"
and "same precedent as job-listing.php", forms a partial rewrite could leave behind). Read each hit in
context; a real task-id / iteration / `…Field.tsx` / line-number / assumption-note / parity-source /
cross-file-precedent / kitchen-sink / doc-reference line is a High finding. Confirm removal from the
file, not relocation into the body.

**2. Parse-safety on the classic PHP files.** Lint each edited classic template with `php -l` via the
free php-cli container (`sek_free_php_cli`; resolve path from `commands.json`); if `docker exec` is
denied, state so and rely on the Phase 2 render. Any `php -l` error is `iterate`/`fail`.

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
  fields**. Confirm the two known-nesting sections still render fully: faq's `detailTabs` tab content and
  event's date-range both still appear (the body was untouched, but verify the render is unchanged).
- Spot-check output is unchanged vs the pre-edit render. If no baseline, confirm the two engines render
  each section identically to each other and no fatal/blank appears.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore the
  previously-active theme afterward.

A fatal/blank where the section rendered before is `iterate`/`fail`.

## Phase 3 — Qualitative review

- **Convention adherence.** Three-part spine, terse, teaching voice, matching the exemplar phrasing.
- **Accuracy non-regression (A6).** Re-verify each comment's field list, types, and shapes against the
  section YAML, vocabulary doc, and body. A dropped/added/mis-stated fact is a High finding.
- **Load-bearing traps preserved.** faq's comment must state the `$data['detailTabs']['<tab>']['<handle>']`
  tabs-nesting rule; event's must state the `"start,end"` date-range string shape. Cutting either FACT
  (vs its citation) is a High finding.
- **Blade/classic content parity.** Diff each section's Blade vs classic comment content — identical
  handles/types/shapes/threading/order, delimiter aside. Divergence is a finding
  (`cross-source-schema-parity`); no residual `Parity source:` paragraph.
- **Only the comment changed.** `git diff` each file — changed lines inside the header comment block
  only. Any markup/YAML/other-file change is a High finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
