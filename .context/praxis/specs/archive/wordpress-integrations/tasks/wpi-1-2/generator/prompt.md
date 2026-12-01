# Generator — wpi-1-2: Document Bedrock plugin install + WP-CLI activation flow in `docker/README.md`

You are a generator adding a new subsection to `docker/README.md` that documents the composer require → composer install → WP-CLI plugin activate flow for Contact Form 7 and Yoast SEO that the predecessor task (`wpi-1-1`) just landed in `site/composer.json` and on both Docker WordPress sites.

This is documentation only. There is no source-code change, no schema change, no environment change. The deliverable is exactly one edit to one file: `docker/README.md`. The new prose explains, for a fresh-clone developer, how the composer-driven install lands the plugin payloads and how WP-CLI activates them per site.

## Working Directory

All file operations run from this working directory:

```
/data/projects/wp-component-editor/
```

Do not silently omit the literal prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context to Read First

Read these before editing:

1. `docker/README.md` — the file you will edit. Read it in FULL. The "First-Time Database Bootstrap" section currently runs roughly lines 65-104 and is the canonical home for one-time-per-fresh-database-volume setup steps; the WP-CLI activation calls for `wp-component-editor` and `wp-component-editor-pro` live there. Your new subsection is the analogous "permanent composer-driven plugin install" documentation, and it sits naturally either as a subsection appended to "First-Time Database Bootstrap" OR as a new H2 section immediately after it — pick whichever produces the cleaner read flow against the live file.
2. `site/composer.json` — the file `wpi-1-1` modified. Read it now to see the actual landed shape of the two new `require` entries; use the live shape, not the plan's pre-edit line references. The two entries you are documenting are `wpackagist-plugin/contact-form-7: ^6.1` and `wpackagist-plugin/wordpress-seo: ^27.6`.
3. `.context/praxis/specs/wordpress-integrations/tasks/wpi-1-1/handoffs/generator-result-*.md` (latest iteration) — the predecessor's handoff. It carries the verbatim WP-CLI invocations that succeeded and the captured `plugin list --status=active` output for both sites. Quote from it where helpful to keep the docs faithful to what actually ran.
4. `.context/praxis/specs/wordpress-integrations/spec.md` — the Requirements section's "Plugin installation (Phase 1)" subsection is the authoritative shape for what the docs must convey.
5. `.context/praxis/specs/wordpress-integrations/project-plan.md` Phase 1 → wpi-1-2 — the original sketch of what the docs should cover.
6. `.context/praxis/config/commands.json` — site domains, credentials, WP-CLI patterns; reference these in the docs by pointing readers at them rather than by duplicating their content.

## Predecessor Output

Phase 1's first task (`wpi-1-1`) modified `site/composer.json` to add two entries:

```
"wpackagist-plugin/contact-form-7": "^6.1",
"wpackagist-plugin/wordpress-seo": "^27.6"
```

And ran four WP-CLI invocations:

```
make wp SITE=free plugin activate contact-form-7 wordpress-seo
make wp SITE=premium plugin activate contact-form-7 wordpress-seo
make wp SITE=free plugin list --status=active --fields=name,version,status
make wp SITE=premium plugin list --status=active --fields=name,version,status
```

Read the wpi-1-1 generator-result handoff to confirm the exact resolved versions and the verbatim `plugin list` output captured. Your docs should cite the canonical command shapes; the post-install `plugin list` examples in your docs should reflect what actually landed, not a hand-written guess.

**Verify reality before writing.** Run `rg -n 'wpackagist-plugin/contact-form-7' site/composer.json` and `rg -n 'wpackagist-plugin/wordpress-seo' site/composer.json` against the LIVE file to confirm the entries are present in the expected shape. If they are not (a regression, an incomplete pass-through from wpi-1-1, or a manual reversion), STOP and report — the docs would otherwise lie about the project's state.

## What This Task Accomplishes

A fresh-clone developer needs to know two things about CF7 and Yoast SEO in this project's Docker environment:

1. **The plugins are permanently declared.** They live in `site/composer.json`'s `require` block and `composer install` populates them under `site/web/app/plugins/{name}/` (gitignored by Bedrock's installer-paths). The developer does NOT install them through the WordPress admin's Plugins page.

2. **Per-site activation is one-time per fresh database volume.** Each Docker site has its own MySQL database; `make wp SITE=<site> plugin activate <slug>` flips the active flag on a per-site basis. The activation persists across `make down` / `make up` cycles as long as the MySQL volume is preserved; a `docker compose down -v` destroys the volume and the activation must be repeated.

The new docs subsection explains both points and gives the developer the exact commands to copy-paste.

## Where to Insert

Choose ONE of these two anchor points (your judgement; pick whichever produces the cleaner read flow):

**Option A — Subsection inside "First-Time Database Bootstrap"**: Add the new content as a `### Composer-driven plugins (CF7 + Yoast SEO)` H3 subsection immediately after the existing premium-site bootstrap block (currently around lines 90-104). The framing is "during initial bootstrap, after `core install` and after the wp-component-editor activations, run the composer install and the plugin activations for CF7 + Yoast".

**Option B — New H2 section after "First-Time Database Bootstrap"**: Add the new content as a separate `## Permanent Plugin Installs (Composer + WP-CLI)` H2 section between the existing "First-Time Database Bootstrap" section (ends ~line 104) and the next H2 ("Test Invocations", ~line 108). The framing is "permanently installed via composer; activate on each fresh database volume".

Option B is the cleaner narrative split (the bootstrap steps are core WP install; the composer-plugin install is a separate concern); Option A keeps everything one developer reads under "first-time bootstrap" in one place. Either is acceptable; record your choice in the handoff with rationale.

In EITHER case:

