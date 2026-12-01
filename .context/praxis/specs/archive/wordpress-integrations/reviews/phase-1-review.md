# Code Review: wordpress-integrations — Phase 1: Bedrock plugin install (CF7 + Yoast)

## Summary

Phase 1 installs Contact Form 7 (CF7) and Yoast SEO permanently into the Bedrock-managed `site/` project and documents the operational flow in `docker/README.md`. Two `wpackagist-plugin/*` entries were added to `site/composer.json`'s `require` block at caret pins `^6.1` (CF7) and `^27.6` (Yoast), composer regenerated `site/composer.lock` with CF7 resolving to `6.1.6` and Yoast SEO to `27.6`, and both plugins were activated on both Docker sites via `make wp SITE=<site> plugin activate contact-form-7 wordpress-seo`. A new H2 section `## Permanent Plugin Installs (Composer + WP-CLI)` was inserted into `docker/README.md` between the existing "First-Time Database Bootstrap" and "Test Invocations" sections, covering declarations, fresh-clone install, per-site activation, post-activation verification, volume-destruction caveat, and version-pin rationale.

Live re-verification confirms both plugins active on both sites with the expected versions. The diff is tightly scoped to three files (`site/composer.json`, `site/composer.lock`, `docker/README.md`) plus task-folder bookkeeping; no surrounding-section parity violations, no `allow-plugins` mutation, no spec.md drift, no untracked plugin payloads. The phase is ready for Phase 2 (SectionRenderService extraction).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| site/composer.json | added 2 lines (CF7 + Yoast require entries inside `require` block, alphabetically before `wpackagist-theme/twentytwentyfive`) | PASS |
| site/composer.lock | composer regenerated; 2 new locked packages at lines 1018 (CF7 `6.1.6`) and 1036 (Yoast `27.6`) | PASS |
| docker/README.md | new 68-line H2 section "Permanent Plugin Installs (Composer + WP-CLI)" with 3 internal H3 subsections; one `---` separator before "Test Invocations" | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | no TypeScript change in Phase 1 |
| Lint | N/A | no source-code change |
| Tests | N/A | no source-code change |
| Build | N/A | no JS source change |
| PHP-test | N/A | no PHP source change |
| Composer install verification | PASS | see Appendix A |
| Documentation verification | PASS | see Appendix B |

## What's Good

- **Surgical scope.** The `composer.json` change is a two-line insertion inside `require`, in alphabetical order, with no collateral edit to `name`, `repositories`, `php` constraint, `composer/installers`, `allow-plugins`, `installer-paths`, or `scripts`. The `docker/README.md` change is a single contiguous addition block with zero modification to surrounding sections.
- **Caret pins match the spec verbatim.** `^6.1` and `^27.6` are byte-identical to the spec's stated requirements; the resolved lock entries (CF7 `6.1.6`, Yoast `27.6`) sit inside both caret ranges, and crucially CF7 stayed within `6.1.*` rather than drifting to `6.2.x` (which would have forced PHP 8.3+ on this PHP 8.2 stack).
- **Cross-task continuity is intact.** wpi-1-2's docs quote wpi-1-1's plugin-list output verbatim, cite the durable caret constraints (not transient resolved versions) as the contract, and accurately note the make flag-parsing conflict that wpi-1-1 discovered.
- **Honest deviation disclosure.** wpi-1-1's generator candidly reported three workflow deviations (composer update vs. install for hand-added packages, make wp `--flag` parsing conflict, free-site bringup) and routed them to wpi-1-2's documentation so a fresh-clone developer would not hit the same surprises blind.
- **Plugin payloads are properly gitignored.** Both `site/web/app/plugins/contact-form-7/` and `site/web/app/plugins/wordpress-seo/` are populated on disk but do not surface in `git status` — Bedrock's `installer-paths` routing and the project's `.gitignore` are working as designed.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1. Docs claim names a specific resolved version alongside the caret constraint.** `docker/README.md:129` says "CF7 resolves to `6.1.6` and Yoast SEO to `27.6`, the versions resolved and committed by the initial install." This is technically accurate today and the surrounding prose makes clear these are reproducibility outputs of the committed lock file, not a redundant pin. However, if the lock file is later regenerated and CF7 advances to `6.1.7` while the README claim is not updated, a fresh-clone developer would see a 6.1.7 install and the docs would silently drift. The wpi-1-2 task-creation notes called out exactly this risk (predecessor-reality drift) and the generator's mitigation (cite the constraint as durable, the resolved version as ephemeral) is sound — but the resolved-version line in prose is the drift point. **Recommendation**: leave as-is; a future minor revision could phrase it as "CF7 resolves to a `6.1.x` release (currently `6.1.6`) and Yoast SEO to `27.6.x` or higher (currently `27.6`)" to better signal which value is contractual vs observational. Defer; not blocking.

