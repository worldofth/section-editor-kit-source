# Review: psl-1-review — Phase 1 (Source split)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are conducting the single-phase code review of Phase 1 of the `public-source-launch` spec.

- Spec name: `public-source-launch`
- Spec path: `.context/praxis/specs/public-source-launch`
- Phase number: `1`
- Phase title: Source split
- Task-ID prefix for commit sweeps: `psl`
- Report output path: `.context/praxis/specs/public-source-launch/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior report exists). Create `reviews/` if it does not exist.
- Working directory for all commands: `/data/projects/wp-component-editor/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Phase 1 is a review trigger (spec § Review Triggers): it reality-tests assumption A1 before Phase 2's rename builds on the new layout. Every later phase depends on it: the rename slices (Phase 2) touch the files this phase moved, and the public export (Phase 4) publishes free `src/` on the strength of this phase's "free contains no Pro code" claim. The phase goal (`project-plan.md` § Phase 1): "Free `src/` holds no Pro code and builds, type-checks, lints and tests alone. Pro's TypeScript lives in `pro/src/` and registers into free-owned registries before init. Free PHP learns about extensions only through the PHP registry and an editor-data filter."

The tasks, as planned (verify each as found; do not assume it happened as planned):

- **psl-1-1** baselined the global-sections flow on the premium site (A1's before-state) and diagnosed the suspected `InsertionPoint` bug with a three-outcome framework; it also probed the section picker's Global Sections tab and the `children`-field reload.
- **psl-1-2** moved Pro's `sek/register_extensions` listener ahead of priority 5, added `register_field_types_directory` to the `packages/sek-core` contract, and made free's field-type loader read registered directories instead of a hard-coded Pro path.
- **psl-1-3** replaced free's Pro detection with the `sek/editor_extensions` filter and an `extensions` record in the CMS context, moved `getGlobalContentTypeConfig` to Pro, and deleted the FeatureFlags context chain.
- **psl-1-4** added free's editor registries and the bootstrap split, and converted global sections to register (still in `src/`, behind a temporary import).
- **psl-1-5** moved Pro's TypeScript to `pro/src/` with its own build, collapsed the build profiles (P1), deleted the upsell (P2) and repointed Pro's manifest keys.
- **psl-1-6** made the free toolchain tolerate an absent Pro, added `check:free-source`, ran the free-only scratch proof, and flipped A1.

## Methodology and output format: follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour these verbatim:

- The **three-section spine**: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, in that order, each equally prominent.
- The **pre-spine headers** (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the severity-prefixed finding IDs (`C1`, `H1`, `M1`, `L1`), with items that need no change under `### Observations (no action)`.
- The sub-headers inside Sections 2 and 3.
- The Context Loading Procedure, including the out-of-pipeline-commit sweep with prefix `psl` (run per repo for `docs-site` and `marketing-site` too; Phase 1 should have committed nothing in either nested repo), the task-creation-review files (`handoffs/task-creation-review-<n>.md`) in each task folder, the open coordination-note sweep and the AVL terminal-state checkpoint.
- The Lesson Alignment Verification, the AC Domain Rule, and the closing `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK (review-fix: N items, ~size)`.

Do not re-state the base template's output scaffold here. The sections below add Phase 1 focus areas on top of the spine.

Load each task's `handoffs/task-creation-result.md`, every `task-creation-review-<n>.md`, `manifest.yaml`, every generator, evaluator and documentation handoff and process reflection, and its progress session.

## Decided scope: judge these as decisions, not gaps

Maker decisions (spec D1 to D17, plan P1 to P8, 2026-11-24) and task-creation decisions (2026-11-24, recorded in the manifests):

1. Option A (D3): Pro still builds one bundle that includes free's source; no runtime extension bundle.
2. P1: one build profile; `premium.yaml`, the `global-sections` group, `writeBundle` and `dist/feature-flags.json` are gone; the 21 remaining field flags stay for future tiers.
3. P2: the upsell is deleted; a Pro site without `global.yaml` shows no Global Sections tab.
4. P3: root config keeps its Pro references and tolerates absence with one logged skip line each.
5. psl-1-1's section-picker probe could seed one throwaway section YAML in the active theme (no live config uses a `section-picker` field), removed afterwards.
6. psl-1-3's `editContext` is `true` on free's config editor and on Pro's global-section edit page, preserving today's `postId === 0` behaviour.
7. psl-1-4's behaviour change: with nothing registered (the free build), a saved `__global_wrapper__` becomes a preserved lost-value stub (today the free build shipped the wrapper config); recorded as a pre-approved deviation and proven by a save round trip.
8. psl-1-6's `check:free-source` imports `TIER_A_IDENTIFIERS` with an explicit, reasoned exclusion list for generic words.
9. Validations added at task creation: `test` for psl-1-2, `lint-config-field-types` for psl-1-6.
10. Generator model opus for psl-1-4 and psl-1-5.

A decision implemented as decided is not a finding. A decision implemented wrongly or incompletely is.

**Out of scope:** the prefix rename (Phase 2; `sek/editor_extensions` and the other new names keep the `sek` prefix until then), channel builds (Phase 3), the export and its derived-file transforms (Phase 4), docs-site pages (Phase 5).

**Shell facts for every command below:**

- `rg` skips gitignored and hidden paths: sweeps over a `dist/` need `rg -uu -g '!*.map'`, with a positive control that must hit. Hidden trees (`.context`) need `--hidden`.
- Create one scratch dir outside the repo with `mktemp -d`, print it, and use its literal path in every later call.
- Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `make plugin-check` at once; never run two Playwright processes at once.
- No host `php`, no `rg` inside the containers. Use `echo '--- <name>'` separators.

## Phase 1 focus areas (fold into Section 1 findings and the appendices)

- **Every gate, re-run independently.** Docker preflight (`make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free` and `make isAccessible SITE=premium`, retrying once on a 502 or a database "Connection refused"). Then, each with its exit code read off the command: `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run type-check:pro`, `npm run test:pro -- --run`, `npm run check:free-source`, `npm run lint:config:field-types`, `npm run check:docs-links`, `npm run build:free`, `npm run build:premium`, `make test` (the premium suite ran), `make check-pot`, `npm run release:free`, `npm run release:pro`. Compare each count and result with the evaluators' recorded values; an unexplained difference is a finding.
- **The free-only acceptance criterion, re-run.** Spec AC 1: "In a scratch copy with `pro/` and the Pro plugin removed, the free build, type-check, lint and unit tests pass, and the free bundle contains no Pro identifiers." Re-run psl-1-6's scratch proof from its recorded commands (copy without `node_modules`, symlink it, delete `pro/`, `site/web/app/plugins/section-editor-kit-pro/` and `docker/premium-site/`, run the forced build and type-check, lint, tests, `check:free-source`, `lint:config:field-types`, the Playwright `--list` and `node scripts/export-docs-links.mjs --check`, every one exiting 0; sweep the scratch free dist with a token file built from `TIER_A_IDENTIFIERS` minus the checker's exclusions plus the Pro module names, positive control on the real `site/web/app/plugins/section-editor-kit-pro/dist`; real tree unchanged; scratch removed). Note what the copy still holds that a fresh clone would not (untracked `.env` files, `docs-site/`).
- **The Pro behaviour criterion, re-run in the browser.** Spec AC 2: "Pro's suites pass, and the global-sections flow works in the browser, including insertion between sections." On the premium site (only `sage` ships `config/post-types/global.yaml`: read the active theme with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`, switch if needed, restore at the end; `agent-browser close` then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`): add a global section with the "Add section" button and insert one between two sections with the insertion point, each saved, read back with `wp post meta get <id> _sek_data` (same `docker compose … php-cli` prefix), reloaded and read back again; the tab is absent on the config editor and on Pro's global-section edit page; the four islands mount (`sek-global-sections`, `sek-pro-section-usage`, the usage button on `sek-config`, `sek-mass-migration`); live preview renders. On the free site: the editor loads, has no Global Sections tab, and a section round-trips. Screenshots into the task folder's `handoffs/screenshots/review-*.png` with absolute paths.
- **No Pro code in free, enumerated wider than the checker.** The checker's domain is `src/` and the free build's root inputs. Also sweep the free plugin's PHP for Pro awareness: `rg -n "section-editor-kit-pro|SEK_PRO_|is_plugin_active|getGlobalContentTypeConfig|globalSections|isPremiumActive" site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php; echo "SWEEP_DONE exit=$?"`, and read every hit (the `DocsLinks.php` docs keys `globalSections` / `globalSectionsAuthoring` are docs-link data Pro reads, recorded as out of scope by psl-1-3). Re-run the checker's exclusion audit: each excluded token's free hits are generic code. Run `rg -uu -g '!*.map' -c` for every moved module's exported symbol over `site/web/app/plugins/section-editor-kit/dist/assets` (the evaluator template's new-symbol leak check); a hit from a retained source comment counts (the free build is unminified). Spec requirement 1 also forbids "no Pro-only type members": list `src/types/index.ts` exports with no consumer outside `pro/` (`rg -l "<TypeName>" src` per candidate).
- **Registration before reconcile, and the stub.** Spec requirement 4: "a page saved with global sections round-trips under Pro and degrades to preserved `lostValues` stubs without Pro". Read `pro/src/main.tsx`'s import order and the call-site comment; run the ordering and stub round-trip tests by name. Then a live check of the degradation: on the free site, seed one page's `_sek_data` with a `__global_wrapper__` section (a copy of a real premium readback, written with `wp eval-file` calling `update_post_meta($id, '_sek_data', wp_slash($json))`, per `commands.json` → `classic-theme-testing` and `wp-eval-bootstrap-globals.prefer-eval-file`; never `--format=json`), open its editor, save without editing, read back: the stub's `unique_id` is preserved. Restore or delete the seeded page afterwards.
- **The cross-plugin contract** (lesson `wp-cross-plugin-hook-contract`). Pro's listener at priority 4, free fires at 5, Pro wires at 10, the guard at 20; both version-guard predicates structurally unchanged; a `wp eval-file` read of `sek_extension_registry()` on the premium site shows Pro's field types, tables and directory; `wp plugin list` before and after one admin request shows both plugins active.
- **Cross-source parity of the `extensions` record** (lesson `cross-source-schema-parity`). Re-derive psl-1-3's key table across the three PHP producers, Pro's filter callback and the TS consumer.
- **No new descent** (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). The section-list registry feeds the existing fallbacks; no second walker exists in `src/lib` or `src/editor`.
- **Build inputs.** Pro's CSS carries a Pro-only class that free's does not (lesson `build-input-set-is-what-the-toolchain-reads`); every `__FEATURE_*__` constant is declared in both the `.d.ts` and `define` (lesson `feature-flag-constants-live-in-two-places`); one `vendor-react` chunk in `PRO/dist/.vite/manifest.json`.
- **Records.** `commands.json` parses and has `test-pro`, `type-check-pro`, `check-free-source` with truthful notes (`notes.build-profiles` describes one profile and the free default). The Phase 1 diagrams (`overall-architecture`, `reconciliation-flow`, `recursive-nesting`, `field-type-addition-surface`, `field-type-coverage`, `validation-flow`, `release-pipeline`, under `.context/praxis/diagrams/architecture/`) match the code, or are flagged `outdated` with a reason. For each diagram a task edited, rest the parse check on the documentation step's recorded `/mermaid-diagram update` result (`documentation/standard.md` Step 4: it validates syntax against the reference files and records no render exit) and your own read of the fence diff (`git diff <phase-range> -- <diagram>`). Where neither exists, record an L-finding whose fix leaves the render to the main thread. Do not run `mermaid-cli` here (`phase-review.md` § Running Validation: the classifier denies it in dispatched review steps); a finding that changes a fence leaves the render to the main thread.
- **AVL.** A1 is terminal (`Confirmed` or `Refined`) with `Validated When` naming Phase 1 and a `Validation Method` whose every cited item exists; a `Refined` names what Pro's suites missed. A2 to A8 stay `Pending` with later validating phases. A non-terminal A1 is a Medium finding routed to review-fix.
- **Coordination notes.** The register was empty when this review was authored (2026-11-24). Sweep `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found, without assuming a state. Notes Phase 1 might have produced: a `children`-field reload deferral from psl-1-1 to psl-1-4, and a free-only-stack e2e run recorded as unproven, noted from psl-1-6 to psl-4-2. Disposition whatever exists.
- **Deviation budget.** Reconcile `meta.deviation_tracking` in `tasks/index.yaml` against every task's `deviations` (the psl-1-1 outcome and psl-1-4's behaviour change are pre-approved and belong in `sanctioned_count`, not `current_count`).

## Phase 1-Specific Analyses (appendices: after Section 3, before the Recommendation)

Add these under a single `## Phase 1-Specific Analyses` header, per the base template's appendix pattern. The three-section spine stays dominant.

### Appendix A: Source split closure

Give MET, UNMET or MET-PROVISIONALLY for each, under the AC Domain Rule (enumerate the domain from the live tree or built output, and record the command and member count beside the verdict):

- **(a) The Phase 1 goal**, clause by clause.
- **(b) Spec § Requirements → "Source split"**, all five bullets.
- **(c) Spec acceptance criteria 1 and 2** (the free-only scratch criterion; Pro's suites plus the browser flow including insertion between sections).
- **(d) Spec Testing Strategy's Phase 1 items**: the registry Vitest cases (registration before reconcile, Pro-absent degradation, selector-tab visibility, field-component lookup), the bootstrap split, a free-only suite with no Pro imports, and the browser checks; and Testing Strategy line 2 (Pro's Vitest and e2e suites after the split; free's e2e suite on a free-only stack), with how each was proven, or that it is unproven and noted to psl-4-2 (never MET on an ownership claim alone).

### Appendix B: Phase-1 identifiers for the Phase 2 rename mapping

psl-2-1 commits the rename mapping and its sweep. List every PHP or PHP-registered identifier Phase 1 introduced or moved, with its file and the D5/D6 mapping row it falls under (or "allowlisted" with the D5 reason): at least the `sek/editor_extensions` filter, `register_field_types_directory` / `get_field_types_directories`, Pro's new helper for the global config and any new hook, option or handle. Also list new TypeScript names that mirror a PHP-registered name. This is a hand-off list for psl-2-1's task creation, not a rename.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Each of the following is REQUEST_CHANGES-or-BLOCK material, not a deferrable Low:

- a red gate, or a release gate with a `BYPASSED` line;
- the free-only scratch proof failing any command, or a Pro identifier in the scratch free dist;
- a global section lost, misplaced or altered in any browser round trip, or a missing orphan toast;
- a Global Sections tab visible where today's behaviour hides it (config editor, Pro's global-section edit page), or missing on a premium page editor;
- free PHP reading a Pro constant, path or plugin-active check;
- a Pro listener that again registers after free fires, or a changed version-guard predicate;
- an exclusion in `check:free-source` that hides real Pro residue;
- a non-terminal A1, or an A1 status its evidence does not support.

Record these under a `### Sign-off points for the human-decision gate` sub-heading at the end of the Recommendation, as matters for the human rather than code findings:

- **A1's status.** State whether you agree with `Confirmed` or `Refined`, and what Phase 2 should watch for if `Refined`.
- **The free-only-stack e2e run**, if psl-1-6 recorded it as unproven in Phase 1 (its `## A1 evidence` says so and its documentation step emitted a note to psl-4-2): confirm psl-4-2 as the owner (its task creation must add the run; the plan has none today), or name another. If psl-1-6 ran it green, there is nothing to decide.
- **Readiness for Phase 2.** psl-2-1 depends on this review. State whether anything in Phase 1 should land first; a hold is a task-creating answer (a fractional phase 1.5 with its own review, which psl-2-1 then depends on).

## Section 2 and Section 3 considerations

Weigh these when writing Sections 2 and 3. Recommend only those the phase's evidence supports, and add others you find:

- **Lesson candidates** (Section 2):
  - **Amend `wp-cross-plugin-hook-contract`.** Its summary states the hierarchy as "5 owner-instantiates / 10 consumer-registers / 20 version-compat-guard", which is the bug psl-1-2 fixed (a listener added at priority 10 never runs, because the action fired at 5). The project plan asks this review to amend it to 4 / 5 / 10 / 20 and to add the facet that a test firing the action by hand cannot prove production order. Propose the exact new summary text and the detail-file edit.
  - Whether "module-graph split through registration at module load" (registries filled by imports evaluated before the entry's body) deserves a lesson, judged on whether a later phase or spec would apply it.
  - Whether a Tier A-style identifier list reused at source level needs a "generic-word exclusion with evidence" facet (psl-1-6), or belongs in an existing lesson.
- **Template catalogue candidates** (Section 3):
  - **`templates/evaluator/prompt.md` is now wrong about builds.** Its Bundle Freshness section says "Phase 1 `npm run build` only rebuilds the premium profile" and names `build-profiles/premium.yaml`; after P1 a bare `npm run build` is the free build and `premium.yaml` is gone. Its Build Invariants examples also use the retired `wp-component-editor` plugin paths. Recommend the exact edits.
  - Whether the composition diagram should record the three-outcome-plus-react-component pairing psl-1-1 used, if it worked cleanly.

Save the report to the output path above.

## Reviewer notes (Low)

From `handoffs/task-creation-review-4.md` (R4-L2), open at approval: in Appendix A(d), an unproven Testing Strategy line-2 item (the free-only-stack e2e run noted to psl-4-2) is UNMET in Phase 1, with the note cited and carried to the free-only-stack sign-off point. It is never MET or MET-PROVISIONALLY on an ownership claim alone.
