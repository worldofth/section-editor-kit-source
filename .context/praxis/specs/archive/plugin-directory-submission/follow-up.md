# Follow-Up — plugin-directory-submission

Items deferred at closure (`pds-review-full`, 2026-10-13). Each item names its source, priority and rough scope. This stub seeds a future create-spec invocation; it is not a plan.

**Not a closure summary.** The `completed.yaml` entry (written by `pds-final`) records what plugin-directory-submission built; the items below are out of its scope.

Paths: `FREE` = `site/web/app/plugins/section-editor-kit`. `progress/`, `tasks/`, `reviews/` and `spec.md` are relative to `.context/praxis/specs/plugin-directory-submission/`. Closure tokens live in `progress/session-033.md` (the pds-review-full closure session). The maker's closure decisions are in `tasks/pds-review-full/handoffs/human-decision-result-1.md` (cited below as `HD`).

## go-live (absorbed Phase 6 items; traceability only, go-live owns them)

### G-1. Domain swap, readme docs links, no-bypass `release:free`
- **Source**: go-live closure token, pds-review-full closure session (session-033); `spec.md` § Supersession of Phase 6.
- **Priority**: high (blocks a releasable `check:package`).
- **Scope**: go-live gl-1-2 (`.context/praxis/specs/go-live/project-plan.md`, gl-1-2). The live link check is gl-7-3. No work is owed here.
- **Rationale for deferral**: the domains are bought by go-live (D1/D2).

### G-2. Kit README swap, kit ZIP regeneration, `sek/render_mode` unzip check, kit `svgPath`, `[ms-6-2]`
- **Source**: go-live closure token, pds-review-full closure session (session-033); `spec.md` § Inbound Coordination Notes `[ms-6-2]`; `HD:39` (maker answer 4 = b).
- **Priority**: medium.
- **Scope**: go-live gl-4-5, retargeted to the GitHub release; it also closes marketing-site's register copy. gl-4-5 now also fixes the kit themes' relative `svgPath` (`starterkit-classic/blocks/{hero,feature-highlights}.yaml`, `starterkit/resources/views/blocks/{hero,feature-highlights}.yaml`) before the kit ZIP is regenerated, so the first public kit does not ship a 404ing icon. The general resolution rule stays P-2.
- **Rationale for deferral**: superseded with Phase 6.

