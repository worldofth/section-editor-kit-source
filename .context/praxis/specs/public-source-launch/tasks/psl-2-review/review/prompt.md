# Review: psl-2-review — Phase 2 (Prefix rename)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 2 of the `public-source-launch` spec.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `2`
- Phase title: Prefix rename
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report exists).
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

The phase goal (`project-plan.md` § Phase 2): "Every PHP and PHP-registered identifier follows the D5/D6 mapping across both plugins, `packages/sek-core`, the themes, `starter/`, `demo-content/`, tests, tooling and runbooks. A fresh sweep returns zero hits outside the committed allowlist, and Plugin Check with prefixes enforced reports no prefix finding. (Docs-site pages are the one stratum left for psl-5-1, which closes it with the same sweep.)" Every public artefact that follows depends on this phase: the 1.0.1 release (Phase 3), the source export (Phase 4) and the indexed docs (Phase 5). After this phase, no public surface may carry the old prefix.

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-2-1** committed the mapping, allowlist and reconciliation under `scripts/prefix-rename/` and the `check:prefix` gate, from a boundary-free enumeration.
- **psl-2-2** renamed the namespaces and regenerated the Composer autoload.
- **psl-2-3** renamed functions, constants, `$GLOBALS` slots, starter globals, theme helpers, tooling regexes and runbook seds, across the version gate's edit order.
- **psl-2-4** renamed hooks and stored-data names, and ran a dev-only database rename on both Docker sites.
- **psl-2-5** renamed the wire names: the REST split, handles, page slugs and screen ids, the preview route and query vars, and window globals, with the Tier A follow-up.
- **psl-2-6** swept prose-only forms, diagrams and `commands.json` prose, and regenerated both `.pot` files and the starter-kit ZIP.
- **psl-2-7** proved completeness (fresh enumeration, zero-hit sweep, Plugin Check with a planted control, full suites) and flipped A3 and A8.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure. That includes the out-of-pipeline-commit sweep with prefix `psl`, run per repo: the monorepo, `docs-site` (psl-2-5 commits its screenshot manifest there) and `marketing-site` (psl-2-6 commits the kit ZIP there). It also includes each task folder's task-creation-review files, the open coordination-note sweep and the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 2 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

Maker decisions (spec D1 to D17, plan P1 to P8, 2026-11-24) and task-creation decisions (2026-11-25, recorded in the manifests):

1. D5/D6 mapping, P8 theme prefixes; zero users and no data migration (D7).
2. The slice ownership rule: a row's slice renames every occurrence across the sweep domain, prose included. psl-2-6 owns prose-only rows (never in a theme file), out-of-domain praxis files, and the regenerated artefacts.
3. The `[SEK]` log and error-message prefix is allowlisted as brand text.
4. psl-2-4's dev database rename ran agent-side, without a human gate, after a `mysqldump` backup of each dev database.
5. psl-2-3 edited the gitignored dev mu-plugin's `sekp_fs` uses; psl-2-4 its `sekp_fs_loaded` hook.
6. `commands.json` key names that spell old forms stay (they are cited by key); only prose values are rewritten.
7. Templates and `.frameworks/` residue is counted, not edited, and routed to this review.
8. Validations widened at task creation:
   - `check-pot`, `check-schema`, `lint-config` and `lint-config-field-types` on psl-2-2 to 2-5 and 2-7 (the Phase 1 review asked every slice to run the schema and config lints);
   - `test-pro` on psl-2-2 to 2-4 (psl-2-5 and 2-7 carried it in the plan);
   - `type-check-pro` and `check-free-source` on psl-2-5;
   - `release-free` and `plugin-check` on psl-2-4;
   - `type-check` and `lint` on psl-2-1.

   psl-2-4 also ran `type-check`, `type-check:pro` and `lint` as extra generator and evaluator gates, outside its validations, because it edits TypeScript strings.
