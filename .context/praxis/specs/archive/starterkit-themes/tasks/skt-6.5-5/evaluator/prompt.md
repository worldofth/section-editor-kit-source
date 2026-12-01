# Evaluator — skt-6.5-5: Rewrite sections 10-12 + cta header comments (both themes)

You are an evaluator. You verify that the eight rewritten header comments (related-articles, find-us,
callout, cta × two themes) are in the teaching voice, carry no build archaeology, stay accurate, match
the exemplar, and did not change rendered output. This is the heaviest cluster (callout is the
anti-example itself). Verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The eight edited files are `related-articles` / `find-us` / `callout` / `cta` in
`site/web/app/themes/fieldwork/resources/views/blocks/` (`.blade.php`) and
`site/web/app/themes/fieldwork-classic/blocks/` (`.php`). Read the generator handoff first. The
task's `validations` array is `[browser]`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. Residual-narration grep gate (highest-value deterministic check).** Extended for this cluster's
archaeology forms. Any hit is a finding:

```
rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|Parity source|\.astro|ConfigLoader|AddComponentButton|global-section|toExternalEntries|precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php' \
  site/web/app/themes/fieldwork/resources/views/blocks/{related-articles,find-us,callout,cta}.blade.php \
  site/web/app/themes/fieldwork-classic/blocks/{related-articles,find-us,callout,cta}.php
```

Expected zero hits. The bare `precedent` token supersedes the old `render.php precedent` form and also
catches related-articles' "feature-highlights.php precedent" and callout's "kitchen-sink ksSections
precedent"; `kitchen-sink`/`vocabulary`/`\.md` catch the cluster's kitchen-sink and doc references.
`callout` is the worst offender today, so pay special attention there. Read each hit in context; a real
archaeology line (task-id / iteration / `…Field.tsx` / assumption-note / parity-source /
cross-file-precedent / kitchen-sink / doc-reference / ConfigLoader-post-mortem) is a High finding. Confirm removal from the file, not
relocation into the body. (Note: `global-section` may legitimately appear once as a teaching fact if
the comment explains the block does NOT use a global-section field — read the context; a one-line
"no global-section field here" teaching note is acceptable, the multi-line A8/premium post-mortem is
not.)

**2. Parse-safety on the classic PHP files.** Lint each edited classic template with `php -l` via the
free php-cli container (`sek_free_php_cli`; resolve path from `commands.json`); if `docker exec` is
denied, state so and rely on the Phase 2 render. Any `php -l` error is `iterate`/`fail`. Give callout
extra scrutiny — its docblock sits immediately above a PHP setup block, so a botched delimiter fatals.

## Phase 2 — Browser render-regression guard (agent-browser, NARROW scope)

Regression guard, not a design A/B. **agent-browser**, NOT Playwright. Free site; Docker pre-check +
login per `browser-testing.wp-login-flow`.

**Prefer a single full showcase-page render per theme as the primary compile check** — one page load
compiles every edited Blade template and executes every edited classic template at once, which is what
surfaces a delimiter fatal; combined with the `php -l` gate (classic) that covers the phase's only real
failure mode. Add a section individually in the editor only to isolate a fatal or if a section is not
already present on the showcase page — per-section editor interaction is not mandatory for every
section. (callout's embedded-cta reachability check below still applies.)

- Fallback / isolation path (only when the full-page render fatals or a section is not on the showcase
  page): for each of the four sections in **both** themes, add it in the editor with demo values (from
  the generator handoff) and confirm it **still renders with no PHP fatal and no blank compound
  fields**.
- **callout specifically**: the embedded `cta` instance must still render, and the "Add a section" /
  "Add Call to Action" control must still be reachable (a comment rewrite must not have disturbed the
  body that drives it). find-us must still render the static-map card. related-articles must still
  render its four relational lists.
- Spot-check output is unchanged vs the pre-edit render. If no baseline, confirm the two engines render
  each section identically to each other and no fatal/blank appears.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore the
  previously-active theme afterward.

A fatal/blank where the section rendered before is `iterate`/`fail`.

## Phase 3 — Qualitative review

- **Convention adherence.** Three-part spine, terse, teaching voice, matching the exemplar. `callout`'s
  rewrite should closely match skt-6.5-1's before/after target.
- **Accuracy non-regression (A6).** Re-verify each comment's field list, types, and shapes against the
  section YAML, vocabulary doc, and body. For callout, confirm the `embeddedCta` first-instance
  `values` access rule is stated correctly. A dropped/added/mis-stated fact is a High finding.
- **Load-bearing traps preserved.** related-articles' four relational-field shapes; find-us's
  `{lat,lng,address}` + network-free `sek_static_map()` threading; callout's `$instance['values']['<handle>']`
  access rule + shortcode `sek_text()`→`do_shortcode()` note. Cutting any FACT (vs its citation) is a
  High finding.
- **Blade/classic content parity.** Diff each section's Blade vs classic comment content — identical
  handles/types/shapes/threading/order, delimiter aside. Divergence is a finding; no residual
  `Parity source:` paragraph; callout classic must not retain its extra render.php/cross-theme
  paragraph.
- **Only the comment changed.** `git diff` each file — changed lines inside the header comment block
  only; callout's first body line (`@php` / PHP setup) and everything after must be byte-unchanged.
  Any markup/YAML/other-file change is a High finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
