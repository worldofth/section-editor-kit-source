# Generator — ds-9.5-4: Capture completion

You are a generator completing the docs screenshot capture set. ds-4-2 ran the first
pass and left three gaps plus a quality issue that this task discharges:

1. `editor-inactive-fields-panel` — deferred (the seeded showcase had no orphaned/lost
   values, so the Inactive Fields panel never appeared).
2. `premium-global-sections-list` — deferred (the Global Sections admin page was not
   reachable/populated in the seeded premium showcase).
3. `premium-section-usage-list` — captured but empty (the usage index returned no
   ranked sections, so the table's data region was blank).
4. One or more admin PNGs were captured with `WP_DEBUG_DISPLAY` on and show a PHP
   notice/debug banner — re-shoot them at production quality.

Then update the manifest so no shot remains deferred.

Working directory: `/data/projects/wp-component-editor/`.

## Load-bearing disciplines

- **Capture is `agent-browser`, never Playwright** (`live-user-reproductions-belong-to-
  agent-browser-not-playwright`, weight 4). Run every capture through `agent-browser`
  on the MAIN thread (a dispatched subagent auto-denies `agent-browser`).
- **Fixture isolation** (`fixture-isolation-for-round-trip-tests`, weight 5). Every bit
  of state you seed to make a shot possible — the orphaned value, the usage-rankable
  sections, the saved global section — MUST be seeded as **database state** (post meta
  `_sek_data`, plugin tables) or via the demo importer, NOT by editing a committed
  section-config / theme YAML on disk. After capturing, revert any DB seed you made so
  the showcase returns to its prior state, and confirm `git status --porcelain` over
  `site/web/app/themes/` (and any committed config) is EMPTY. If you must reach a render
  target through a committed fixture, clone it — never save through the shipped file.
  Expect a `git checkout` denial from the destructive-git classifier; hand-revert via
  Read + Edit + `rm` if needed.
- **Capture-evidence is recorded for VERIFICATION** (`capture-evidence-verified-not-re-
  run-for-asset-gates`). The `[browser]` gate is your recorded road-test evidence in
  `handoffs/validation-evidence.md`; the evaluator verifies it (manifest↔on-disk
  reconciliation, non-zero sizes, determinism, no deferral remaining) rather than
  re-running. Record determinism (an `md5sum` equality across two captures of the same
  unchanged state) for at least one shot.
- **Product-tier discipline (load-bearing — ds-4-2 evaluator flagged a leak here).**
  Any manifest `description` or note you write about a premium surface (Section Usage,
  Mass Migration, Global Sections) says only WHAT THE IMAGE SHOWS and that it is a
  premium-download feature. NEVER name the gating mechanism — no `global.yaml`, no
  `AdminPages::registerMenu()`, no `$globalConfig !== null`, no capability/flag/menu-
  registration cause. If you diagnose the reachability cause in your own handoff, keep
  that diagnosis in the generator-result (an internal artefact), never in the committed
  manifest.

## Step 1 — Read the ground truth (runtime-read list)

No static context is staged. Read live:

- `docs-site/src/assets/screenshots/manifest.yaml` — the capture manifest (the four
  affected records: `editor-inactive-fields-panel`, `premium-section-usage-list`,
  `premium-mass-migration-admin`, `premium-global-sections-list`, plus the header
  comment declaring "2 are deferred-and-logged").
- `docs-site/src/assets/screenshots/RECIPE.md` — the capture recipe, determinism rule,
  screenshot invocation, and the deferred-shot top-up convention.
- `.context/praxis/config/commands.json` — the `browser-testing.screenshot` discipline
  (`--full` / `-f` BEFORE an ABSOLUTE path; never `--full-page`; never a repo-relative
  path), the `wp-login-flow`, the two showcase domains + credentials, the
  `classic-theme-testing.sek-data-manual-seed` envelope shape (full `{id, handle,
  templatePath, values}`, plain-JSON-string write, `content_tab` tab key), the
  `docker-db-query` TLS fallbacks, and `wp-eval-bootstrap-globals` (re-instantiate
  services inside the eval script; prefer `docker cp` + `wp eval-file`).
- `.context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md` and
  `generator-result-*.md` — the exact deferral reasons and top-up requirements you are
  discharging (read for continuity; the reachability diagnosis lives here, not in the
  manifest).
- The premium plugin source for the two admin surfaces you must make reachable/populate
  — the Global Sections admin registration + storage, and the Section Usage indexer +
  its `sections-ranked` REST route. Locate these under
  `site/web/app/plugins/section-editor-kit-pro/` (grep for the admin page slugs
  `sek-global-sections` and `sek-pro-section-usage`, the usage indexer, and the global-
  sections repository). Read them so your seeding matches what the admin surface reads.

## Step 2 — Docker + environment preflight

Confirm the stacks are up and reachable (idempotent):

```bash
make up SITE=free
make up SITE=premium
make isAccessible SITE=free
make isAccessible SITE=premium
```

Resolve container names via `make ps` (do not hardcode `sek_<site>_php_cli`). For any
DB read/write, use the `docker-db-query` fallbacks (the mysql client's TLS error makes
`wp db query` fail; use `$wpdb` via `wp eval`, or the mysql container directly with the
compose root password read from `docker/<site>-site/.env` — never hardcode creds).

**Disable `WP_DEBUG_DISPLAY` before capturing** so no PHP notice/debug banner appears in
any shot. Set it off in the running environment for the capture window (the gitignored
site `.env` / `wp-config` mechanism the stack uses — inspect how the stack sets
`WP_DEBUG_DISPLAY` and disable the on-screen display, keeping logging if you like).
Confirm an admin page renders with no banner before capturing. Restore the prior
setting when you are done if you changed a tracked file (it should be gitignored).

## Step 3 — Capture editor-inactive-fields-panel (free showcase)

The Inactive Fields panel appears when a page's stored `_sek_data` carries a value whose
field handle no longer matches the current section config (a lost/orphaned value). Seed
exactly that on the **free** showcase (`free.sek.dev.tom-hopkins.com`):

- Pick or create a `page` on the free site carrying a section instance, and add to its
  `_sek_data` a value under a field handle that is NOT in that section's current config
  (a deliberately orphaned handle). Use the full envelope shape and plain-JSON-string
  write from `commands.json` `classic-theme-testing.sek-data-manual-seed` — this is a DB
  seed, not a committed-fixture edit.
- Open the page in the editor, open the Inactive Fields panel (reduced-motion first,
  `snapshot -i`, then the panel), and capture full-page to the manifest `path` with an
  ABSOLUTE output path.
- Revert the seeded `_sek_data` to its prior value afterwards.
- The manifest record currently points `source.url` at the premium post-4 edit URL.
  Since you capture on the free showcase, update that record's `source.url` to the free
  page edit URL you actually used, and keep `reducedMotion: true`.

## Step 4 — Capture premium-global-sections-list (premium showcase)

Make the Global Sections admin list reachable AND populated on the premium showcase
(`sek.dev.tom-hopkins.com`), then capture:

- Diagnose why the list page was unreachable in ds-4-2 (read the premium plugin's
  Global Sections admin registration + repository) and seed a saved global section so
  the page both registers and shows at least one row (Name / Category / Updated /
  Actions). Seed via the plugin's own storage (DB table / post type the repository
  reads) — mirror how a real "save global section" write lands, re-instantiating the
  service inside a `wp eval-file` script per `wp-eval-bootstrap-globals`. This is DB
  state; do not edit a committed config to force it.
