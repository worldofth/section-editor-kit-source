decision: needed
task: psl-2-7
step: generator
iteration: 1
responds_to: evaluator-result-1.md (verdict iterate, findings F1 Medium, F2 Low)
head: b23b4f9f (unchanged; nothing staged or committed)
f1: escalated (decision needed, rule (d))
f2: fixed

# Generator Result: psl-2-7 (iteration 1)

The evaluator's findings list has two items. F2 is a mechanical allowlist gap, and it is fixed. F1 is a choice between accepting a Plugin Check artefact and changing a D5 hook spelling. D5, D6 and P8 do not settle it, so it goes to the maker (rule (d)). This result therefore has no `next_step` line. After the maker answers in `handoffs/decision-1.md`, the generator runs again: it applies the answer to F1 and runs the full gate list (`make test`, both Vitest suites, check-pot, check-schema, both lint:config gates, release:free plus plugin-check, and the TS gates and both Playwright projects if any `.ts`/`.tsx` changes).

## Decision needed (F1), for the maker

**The item.** The harness's vendor-inclusive Pass V and V_repo carry one first-party Plugin Check WARNING on the real free artifact:

> `WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed`, `includes/AdminPages.php:1`: The "sekeditor/theme" prefix is not a valid namespace/function/class/variable/constant prefix in PHP.

The stock passes (A and A_repo), which match what a wp.org reviewer runs, are empty. The gate exits 0, because Plugin Check 2.1.0 makes every prefix item a WARNING.