9. Docs-site pages stay with the old names until psl-5-1. The psl-2-5 screenshot manifest's slugs are the one docs-site change.
10. The pre-brand `wce` identifiers in five diagrams (`overall-architecture`, `crud-operations`, `wordpress-integration-bridge`, `reconciliation-flow`, `recursive-nesting`) predate this spec's mapping. The first three were marked `outdated` by psl-2-5, and all five are counted by psl-2-6 for this review to decide.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** channel builds and the version bump to 1.0.1 (Phase 3), the export (Phase 4), docs-site pages (psl-5-1).

**Shell facts for every command below:**

- `rg` skips gitignored and hidden paths: sweeps over a `dist/` need `rg -uu -g '!*.map'`, with a positive control that must hit; hidden trees (`.context`) need `--hidden`. Sweep tracked files with `git ls-files -z | xargs -0 rg …`, and read the output, not `xargs`'s exit code.
- Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call.
- Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` at once; never run two Playwright processes at once.
- No host `php`, no `rg` inside the containers. Use `echo '--- <name>'` separators.

## Phase 2 focus areas (fold into Section 1 findings and the appendix)

- **Every gate, re-run independently.** Run the Docker preflight (`make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free` and `make isAccessible SITE=premium`). Then run each of these with its exit code read off the command: `npm run check:prefix` (exit 0), `npm run check:prefix -- --include-docs` (record the docs-site count psl-2-7 routed to psl-5-1), `npm run type-check`, `npm run type-check:pro`, `npm run lint`, `npm run test -- --run`, `npm run test:pro -- --run`, `npm run check:free-source`, `npm run check:docs-links`, `npm run check:schema`, `make test` (the premium suite ran), `make check-pot`, `npm run build:free`, `npm run build:premium`, `npm run release:free`, `npm run release:pro`, `bash scripts/plugin-check.sh`. Compare each count and result with the evaluators' recorded values; an unexplained difference is a finding.
- **Completeness, re-proven without the mapping** (lesson `enumerate-then-reconcile-for-completeness-contracts`). Rerun psl-2-1's enumeration from `scripts/prefix-rename/reconciliation.md`'s recorded commands, boundary-free and case-insensitive (a `\b` before `sek` misses `_sek_data`-shaped forms), over every stratum. Reconcile every distinct form to a mapping `new` form, an allowlist rule, or an out-of-scope disposition. Then run the spec's sweep tokens (`sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-`, `wcp`) independently of `check:prefix`, and audit every allowlist rule's hits. Any rule that covers an in-scope identifier is a High finding. Also sweep both plugin `dist/` trees and the release artifact `build/section-editor-kit/` with `rg -uu` for the mapping's `old` forms.
- **Plugin Check prefix enforcement.** Read psl-2-7's reading of `site/web/app/plugins/plugin-check/includes/Scanner/Prefix_Scanner.php` and `includes/Checker/Checks/Plugin_Repo/Prefixing_Check.php`, and check its line references against the files. In 2.1.0 every `PrefixAllGlobals` finding is a WARNING (`Prefixing_Check::add_result_message_for_file` forces `$error = false`), so `scripts/plugin-check.sh` exits 0 on one. The evidence is the WARNING items in `build/pcp-report.json` (`passes.<pass>[]`, each with its `type`, `code` and `file`). Read every pass: pass V is vendor-inclusive and carries the artifact's `includes/`, `starter/` and main file. An item is first-party unless its `file` is under `vendor/` but not under `vendor/section-editor-kit/`. At task creation, passes A and A_repo were `empty` (`path_forms`) and all first-party prefix items were in V and V_repo; check how psl-2-7 explained the empty passes. Re-run one planted unprefixed global in a scratch copy of `build/section-editor-kit/` through `ARTIFACT=<scratch> bash scripts/plugin-check.sh`; the plant appears as a first-party `PrefixAllGlobals` WARNING item. A real run then shows no first-party item in any pass (lesson `verify-framework-specifics-against-installed-source`). List the ignore layers again (lesson `scanner-default-ignores-hide-first-party-code`) and confirm the passes reach `starter/` and `vendor/section-editor-kit/sek-core`.
- **Free and Pro agree** (spec requirement "Free and Pro move together"; lesson `wp-cross-plugin-hook-contract`). Pro's three version predicates read the renamed constants. `wp plugin list` before and after one real request shows both plugins active on the premium site. The extension hook's fire and Pro's priority-4 listener use the same name. Build a fire/listen table for every renamed hook across both plugins and the themes. Every Pro REST caller is on `sekeditorp/v1` and every free caller on `sekeditor/v1`. Pro's dequeues name free's renamed handles. `sekeditorpMassMigration` is written and read consistently, and `TIER_A_IDENTIFIERS` carries it.
- **The browser, both sites.** `agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`; quote every `admin.php?page=…` URL. Then:
  - Save round trip with `_sekeditor_data` readback and `_sek_data` empty.
  - Live preview POSTs to `/sekeditor-preview/<id>/…` (capture per `browser-testing.sek-preview-payload-capture`).
  - The Yoast bridge reads `window.sekeditorCurrentValues`.
  - The starter install and remove flow on the free site.
  - The three themes render sections (starterkit and starterkit-classic on free, sage on premium; restore the active theme afterwards).
  - The four Pro islands at their new slugs, with the sage theme gate for the Global Sections screens.
  - A global section inserted between two sections round-trips, with the reference intact after reload.
  - Two Playwright projects, sequentially, into `test-results/psl-2-review-free` and `test-results/psl-2-review-premium`.
  Screenshots into `.context/praxis/specs/public-source-launch/tasks/psl-2-review/handoffs/screenshots/review-*.png` with absolute paths.
- **The dev database rename** (psl-2-4). Read both databases (`commands.json` → `docker-db-query.fallback-1-wp-eval` or `fallback-2-mysql-direct`): no old meta key, option, transient or table name remains, and the renamed tables hold their rows. Confirm the backup dumps were kept until the evaluator passed, and that no credential is in any handoff.
- **Generated artefacts.** Both `.pot` diffs since Phase 1 are line references and comments only. The free lock's `sek-core` entry carries the new autoload map, with its relative `dist.url` and `symlink: true` intact. Both `autoload_psr4.php` files name only the new namespaces. The release artifact's `vendor/section-editor-kit/sek-core/src` is a real directory. For the kit ZIP, list it and sweep its text entries with `rg -a` for old forms, and confirm `git -C marketing-site log` shows psl-2-6's commit.
- **Records.** `scripts/prefix-rename/reconciliation.md` heads with the commands, date and HEAD. `notes.check-prefix` is true against the script. The diagrams psl-2-3 to 2-6 touched (`first-run-install-flow`, `release-pipeline`, `crud-operations`, `wordpress-integration-bridge`, `overall-architecture`, `initial-load-sequence`, `live-update-cycle`) match the code, or are flagged `outdated` with a reason. Rest the parse check on the documentation step's recorded `/mermaid-diagram update` result and your own read of the fence diff. Do not run `mermaid-cli` (`phase-review.md` § Running Validation).
- **AVL.** A3 and A8 are terminal, with `Validated When` naming Phase 2 and a `Validation Method` whose every cited item exists. A `Refined` names its limit. A7 is still `Pending` (its evidence is the 1.0.1 release), and psl-2-4's "A7 note" exists. A2 and A4 to A6 stay `Pending`. A non-terminal A3 or A8 is a Medium finding routed to review-fix.
- **Coordination notes.** When this review was authored (2026-11-25), the register held three distinct open notes, as five line-start `(open)` tokens. Three are originals (session-006:111, session-006:116, session-007:148) and two are re-carries (session-007:144, :146): `[psl-1-6 → psl-4-2]` (the free-only-stack Playwright run), `[psl-1-6 → psl-4-1]` (the export and the Makefile `SITE` default) and `[psl-1-review → psl-5-1]` (the docs-site field-reference schema copy). None was addressed to a Phase 2 task. Sweep `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found, without assuming a state. Phase 2 may have added notes, for example a psl-2-1 → psl-2-5 `orphaned` re-measure, a psl-2-3 → psl-5-1 `demo-sections.mdx` pin, a psl-2-6 → psl-2-review template residue, and a psl-2-7 → psl-5-1 docs-site inventory. Disposition whatever exists.
- **Template and framework residue.** If psl-2-6 recorded old identifiers in `.context/praxis/templates/` or `.frameworks/`, weigh them in Section 3: rewrite the examples to the new names, or keep them as dated history. Make a recommendation per file group.
- **Pre-brand diagram residue.** psl-2-6 counted five diagrams that still name pre-brand `wce` identifiers. Recommend: rewrite them to the current `sekeditor` names, inline or as a follow-up, or keep them `outdated`.
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every Phase 2 task's `deviations`. The evaluator-first generator in psl-2-7 is pre-sanctioned. Straggler rows are `budget_counted`. State whether the spec's review trigger "three or more tasks deviate from plan" fired.