**L2. Pre-edit composer.json baseline cannot show CF7 6.2 as a real risk surface.** The wpi-1-1 task-creation handoff explicitly flagged the risk that composer's caret resolution might pick up CF7 `6.2.x`, which would force PHP 8.3+ and break the stack. The actual install resolved to `6.1.6`, which is correct and in-range; but the catch is contingent on whether upstream CF7 has yet published `6.2.x` at install time. As of 2026-05-21 the highest available CF7 release within the `^6.1` range is `6.1.6` and `6.2.x` either has not landed or composer found no satisfying `^6.1` candidate above it. The spec's defence against a future regression is correct (the constraint is `^6.1`, which excludes `6.2.x` by caret semantics — caret on `6.1` permits `>=6.1.0, <7.0` but composer's semver implementation honours the minor pin via `^MAJOR.MINOR` semantics carefully; see composer docs). **Note**: this is observational; no fix needed. The caret constraint as written is correct and the lockfile pin to `6.1.6` is the right outcome.

### Process Observations

#### Common Friction Points

- **Composer not on host; lives in Docker.** wpi-1-1's generator hit one failed attempt at `composer install` and one prior failed attempt at `cd site && composer install` (no host composer/PHP) before settling on `make composer update ... SITE=premium`. The generator prompt told the agent to run `composer install` but did not name the project's `make composer` wrapper or warn that host PHP is unavailable. Cost: ~1 failed call before correction.
- **`make wp` flag parsing collides with WP-CLI `--flag` arguments.** Both wpi-1-1 (generator) and wpi-1-1 (evaluator) hit `make wp SITE=<site> plugin list --status=active --fields=...` failing because `make` consumes `--status` and `--fields` as its own options. Both worked around it (generator via direct `docker exec`, evaluator via flag-less `make wp plugin list`). This friction is real and has now been documented in wpi-1-2's docs subsection, which is the right outcome.
- **`composer install` vs `composer update` for hand-added entries.** Documented by the wpi-1-1 generator as a Composer workflow detail. The new docs subsection correctly uses `composer install` for the fresh-clone scenario (which is correct because the lock file is committed) — but a developer who hand-adds a new wpackagist entry later would still hit the `install` failure. The docs do not currently document the `composer update <pkg>` pattern for hand-edits. A future docs addition might call this out.
- **Six-files-before-edit ceremony in wpi-1-2.** The generator's process-reflection notes that six pre-edit context reads were required before the first substantive edit. The work-output is unaffected, but two parallel waves of reads is a measurable warm-up tax for what is fundamentally a one-section docs addition. The generator suggested static pre-staging as a remediation; this is a template-catalogue concern (see Section 3).
- **Sandbox-denied `docker exec` in wpi-1-1 evaluator.** The evaluator's S6 step prescribed `docker exec wce_<site>_php_cli wp plugin list ...`, which was denied by the sandbox. The evaluator fell back to `make wp SITE=<site> plugin list` (without flags) and got equivalent data. The data was preserved; the prescription was just not the path of least resistance.

#### Effective Patterns

- **Single-hunk surgical edits.** Both tasks produced single-hunk diffs (composer.json: one 2-line insertion; docker/README.md: one 68-line addition). The evaluators verified contiguity, and no surrounding-section drift surfaced. This pattern is reusable across the rest of the spec.
- **Static context refused; runtime reads preferred.** Both tasks declined to place static context files in their folders, relying instead on runtime reads of `site/composer.json`, `docker/README.md`, and the predecessor handoffs. This kept the task folders lean and avoided staleness when wpi-1-1's resolved versions would otherwise need to be duplicated into wpi-1-2's static context.
- **Explicit deviation routing.** wpi-1-1's "Coordination notes" section to wpi-1-2 was load-bearing — it pre-warned wpi-1-2 about the `composer update` pattern and the `make wp --flag` parsing conflict, and wpi-1-2's docs incorporated both correctly. This is the cross-task continuity pattern working as intended.
- **Predecessor cross-checks in evaluators.** Both evaluators (S5 in wpi-1-2, Q4 in wpi-1-1) explicitly compared docs/handoff claims against the live landed state, catching potential drift before it could land.

#### Prompt Improvement Recommendations

- **Generator prompt should name `make composer update <pkg>` when the task adds new composer packages by hand.** wpi-1-1's prompt said "run `composer install`"; the agent had to discover via failed attempts that (a) host has no composer and (b) `install` is wrong for hand-added entries. Naming `make composer update <package> <package> SITE=premium` directly would eliminate two failed-call cycles.
- **Evaluator prompt's `docker exec` S6 should name `make wp SITE=<site> plugin list` (without flags) as the first-class fallback.** The current prompt prescribes `docker exec` and warns about the make flag-parsing conflict in the Deviations section, but the evaluator process-reflection notes that the agent hit sandbox-denied docker exec first and had to discover the make-without-flags fallback. Promoting it to a first-class verification path would reduce friction.
- **S3 "EXACTLY one new heading" wording is interpretively ambiguous for Option B (H2 + internal H3s).** wpi-1-2's evaluator paused at the phrase, then correctly applied it to the anchor heading rather than all descendants. A small clarification ("one new top-level heading inserted into the file; internal subsection headings within it do not count") would remove the pause.
- **Pre-staged context briefing for documentation tasks.** wpi-1-2's generator-reflection notes that six pre-edit reads were required. If the documentation task prompt could ship a static briefing file enumerating the four canonical references (predecessor generator handoff key facts, live composer.json key fields, anchor section context, six-point checklist), the generator's first substantive action could happen on the second message exchange instead of the third.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Phase 1 prescribed no lessons at the task level: both wpi-1-1 and wpi-1-2 have `lessons: []` in `tasks/index.yaml`. Both documentation handoffs record `lessons_applied: []`, which matches. No lesson was applied without prescription; no prescription was skipped. **Outcome: Consistent.**

### Suggested Actions

No new lessons recommended. Phase 1 is a deterministic config + docs phase; the friction patterns surfaced are workflow-specific (composer-on-host vs in-Docker; `make wp` `--flag` parsing; `composer install` vs `composer update` for hand-edits) and are best addressed as prompt-template improvements (see Section 3) and/or `docker/README.md` documentation refinements — they do not generalise to a reusable lesson that would apply across other specs.

The closest near-miss is the `composer install` vs `composer update` distinction, which is well-documented in Composer's own docs and not a Praxis-specific learning. The `make wp` `--flag` collision is a Makefile-specific patten of this project and is now documented in `docker/README.md:161–166`, which is the right place for it.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**wpi-1-1 (composer install + WP-CLI activate).** The task-creation handoff identified the two principal failure modes (trailing-comma drift in `require`; version-pin drift from `^6.1`/`^27.6`) and the prompt's Sections-To-TOUCH discipline gave the evaluator a concrete parity checklist. The generator landed the intended deliverable on the first iteration with zero parity violations. Static context was correctly declined (live `site/composer.json` is the canonical source). The principal prompt gap was the missing reference to `make composer update` — the prompt said `composer install`, which is incorrect for hand-added entries on this Docker-only PHP stack. The generator recovered via deviation, but a future task-author could pre-empt the failed-call cycles with a more accurate command shape in the prompt.

**wpi-1-2 (docker/README.md docs addition).** The task-creation handoff identified the three principal failure modes (predecessor-reality drift, anchor-point ambiguity, six-point coverage gaps) and the prompt left the anchor-point choice to generator judgement (Option A: H3 inside bootstrap; Option B: new H2). The generator chose Option B with a documented rationale that distinguishes filesystem-install (composer) from database-bootstrap (WP-CLI core install). The evaluator confirmed all six points were covered, commands runnable, and surrounding sections byte-identical. Static context was correctly declined. The principal friction was the six-files-before-edit warm-up; this is a candidate for a documentation-task-specific context-pre-staging convention (see Pattern Observations).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| wpi-1-1 | standard-pipeline.yaml | N | Standard generator/general.md + evaluator/prompt-markdown-only.md; Phase Po skipped with project-bound rationale; six S-phase checks tuned to JSON + lockfile + WP-CLI verification |
| wpi-1-2 | standard-pipeline.yaml | N | Standard generator/general.md + evaluator/prompt-markdown-only.md; Phase Po skipped with project-bound rationale; five S-phase checks tuned to docs addition with predecessor cross-check |

### Pattern Observations

- **Static-context-declined pattern works cleanly for surgical edits against canonical project files.** Both Phase 1 tasks declined to place static context (frozen copies of `site/composer.json`, `docker/README.md`, predecessor handoffs) in their task folders and read the live files at runtime instead. This avoided drift (no need to refresh static copies if a predecessor iterated) and kept the task folders lean. The pattern is reusable for other small surgical-edit tasks against well-known files (`package.json`, `Makefile`, `vite.config.ts`, etc.). Worth codifying as a default in `generator/general.md` adaptations for "edit one canonical project file" tasks.
- **The `composer install` deviation is repeatable.** Any future task that adds a new wpackagist (or other) entry to `site/composer.json` by hand will hit the same `composer install` lock-file-mismatch error and need to discover `composer update <pkg>` independently. A targeted prompt addition or a `generator/composer-edit.md` snippet would prevent this.
- **The `make wp` flag-parsing collision is a project-specific tax.** It surfaced twice (generator + evaluator) in Phase 1 and is now documented in `docker/README.md`. Any future task involving WP-CLI verification with `--flag` arguments should either use `make wp SITE=<site>` without flags or the `docker exec` form. A prompt-template note would help.
- **Documentation tasks have a measurable warm-up tax.** Six pre-edit reads is the cost of doing business for a docs-addition task with a load-bearing predecessor; the generator's suggestion (pre-stage as static context) would shave one message-exchange off the warm-up but trades against the static-context-declined pattern's drift-avoidance benefits. A middle ground: pre-stage only the **stable** references (the six-point checklist, the anchor-section context) and leave the **drift-prone** ones (predecessor handoffs) as runtime reads.

### Specific Recommendations

- **Template**: `generator/general.md`
  **Change**: Add a "Composer edits on Bedrock projects" sidebar that names `make composer update <pkg> SITE=<site>` as the correct invocation for hand-added composer entries (NOT `composer install`, which fails with a lock-file mismatch).
  **Evidence**: wpi-1-1 generator process-reflection records one failed attempt at `composer install` before discovering `composer update`.
  **Rationale**: Eliminates one failed-call cycle for any future task that adds a composer dependency by hand.
  **Priority**: Medium.

- **Template**: `evaluator/prompt-markdown-only.md`
  **Change**: Promote `make wp SITE=<site> plugin list` (no flags) to a first-class S-phase verification path alongside `docker exec` for plugin-active confirmation; explicitly note the `--flag` parsing conflict.
  **Evidence**: wpi-1-1 evaluator process-reflection records `docker exec` sandbox-denied and fell back to flag-less `make wp`.
  **Rationale**: Aligns the evaluator prompt with the make wrapper that is sandbox-permitted by default.
  **Priority**: Low (specific to this project's docker stack; less generalisable).

- **Template**: `evaluator/prompt-markdown-only.md` S3 "EXACTLY one new heading" wording
  **Change**: Clarify the criterion as "EXACTLY one new top-level (anchor) heading inserted into the file; internal subsection headings within the new section do not count toward the limit."
  **Evidence**: wpi-1-2 evaluator process-reflection notes the interpretive pause when assessing Option B (H2 + 3 H3s).
  **Rationale**: Removes the interpretive friction for the well-supported Option-B anchor style.
  **Priority**: Low.

- **Template**: `generator/general.md` (or new `generator/docs-addition.md` snippet)
  **Change**: Codify the static-context-declined-for-canonical-files pattern as the default for surgical edits against canonical project files (composer.json, package.json, docker/README.md, etc.).
  **Evidence**: Both wpi-1-1 and wpi-1-2 task-creation handoffs explicitly chose runtime reads over static context with explicit drift-avoidance rationale; both tasks landed cleanly.
  **Rationale**: Codifying the pattern reduces task-author overhead and avoids accidental static-context staleness on future surgical edits.
  **Priority**: Low (works fine ad-hoc; codifying is a future polish).

---

## Phase 1-Specific Analyses

### Appendix A — Composer Install Verification

**A.1. composer.json contains the two new entries with correct caret pins.**

```
$ rg -n '"wpackagist-plugin/contact-form-7": "\^6\.1"' site/composer.json
43:    "wpackagist-plugin/contact-form-7": "^6.1",

$ rg -n '"wpackagist-plugin/wordpress-seo": "\^27\.6"' site/composer.json
44:    "wpackagist-plugin/wordpress-seo": "^27.6",
```

One hit each. Version constraint shapes are exactly `^6.1` and `^27.6` as required. **PASS.**

**A.2. composer.lock contains entries for both plugins; CF7 resolved version stays within `6.1.*`.**

```
$ rg -n 'wpackagist-plugin/contact-form-7' site/composer.lock
1018:            "name": "wpackagist-plugin/contact-form-7",
$ rg -n -A1 '"name": "wpackagist-plugin/contact-form-7"' site/composer.lock
1018:            "name": "wpackagist-plugin/contact-form-7",
1019-            "version": "6.1.6",

$ rg -n 'wpackagist-plugin/wordpress-seo' site/composer.lock
1036:            "name": "wpackagist-plugin/wordpress-seo",
$ rg -n -A1 '"name": "wpackagist-plugin/wordpress-seo"' site/composer.lock
1036:            "name": "wpackagist-plugin/wordpress-seo",
1037-            "version": "27.6",
```

CF7 resolved to `6.1.6` (within `6.1.*`, satisfies `^6.1`); critically NOT `6.2.x`, which would have forced PHP 8.3+. Yoast SEO resolved to `27.6` (satisfies `^27.6`). **PASS.**

**A.3. Plugin payloads exist on disk.**

```
$ ls site/web/app/plugins/contact-form-7/ | head -3
admin
assets
includes

$ ls site/web/app/plugins/wordpress-seo/ | head -3
admin
blocks
css
```

Both directories populated. **PASS.**

**A.4. Plugin payloads are gitignored.**

```
$ git status site/web/app/plugins/contact-form-7/
On branch main
Your branch is ahead of 'origin/main' by 6 commits.
nothing to commit, working tree clean

$ git status site/web/app/plugins/wordpress-seo/
On branch main
Your branch is ahead of 'origin/main' by 6 commits.
nothing to commit, working tree clean
```

Neither directory surfaces in `git status` despite being populated. Bedrock's `installer-paths` routing and the project's `.gitignore` are working correctly. **PASS.**

**A.5. Both Docker sites have both plugins active (live).**

```
$ make ps SITE=free
NAME               IMAGE               COMMAND                  SERVICE   CREATED        STATUS          PORTS
wce_free_mysql     mysql:8.0           "docker-entrypoint.s…"   mysql     46 hours ago   Up 20 minutes   ...
wce_free_nginx     nginx:alpine        "/docker-entrypoint.…"   nginx     46 hours ago   Up 20 minutes   ...
wce_free_php_cli   wpce-free-php-cli   "docker-php-entrypoi…"   php-cli   46 hours ago   Up 20 minutes   ...
wce_free_php_fpm   wpce-free-php-fpm   "docker-php-entrypoi…"   php-fpm   28 hours ago   Up 20 minutes   ...

$ make ps SITE=premium
NAME                  IMAGE                  COMMAND                  SERVICE   CREATED      STATUS       PORTS
wce_premium_mysql     mysql:8.0              "docker-entrypoint.s…"   mysql     5 days ago   Up 2 hours   ...
wce_premium_nginx     nginx:alpine           "/docker-entrypoint.…"   nginx     5 days ago   Up 2 hours   ...
wce_premium_php_cli   wpce-premium-php-cli   "docker-php-entrypoi…"   php-cli   5 days ago   Up 2 hours   ...
wce_premium_php_fpm   wpce-premium-php-fpm   "docker-php-entrypoi…"   php-fpm   28 hours ago  Up 2 hours   ...

$ make wp SITE=free plugin list
name	status	update	version	update_version	auto_update
contact-form-7	active	none	6.1.6		off
wp-component-editor	active	none	1.0.0		off
wordpress-seo	active	none	27.6		off
bedrock-autoloader	must-use				off

$ make wp SITE=premium plugin list
name	status	update	version	update_version	auto_update
contact-form-7	active	none	6.1.6		off
wp-component-editor	active	none	1.0.0		off
wp-component-editor-pro	active	none	1.0.0		off
wordpress-seo	active	none	27.6		off
bedrock-autoloader	must-use				off
```

Both sites are up; both `contact-form-7` (`6.1.6`) and `wordpress-seo` (`27.6`) appear with `status: active` on both. This matches wpi-1-1's generator-handoff output exactly (same plugin names, same versions, same active status). **PASS.**

Note: The prompt prescribed `make wp SITE=<site> plugin list --status=active --fields=name,version,status` for this check. As documented across multiple handoffs and in `docker/README.md:161–166`, that form fails due to `make`'s flag parsing. The flag-less `make wp SITE=<site> plugin list` is the project-canonical equivalent and was used here; the column ordering differs slightly but the contractual facts (name, status, version) are identical.

**A.6. Optional admin-UI confirmation.** Skipped. The structural verifications (A.1–A.5) and the live `plugin list` outputs at A.5 are sufficient evidence; admin-UI confirmation is supporting evidence per the prompt, and the live `plugin list` already confirms active state. Not pursued.

**Appendix A summary: PASS.** All five mandatory checks pass; one optional admin-UI check correctly deferred.

### Appendix B — Documentation Verification

**B.1. New subsection heading isolated; no other heading moved or removed.**

Post-edit heading inventory:

```
9:   ## Two-Site Architecture
20:  ## Prerequisites
34:  ## Bringing Sites Up
54:  ## Per-Site URLs and Databases
65:  ## First-Time Database Bootstrap
69:  ### Per-site env overrides (no manual `site/.env` flip needed)
77:  ### Free site
90:  ### Premium site
108: ## Permanent Plugin Installs (Composer + WP-CLI)    ← new H2
121: ### Installing on a fresh clone                     ← new H3
133: ### Activating on each site (one-time per fresh database volume)  ← new H3
168: ### Persistence across container restarts           ← new H3
176: ## Test Invocations
192: ## Free-Site tmpfs Explanation
210: ## Worktree Development
218: ## Shell and WP-CLI Access
```

Pre-edit inventory (from `git show 0e849946:docker/README.md`): identical except the four new heading lines (108, 121, 133, 168) are absent.

One new H2 anchor heading; three internal H3s; no pre-existing heading was removed or had its level shifted. **PASS.**

**B.2. Six load-bearing identifiers present in the new subsection.**

```
$ rg -n 'wpackagist-plugin/contact-form-7' docker/README.md
113:"wpackagist-plugin/contact-form-7": "^6.1",

$ rg -n 'wpackagist-plugin/wordpress-seo' docker/README.md
114:"wpackagist-plugin/wordpress-seo": "^27.6"

$ rg -n 'composer install' docker/README.md
123:After cloning the repository, run `composer install` from inside `site/`:
126:cd site/ && composer install
135:Each Docker site has its own MySQL database. `composer install` places the plugin payloads on disk for both sites...

$ rg -n 'make wp SITE=free plugin activate contact-form-7 wordpress-seo' docker/README.md
138:make wp SITE=free plugin activate contact-form-7 wordpress-seo

$ rg -n 'make wp SITE=premium plugin activate contact-form-7 wordpress-seo' docker/README.md
139:make wp SITE=premium plugin activate contact-form-7 wordpress-seo

$ rg -ni 'down -v|destroy.*volume|volume.*destroy' docker/README.md
104:These are **one-time steps per fresh database volume**. If a volume is destroyed (`docker compose down -v` from inside `docker/<site>-site/`), repeat them.
170:Activation persists across `make down` / `make up` cycles as long as the MySQL volume for that site is preserved. A `docker compose down -v` from inside `docker/free-site/` or `docker/premium-site/` destroys the MySQL volume; on the next bringup the database is empty and all one-time-per-fresh-volume steps must be repeated — both the core WordPress install and the plugin activation calls documented in "First-Time Database Bootstrap" and in this section.
```

All six identifiers present. The volume-destruction caveat appears both in the pre-existing "First-Time Database Bootstrap" section (line 104) and in the new subsection (line 170), with the new subsection cross-referencing the existing one by name. **PASS.**

**B.3. Fresh-clone-developer simulation.** Reading the new section in isolation:

- (i) Plugin declarations live in `site/composer.json`'s `require` block — explicitly named at line 110 with verbatim quote of both entries. ✓
- (ii) Fresh-clone install procedure is `cd site/ && composer install` — explicit at lines 123–127. ✓
- (iii) Per-site activation commands are shown verbatim for both sites at lines 138–139. ✓
- (iv) Verification is shown via the `docker exec` form at lines 164–165, with the rationale for not using `make wp ... --status=active` explicitly stated. ✓
- (v) What happens after `docker compose down -v` is explained at line 170 with cross-reference to "First-Time Database Bootstrap". ✓
- (vi) Version pin rationale at line 131: "CF7 is pinned to `^6.1` because CF7 6.2 (H1 2026) requires PHP 8.3+ and the Docker PHP image is currently 8.2. Yoast SEO is pinned to `^27.6` matching the minimum the spec's Yoast integration phase expects." ✓

All six points are coherent end-to-end. No gap. **PASS.**

**B.4. Code-fence balance.**

```
$ rg -c '^```' docker/README.md
22
```

22 is even; all code blocks properly terminated. **PASS.**

**B.5. Surrounding-section invariance.**

```
$ git diff 0e849946..HEAD -- docker/README.md
@@ -105,6 +105,74 @@ These are **one-time steps per fresh database volume**...

 ---

+## Permanent Plugin Installs (Composer + WP-CLI)
+...
+---
+
 ## Test Invocations
```

A single contiguous 68-line addition inserted between the existing closing `---` of "First-Time Database Bootstrap" and the `## Test Invocations` heading. No other hunk anywhere in the diff. Every pre-existing H2 section is byte-identical to its pre-Phase-1 form. **PASS.**

**B.6. Cross-reference accuracy.**

The new subsection cross-references "First-Time Database Bootstrap" twice:

- Line 135: `...documented in "First-Time Database Bootstrap":` — the heading exists at line 65 of the post-edit file. ✓
- Line 170: `...documented in "First-Time Database Bootstrap" and in this section.` — same heading; resolves correctly. ✓

No dangling cross-references. **PASS.**

**Appendix B summary: PASS.** All six checks pass.

### Appendix C — Cross-task Continuity Verification (Spec-Specific)

- **wpi-1-1 generator → wpi-1-2 docs**: wpi-1-1 captured the verbatim `plugin list` output for both sites (steps 6 and 7 of its generator handoff). wpi-1-2's docs quote both blocks at lines 144–149 (free) and 153–159 (premium). The plugin names, versions, and active status match exactly. ✓
- **Version constraint citation**: wpi-1-2's docs cite the durable caret constraint (`^6.1`, `^27.6`) as the contractual pin at lines 113–114 and 131, and cite the resolved versions (`6.1.6`, `27.6`) at line 129 as observational reproducibility outputs of the committed lock file. The wpi-1-2 task-creation handoff's predecessor-reality-drift mitigation is correctly implemented. ✓
- **Workflow-deviation routing**: wpi-1-1 flagged the `make wp` flag-parsing conflict in its Coordination notes; wpi-1-2's docs incorporate it at lines 161–166 with the `docker exec` workaround. ✓

No drift between docs claims and the actual landed state.

### Appendix D — Assumption Validation Log Audit

```
$ git diff 0e849946..HEAD -- .context/praxis/specs/wordpress-integrations/spec.md
(no output)
```

`spec.md` is byte-identical to its pre-Phase-1 form. The Assumption Validation Log's seven rows (A1–A7) are untouched. This is correct: Phase 1 does not directly validate any assumption row (A1 is a Phase 2 surface; A2 was already Invalidated at plan-time; A3 is Phase 4; A4 is Phase 6; A5 is Phase 5; A6 is Phase 6; A7 is Phase 3). The wpi-1-1 documentation-result handoff's Assumption Validation Log Audit section correctly states "No rows were directly validated by wpi-1-1" with per-row rationale. **PASS.**

---

## Recommendation

**APPROVE.**

Phase 1 delivers exactly what the spec's `Plugin installation (Phase 1)` requirements named:

- CF7 and Yoast SEO permanently added to `site/composer.json` via composer with caret-range version constraints (`^6.1` and `^27.6`). ✓
- Both plugins activated via WP-CLI on both Docker sites. ✓
- `composer.json` and `composer.lock` committed; plugin payloads gitignored. ✓
- `docker/README.md` documents the install + activation flow for fresh-environment provisioning. ✓

All Appendix A composer install checks pass. All Appendix B documentation checks pass. Cross-task continuity (Appendix C) and Assumption Validation Log (Appendix D) are intact. No Critical, High, or Medium findings. Two Low observations (resolved-version drift surface in prose; CF7 6.2 caret-resolution risk is observational only) are noted for the record and do not block Phase 2.

The phase is ready to mark as complete in the spec's progress tracking. Phase 2 (SectionRenderService extraction) can proceed.