### G-3. Release handbook: prefix rationale (incl. `sek_render_sections()`), Tier A re-derive step, SVN chapter
- **Source**: go-live closure token, pds-review-full closure session (session-033); `HD:36`.
- **Priority**: medium (Tier A: high before any release where Pro gained features).
- **Scope**: go-live gl-5-2. `release-wporg-svn.md` salvages pds-6-2 Blocks A–J, including the prefix table and the A3 decision point. The Tier A step (re-derive the pro-minus-free identifiers by pds-1-2's method and review new names into `TIER_A_IDENTIFIERS` in `scripts/check-package.mjs`) is now in go-live's plan, in gl-5-2's `release-free.md` shared section (added by pds-review-full review-fix).
- **Rationale for deferral**: superseded with Phase 6.

### G-4. Marketing copy: "YAML file plus a Blade template" framing
- **Source**: go-live closure token, pds-review-full closure session (session-033); pds-review-full L5; `HD:30,38`.
- **Priority**: medium (go-live launches the site that carries it).
- **Scope**: go-live gl-4-1, inside its existing copy table and maker approval gate: `marketing-site/src/components/sections/{MechanismGrid,MechanismSpine,ArticleReadingBody,CompareMatrix}.astro`. The classic render mode is the default (D2); `starter-kit.astro:70,99` describe the Sage kit and may stay.
- **Rationale for deferral**: the marketing-site spec is completed and go-live owns the launch copy.

## Future wp.org-submission spec (not yet created)

go-live's gl-final plans the stub for this spec and cites this section as its item list (`.context/praxis/specs/go-live/project-plan.md`, gl-final).

### F-S1. Submission runbook and review loop (AC 7)
- **Source**: future wp.org-submission closure token, pds-review-full closure session (session-033); `spec.md` § Supersession of Phase 6.
- **Priority**: high (for the wp.org listing).
- **Scope**: run go-live's `operations/release-wporg-svn.md` (unproven) for real: account, slug check, the pre-submission checklist (`pcp-report.md` § 9), upload, the review loop with fractional review-fix phases, the first SVN release and the `Stable tag` ritual. Inputs: `tasks/pds-6-2/generator/prompt.md`, `tasks/pds-6-3/`.
- **Rationale for deferral**: maker decision: live sites and a GitHub release first.

### F-S2. Contributors confirmation
- **Source**: future wp.org-submission closure token, pds-review-full closure session (session-033) (origin `[pds-4-2 → pds-6-2]`).
- **Priority**: high (submission-blocking).
- **Scope**: confirm `FREE/readme.txt` `Contributors: tomhopkins` against the created wp.org username; re-package after any edit.
- **Rationale for deferral**: the account does not exist.

### F-S3. A3 and A7 human-review dimensions
- **Source**: future wp.org-submission closure token, pds-review-full closure session (session-033); AVL A3 and A7 (`spec.md` § Assumption Validation Log).
- **Priority**: high.
- **Scope**: A3, the guarded `page.php` edit (on rejection, remove the offer from `StarterInstaller::plan()`; the plugin then ships template-only). A7, the un-minified `dist/` JavaScript as guideline #4 human-readable code. Flip both AVL dimensions in that spec.
- **Rationale for deferral**: only the wp.org reviewer can validate them.

### F-S4. Reviewer notes beyond the prefix
- **Source**: `tasks/pds-5-review/handoffs/human-decision-result-1.md:64,67` (sign-offs 1 and 4).
- **Priority**: medium.
- **Scope**: the generated production `composer.json` and the non-Packagist first-party `section-editor-kit/sek-core` (pds-6-2 Block J carries the composer sentence). The third-party vendor Plugin Check items (`pcp-report.md` § 8) are an account the maker keeps "for the human review"; pds-6-2 Block J has no line for them yet.
- **Rationale for deferral**: reviewer-facing material for the submission.

### F-S5. A5 precondition at submission
- **Source**: AVL A5 (`spec.md` § Assumption Validation Log); future wp.org-submission closure token, pds-review-full closure session (session-033).
- **Priority**: high.
- **Scope**: the docs and marketing sites live and every docs link returning 200 at the time of submission. go-live gl-7-3 proves it once; re-check before upload.
- **Rationale for deferral**: the submission is not in go-live.

### F-S6. `Tested up to` at submission
- **Source**: `tasks/pds-5-review/handoffs/human-decision-result-1.md:69` (sign-off 6); `pcp-report.md` § 9.
- **Priority**: medium.
- **Scope**: compare WordPress's latest major.minor with `Tested up to` before upload; a newer major.minor means a Bedrock bump and re-test first (pds-4-1's procedure). `make plugin-check` prints the comparison.
- **Rationale for deferral**: depends on the submission date.

## Product backlog

### P-1. Unknown keys inside `options` maps and `validation` rules dropped on save
- **Source**: product-backlog closure token, pds-review-full closure session (session-033) (origin `[pds-4.5-2 → pds-review-full]`); `HD:48`.
- **Priority**: low. Documented in `docs-site/src/content/docs/defining-sections/config-editor.mdx`; `showWhen` and `adornment` are `additionalProperties: false` in the schema.
- **Scope**: merge pass-through into already-transformed sub-objects in `FREE/includes/ConfigTransformer.php` and `src/lib/sectionsDataLayer.ts`, carrying the data-loss probe domain from `.context/praxis/templates/review/review-fix.md` (Data-loss tasks).
- **Rationale for deferral**: a second mechanism outside the Phase 4.5 design.

### P-2. Relative `svgPath` resolution
- **Source**: product-backlog closure token, pds-review-full closure session (session-033) (origin `[pds-4-review → pds-review-full]`); `HD:39,48`.
- **Priority**: medium (the kit themes ship it).
- **Scope**: decide theme URL vs plugin `dist` URL vs absolute-only for `useSvgSprite` (`src/hooks/useSvgSprite.tsx:24`), then align `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257` and the field type's docs. The kit themes' `hero.yaml:14` and `feature-highlights.yaml:34` are fixed by go-live gl-4-5 before the kit ZIP is regenerated (G-2); this item is only the general rule.
- **Rationale for deferral**: a product decision outside this spec.