## Phase 2-Specific Analyses (appendix: after Section 3, before the Recommendation)

Add this under a single `## Phase 2-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Prefix rename closure

Give MET, UNMET or MET-PROVISIONALLY for each, under the AC Domain Rule. Enumerate the domain from the live tree, the built output or the artifact, and record the command and member count beside each verdict:

- **(a) The Phase 2 goal**, clause by clause.
- **(b) Spec § Requirements → "Prefix rename"**, all four bullets. The first bullet's docs-site clause is MET-PROVISIONALLY at most, with psl-5-1 named as owner and the inventory count. It is never MET on an ownership claim alone.
- **(c) Spec acceptance criterion 3**, its Phase 2 share: "The rename sweep returns zero hits outside the allowlist, and Plugin Check on the `wporg` build reports no prefix finding and no error other than `inlined_react_dom`." Channel builds arrive in Phase 3, so judge it on today's single build and say so.
- **(d) Spec Testing Strategy items for Phase 2**: "Pro's Vitest and e2e suites after the split and after each rename slice", and the "Gates" line's rename sweep, Plugin Check, `check:docs-links`, `check-pot` and the classmap check. For each, name the slice handoffs that prove it.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate, or a release gate with a `BYPASSED` line;
- any old form outside the allowlist, in source, a dist bundle, the release artifact or the kit ZIP;
- an allowlist rule that hides an in-scope identifier;
- a planted control Plugin Check did not report, or a prefix finding on the real artifact;
- free and Pro disagreeing on any renamed name (a deactivated Pro, a hook fired under one name and heard under another, a REST caller on the wrong namespace, a dequeue that misses);
- data lost in a browser round trip, or old keys left in a dev database;
- a non-terminal A3 or A8, or a status its evidence does not support.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **A3's status.** Agree with `Confirmed` or `Refined`, and say what Phase 3 should watch for if `Refined` (for example, Plugin Check now judging the `wporg` build).
- **The template and framework residue**, and the pre-brand diagram residue, if any: rewrite or keep, per file group.
- **Readiness for Phase 3.** psl-3-1 depends on this review. State whether anything in Phase 2 should land first. A hold is a task-creating answer: a fractional phase 2.5 with its own review, which psl-3-1 then depends on.

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - **Amend `enumerate-then-reconcile-for-completeness-contracts`** with a boundary facet. A `\b`-anchored enumeration is blind to every form where the stem follows a word character (`_sek_data`, `admin_post_sek_*`, `toplevel_page_sek-*`). Phase 2's task creation found this in the plan's own command, which would have missed 321 `_sek_data` occurrences. Judge whether the execution bore it out.
  - Whether "a data-driven sweep gate whose tokens live in committed YAML" (the checker holds no token, so it cannot carry its own banned form) is a facet of `detector-must-not-contain-its-own-token`.
  - Whether the dev-database rename with a dump-first backup deserves a lesson, or belongs in `commands.json` as a recipe.
- **Template catalogue candidates** (Section 3):
  - Whether `generator/refactor.md` § Ledger-Authorised Rename Sub-Variant should carry the slice ownership rule and the longest-match attribution for overlapping rows, both of which psl-2-1's prompt had to invent.
  - Whether `generator/mechanical-sweep.md` needs a variant for an inventory that is frozen at run time, not at task creation. psl-2-6's inventory could not be frozen earlier because predecessors changed it.
  - The template and framework residue from psl-2-6.

Save the report to the output path above.
