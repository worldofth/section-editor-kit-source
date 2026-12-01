# Generator Result — wpi-1-2: Document Bedrock plugin install + WP-CLI activation flow in `docker/README.md`

## What was implemented

A new H2 section — `## Permanent Plugin Installs (Composer + WP-CLI)` — was inserted into `/data/projects/wp-component-editor/docker/README.md` between the existing "First-Time Database Bootstrap" section and the "Test Invocations" section (Option B from the prompt's two anchor choices). The section is self-contained at 74 lines of addition; no other section of the file was modified.

**Anchor choice rationale (Option B):** The "First-Time Database Bootstrap" section documents per-database-volume state: core WordPress install and activation of the wp-component-editor / wp-component-editor-pro plugins. Those steps operate against the MySQL volume. The composer-driven plugin install operates against the filesystem (the `site/web/app/plugins/` mount), which is shared by both sites and does not depend on which site's database volume is current. Keeping the two concerns in separate H2 sections makes the distinction explicit: "First-Time Database Bootstrap" is about the database; "Permanent Plugin Installs" is about the filesystem + per-site activation flag. A fresh-clone developer reading top-to-bottom encounters the filesystem install step before connecting to any Docker site, which matches the actual setup sequence.

The new section covers all six required points:

1. Where the plugin declarations live — names `site/composer.json`'s `require` block, quotes both entries verbatim with their version constraints, identifies Bedrock's `installer-paths` routing to `site/web/app/plugins/{name}/`, and states the directories are gitignored.
2. How a fresh-clone developer installs them — `cd site/ && composer install` reading the committed lock file; names the resolved versions (CF7 `6.1.6`, Yoast `27.6`).
3. How per-site activation works — shows the exact `make wp SITE=free plugin activate contact-form-7 wordpress-seo` and `make wp SITE=premium plugin activate contact-form-7 wordpress-seo` invocations; quotes the verbatim `plugin list` output from wpi-1-1's handoff for both sites; and documents the `docker exec` workaround for the `--status`/`--fields` flag-parsing conflict that make causes.
4. What persists and what does not — activation survives `make down` / `make up`; a `docker compose down -v` destroys the MySQL volume and all one-time steps must be repeated; cross-references the "First-Time Database Bootstrap" section.
5. Why this matters for the spec — one sentence naming CF7 (Phase 3 shortcode pass-through) and Yoast SEO (Phase 4 content-analysis integration, Phase 6 premium shortcode field).
6. Version pin rationale — CF7 `^6.1` due to CF7 6.2's PHP 8.3+ requirement against the current PHP 8.2 Docker image; Yoast `^27.6` matching the spec's Yoast integration phase minimum.

## Files changed

- `/data/projects/wp-component-editor/docker/README.md` — Added new `## Permanent Plugin Installs (Composer + WP-CLI)` H2 section (74 lines) between the "First-Time Database Bootstrap" section and the "Test Invocations" section. No other section was modified.

## Deviations

**`make wp SITE=<site> plugin list` documentation**: The prompt said the docs should show what the post-activation `make wp SITE=<site> plugin list --status=active` produces. The wpi-1-1 handoff's Coordination notes explicitly warned that `make wp SITE=<site> plugin list --status=active --fields=name,version,status` fails because `make` interprets `--status` and `--fields` as its own option flags. The section therefore documents the `docker exec` invocation form instead and names the make flag-parsing conflict as the reason. The verbatim `plugin list` output is quoted faithfully from wpi-1-1's handoff (steps 6 and 7). This deviation is consistent with wpi-1-1's explicit coordination note to downstream documentation tasks.

## Coordination notes

None. This task documents state produced by wpi-1-1 and does not touch any sibling task's deliverable. The next task in the phase (wpi-2-1) operates on PHP source files and has no dependency on this documentation.

## Lessons applied

None prescribed. State: "None prescribed."