**Cause (re-read from the installed 2.1.0 source).** `Prefix_Scanner::check_prefixes_add_possible_prefixes` (`site/web/app/plugins/plugin-check/includes/Scanner/Prefix_Scanner.php:672-695`) turns `-` and `\` into `_` and splits only on `_`. It records the first part, and the first two parts joined, as candidate prefixes. `/` is never a separator. So the filter names `sekeditor/theme_directory` and `sekeditor/theme_uri` both give the candidate `sekeditor/theme`.

The pruning step at `:742-761` removes a shorter prefix only when its incidences are a subset of the longer one's, or the reverse. The items behind `sekeditor/theme` never yield the candidate `sekeditor`, so neither set contains the other and `sekeditor/theme` survives. In the vendor-inclusive pool it then clears the threshold (`:647-658`). PHPCS rejects it as an invalid prefix and reports that on the first file it processes.

The other slash hooks with an underscore yield candidates the same way: `sekeditor/register_extensions` gives `sekeditor/register`, `sekeditor/render_mode` and `sekeditor/render_global_section` give `sekeditor/render`, and `sekeditor/editor_extensions` gives `sekeditor/editor`. They stay below the threshold today. In the artifact's PHP they occur 5, 3+3 and 2 times, against 14 for `sekeditor/theme_directory` and 6 for `sekeditor/theme_uri`.

**The form and its occurrences.** The hooks are `sekeditor/theme_directory` and `sekeditor/theme_uri`, renamed from `sek/theme_*` by psl-2-4 under the spec Data Models row "`sek/*` hooks → `sekeditor/*`". Across tracked files there are 64 occurrences in 32 files: 47 of `sekeditor/theme_directory` and 17 of `sekeditor/theme_uri`.

- **Fire sites (`apply_filters`):**
  - free `section-editor-kit.php:96,107,110`
  - free `includes/AdminPages.php:1083,1107`, `SectionRenderer.php:138`, `helpers.php`, `StarterInstaller.php`
  - Pro `includes/Bootstrap.php:101`
  - the harness smoke step at `scripts/plugin-check.sh:328`
  - free `tests/RenderContentRouteTest.php`
- **Listener sites (`add_filter`):** 7 PHPUnit tests (5 free, 2 Pro) and `tests/e2e/mu-plugin/sek-e2e-fixtures.php:136`.
- **Prose and record mentions:** e2e fixtures and specs, docblocks, `operations/release-wporg-svn.md`, `scripts/prefix-rename/mapping.yaml`.
- **Not affected:** no theme and no docs-site page uses either name. The evaluator's option (b) text lists "the three themes", but I measured that wrong: the themes listen only on `sekeditor/render_mode` and fire `sekeditor/render_global_section`.

**Options.**

- **(a) Accept it as a Pass V artefact (the evaluator recommends this).** No code change. Record the item in A3's limit 2, where the documentation step flips the row, and add a harness note, so later readers of `build/pcp-report.json` expect one `InvalidPrefixPassed` in V and V_repo.
  - The verification evaluator would then judge F1 as recorded.
  - This option stays inside the task.
- **(b) Rename only the two filters to an underscore form**, for example `sekeditor_theme_directory` and `sekeditor_theme_uri`, matching `sekeditor_text_value` and `sekeditor_docs_url`.
  - An underscore name gives the candidates `sekeditor` and `sekeditor_theme`. The second is a superset-incidence child of `sekeditor`, so the scanner prunes it.
  - Two new mapping rows (assigned `psl-2-7`) and coordinated edits across the 32 files listed above, `scripts/plugin-check.sh:328` included. A reconciliation update.
  - Re-run every gate, plus a Pass V re-read to show 0 first-party items.
  - Naming note: `sekeditor_theme_uri` is already the name of the helper function that applies the filter (`includes/helpers.php:113-128`). WordPress keeps hook and function names in separate registries, so this works, but it may read as confusing. A variant such as `sekeditor_theme_directory` plus `sekeditor_theme_base_uri` avoids the overlap.
  - This changes the D5 Data Models convention for two hooks, which is a change beyond the rename mapping. It is rule (e) territory unless the maker scopes it into this task.
  - It fixes the symptom only. Any other `sekeditor/<word>_<word>` hook that later reaches the threshold would bring the item back.
- **(c) Move every free slash hook to the underscore style**: `sekeditor/register_extensions`, `editor_extensions`, `render_mode`, `render_global_section`, `theme_directory` and `theme_uri` become `sekeditor_*`.
  - Pro's three listeners, the themes' `render_mode` filter and `render_global_section` fire, and the docs-site pages psl-5-1 rewrites move with them.
  - This is robust against the scanner's split rule, but it is the largest change and redefines the D5 hook convention. That is rule (e).

**What I need:** (a), (b) (and which spelling), or (c). If (b) or (c), also say whether this task owns the work or whether it becomes a follow-up (rule (e)).

## What was fixed

### F2 (Low): 27 old-slug sweep hits outside every allowlist rule. Fixed.

There are no renames. The forms already had out-of-scope dispositions in `reconciliation.md`. Only the allowlist header contract ("every remaining hit ... of an old slug, route or handle must sit inside one of these patterns") was unmet. Following the evaluator's suggested fix, two changes:

- `scripts/prefix-rename/allowlist.yaml:36-39`, rule `slug-prefixed-dom-names`:
  - The pattern gains `|sek-pro-rebuild-(?:button|progress)`.
  - The reason names the two Pro usage-rebuild element ids and the Data Models literal `sek-pro-` they spell.
  - The existing example (`site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php:212`) is kept.
- `scripts/prefix-rename/allowlist.yaml:100-103`, a new rule `repo-and-site-names`:
  - Pattern `\bsek-(?:docs|marketing)-site\b`.
  - The reason covers the GitHub repo names, the Netlify site names and `.netlify.app` hosts, and the docs-site npm package name: external names, not PHP-registered (D5).
  - The example is `operations/README.md:29`, a real tracked line that the pattern matches (the contract test asserts this).
  - It is not documentary: `sek-docs-site` spells the Data Models literal `sek-docs-`.

Neither pattern matches any mapping row's `old` form. The rows near these forms are `sek-pro-section-usage`, `sek-pro-licence`, `sek-pro-docs-*`, `sek-docs-config-edit`, `sek-docs-editor-tips`, `sek-docs-google-maps-settings`, `sek-docs-post-types-list` and `sek-docs-sections-list`. The contract test "no allowlist rule matches any mapping row old form" passes.

`scripts/prefix-rename/reconciliation.md`:

- Twelve form lines move from `out-of-scope:` to `allow:` (now at `:490-491`, `:945-946`, `:1003-1004`, `:1053-1054`, `:1417-1420`; the evaluator's citations `:943`, `:1001`, `:1051-1052`, `:1415-1418` were 2 lines earlier, before the note was inserted).
- The Disposition summary moves allow 467→479 and out-of-scope 367→355. Row stays 470; recounted with `rg -c` over the table.
- A dated psl-2-7 note sits under the summary at `:101`, beside psl-2-5's note.
- The twelve lines are exactly the forms where the new rules add an allowlist span. I computed this by applying `allowSpans` from the checker with the rules before and after the change to every form in the table (scratch `f2check.mjs`). Reconcile's own disposition order (row, then allow, then out-of-scope) puts them under `allow:`.

**Verification.**

- **The evaluator's 27 lines:** applying the new contract to the 27 `file:line` hits listed in F2 gives 27 literal occurrences and 0 uncovered (scratch `f2check.mjs`).
- **The whole domain:** a sweep of all 1060 domain files for the two literals `sek-docs-` and `sek-pro-`, covered by a row hit or an allowlist span (scratch `f2sweep.mjs`), gives 38 occurrences and **0 uncovered**.
- **Positive control:** the same sweep with the HEAD rules gives 38 occurrences and **27 uncovered**, which equals the evaluator's F2 count.

## Files changed

- `/data/projects/wp-component-editor/scripts/prefix-rename/allowlist.yaml`: extends `slug-prefixed-dom-names` and adds `repo-and-site-names` (F2).
- `/data/projects/wp-component-editor/scripts/prefix-rename/reconciliation.md`: 12 disposition lines, the summary counts and a psl-2-7 hand-edit note (F2).

No mapping rows were added. Nothing outside `scripts/prefix-rename/` changed. Scratch scripts live in the session scratchpad only.

## Mapping, allowlist and reconciliation additions

- `mapping.yaml`: none.
- `allowlist.yaml`: rule `slug-prefixed-dom-names` extended; rule `repo-and-site-names` added.
- `reconciliation.md`: 12 lines re-dispositioned to `allow:repo-and-site-names` (10) and `allow:slug-prefixed-dom-names` (2), plus the summary and the note.

## Gates

I ran these sequentially and read each exit code from its own command:

| Command | Exit | Result |
|---|---|---|
| `npm run test -- --run scripts/check-prefix-sweep.test.ts` | 0 | 53 tests passed, including "every allowlist example is a real tracked line its pattern matches" and "no allowlist rule matches any mapping row old form" |
| `npm run check:prefix` | 0 | `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run check:prefix -- --slice psl-2-2` … `psl-2-6` | 0 ×5 | each `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run test -- --run` | 0 | 135 files, 2468 tests |

Not re-run this round:

- `make test`, `test:pro`, check-pot, check-schema, both lint:config gates, release:free plus plugin-check, and the TS and Playwright gates.
- Why: the change touches only `scripts/prefix-rename/allowlist.yaml` and `reconciliation.md`. Their only readers are `scripts/check-prefix-sweep.mjs` and `scripts/prefix-rename/reconcile.mjs`, which I confirmed with an `rg` for both filenames across the repo. No PHP, `.ts`/`.tsx`, schema, `.pot` or packaged file changed, and the artifact excludes `scripts/`.
- The evaluator ran all of them green at this HEAD. The post-decision generator round runs the full list, because F1 options (b) and (c) touch PHP.

## Deviations

- D1: `reconciliation.md` was hand-edited instead of regenerated with `node scripts/prefix-rename/reconcile.mjs`, whose header says "Do not edit by hand".
  - Why: a rerun now would rebuild the whole file from the post-rename tree and discard the psl-2-1 baseline the file records. psl-2-5 hand-edited it for the same reason (its D1).
  - The 12 changed lines are the ones reconcile's own logic would flip, computed with the checker's `allowSpans` as described above.
  - pre_approved: true. The task prompt says, under "How to fix each finding": "Then add the disposition to `reconciliation.md`." The precedent is psl-2-5 D1 (pre-approved).
  - budget_counted: false

## Coordination notes

- **For the documentation step and A3, whatever the F1 decision:**
  - The evaluator's A3 limit 2 says `sekeditor/theme` comes from the `/`+`_` hook names. The measured scanner path is `Prefix_Scanner.php:672-695` (split) and `:742-761` (subset pruning).
  - Under option (a), that limit should also say the item is harness-only (Pass V and V_repo) and that Pass A and A_repo are clean on the real artifact.
- **Correction to the evaluator's F1 option (b) scope:** "the three themes" is wrong. No tracked theme file and no docs-site file names `sekeditor/theme_directory` or `sekeditor/theme_uri`; I checked with `git ls-files` plus `rg` over `site/web/app/themes` and over docs-site's own `git ls-files`. Option (b) does need an edit to `scripts/plugin-check.sh:328`, which the evaluator did not list.

## Lessons applied

- **enumerate-then-reconcile-for-completeness-contracts:**
  - I did not trust the 27-line list as the domain. I swept every domain file for the two Data Models literals behind F2 and found 38 occurrences, with 0 uncovered after the fix and 27 uncovered under the HEAD rules as a control.
  - The reconciliation landed in the durable, greppable `reconciliation.md` lines and summary, not only in this handoff.
- **verify-framework-specifics-against-installed-source:**
  - I re-read `Prefix_Scanner.php:640-695` and `:715-765` from the installed 2.1.0 copy before writing the F1 options.
  - That reading confirmed that an underscore name is pruned as a subset child of `sekeditor`, so option (b) works, and that a hyphen is not (`-` becomes `_`).
  - It also showed that the other slash hooks produce candidates on the same path, which is why option (c) exists.
- **scanner-default-ignores-hide-first-party-code:** applied to framing F1. The item appears only in the pass that lifts Plugin Check's default `vendor` ignore (V), so the decision text separates the stock reviewer view (A: clean) from the harness view (V: one item). Neither view is read as clean or dirty for the other.
- **flip-avl-row-at-validating-phase-not-closure:** not applied in this step. The A3/A8 flips belong to the documentation step. I recorded the A3 limit-2 wording it needs under Coordination notes, so the flip can land in this task whichever F1 option the maker picks.
- **test-failures-never-out-of-scope:**
  - Every gate my change could reach was re-run and is green.
  - The unrun gates are listed with the reason they cannot be affected, and are scheduled for the post-decision round rather than skipped.
  - F1 is not passed through as acceptable. It is escalated for a decision.
- **handoff-runtime-read** (named in the prompt's read-first list):
  - I read psl-2-4 `generator-result-1.md` (owner of the hook class: the rename method and the hook symmetry proof) and psl-2-1 `generator-result-2.md` (owner of the allowlist).
  - I read psl-2-5's commit for its reconciliation hand-edit precedent.