### P-3. Children form's Multiple switch display
- **Source**: product-backlog closure token, pds-review-full closure session (session-033) (origin `[pds-4.5-3 → pds-review-full]`). **Priority**: low. **Scope**: `src/components/fields/ChildrenField.tsx` form state shows the switch off for a field stored with `multiple: true`. **Rationale for deferral**: display only; the save is correct.

### P-4. Config-editor labels not translatable
- **Source**: product-backlog closure token, pds-review-full closure session (session-033) (origin `[pds-5-2 → pds-review-full]`). **Priority**: low. **Scope**: `FREE/includes/AdminPages.php` `renderEditorPage()` field configs → `Strings`/`__()`, plus the `.pot`. **Rationale for deferral**: not a wp.org requirement.

### P-5. File-mod policy for the config editor and the demo removal
- **Source**: product-backlog closure token, pds-review-full closure session (session-033) (origin `[pds-5-2 → pds-review-full]`).
- **Priority**: low.
- **Scope**: decide whether `DISALLOW_FILE_MODS` locks `ConfigFileManager` writes and `StarterInstaller::uninstall()`. pds-5-review advised treating the two separately.
- **Rationale for deferral**: a product decision; D6 is met for the install.

### P-6. (removed: fixed inline at closure)
The non-object JSON body `TypeError` in the config save (pds-review-full L2, `reviews/phase-4.5-review.md:158`) was fixed by the pds-review-full review-fix (`FREE/includes/ConfigFormHandler.php` `is_array` guard reusing `invalidJsonData`, locked by a PHPUnit data-provider case), per `HD:27`.

### P-7. Setup-form defaults are Sage paths; Inactive Fields copy
- **Source**: `reviews/phase-2-review.md:179`; `reviews/phase-4.5-review.md:159`.
- **Priority**: low.
- **Scope**: classic-friendly defaults for the manual setup form's directory inputs (`FREE/includes/AdminPages.php`, `resources/views/blocks` and `config/post-types` today); the Inactive Fields panel copy in `src/strings/editor.ts`, which reads oddly for a hand-written key that is now kept.
- **Rationale for deferral**: UX polish.

## Process Notes (no successor-spec work owed)

- **H1 was fixed in this spec, not deferred.** Tailwind's automatic source detection made the shipped admin CSS depend on `.context/` and nested-repo prose; the maker chose to fix it here (`HD:21`) as closure-fix task `pds-998-1`, reviewed by `pds-998-review`, on which `pds-final` depends. Its register token names `pds-998-1` and is closed by that task.
- **Closing free-plugin release baseline.** The free ZIP at spec closure has sha256 `2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552` at HEAD `3db284bf3a63a06e6676da56c6ba22fdeef0665b`: 411 files, 474 zip entries, Version 1.2.0. It was re-proved by the pds-998-review review-fix's full closure re-proof, and the browser spot-check that moved into that review passed. `pds-998-1` made the ZIP independent of `.context/` and nested-repo prose and of local `.env*` files, so the sha reflects release inputs only. go-live gl-1-1's version bump will move it, so treat this as the pre-bump baseline, not a value to re-assert after the bump. It is a record, not owed work, so it is not a `G-n` item.
- The phases-table Status column is not maintained for planned phases (docs-site and marketing-site precedent). The template catalogue now asks `*-final` tasks to set it (pds-review-full Section 3 Rec 5).
- `pcp-report.md` § 9 is a Phase 5 record; its "owned by pds-6-1" rows are superseded by G-1 (closure note appended under § 9 by the pds-review-full review-fix, L4).
- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx:77-95` could link the `sek/render_mode` opt-in (`progress/session-015.md:65`).
- Pro `section-editor-kit-pro/includes/RestController.php` still has `error_log` calls (`reviews/phase-1-review.md:151`). Pro is outside this spec; go-live's Pro packaging checks may care.
- **Closure gate waiver: the browser spot-check.** Waived at the pds-review-full gate (`HD:58`, sign-off 6, option (b)). Rationale: the closure re-proof's Playwright spot-checks (free 25 passed + 2 skipped, premium 33 passed) ran green at HEAD and cover the screens pds-5-2 changed, and the H1 fix changes the shipped admin CSS anyway, so the live check moved into `pds-998-review`: agent-browser on the free dev site, load-only, the starter install screen by direct URL (`/wp/wp-admin/admin.php?page=sek-starter-install`) and the config editor, after the Tailwind source change, no saves. No other closure gate was waived (`HD:59`, sign-off 7: no unrun gates).