- Do not modify any other section of `docker/README.md`. The H1, the "Two-Site Architecture" table, "Prerequisites", "Bringing Sites Up", "Per-Site URLs and Databases", "Test Invocations", "Free-Site tmpfs Explanation", "Worktree Development", and "Shell and WP-CLI Access" must be byte-identical pre-edit and post-edit.
- Do not add a new H1.
- Keep heading levels consistent with the rest of the file (existing H2 sections use `## `, the file's tables use `| ... |`, the file's code blocks are fenced with triple backticks plus an optional language tag).

## What the New Subsection Must Cover

Write clear flowing prose with complete sentences (per `.frameworks/praxis/references/communication-style.md`). Reserve markdown for code blocks, tables, and headings. Avoid bullet lists unless the content is genuinely discrete items.

The subsection must convey:

1. **Where the plugin declarations live.** Name `site/composer.json`'s `require` block; quote the two entries verbatim with their version constraints; explain that Bedrock's `installer-paths` block routes them to `site/web/app/plugins/{name}/` and that those directories are gitignored.

2. **How a fresh-clone developer installs them.** The command is `composer install` from inside `site/` (`cd site/ && composer install`); composer reads composer.lock if present (preferred for reproducibility) or resolves from composer.json. The install populates the plugin directories on disk.

3. **How per-site activation works.** Show the activation command for each site, using the exact `make wp SITE=<site> plugin activate contact-form-7 wordpress-seo` shape (both plugins in one invocation; WP-CLI accepts multiple slugs). Show what the post-activation `make wp SITE=<site> plugin list --status=active` produces — cite the verbatim output from wpi-1-1's handoff, or run it yourself to confirm the current state.

4. **What persists and what does not.** Activation persists across `make down` / `make up`. A `docker compose down -v` from `docker/<site>-site/` destroys the MySQL volume; on the next bringup the database is empty and ALL one-time-per-fresh-volume steps must be repeated (core install AND the composer-plugin activations). Cross-reference the existing bootstrap subsections.

5. **Why this matters for the spec.** Briefly: subsequent phases (Phase 3 shortcode pass-through, Phase 4 Yoast integration, Phase 6 premium shortcode field) all depend on CF7 and Yoast being active in the dev environment. Mention this in one sentence as the motivation; do not turn it into a separate "Phase reference" subsection.

6. **Version pin rationale, one sentence.** CF7 is pinned to `^6.1` because 6.2 (H1 2026) requires PHP 8.3+ and the docker PHP image is currently 8.2. Yoast SEO is pinned to `^27.6` matching the minimum the spec's Yoast integration phase expects.

## Boundaries

You do not modify `site/composer.json`. wpi-1-1 already did. If the live `site/composer.json` does NOT contain the two entries, STOP and report — wpi-1-2 cannot document a state that does not exist.

You do not modify any other section of `docker/README.md` outside the new subsection (and any minor whitespace adjustment required to keep the file's blank-line conventions consistent at the section boundaries).

You do not modify `site/web/app/plugins/contact-form-7/`, `site/web/app/plugins/wordpress-seo/`, or any other file under `site/web/app/plugins/`. Those are managed by composer.

You do not run `composer install`, `composer update`, `wp plugin activate`, `wp plugin deactivate`, or any Docker-state-changing command. wpi-1-1 already ran them; you read the results. (You may run read-only commands like `make wp SITE=<site> plugin list --status=active` to verify the live state if your docs claim something about the live state that needs runtime confirmation.)

You do not run tests, type-check, or lint. The evaluator handles verification.

You do not stage or commit. The orchestrator owns commits.

You do not spawn sub-agents.

## Deliverable Contract

After your edit:

- `docker/README.md` contains a new subsection (H2 OR H3) covering the six points listed above, placed at one of the two anchor points described in "Where to Insert".
- `git diff docker/README.md` shows ONE contiguous addition region (the new subsection); the rest of the file is byte-identical pre-edit and post-edit.
- The new subsection mentions `wpackagist-plugin/contact-form-7`, `wpackagist-plugin/wordpress-seo`, `composer install`, `make wp SITE=free plugin activate contact-form-7 wordpress-seo`, and `make wp SITE=premium plugin activate contact-form-7 wordpress-seo` — verifiable via `rg`.
- `git status` shows ONLY `docker/README.md` modified outside the task folder.

## Self-Containment Check (Before Finishing)

After editing, confirm:

- `rg -n 'wpackagist-plugin/contact-form-7' docker/README.md` returns at least one hit.
- `rg -n 'wpackagist-plugin/wordpress-seo' docker/README.md` returns at least one hit.
- `rg -n 'make wp SITE=free plugin activate contact-form-7 wordpress-seo' docker/README.md` returns one hit.
- `rg -n 'make wp SITE=premium plugin activate contact-form-7 wordpress-seo' docker/README.md` returns one hit.
- `rg -n 'composer install' docker/README.md` returns at least one hit inside your new subsection.
- The new subsection reads coherently end-to-end. Re-read it specifically. A copy-paste that interrupts an existing sentence is a finding.
- The pre-edit surrounding sections are byte-identical via `git diff` — only the new addition region should appear.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one paragraph naming the new subsection, the anchor choice (Option A or Option B), and the rationale.
- **Files changed** — `docker/README.md` (with the new subsection's heading shown, e.g., `### Composer-driven plugins (CF7 + Yoast SEO)`).
- **Deviations** — "None." if you followed the prompt exactly. If you departed (different anchor choice's framing, different heading shape, different command examples, additional unrelated docs polish), name what changed and why.
- **Lessons applied** — Phase 1 prescribed no lessons. State "None prescribed."

After completing the edit, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns. Do not describe what you wrote.
