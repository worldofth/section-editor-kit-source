# Generator: psl-2-1 — Commit the rename mapping, allowlist and reconciliation, and the `check:prefix` sweep gate

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator building a data-driven sweep gate and the rename contract it reads. This adapts `.context/praxis/templates/generator/node-build-script.md` (its § Paired Release-Gate Checker Shape, its args-array subprocess discipline and its `git ls-files`-driven enumeration), with the checker conventions that `scripts/check-free-source.mjs` already uses (0/1/2 exit codes, `--root`, a self-scan test, tokens never written literally in the checker). You run the gate yourself and record its baseline; the evaluator re-runs it. You rename nothing in this task.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec decisions D5 and D6 move every PHP and PHP-registered identifier from `sek` to `sekeditor` (Pro: `sekeditorp`, `SEKEditorPro\`, `SEKEDITORP_`). Five rename slices (psl-2-2 to psl-2-6) each own one identifier class, and psl-2-7 closes the phase with a zero-hit sweep plus Plugin Check. This task writes the contract all of them read: a mapping (every old form, its new form, its class and the slice that owns it), an allowlist (every out-of-scope token, each with a reason), a committed reconciliation proving every distinct form in the domain has exactly one disposition, and `npm run check:prefix`, the gate every slice's evaluator runs. Spec requirement (Prefix rename): "Outside the committed allowlist, a sweep for `sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-`, `wcp` and the old slugs, routes and handles returns zero hits across the free and Pro plugins, `packages/`, themes, `src/`, `pro/src/`, tests, scripts, readmes and docs-site."

A gap in the mapping propagates into every slice, and an over-broad row renames an allowlisted name. Both are cheaper to catch here than in psl-2-7.

## Predecessor output: read live before you plan

Phase 1 is closed (psl-1-review passed). Read, under `.context/praxis/specs/public-source-launch/`:

- `progress/session-007.md`, the heading "Phase-1 identifiers for psl-2-1's mapping" (from `reviews/phase-1-review.md` Appendix B). It lists the PHP identifiers Phase 1 introduced or moved, each with its mapping row: `sek/editor_extensions` (free `MetaBox.php`, `AdminPages.php`, Pro `Bootstrap.php`, tests, comments in `src/contexts/CmsContext.tsx` and `pro/src/globalSections/globalSectionsExtension.ts`), Pro's priority-4 `sek/register_extensions` listener, the three copies of the version predicate, `$GLOBALS['sek_extension_registry']` and `sek_extension_registry()`, the new Pro classes (`SEKPro\EditorExtensions`, `SEKPro\GlobalConfig`, `SEKPro\Bootstrap::registerExtensionListener()`), and the names it judged allowlisted (temp-directory names, manifest keys under `pro/src/**`, the Pro plugin path in `scripts/if-pro.mjs`). Every item gets a mapping row or an allowlist rule.
- `tasks/psl-1-6/handoffs/generator-result-1.md` § "The checker: `scripts/check-free-source.mjs`" (with its Tests and Mutants subsections), for the shape `check:free-source` took (scope constants, `ADDED_TOKENS` assembled from parts, `EXCLUDED_TOKENS` with evidence, the self-scan test, 0/1/2).

Read the current state of every file below before relying on it; line numbers are advisory.

## Read first (runtime-read list)

- `.context/praxis/specs/public-source-launch/spec.md` § Decisions Register (D5, D6, D7) and § Data Models: the two mapping tables and the Allowlist paragraph. These are authoritative over the research.
- `.context/praxis/research/sekeditor-prefix-rename-surface.md`, all sections. It is a floor, not the inventory: its §11 edge cases (string-built table names, handle names built by concatenation, the transient prefix, `admin_url('admin.php?page=sek-config&…')`, `StarterInstaller::PAGE_PHP_REPLACEMENT`, the JSON sentinels) and its "Things you need to decide" list matter most.
- `scripts/check-free-source.mjs` and `scripts/check-free-source.test.ts`: the conventions to follow.
- `scripts/check-package.mjs`: the 0/1/2 convention and its scratch-tree test helpers in `scripts/check-package.test.ts`; `scripts/package-free.mjs` near its `execFileAsync` definition for the args-array subprocess pattern.
- `.context/praxis/config/commands.json` → `notes.check-free-source` (the note shape to mirror).

## Decisions already made (do not re-open)

- **Maker, 2026-11-25:** the `[SEK]` prefix in log and error-message text (for example `[SEK] Extension field-type …`) is brand text, like "SEK" inside msgids. It gets an allowlist rule, not a mapping row.
- **Slice ownership rule (task creation, 2026-11-25):** a row's `assigned_task` slice renames every occurrence of that row across the whole sweep domain, prose included (a readme line that names `_sek_data` is renamed by the slice that renames the meta key). So `npm run check:prefix -- --slice <id>` reaching zero hits means the class is fully gone from the domain. psl-2-6 owns rows that occur only in prose, the regenerated artefacts and the files outside the sweep domain (diagrams under `.context/`, `commands.json` prose, the kit ZIP).
- The spec's Pro prefix choices (D6) are settled: `SEKEDITORP_` constants, `sekeditorp-*` handles, page slugs and help-tab ids, `sekeditorp/v1` split from free's `sekeditor/v1`, the three dead `wcp*` localizations dropped, `wcpMassMigration` → `sekeditorpMassMigration`. Theme helpers take each theme's own prefix (P8): `sage_`, `starterkit_`, `starterkit_classic_`.

## What to build

### 1. The inventory-independent enumeration (before writing any row)

Lesson `enumerate-then-reconcile-for-completeness-contracts`: the research list and the spec tables are a floor. Enumerate every distinct form per stratum from the live tree and reconcile each to exactly one disposition.

**Use a boundary-free, case-insensitive pattern.** The plan's suggested command, `rg -o --no-filename '\b(sek|SEK|sekp|sekpro|SEKPro|SEK_PRO|wcp)[A-Za-z0-9_\\/-]*'`, is blind to every form where `sek` follows a word character, because `\b` never matches between `_` and `s`. At task creation that command missed `_sek_data` (321 occurrences), `_sek_demo_content`, `admin_post_sek_*`, `toplevel_page_sek-*`, `__sekPreviewCleanup`, `wp_sek_clipboard` and the inner `SEK_` of `SEK_PRO_REQUIRES_SEK_VERSION`. Enumerate with a pattern that captures the whole surrounding token, for example:

```bash
rg -o -i --no-filename -g '!**/vendor/**' -g '!**/node_modules/**' -g '!**/dist/**' \
  '[A-Za-z0-9_$\\/.-]*(sek|wcp)[A-Za-z0-9_\\/.-]*' <stratum> | sort | uniq -c | sort -rn
```

Run it per stratum over tracked files (prefer feeding `git ls-files -- <stratum>` so untracked and gitignored files do not count; `rg -uu` is never needed here because the domain is the tracked tree). At task creation this kind of enumeration found about 994 distinct strings over the main strata, including mixed-case forms the plan does not name (`WCP_GLOBAL` and `setupWcpMassMigration` in Pro's tests) and noise (`baseKey`, sha512 integrity strings, file paths). Record the per-stratum distinct counts and the commands you ran.

Strata, at minimum:

- `FREE`, split into `includes/`, `starter/`, `demo-content/`, `tests/`, `docs/` and root files.
- `PRO`: code, `admin/` and tests.
- `packages/`.
- Each of the three themes under `site/web/app/themes/` (sage, starterkit, starterkit-classic).
- `src/` and `pro/src/`.
- `tests/`: e2e, fixtures and the mu-plugin.
- `scripts/` and `operations/`.
- Root files: `Makefile`, `package.json`, `playwright.config.ts`, `vite.config.ts`, `tsconfig*.json`, `README.md`, `ARCHITECTURE.md`, `features-summary.md`, and any other tracked root file the enumeration hits.
- `docker/` (tracked files only).
- `docs-site/` (its own `git -C docs-site ls-files`).
- **The tracked trees the plan's domain list does not name**: `plans/`, `cli/`, `vite-plugins/`, `playground/` and `site/config/`. At task creation, `plans/rest-security-hardening.md` named `sek/v1`, `_sek_data` and the usage table, and `site/config/environments/development.php` and others named `SEK_` forms.

For each tree in that last group, decide and record whether it joins the checker's domain, with its forms mapped, or stays an unread class with a reason (for example, "`plans/` holds dated planning records, like `.context/praxis/specs/`").

### 2. `scripts/prefix-rename/reconciliation.md`

One row per distinct form (after case folding only where two spellings are the same identifier), with its stratum counts and exactly one disposition: `row:<mapping id>`, `allow:<allowlist id>`, `out-of-scope:<reason>` (a TypeScript-internal name that is not PHP-registered and contains none of the spec's swept old forms, such as `writeSekYml`; a file path; an integrity hash; a word that is not the prefix, such as `baseKey`), or `verified-absent`. The committed file is the greppable record the closing sweep and the phase review read (the lesson's second half: the disposition must land in a durable artefact, not in handoff prose). Head it with the commands, the date, the HEAD commit and the per-stratum counts.

Pay particular attention to:

- **Forms that contain a swept old form but are not PHP-registered**, for example JavaScript constants in tooling that spell `SEK_` (`SEK_CORE_ARTIFACT_SRC` in `scripts/check-package.mjs`, `CONTAINER_SEK_CORE`, `SEED_SEK_DATA_VALUES`). The spec's sweep must return zero `SEK_` hits outside the allowlist, so each one is either a rename row (owned by the slice that renames the tooling around it, usually psl-2-3) or an allowlist rule with a reason that holds (one that names the `packages/sek-core` package, which D5 keeps). Decide each and record why.
- **`wcp` in every casing** (`wcpMassMigration`, `WCP_GLOBAL`, `setupWcpMassMigration`, the three dead localizations): the spec's sweep lists `wcp`, so every form is a row or a drop.
- **Hyphen forms shared with the allowlisted CSS namespace.** `sek-` begins both CSS classes (allowlisted) and script handles, page slugs and help-tab ids (renamed). Their rows must be exact literals or anchored patterns enumerated from the code, never a `sek-*` family pattern.
- **Escaped spellings.** A namespace appears as `\SEK\Foo` in code, `'SEK\\Foo'` in PHP strings, `"SEK\\"` in `composer.json` and lock files, and with more backslashes inside test fixtures. A literal `SEK\` substring matches all of these; confirm your rows do.
- **Root namespace declarations carry no backslash.** `namespace SEK;` (28 at task creation, in free `includes/` and tests) and `namespace SEKPro;` (16, in Pro `includes/` and inside a string in `scripts/check-package-pro.test.ts`, where it follows a literal `\n`) match neither a `SEK\` row nor the spec's sweep tokens. Give each a regex row owned by `psl-2-2` (pattern `namespace SEK;` and `namespace SEKPro;`, with no `\b` before `namespace`, because the test-file occurrence follows `\n`). Probe: `git ls-files -z -- <domain roots> ':(exclude)scripts/prefix-rename/' | xargs -0 rg -n -P 'namespace SEK(Pro)?;'` returned 44 lines at task creation.
- **Out-of-scope forms that contain a spec sweep token need an allowlist rule, not only a reconciliation line.** The spec's requirement is "zero hits outside the committed allowlist" for the literal tokens `sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-` and `wcp` (case-insensitive for `wcp`). So any form you disposition `out-of-scope` that contains one of them also gets an allowlist rule. Example: lowercase `wcp` inside integrity hashes in `site/web/app/themes/starterkit/package-lock.json` and `starterkit-classic/package-lock.json`. Otherwise psl-2-7's independent token sweep reports it.
- **String-built names**: tables built as `$wpdb->prefix . 'sek_…'`, handles built as `'sek-editor-style-' . $index`, the transient `NOTICE_TRANSIENT_PREFIX . userId`. The row is the literal fragment.

### 3. `scripts/prefix-rename/mapping.yaml`

Each row has these fields:

- `id`.
- `old`: always the **literal** old form (also for regex rows, where it is a display example), so any tool can build a fixed-string token file from the literal rows.
- `new`.
- `class`: one of namespace, function, constant, global, theme-helper, tooling, hook, meta, option, transient, table, nonce-or-field, shortcode, view-data, rest, handle, slug, screen-id, help-tab, route, query-var, window-global, prose.
- `assigned_task`: `psl-2-2` … `psl-2-6`. Later steps may add rows owned by `psl-2-7` or `psl-2-review`.
- `match`: `literal`, or `regex`. A `regex` row carries its pattern in a separate `pattern` field, anchored so it cannot match an allowlisted neighbour.
- `drop: true` for the three dead `wcp*` localizations.
- Optionally, `notes`.

Build the mapping from the spec's Data Models tables, the reconciliation and the Phase-1 identifier list, never from the research list alone.

**No row's `new` may contain any row's `old` or any spec sweep token.** Read literally, D6 would turn `SEK_PRO_REQUIRES_SEK_VERSION` into `SEKEDITORP_REQUIRES_SEK_VERSION`, which still contains `SEK_VERSION` and `SEK_`, so psl-2-3 could never reach zero. Rename every inner occurrence too (for example `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`). The checker's tests assert this rule over the committed mapping.

Slice assignment, from the plan's slices:

- `psl-2-2`: namespaces and their autoload entries (`SEK\` with `Core`, `Migrations`, `Tests`; `SEKPro\`).
- `psl-2-3`: functions (including `sek()` and its `function_exists('sek')` guards, `sek_text`, `sek_render_sections`, `sek_docs_url` and its filter, `sek_extension_registry`, `sek_bootstrap`, Pro `sekp_fs`), constants (`SEK_*`, `SEK_PRO_*`), `$GLOBALS` slots, starter file-scope `$sek_starter_*` variables, theme-owned helpers (P8), and tooling names and regexes that hard-code them.
- `psl-2-4`: hooks (`sek/*`, `sek_text_value`, `admin_post_sek_*`, Pro `sek_migrations_sweep_*`, `sekp_fs_loaded`), meta keys, options, the Settings API group and section, transients, tables, the Blade-shared `$_sek_data`, nonce actions and fields, form field names, file-mod contexts, the shortcode.
- `psl-2-5`: REST namespaces, script and style handles, admin page slugs, the screen ids WordPress derives from them, help-tab ids, the preview route and query vars, window globals, and the `check-package.mjs` Tier A entries.
- `psl-2-6`: forms that occur only in prose, **except** in the three theme trees under `site/web/app/themes/`. psl-2-6 rebuilds the starter-kit ZIP. The builder (`marketing-site/scripts/build-kit-zip.mjs`) writes the ZIP and then exits 1 if `git status --porcelain -- site/web/app/themes/` is non-empty, and a generator never commits. So a prose-only form with any occurrence in a theme file goes to `psl-2-5` instead, and the theme trees are committed before psl-2-6 starts.

**Overlaps.** Several old forms contain shorter ones (`SEK_VERSION` inside `SEK_PRO_REQUIRES_SEK_VERSION`, `sek_` inside `sek_migrations_sweep_chunk`). Each row is a complete old form, never a bare `sek_` or `SEK_` family, and the checker attributes a hit to the longest matching row (below), so a slice's `--slice` count never includes a sibling's form. Record in the handoff every pair of overlapping rows and which wins.

### 4. `scripts/prefix-rename/allowlist.yaml`

One rule per out-of-scope family, with these fields:

- `id`.
- `pattern`: a regex.
- `reason`: cite D5 or the reconciliation row.
- `example`: one real tracked hit, as `file:line`.

A family with no tracked occurrence gets `example: none` plus the evidence. `__googleMapsCallback__` and `gm_authFailure` had zero tracked hits at task creation: they appear only in the gitignored, third-party `FREE/dist/assets/GoogleMapsProvider-*.js`, and contain no swept token. Record them in `reconciliation.md` as `verified-absent` with that evidence, rather than inventing a `file:line`. At minimum the spec's Allowlist paragraph: CSS classes and variables; `data-sek-*`; `sek:*` events and postMessage types; the `sek-selector-view` localStorage key; `$sekAttr`; `window.sekInit` / `sekDestroy`; the `SEK requires at least` / `SEK tested up to` headers; file and directory names (including `packages/sek-core` and its Composer package name, `.sek.yml`, `sek-section.blade.php`, `inc/sek-required.php`, the e2e mu-plugin filename); the `sek` CLI; text domains and slugs (`section-editor-kit`); `__googleMapsCallback__` and `gm_authFailure`; dev-only environment variables (`WP_TESTS_LOAD_SEK_PRO`, `SEK_E2E_*`); Docker container and project names (`sek_free_*`, `sek_premium_*`, `sek-premium`); e2e-only post types and shortcode keys (`sek_e2e_*`); the heredoc labels `SEK_TIER_A_EOF` and `SEK_MU_PLUGIN_EOF`; the JSON sentinels `$sekWrapper` and `__sek_global_sections`; the schema `$id` host; and the `[SEK]` log prefix (maker decision above). Plus whatever the reconciliation adds. A rule that is broader than its reason (a pattern that would also allow a mapping row's old form) is a defect: the checker's tests prove each rule does not shadow a row.

### 5. `scripts/check-prefix-sweep.mjs`, its test, and `npm run check:prefix`

- **Domain.** Enumerate files with `git ls-files` over the fixed domain from §1's strata (args array through `execFile`, never a shell string; lesson `subprocess-injection-via-args-array`, with the policy comment beside the first call). `--include-docs` adds `git -C docs-site ls-files`. Excluded by named rule, each with a comment giving its reason: `scripts/prefix-rename/**` (the data the checker reads, which holds every old form by design), `.context/**` (historic records describe the past; psl-2-6 handles the live praxis files it owns by hand), and binary files (detected by a NUL byte in the first 8 KB; print how many were skipped). Keep the domain in **one top-level exported constant** named `DOMAIN_ROOTS`: the pathspecs passed to `git ls-files`, root files included. Keep the exclusions in a second exported constant, `EXCLUDED_PATHS` (at least `scripts/prefix-rename/`). Name both in `notes.check-prefix`. Every later slice's evaluator reads its independent-sweep roots from `DOMAIN_ROOTS` and its exclusions from `EXCLUDED_PATHS`, so the names are part of the gate's contract. List, in the script's header comment, the tracked file classes the domain does not read and why (gate-scope facet of the completeness lesson). That list includes every tree you left out under §1 (for example `plans/`).
- **Matching.** Load both YAML files with `js-yaml` (already a dependency). For each line, find every mapping row's match (`old` as a literal for `literal` rows, `pattern` for `regex` rows). Resolve overlaps to the longest match at a position, then drop any match that an allowlist rule covers at the same span. Comments are not exempt: a stale comment naming an old identifier is a hit; a deliberate history comment needs its own allowlist rule.
- **`--slice <id>`** is repeatable (`--slice psl-2-2 --slice psl-2-3`) and limits reported hits to those rows. Derive the known slice ids from the mapping's distinct `assigned_task` values, never a hard-coded list, so rows later steps add (owned by `psl-2-7` or `psl-2-review`) stay queryable. An id that no row carries is exit 2. Each later slice's evaluator runs its own slice plus every earlier one. `--slice` combines with `--include-docs`.
- **Output.**
  - One line per hit: `file:line: <old form> [<row id> <assigned_task>]`. Docs-site hits print with a `docs-site/` prefix (for example `docs-site/src/assets/screenshots/manifest.yaml:410: …`), so a consumer can grep them by path.
  - Then a summary with the count per slice.
  - Then a last line naming the total.
- **`--root <dir>`** scans another tree (for scratch proofs).
- **Exit codes.** 0 no hits; 1 at least one hit; 2 the run could not complete (a missing or unparsable YAML file, a row without `assigned_task`, a missing domain root, a `git` failure, an unknown `--slice`, a bad argument).
- **Self-containment** (lesson `detector-must-not-contain-its-own-token`). The checker reads every token from the YAML, so its own source holds none. The test file must plant old forms without containing them literally: assemble each from parts, as `scripts/check-free-source.test.ts` does. Write the files, run `node scripts/check-prefix-sweep.mjs` once and read whether the checker or its test reports itself, then run the tests.
- **Tests** (Vitest, `scripts/check-prefix-sweep.test.ts`, scratch trees built with the `check-package.test.ts` helpers where they fit): a clean tree exits 0; an old form exits 1 with its row id; an underscore-prefixed form (the meta-key shape with a leading `_`) is caught, which proves the `\b` trap is closed; an allowlisted form inside a line that also carries an old form reports only the old form; overlapping rows attribute to the longer row; `--slice` filters, and repeats combine; a binary file is skipped and counted; each stratum's planted form (one plant per domain root) is caught; a missing mapping file, an unknown slice and a row without `assigned_task` each exit 2; a test that no allowlist rule matches any mapping row's `old`; a test over the committed mapping that no row's `new` contains any row's `old` or any spec sweep token; a root namespace declaration (`namespace` followed by the old root namespace and `;`, assembled from parts) is caught by its regex row; a docs-site hit prints with its `docs-site/` prefix; and the self-scan. **Unread-class probes** (node-build-script.md § Paired Release-Gate Checker Shape): for each class the header lists as unread (`.context/`, `docs-site/` without `--include-docs`, binaries, and every tree you left out under §1), plant an old form in a scratch tree and record the expected outcome ("no hit", with the reason the class is excluded). One mutant per asserted attribute (lesson `one-mutant-per-asserted-attribute`): for each rule (longest-match attribution, the allowlist subtraction, the slice filter, the binary skip, each exit-2 path), disable it in a scratch copy, show the test that fails, and record the mutant and the failing assertion.
- **Mapping schema notes for the slices.** The mapping has no per-row `status` field and no Sweep Record. A slice's `check:prefix -- --slice` count is the record. Say so in the mapping's header comment, so the slices skip `refactor.md`'s "flip each owned row's status" clause.
- **Wiring.** Add `"check:prefix": "node scripts/check-prefix-sweep.mjs"` to `package.json`. Add a `check-prefix` validation token to `.context/praxis/config/commands.json` as `npm run check:prefix --` (the trailing `--` lets each slice append `--slice <id>`), and a `notes.check-prefix` entry stating the domain, the exclusions, the YAML sources, longest-match attribution, `--slice`, `--include-docs`, `--root`, the exit codes, and that the full sweep exits 1 until psl-2-7.

### 6. The baseline

Run `npm run check:prefix` (whole domain, no `--include-docs`) and `npm run check:prefix -- --include-docs`, and each `--slice` on its own. Record every exit code (expect 1), the total, the per-slice counts and the per-stratum counts in the handoff and at the head of `reconciliation.md`. This is the starting inventory each slice drives to zero. Cross-check: the sum of per-slice counts equals the total (the longest-match rule leaves no double count); any hit with no row would be a checker bug, since unmatched forms cannot be hits.

## Gates you run yourself (sequential)

`npm run type-check`, `npm run lint`, `npm run test -- --run scripts/check-prefix-sweep.test.ts`, then `npm run test -- --run` (whole suite), then `npm run check:prefix` (exit 1 expected, the baseline). Read each exit code off its own command.

## Boundaries

- Change nothing outside `scripts/prefix-rename/`, the new checker and its test, `package.json` and `commands.json`. A form the enumeration finds that needs a decision you cannot make from D5, D6 and P8 goes to the handoff as `decision: needed` with the options, not a guess.
- Never stage or commit; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[enumerate-then-reconcile-for-completeness-contracts, detector-must-not-contain-its-own-token, one-mutant-per-asserted-attribute, subprocess-injection-via-args-array]`. Read each detail file. The token-list-reuse facet of `detector-must-not-contain-its-own-token` also bears on a later slice: psl-2-5 renames a Tier A entry that `check:free-source` imports, which re-opens its `orphaned` exclusion measurement. Note it in the handoff's Coordination notes for psl-2-5.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the enumeration (commands, per-stratum distinct counts), the reconciliation summary (counts per disposition), the mapping summary (row count per slice and per class), the overlap pairs, the allowlist (rule count, any rule added beyond the spec's paragraph and why), the checker design (domain, exclusions, matching, flags, exit codes, self-containment), its tests and mutants, the baseline counts, the `## Gates` section, a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), Coordination notes (at least the psl-2-5 `orphaned` re-measure), and Lessons applied with each lesson id verbatim and the concrete step that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
