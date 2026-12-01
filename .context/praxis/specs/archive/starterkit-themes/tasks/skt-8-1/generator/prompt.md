# Generator — skt-8-1: Rename `fieldwork`→`starterkit` and `fieldwork-classic`→`starterkit-classic`

You are a generator performing a cross-cutting rename sweep across product code, the demo importer, its
tests, the two theme directories, and build/config — so the two starter-kit themes ship under names that
match the product's "download starterkit" action instead of the "Fieldwork" pun. This is a **mechanical
token rename bound by a frozen catalogue**, not a redesign: nothing about how the themes render or how the
importer works changes. The single hard discipline is that the rename stays **mutually consistent** across
every source that names the theme — the classic theme dir, the plugin importer constant, the fixture
filename, the PHPUnit assertions, and the build/config globs — while the fictional demo-company copy that
merely *contains* the word "Fieldwork" survives untouched.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Prescribed lessons — `cross-source-schema-parity` (weight 5) + `enumerate-then-reconcile-for-completeness-contracts` (weight 3)

This rename is the exact failure shape the lesson guards: a token that lives in N sources (a constant, a
fixture filename, a test assertion, a config glob, a doc reference) drifts silently when one source is
renamed and another is missed, and the drift only surfaces when the importer or a test actually runs. Apply
the discipline literally:

- **Enumerate inventory-independently, then reconcile.** Do NOT treat the catalogue below as the complete
  hit list — it is the floor. Run an inventory-independent distinct-token sweep and reconcile every distinct
  occurrence to exactly one disposition (see the exit criterion). Per `enumerate-then-reconcile-for-completeness-contracts`.
- **Sweep prose, not just code and data rows.** The renamed-identifier prose sweep must reach doc-prose
  references in the active spec docs (`spec.md`, `project-plan.md`), not only code symbols and YAML rows.

## Read first (runtime-read list — no static snapshots are staged)

Read these live files at the start of your session; the `file:line` anchors are advisory (verified at
task-creation but subject to drift — re-locate by structural marker, per `handoff-runtime-read`):

- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — the importer constants:
  `SHOWCASE_PAGE_SLUG = 'fieldwork-showcase'` (~:58), `SHOWCASE_PAGE_TITLE = 'Fieldwork'` (~:59),
  `FIXTURE_PATH = SEK_PLUGIN_DIR . 'demo-content/fixtures/fieldwork-showcase.json'` (~:62), and the class
  docblock (~:14) that names the fixture. `MARKER_META_KEY`/`VERSION_OPTION`/`PAGE_ID_OPTION` carry no
  theme token and are NOT renamed.
- `site/web/app/plugins/section-editor-kit/demo-content/fixtures/fieldwork-showcase.json` — the fixture
  (filename contains `fieldwork`; interior has demo-company copy — see confounders).
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterTest.php` — theme-dir literal
  `dirname(__DIR__, 3) . '/themes/fieldwork'` (~:29) and slug assertions `'fieldwork-showcase'` (~:66, ~:190, ~:196).
- `site/web/app/plugins/section-editor-kit/tests/DemoImporterClassicThemeTest.php` — theme-dir literal
  `.../themes/fieldwork-classic'` (~:33). The class NAME references "Classic" the theme *variant*, not the
  slug — leave the class name; only its docblock prose and the path literal move.
- `site/web/app/themes/fieldwork/style.css` — `Theme Name: Fieldwork` (~:2), `Text Domain: fieldwork` (~:8).
- `site/web/app/themes/fieldwork/composer.json` — `"name": "sek/fieldwork"` (~:2). (Only the Sage theme has a composer.json.)
- `site/web/app/themes/fieldwork-classic/style.css` — `Theme Name: Fieldwork Classic` (~:2), `Text Domain: fieldwork-classic` (~:8). (No composer.json in the classic theme.)
- `site/.gitignore` — theme negation lines `!web/app/themes/fieldwork/` and `!web/app/themes/fieldwork-classic/` (~:9-10).
- `package.json` — the `lint:config` script (~:21), which hardcodes `site/web/app/themes/fieldwork-classic/blocks`.

## What to rename (the frozen catalogue)

**Do the two directory renames FIRST with `git mv`, then sweep tokens inside the renamed trees.**