- Capture the list table full-page to the manifest `path` (ABSOLUTE output path,
  reduced-motion, `snapshot -i` first).
- Remove the seeded global section afterward if it persists outside the showcase's
  intended state, and confirm no committed file changed.

## Step 5 — Re-capture a populated premium-section-usage-list (premium showcase)

The Section Usage ranked table was blank because the usage index had no rankable
sections. Seed section instances the indexer ranks, refresh the index, and re-capture:

- Seed one or more `page`s (premium showcase) whose `_sek_data` carries section
  instances the usage indexer counts, then trigger the index refresh the plugin uses on
  save (invoke the usage indexer's `index_post` for each seeded post via `wp eval-file`,
  re-instantiating the service). Confirm the `sections-ranked` REST route now returns a
  non-empty ranking before capturing.
- Capture the populated ranked table full-page to the manifest `path` (ABSOLUTE output,
  reduced-motion, `snapshot -i`).
- Revert seeded post meta afterward; confirm clean `git status`.

## Step 6 — Re-shoot the WP_DEBUG_DISPLAY-bannered admin PNGs

With `WP_DEBUG_DISPLAY` disabled (Step 2), audit the committed admin-surface PNGs for a
visible PHP notice/debug banner. Read each candidate PNG (the Read tool renders images)
— the premium admin island shots (`premium-mass-migration-admin`,
`premium-section-usage-list`) and the two `config-editor-*` shots are the likely
carriers, but confirm by inspection rather than assuming. Re-shoot every PNG that shows
a banner at production quality (banner gone), overwriting the same `path`. If a shot has
no banner, leave it untouched — do not re-capture cleanly-shot images gratuitously.

## Step 7 — Update the manifest so no shot remains deferred

- Update the header comment that currently reads "21 of the 23 records have a captured
  non-empty PNG … 2 are deferred-and-logged (editor-inactive-fields-panel, premium-
  global-sections-list …)" to reflect that ALL records now have a captured non-empty
  PNG and none is deferred.
- Fix the `editor-inactive-fields-panel` `source.url` to the free page you used (Step 3).
- Leave `consumedBy` arrays as they are — wiring shots into pages is ds-9.5-5 /
  ds-9.5-6's job, not this task's. (`premium-section-usage-list` stays `consumedBy: []`
  here; ds-9.5-6 reconciles it.)
- Keep every premium `description`/note product-tier-label-only (see the tier discipline
  above). Do NOT add gating-mechanism prose.

## Step 8 — Record evidence

Write `handoffs/validation-evidence.md` as the road-test log: for each of the (up to
four) shots produced/re-shot, record the seed applied, the capture command, the ABSOLUTE
output path, the on-disk file + non-zero byte size, and the revert confirmation
(`git status --porcelain` empty over committed fixtures). Record the determinism
`md5sum` equality for at least one shot. State explicitly that `WP_DEBUG_DISPLAY` was
disabled for the capture window. If any shot genuinely cannot be produced, LOG it with
the reason (never fabricate or hand-edit a PNG) and carry it forward — but the task
target is zero remaining deferrals.

## Boundaries

- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.
- Do NOT edit any docs MDX page or the source-path prose — this task produces assets and
  updates the manifest only. (Wiring shots into pages is ds-9.5-5/ds-9.5-6.)
- Do NOT leave seeded DB state or a changed committed fixture behind.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`. Record deviations for: the
`editor-inactive-fields-panel` capture moving to the free showcase (with the manifest
`source.url` update); the seeding approach for each surface; and any reachability
diagnosis (kept in this handoff, NOT the manifest). Note that this task discharges
ds-4-2's two open coordination notes. Write the road-test evidence to
`handoffs/validation-evidence.md`. After the work, write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
