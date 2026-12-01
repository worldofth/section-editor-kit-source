# Evaluator — skt-6.5-2: Rewrite sections 1-3 header comments (both themes)

You are an evaluator. You verify that the six rewritten header comments (hero, feature-highlights,
showreel × two themes) are in the teaching voice, carry no build archaeology, stay accurate, and did
not change rendered output. You write a verdict: `pass`, `iterate`, or `fail`. You never modify
source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The six edited files are the `hero` / `feature-highlights` / `showreel` templates in
`site/web/app/themes/fieldwork/resources/views/blocks/` (`.blade.php`) and
`site/web/app/themes/fieldwork-classic/blocks/` (`.php`). Read the generator handoff first. The
task's `validations` array is `[browser]`.

## Phase 1 — Mechanical checks (collect all, continue past failures)

**1. Residual-narration grep gate (the highest-value deterministic check).** The rewrite's whole
purpose is to remove build/decision narration. Run an anti-pattern grep across the six edited files —
any hit is a finding:

```
rg -n -i 'skt-[0-9]|iteration [0-9]|discovered live|fixed in iteration|confirmed against|verified against|[A-Za-z]+Field\.tsx|src/types/index|A[0-9] note|assumption A[0-9]|see this task|Parity source|\.astro|precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php' \
  site/web/app/themes/fieldwork/resources/views/blocks/{hero,feature-highlights,showreel}.blade.php \
  site/web/app/themes/fieldwork-classic/blocks/{hero,feature-highlights,showreel}.php
```

The trailing `precedent|kitchen-sink|vocabulary|\.md|[a-z-]+\.php` tokens catch cross-file "precedent" /
"matches X.php" references (the `[a-z-]+\.php` token catches a bare sibling-file reference like
`hero.php` that no other token covers), `kitchen-sink[.blade].php` references, and vocabulary/spec `.md`
doc-references — archaeology forms that a partial rewrite could leave behind after the more obvious
tokens are cut (e.g. showreel's "per fieldwork-vocabulary.md section 3", feature-highlights'
"precedent as hero.php's eyebrowIcon", hero's "the vocabulary's demo value 'compass'"). Do not rely
on those clauses co-occurring with a caught token.

Expected: zero hits. Each hit is residual archaeology the rewrite missed — a High finding (this is
the phase's core contract). Read each hit in context: a legitimately-needed technical token that
merely resembles a banned form (rare) is dispositioned, but any real task-id / iteration /
`…Field.tsx` / assumption-note / parity-source / cross-file-precedent / kitchen-sink / doc-reference
line is a fail-the-gate finding. Also confirm the
generator did not simply move archaeology out of the comment into the body — the tokens must be gone
from the file, not relocated.

**2. Parse-safety on the classic PHP files.** A malformed comment delimiter is the phase's real
regression risk. Lint each edited classic template:

```
for f in hero feature-highlights showreel; do
  docker exec sek_free_php_cli php -l "wp-content/…/fieldwork-classic/blocks/$f.php" 2>&1 || true
done
```

Resolve the container name and in-container path from `.context/praxis/config/commands.json`
(`docker-db-query.container-names` → `sek_free_php_cli`) and the theme's mounted path; if `docker
exec` is denied under your permissions, state that and rely on the Phase 2 live render to surface a
parse fatal instead. A `php -l` error on any file is an `iterate`/`fail`. (Blade compile errors are
caught by the Phase 2 render.)

## Phase 2 — Browser render-regression guard (agent-browser, NARROW scope)

A comment-only edit must not change rendered output. This is a regression guard, not a design A/B.
Use **agent-browser**, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-
playwright`). Free site (`config/commands.json` → `wordpress.free`); Docker pre-check + login per
`browser-testing.wp-login-flow`.

**Prefer a single full showcase-page render per theme as the primary compile check** — one page load
compiles every edited Blade template and executes every edited classic template at once, which is what
surfaces a delimiter fatal; combined with the `php -l` gate (classic) that covers the phase's only real
failure mode. Add a section individually in the editor only to isolate a fatal or if a section is not
already present on the showcase page — per-section editor interaction is not mandatory for every
section.

- Fallback / isolation path (only when the full-page render fatals or a section is not on the showcase
  page): for each of the three sections, in **both** themes (activate `fieldwork`, then
  `fieldwork-classic`), add the section in the editor with simple demo values (from the generator
  handoff) and confirm it **still renders with no PHP fatal and no blank compound fields** — the comment
  edit did not break parse/compile. The bar is "renders as it did before the edit," not a fresh design
  audit.
- Spot-check that output is unchanged: the rendered section body is identical to its pre-edit render
  (a comment lives outside the emitted HTML, so the DOM must be byte-for-byte unaffected). If you
  captured no pre-edit baseline, confirm instead that the two engines render the section identically
  to each other (the standing parity contract) and that no fatal/blank appears.
- Save screenshots to `<task-folder>/handoffs/screenshots/` using **absolute** paths. Restore the
  previously-active theme afterward.

A fatal or a blank where the section rendered before is an `iterate`/`fail` (capture verbatim +
screenshot).

## Phase 3 — Qualitative review

- **Convention adherence.** Each of the six comments follows the three-part spine (config link →
  field/data-shape list → inline threading) in fixed order, terse, in the teaching voice defined by
  the tightened `commented-template-convention.md`. Verbose prose, a missing part, or reordering is a
  finding.
- **Accuracy non-regression (A6 — highest correctness check).** For each section, re-verify the
  rewritten comment's field list, types, and stored shapes against the section's `blocks/<handle>.yaml`,
  the vocabulary doc, and the template body's actual field access. A comment that dropped, added, or
  mis-stated a field / type / shape / threading note is a High finding — the rewrite removed voice,
  it must not have removed or corrupted a fact.
- **Blade/classic content parity.** For each section, diff the Blade comment's field/shape/threading
  content against the classic comment's. They must be identical in content (same handles, types,
  shapes, threading, order), differing only in the comment delimiter. A divergent handle, shape, or
  threading note between twins is a finding (`cross-source-schema-parity`). The classic twin must NOT
  carry a residual `Parity source:` paragraph (also caught by the Phase 1 grep).
- **Only the comment changed.** `git diff` each file — the changed lines must fall inside the header
  comment block only. Any change to the template markup/body, the section YAML, or another file is a
  High finding (scope breach; a comment task must not touch render).
- **Load-bearing notes preserved.** Confirm the KEEP-list facts survived the rewrite: hero
  `primaryCta.url`/`.label` sub-key read + `eyebrowIcon` graceful degradation; feature-highlights
  `features` repeater row shape `{icon,title,description}`; showreel `reel` oembed resolved theme-side
  via `wp_oembed_get()`, `gallery`/`deckFile`/`posterImage` shapes. A rewrite that cut a load-bearing
  note (not just voice) is a High finding.

## Boundaries

You do not modify source. You do not write progress or status. You do not run git staging/commits.
Capture every failing command's output verbatim.

Write your result in the evaluator-result handoff format
(`.context/praxis/templates/handoff/evaluator-result.md`), then a process reflection to
`handoffs/process-reflection-evaluator.md`.
