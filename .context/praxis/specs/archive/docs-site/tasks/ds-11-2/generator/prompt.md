# Generator — ds-11-2: Mass Migration examples in action (seeded captures + prose)

You are a generator adding depth to the Mass Migration documentation by capturing the premium
Mass Migration admin interface *with real migration targets in view*, and embedding those shots
with explanatory prose. Today `schema-evolution/mass-migration.mdx` describes the feature fully
in prose and embeds a single overview shot (`premium-mass-migration-admin`) — but the reader
never sees what "running a migration" actually looks like: the scope/operation picker, a
populated preview of pending changes, the per-row actions, and the apply-all path. This task
seeds a real migration scenario on the premium showcase, captures those states, and wires them
into the page.

Working directory: `/data/projects/wp-component-editor/`.

Manifest: `docs-site/src/assets/screenshots/manifest.yaml` (each record: `id`, `description`,
`source{url, viewport, selector, reducedMotion}`, `path`, `consumedBy`). Recipe:
`docs-site/src/assets/screenshots/RECIPE.md`. Capture discipline in `commands.json`
`browser-testing.screenshot`. Target page: `docs-site/src/content/docs/schema-evolution/mass-migration.mdx`
(read it first — its sections Scope / Preview / Per-row actions / Apply All / Rebuild Index /
Permissions describe exactly the surfaces you are capturing, and your prose should sit with the
matching section rather than duplicate it).

## Deliverable 1 — seed a real migration scenario (config-enablement, load-bearing)

The Mass Migration interface only shows migration targets when posts exist whose stored
sections carry a section (or post-type) config that declares `migrations:` rules AND those
posts are in the usage index. An empty preview is worthless as documentation. Apply
`config-enablement` (weight 1): the migration scenario's coordinate must resolve to a REAL
runtime handle that produces non-empty preview rows — verify that before capturing, do not
shoot an empty placeholder and call it "migrations in action".

Ground the seeding in what the e2e suite already proves is a working migratable setup — read
these at runtime rather than inventing a scenario:

- `tests/e2e/premium/mass-migration-admin.spec.ts` — the canonical end-to-end setup: how a
  migratable section + a post carrying pre-migration `_sek_data` is seeded so
  `GET /sek/v1/migrations/preview` returns rows, and how the admin page is driven. Mirror its
  scenario shape.
- `tests/e2e/fixtures/sections/mass-migration-test.yaml` — a section config that declares
  `migrations:` rules (the shape you need on the live showcase).
- `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` — its Sage
  template, so the seeded section renders in the premium (Sage/Blade) showcase.
- The **ds-10-review M1 UsageIndexer fix**: `Glob 'tasks/ds-10-review/handoffs/review-fix-result*.md'`
  and `'tasks/ds-10-review/handoffs/review-result*.md'`, read the M1 finding + its fix. That fix
  made the UsageIndexer index editor-saved posts, which is WHY seeding via an editor save + a
  **Rebuild Index** click now surfaces your seeded posts as migration targets. Ground the "real
  targets" claim in that fix, and use Rebuild Index (the button on the Mass Migration page) to
  bring the index current before you Preview.

Seeding mechanics: this is agent-browser on the MAIN thread against the live premium showcase
(`make up SITE=premium`; domain `sek.dev.tom-hopkins.com`; the premium theme needs its build —
see `commands.json` and prior capture handoffs). For any `_sek_data` you seed directly, follow
`commands.json` `classic-theme-testing.sek-data-manual-seed` (full `{id, handle, templatePath,
values}` envelope; plain JSON string, never `wp post meta --format=json`; `content_tab` tab
key) and the `docker-db-query` / `wp-eval-bootstrap-globals` fallbacks for any DB read/write
(the TLS `wp db query` trap + the bootstrap-global re-instantiation trap are documented there —
do not re-derive them). The exact seeding path (a throwaway migratable section registered on a
post type + a seeded post in the pre-migration shape, versus adding a `migrations:` rule to an
already-seeded Fieldwork section) is your call — choose the lowest-friction path that yields a
non-empty preview, and record it.

## Deliverable 2 — capture the interface with migrations in view

