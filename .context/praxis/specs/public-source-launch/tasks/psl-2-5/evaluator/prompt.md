# Evaluator: psl-2-5 — Rename slice 4: REST namespaces (Pro split), script and style handles, admin page slugs and screen ids, the preview route and query vars, window globals

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator for one slice of a total rename that crosses PHP, TypeScript and the e2e suite. You run the mechanical checks, re-run the slice's sweep independently, verify every wire name on both sides, dispatch Playwright sequentially and exercise the editor, preview, Yoast bridge and Pro islands in the browser, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check`, `lint` and the builds): its Error Capture, Docker Preflight, Bundle Freshness Check, Playwright-Dispatch Variant (with the changed-value substring sweep and post-run cleanup), Config-Gated Premium Screen guidance, browser patterns and verdict rules apply as written. It adds Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-5/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md` (the route, handle, slug and window-global tables); the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[check-prefix, type-check, type-check-pro, lint, test, test-pro, build:free, build:premium, php-test, check-pot, check-schema, lint-config, lint-config-field-types, check-free-source, release-free, release-pro, browser]`); `scripts/prefix-rename/mapping.yaml` (the `psl-2-5` rows).

## Phase 1: Mechanical checks (collect-all, sequential)

Each with `echo "exit=$?"` read off the command:

