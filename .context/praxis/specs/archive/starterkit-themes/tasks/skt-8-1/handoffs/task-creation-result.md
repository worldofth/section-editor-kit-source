# Task Creation Result — skt-8-1

## Task overview

skt-8-1 — "Rename themes fieldwork->starterkit and fieldwork-classic->starterkit-classic (product code +
fixture + config)", phase 8. It opens the live-deployment phase by renaming the two starter-kit themes so
the download artifact name matches the product's "download starterkit" action — the "Fieldwork" pun needed
extra context to explain what you'd downloaded. The rename is a cross-cutting mechanical sweep across the two
theme directories, both `style.css` headers, the Sage `composer.json` name, every PHP/Blade text-domain call
in both themes, the `DemoImporter` service (fixture filename + `FIXTURE_PATH` + `SHOWCASE_PAGE_SLUG` and
their PHPUnit assertions), `site/.gitignore` negations, the root `package.json` `lint:config` glob, and
theme-slug references in the active spec docs. The fictional demo-company sample copy ("Fieldwork Studio",
`fieldwork.studio`, the "Fieldwork" page title) stays as realistic filler — it is the demo company, not the
product. skt-8-2 and skt-8-3 then stand the renamed themes up live, so this task must leave a byte-consistent
rename with both PHPUnit suites and `lint:config` green.

## Template catalogue patterns referenced

Base `templates/base/standard-pipeline.yaml`. The generator prompt COMBINES `templates/generator/general.md`
(the structural backbone) with `templates/generator/mechanical-sweep.md` (the sweep contract). general.md is
the backbone rather than mechanical-sweep alone because the rename touches SOURCE code (PHP text-domain args,
PHPUnit tests, the importer constants) and runs a real validation gate — mechanical-sweep explicitly excludes
source-touching sweeps ("for sweeps that touch source code ... use refactor.md/coordinated-fix.md") and its
markdown-only framing does not carry the both-suites-green discipline this task needs. From mechanical-sweep
the prompt inherits the load-bearing sweep CONTRACT: a frozen rename catalogue, per-file/full-tree
zero-residual grep, and explicit confounder handling. general.md's own "Content-rewrite over an enumerable
key-space (per-key enumeration + reconcile table is the exit criterion)" and "Cross-cutting ... grep-first
discipline" sections carry the rest, so the enumerate-then-reconcile exit criterion sits naturally in the
backbone. Documentation uses `templates/documentation/deviation.md`; the evaluator adapts
`templates/evaluator/prompt.md` with two rename-specific phases (Sweep Verification + Git-History Preservation
Audit) bolted on.

## Validations rationale

`[php-test, lint-config]` (unchanged from the tasks index). `php-test` (`make test`, BOTH suites —
`premium-suite-default-test`) is load-bearing, not ceremonial: `DemoImporterTest`/`DemoImporterClassicThemeTest`
assert against `/themes/fieldwork` and `/themes/fieldwork-classic` theme-dir literals and the
`fieldwork-showcase` page slug, so a rename that misses any of them turns the suite red — the gate is the
proof the rename stayed mutually consistent. `lint-config` (`npm run lint:config`) confirms the theme configs
still parse and that the repointed `starterkit-classic/blocks` glob resolves (a stale `fieldwork-classic/blocks`
glob points at a now-nonexistent dir). No `type-check`/`lint`/`test`/`build` — there is no `.ts`/`.tsx`
surface. No `browser` — this task produces no live UI; the live deployments are skt-8-2/8-3. All commands
confirmed present in `.context/praxis/config/commands.json`.

## Prompt design choices

The prompt is optimised for one thing: a rename that stays mutually consistent across every source that
names the theme, while the demo-company copy that merely contains "Fieldwork" survives. That is exactly the
`cross-source-schema-parity` (weight 5) failure shape, so the prompt makes the enumerate-then-reconcile
discipline the explicit exit criterion — an inventory-independent `rg -oi 'fieldwork[a-z-]*'` distinct-token
sweep over `git ls-files`, with every occurrence dispositioned rename-or-keep — rather than trusting the
frozen catalogue as a complete hit list. The catalogue itself is frozen from a predecessor-briefing Explore
pass that verified each `file:line` against the live tree (the constants at `DemoImporter.php:58/59/62`, the
test literals at `:29/:33`, the config globs), so the generator starts from real identifiers, not plan
assumptions; the anchors are marked advisory so line drift is handled by structural re-location
(`handoff-runtime-read`). The prompt carves a `git mv` authorization explicitly because general.md's
Boundaries forbid git state changes — but directory-and-file renames MUST use `git mv` to preserve history
for the phase-review Git-History Preservation Audit, and `git commit` stays forbidden. The confounder list is
concrete (fixture lines, the `SHOWCASE_PAGE_TITLE`, the `Strings.php` copy) so the generator suppresses the
demo-company copy deliberately rather than by omission. The spec-docs edit is scoped surgically per the
human's Q1 decision (update `spec.md`/`project-plan.md` theme-slug references but preserve the naming-decision
narrative and never touch `progress/`/`handoffs/`). Context array is empty (self-contained runtime-read list):
every target is canonical project code or the fixture, better read live than frozen.

## Concerns and risks

- **Text-domain sweep breadth.** Renaming the Text Domain obliges repointing every `__()/_e()` domain arg in
  both themes — a larger surface than the literal catalogue, and the one most likely to leave a residual. The
  evaluator's independent Phase Sw sweep is the backstop, and the prompt requires per-hit reconciliation so a
  demo-copy string is not blind-replaced as a domain arg.
- **Surgical spec-docs edit is the fiddliest part.** The Phase 8 naming-decision narrative in
  `project-plan.md` literally explains the rename and must keep both names to stay coherent — a blanket
  find/replace would corrupt it to "starterkit→starterkit". A second, subtler trap (surfaced as Phase 8
  review M2): `spec.md`'s Assumption Validation Log carries past-tense historical evidence — A1's Phase-6
  "Live theme activation (fieldwork-classic)", A8's "unreachable from fieldwork" — and renaming those would
  falsify what those phases actually activated, yet leaving them trips the zero-residual sweep. The prompt
  now carves BOTH (the naming-decision narrative AND the AVL/past-tense historical evidence) as an
  allowlisted Class-2 confounder — treated like the progress/handoffs audit trail — while still renaming
  forward-looking current-state references. The evaluator's Phase Sw allowlist and the review's Appendix A
  both encode the two-class distinction, and the evaluator re-checks that the AVL rows were left unchanged
  and that no `progress/`/`handoffs/` file was touched.
- **Slug-vs-title split.** `SHOWCASE_PAGE_SLUG` moves to `starterkit-showcase` (plan-mandated) but
  `SHOWCASE_PAGE_TITLE` stays `'Fieldwork'` (demo-company display copy) — an intentional asymmetry that reads
  as an inconsistency at a glance. It is called out in the confounders and re-verified in Phase Sw so a
  reviewer does not "fix" the title.
- **Staged-rename diff shape.** `git mv` stages the renames while content edits are unstaged, so a bare
  `git diff` under-reports. The documentation and evaluator prompts both name the `git status` + `git diff`
  + `git diff --cached` triad so the session and the review read the full change set.