Capture on the premium showcase. Capture discipline (every shot): `agent-browser set media
reduced-motion` FIRST; `agent-browser screenshot --full <ABSOLUTE path>` — the `--full`/`-f`
flag BEFORE an ABSOLUTE path (`--full-page` and repo-relative paths BOTH fail silently, exit 1
no file). For a tighter element crop, scope to the target element / use `get box <selector>` +
a PIL crop as prior capture passes did (see the manifest header notes on `selector: viewport`
vs a named CSS selector). `snapshot -i` before interacting; scope any wysiwyg with `-s`. This
is agent-browser, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`,
weight 4).

**The completeness set — four UI states must be visible across the new shots:**

1. **Scope / operation picker** — the Section / Post Type scope tabs plus the handle selector
   for the active scope and the **Preview Migrations** button.
2. **Preview diff** — the populated pending-changes table (Post / Rule / Current Value / Shape
   / Actions / Status columns) with REAL rows from your seeded scenario.
3. **Per-row actions** — the per-row action affordances (Accept / Delete Value / Manually Edit
   / Preview). The Manually-Edit JSON editor or the Preview dialog is a good way to show this
   concretely; capturing the action set on a row is the minimum.
4. **Apply All** — the Apply All control and its processed/failed outcome (the results/failures
   reporting after an apply, or the control in context with a populated batch to apply).

The mapping of states → shots is your call: one shot may legitimately show two adjacent states
(e.g. the scope picker and the populated preview in one frame), and you may add a fifth if a
state reads better split. But EVERY one of the four states must be visibly present in at least
one embedded shot, and every new shot must be a manifest record embedded into
`mass-migration.mdx` with prose. Record the states → shots mapping explicitly in your handoff
so completeness is auditable against the named four-state set, not left to open judgement.

For each new shot, add a manifest record (`id`, `description`, `source{url, viewport, selector,
reducedMotion}`, `path` under `docs-site/src/assets/screenshots/`, `consumedBy:
[schema-evolution/mass-migration]`) and embed it into `mass-migration.mdx` beside the prose
section it illustrates, with a sentence explaining what the image shows.

### PRODUCT-TIER PIN (load-bearing — do not violate)

Mass Migration is a premium-download feature. Every new `description` and every new prose
sentence names only WHAT THE IMAGE SHOWS and, where tier is relevant, says "a premium-download
feature". Do NOT describe build flags, feature-flag groups, licensing layers, or any mechanism
by which the free/premium split is engineered. The badge answers only "free or premium
download". After writing, sweep your added descriptions + prose for gating exposition and
confirm zero — this is the same discipline the ds-4-2 / ds-6-1 / ds-10-3 reviews enforced.

## Manifest two-way reconcile

After all edits, the manifest must be a clean two-way index: every record → a present non-empty
PNG at its `path`; every new record's `consumedBy` (`schema-evolution/mass-migration`) actually
embeds it; every new embed in `mass-migration.mdx` is in its record's `consumedBy`. The existing
`premium-mass-migration-admin` overview shot stays as-is (do not remove it). No orphans, no
under/over-wiring. Record the reconcile in the handoff, and derive any shot-count total from the
reconcile-table sum (not a re-count in prose — per the ds-9.5-review T1 fix).

## Fixture isolation (weight 5 — load-bearing)

Per `fixture-isolation-for-round-trip-tests` (browser-path clause): every seeded fixture is
throwaway. That means BOTH:

- **On-disk fixtures** (any theme config / section YAML / template you added to reach the
  migratable state) — hand-revert via Read + Edit (expect a `git checkout` denial from the
  destructive-git classifier), and confirm `git status --porcelain -- site/ docker/` is empty
  at task end.
- **Database state** (seeded posts, seeded global/section rows, usage-index rows) — hard-delete
  the seeded posts/rows so the live showcase is left as found. The git-status check does NOT
  cover DB state, so call out the DB teardown separately in your evidence.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) Must be green
(`test-failures-never-out-of-scope`) — every new embed path must resolve.

## Record the capture evidence

Write a `validation-evidence.md` (or a clearly-headed section of your handoff) recording, per
shot: the exact `agent-browser` commands run (reduced-motion set first, absolute screenshot
path), the seeding done and its revert (both on-disk revert AND DB teardown), the proof the
preview was NON-EMPTY (the rows you captured), the determinism note, and the final
`git status --porcelain -- site/ docker/`. The evaluator VERIFIES this evidence and does NOT
re-run the capture (`capture-evidence-verified-not-re-run-for-asset-gates`, weight 2) —
docker/agent-browser are not assumed available at evaluator time.

## Boundaries

- Edit only `mass-migration.mdx`, the manifest, and add the new PNGs. No other page prose, no
  plugin/source edits (reading the plugin / e2e specs / fixtures for the migratable setup is
  fine). No new pages. Do NOT modify the committed e2e fixtures — clone/seed throwaway, do not
  edit `tests/e2e/fixtures/**` in place.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the seeded scenario (what you seeded,
where, grounded in the e2e spec + fixture + the ds-10-review M1 fix), the states → shots
mapping covering all four UI states, per-shot capture evidence (exact commands, absolute paths,
reduced-motion first, non-empty preview proof), the product-tier sweep result (zero gating
exposition), the new manifest records + their embeds, the two-way reconcile result, and the
fixture-isolation teardown (on-disk `git status` empty + DB rows deleted) and docs-build result.
Record the seeding approach and any finding-corrects-assumption as deviations
(`pre_approved: true`, `budget_counted: false`). Enumerate each prescribed lesson by id and how
it fired. Then write a process reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