1. **Theme directories — use `git mv`.** First confirm neither target already exists —
   `git ls-files 'site/web/app/themes/starterkit*'` returns nothing AND `ls site/web/app/themes/` shows no
   `starterkit`/`starterkit-classic` dir. (An orphan target from an aborted earlier rename would make
   `git mv` move the source dir INTO it silently — `project-plan.md` flags this precondition.) Then:
   `git mv site/web/app/themes/fieldwork site/web/app/themes/starterkit` and
   `git mv site/web/app/themes/fieldwork-classic site/web/app/themes/starterkit-classic`. Use `git mv`
   (never `mv` + `git add`) so the phase-review Git-History Preservation Audit sees an `R` rename.
2. **Theme headers.** In each renamed theme's `style.css`: `Theme Name: Fieldwork` → `Starterkit`,
   `Fieldwork Classic` → `Starterkit Classic`; `Text Domain: fieldwork` → `starterkit`,
   `fieldwork-classic` → `starterkit-classic`.
3. **Sage composer name.** `starterkit/composer.json`: `"name": "sek/fieldwork"` → `"sek/starterkit"`.
4. **PHP/Blade text-domain calls (both renamed trees).** The Text Domain rename obliges repointing every
   translation-domain argument. Sweep each renamed tree for the old domain string as a call argument —
   `rg -n "'fieldwork'" site/web/app/themes/starterkit/` and `rg -n "'fieldwork-classic'" site/web/app/themes/starterkit-classic/`
   — and repoint each `__()`/`_e()`/`esc_html__()`/`esc_attr__()`/`esc_html_e()`/`_x()`/`load_theme_textdomain()`
   (and any similar) domain arg to the new domain. Reconcile each hit individually (a hit may be demo copy,
   not a domain arg — disposition it, don't blind-replace).
5. **Importer fixture + constants.** Rename the fixture file `fieldwork-showcase.json` →
   `starterkit-showcase.json` (use `git mv` to preserve history); update `FIXTURE_PATH` to the new filename;
   update `SHOWCASE_PAGE_SLUG` `'fieldwork-showcase'` → `'starterkit-showcase'`; update the class docblock's
   fixture reference. **Keep `SHOWCASE_PAGE_TITLE = 'Fieldwork'`** (see confounders).
6. **Importer tests.** `DemoImporterTest.php`: `/themes/fieldwork` → `/themes/starterkit`; the three
   `'fieldwork-showcase'` slug assertions → `'starterkit-showcase'`. `DemoImporterClassicThemeTest.php`:
   `/themes/fieldwork-classic` → `/themes/starterkit-classic`. Update stale theme-slug prose in both files'
   docblocks (e.g. "the real fieldwork theme" → "the starterkit theme").
7. **`site/.gitignore`.** `!web/app/themes/fieldwork/` → `!web/app/themes/starterkit/`;
   `!web/app/themes/fieldwork-classic/` → `!web/app/themes/starterkit-classic/`.
8. **`package.json` lint:config.** The hardcoded `site/web/app/themes/fieldwork-classic/blocks` →
   `site/web/app/themes/starterkit-classic/blocks`. The `themes/*/` globs need no change.
9. **Fixture `source` att.** The `newsletterForm.atts.source: "fieldwork-showcase"` literal (~:185) is a
   slug-shaped reference that mirrors the page slug — TRACK the SHOWCASE_PAGE_SLUG rename to
   `"starterkit-showcase"` (keeps the fixture internally consistent with the renamed slug).
10. **Active spec docs (surgical).** In `.context/praxis/specs/starterkit-themes/spec.md` and
    `project-plan.md`, update FORWARD-LOOKING theme-slug/theme-dir references that name the on-disk theme as
    it exists now/going forward (e.g. "the fieldwork theme", `themes/fieldwork`, `themes/fieldwork-classic`
    in the Approach / Architecture / current-state prose) so the docs stay factually correct post-rename.
    Three carve-outs — leave each UNCHANGED (they are allowlisted in the exit sweep, not residue):
    - **The Phase 8 naming-decision narrative** in `project-plan.md` — the paragraph that literally explains
      "rename fieldwork→starterkit" MUST keep both names to remain coherent (do not collapse it to
      "starterkit→starterkit").
    - **Past-tense historical evidence** — `spec.md`'s Assumption Validation Log table (its `Validation
      Method` / `Outcome` cells) and any "Phase N did X against fieldwork(-classic)" narrative record what a
      PAST phase actually activated (e.g. A1's "Live theme activation (fieldwork-classic)" at Phase 6; A8's
      "unreachable from fieldwork"). Renaming these falsifies the historical record, so treat the AVL table
      and past-tense phase evidence like the progress/handoffs audit trail: do NOT rename them.
    - **The demo-company "Fieldwork studio" copy** wherever it appears in the docs.
    Do NOT touch `progress/` sessions or `handoffs/` (append-only audit trail); `active.yaml`/`completed.yaml`
    carry no theme token. When in doubt whether a doc reference is forward-looking or historical, leave it
    and disclose it — a preserved historical token is correct, a falsified history is not.

## Confounders — MUST NOT rename

Two classes of `fieldwork`-containing occurrence are deliberately preserved. Leave each unchanged and
disclose them in your handoff.

**Class 1 — the fictional demo company.** The plan's naming decision keeps the demo *sample-content* brand
("Fieldwork Studio", `fieldwork.studio`) as realistic filler — it is the fictional demo company, not the
product:

- Fixture demo-company copy: `"Fieldwork is a small Roots and Sage studio…"` (~:13); `sam@fieldwork.studio`
  / `fieldwork.studio/team/...` for the team (~:75-77); contact heading `"Fieldwork"` (~:170);
  `"ChIJ_fieldwork_bristol_demo"` placeId (~:171); `hello@fieldwork.studio` (~:173).
- `DemoImporter::SHOWCASE_PAGE_TITLE = 'Fieldwork'` — the demo-company page's display title (the slug moves
  to `starterkit-showcase`, the human-facing title stays "Fieldwork").
- `includes/Strings.php` operator copy naming the "Fieldwork" page (~:476, ~:500, ~:527) — the demo-company
  page label shown in the importer admin panel.

**Class 2 — spec-doc historical/decision records** (see item 10 for the full rule): `spec.md`'s Assumption
Validation Log table cells and any past-tense "Phase N … fieldwork(-classic)" narrative (e.g. A1's Phase-6
"Live theme activation (fieldwork-classic)", A8's "unreachable from fieldwork"), plus the `project-plan.md`
Phase 8 naming-decision paragraph. These are past/decision records; renaming them falsifies history.

If you find a `fieldwork`-containing occurrence that is genuinely ambiguous (matches neither a clear
theme-slug rename target nor a clear demo-company confounder), do NOT guess — disclose it in the handoff
with the surrounding line and your reasoning, and pick the disposition that keeps the importer/tests
internally consistent.

## Exit criterion — enumerate-then-reconcile (this is the gate, not a nicety)

After applying every catalogue rename, run the inventory-independent distinct-token sweep and reconcile:

```
rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c
```

(Use `git ls-files` so tracked dot-paths are included; the renamed dirs are already tracked via `git mv`.)
Every surviving `fieldwork*` occurrence must be a **known confounder** — either Class 1 (demo-company copy)
or Class 2 (spec-doc historical/decision records) from the Confounders section above. Zero theme-slug/
theme-dir/constant/test/config occurrences, and zero *forward-looking* doc references, may remain. Record the
sweep output and the reconciliation (each distinct form/occurrence → rename | keep-Class-1 | keep-Class-2) in
your handoff — this reconciliation IS the completeness proof the evaluator re-runs.

## Boundaries

- Use `git mv` for the two directory renames and the fixture-file rename (history preservation). This is the
  ONLY git-state operation you may run. Do **not** run `git commit`/`git add -A`/`git reset`/`git push` — the
  orchestrator commits after the pipeline (`agent-git-discipline`).
- Do not change rendering, importer logic, or any behaviour — this is a rename only. If a rename would change
  behaviour (e.g. a domain arg that is actually demo copy), disposition it as a confounder, don't force it.
- Do not touch `progress/` or `handoffs/` under any spec.
- `> grep is aliased to rp` — use the Grep tool or `rg` directly; never `grep`/`grep -E` from Bash. For
  literal-brace or metacharacter patterns use `rg -F`; include tracked dot-paths via `git ls-files`.

## Output

Return a summary in the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`): **what was renamed** (catalogue items 1-10, with
the `git mv` renames named); **files changed** (grouped: theme dirs, theme headers + composer, text-domain
sweep hits per tree, importer const + fixture + tests, .gitignore, package.json, spec docs); the **reconcile
table** (the distinct-token sweep output + each form's disposition); **confounders left unchanged** (each
demo-company occurrence, file:line, why suppressed); **deviations** (the text-domain-sweep breadth, any
ambiguous occurrence you dispositioned, the surgical spec-docs edits); and **lessons applied** — enumerate
BOTH `cross-source-schema-parity` and `enumerate-then-reconcile-for-completeness-contracts` by id and
describe how each fired: the inventory-independent distinct-token sweep + row-by-row reconciliation for
`enumerate-then-reconcile-for-completeness-contracts`; the const/fixture/test/config mutual consistency + the
renamed-identifier prose sweep of the spec docs for `cross-source-schema-parity`.

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`.