1. `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5`: exit 0. `npm run check:prefix`: exit 1 expected. The total equals the psl-2-1 baseline minus the four slices' baseline counts, adjusted for any rows the slices added (from their handoffs' Deviations).
2. `npm run type-check`, `npm run type-check:pro`, `npm run lint`, `npm run test -- --run`, `npm run test:pro -- --run`, `npm run check:free-source`.
3. Docker preflight, `make test` (both suites, no premium skip line), `make check-pot`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`.
4. `npm run build:free`, `npm run build:premium`.
5. `npm run release:free`, then `npm run release:pro` (never concurrently).

## Phase Sw: Sweep verification

- **Sw1/Sw2.** Re-run the slice sweeps, plus `npm run check:prefix -- --include-docs --slice psl-2-5` (no hit in `docs-site/src/assets/screenshots/manifest.yaml`). Then, independently, build a fixed-string token file from the `old` of every `psl-2-5` row with `match: literal`, and run each `regex` row's `pattern` separately with `rg -n -P -e`. Sweep two places:
  - the checker's domain, read from the `DOMAIN_ROOTS` and `EXCLUDED_PATHS` constants exported by `scripts/check-prefix-sweep.mjs` (one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry; the import has no side effect): `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F -f <token file>`;
  - both plugin `dist/` trees, the built bundles, with `rg -uu -g '!*.map' -n -F -f <token file>` (the root `.gitignore`'s `dist` rule hides them from plain `rg`).

  Classify each hit:
  - a source hit in an `EXCLUDED_PATHS` entry, or one an allowlist rule covers: fine;
  - a hit in a tracked tree outside the domain: an informational residual for psl-2-7;
  - any other source hit, and any dist hit (a stale bundle or a missed source): a High finding.
- **Sw4, confounders.** Unchanged: `sek-preview-error`, `data-sek-preview` and every `data-sek-*`, `sek:*` events, `sek-selector-view`, `window.sekInit` / `sekDestroy`, CSS classes, the Tier A dataset keys `sekGlobalSectionsRow` / `sekSectionsListRow`.
- **Sw5.** Re-run the pre-substitution cross-check over `git diff --name-only` (monorepo and `git -C docs-site diff --name-only`).

- **Sw6, the starterkit Composer name (maker decision, 2026-11-25).** Confirm `mapping.yaml` carries the `theme-starterkit-composer-name` row (`sek/starterkit` → `sekeditor/starterkit`, `assigned_task: psl-2-5`), that `allowlist.yaml` no longer has the `starterkit-composer-name` rule, and that `git diff -- scripts/prefix-rename/reconciliation.md` changes exactly the `sek/starterkit` form line (now `row:theme-starterkit-composer-name`), the two Disposition-summary counts (`allow` 467, `row` 470) and one dated note; nothing else (`reconcile.mjs` must not have been run: it would rewrite psl-2-1's baseline tables). `site/web/app/themes/starterkit/composer.json` names `sekeditor/starterkit`, and `git diff -- site/web/app/themes/starterkit/composer.lock` changes only `content-hash` (plus `plugin-api-version` if the generator recorded a different container Composer). Run `composer validate --no-check-publish` for the theme in the free stack's `php-cli` container (`docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html/web/app/themes/starterkit php-cli …`): it must not report the lock as out of date. A missing row, a surviving rule or a stale lock hash is a finding.

## Phase 2a: Wire names on both sides

- **Route table.** From the PHP `register_rest_route` calls, list every route with its namespace. For every JS, e2e and test caller (`rg -n -F 'sekeditor/v1'` and `'sekeditorp/v1'` over `src/`, `pro/src/`, `PRO/admin/`, `tests/`), confirm the namespace matches the route's owner. A Pro route called on `sekeditor/v1`, or a free route on `sekeditorp/v1`, is a High finding.
- **Handles.** Pro's dequeue list names free's renamed handles exactly (`rg` both sides); the ESM filters compare renamed handles.
- **Window globals.** `window.sekeditorCurrentValues` writer (`src/App.tsx`) and reader (`src/integrations/yoast/index.ts`) agree; `__sekeditorPreviewCleanup` declared and used consistently; the three dead `wcp*` localizations are gone with no reader left (`rg -n -F` each old name over the whole tracked tree); `sekeditorpMassMigration` written by PHP and read by Pro's TS, tests and e2e.
- **Tier A and `check:free-source`.** `TIER_A_IDENTIFIERS` carries the new name and not the old. The generator's re-measure of `orphaned` matches `rg -o -w -F orphaned src | wc -l` and `rg -l -w -F orphaned src | wc -l` now, and `EXCLUDED_TOKENS`' evidence string states the current counts.
- **Rewrite rule.** The rule is added on every `init`, and served only after `rewrite_rules` is re-flushed, which reactivation or `wp rewrite flush` does. On each site, a `wp eval-file` script (`docker cp` into the php-cli container) prints whether `get_option('rewrite_rules')` holds a `sekeditor-preview/` rule and no `sek-preview/` rule. Remove the script afterwards.
- **Theme edits are committed in this task.** Any prose-only theme rows psl-2-1 routed here are renamed, and the "State for psl-2-6" note lists every changed theme path.
- **Screen ids.** The renamed forms are `toplevel_page_sekeditor-config`, `config-editor_page_sekeditor…` / `config-editor_page_sekeditorp-…`, `admin_page_sekeditor…`, and their `load-…` hooks, or whatever the mapping says. The `config-editor_page_` prefix is unchanged. `rg -n -F -e 'config-editor_page_sek-' -e 'admin_page_sek-' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro tests` returns nothing.

## Phase 2: Browser and Playwright (only if Phase 1 is green)

- **Bundle freshness** (`evaluator/prompt.md` § Bundle Freshness Check): both plugin dists are newer than the newest `src/` and `pro/src/` edit; rebuild if not.
- **Changed-value sweep** of `tests/e2e/` for every renamed value as a stable substring (old values gone; every spec asserting a new value is dispatched).
- **Playwright**, sequentially: `npx playwright test --project=spot-check-free --output test-results/psl-2-5-eval-free`, then `--project=spot-check-premium --output test-results/psl-2-5-eval-premium`, with post-run cleanup after each.
- **agent-browser** on both sites (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `browser-testing.wp-login-flow`; quote `admin.php?page=…` URLs):
  - the editor loads, its enqueued tags carry `sekeditor-` ids and no `sek-` handle id; a save round trip reads back `_sekeditor_data`;
  - live preview: the iframe POSTs to `/sekeditor-preview/<id>/…` and renders (capture per `commands.json` → `browser-testing.sek-preview-payload-capture`, patching the iframe's `contentWindow.fetch`);
  - the Yoast bridge: `typeof window.sekeditorCurrentValues === 'object'` and `window.sekCurrentValues === undefined` in the editor page;
  - every renamed admin page loads at its new slug; one old slug no longer resolves to the page (WordPress's "Sorry, you are not allowed to access this page." or a redirect);
  - on the premium site, with the theme gate for the Global Sections screens (only `sage` ships `config/post-types/global.yaml`; read the active theme, switch if needed, restore afterwards; `evaluator/prompt.md` § Config-Gated Premium Screen): the four Pro islands mount at their new slugs; one Pro REST request goes to `sekeditorp/v1`; the page editor loads exactly one editor bundle (Pro's dequeue of free's handle still works).
  Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

## Phase 3: Qualitative review

- PHPUnit enqueue tests keep their paired positive and negative assertions under the renamed screen ids (lesson `negative-enqueue-assertion-discipline`).
- No compatibility routes, alias handles or duplicate window globals for the old names (zero users, D7; lesson `refactors-replace`).
- The docs-site manifest edit is limited to slugs, and the handoff names the captures that show a URL bar.
- TS changes follow project conventions (no barrel imports; types updated where a global's name is declared).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the Sw results (source and dist), the wire-name tables, the rewrite-rule reads, the Playwright results with output dirs, the browser results, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
