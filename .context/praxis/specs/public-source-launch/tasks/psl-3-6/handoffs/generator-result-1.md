github_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
wporg_zip_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
rehearsal_github_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
rehearsal_wporg_zip_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
rehearsal_update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
rehearsal_version: 1.0.1
rehearsal_clone_start_tree: db6e91195b7ddffa0d35b686f8b866b2049d89b9
rehearsal_files: 416
rehearsal_tree_hash: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
rehearsal_removed: 33
rehearsal_git_tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
rehearsal_tracked: 416
rehearsal_executables: 2
rehearsal_mirror_files: 449
rehearsal_changes: A 33, M 53, D 33
rehearsal_idempotent: yes
tier_a_preview: pro-minus-free tokens: 390; already in TIER_A_IDENTIFIERS: 57; new candidates: 333
head_start: 7f715d149f38580101c889a1b399f50f3c6a364c
head_end: 7f715d149f38580101c889a1b399f50f3c6a364c

# Generator result: psl-3-6 (free 1.0.1 release preparation and rehearsal)

## What was implemented

I made only the reversible part. Nothing was pushed, tagged, uploaded or published, and I changed no tracked file. The one new file is the rehearsal script, `handoffs/rehearse-release.sh`. It runs Blocks H to J and Block N's asset preparation against a scratch clone of the public mirror in a `mktemp -d` directory, and it prints the values the maker's real run must reproduce. I also ran Block D's Tier A candidate script as a read-only preview, because that block needs a maker decision at the gate.

The rehearsal ran twice, both exit 0, and the two outputs are identical once the scratch path is masked.

## Decision needed

`decision: none blocking.` Three observations are for the maker or the phase review, and none of them stops the run:

1. Block D has a real decision. 333 new candidates exist since 1.0.0. I marked them as a reading aid in Appendix A and did not edit `TIER_A_IDENTIFIERS`.
2. Seven existing `TIER_A_IDENTIFIERS` entries are "not Pro-only" in the current builds. They are `GreyedOutTab`, `upsellStrings`, `isGlobalSectionEditContext`, `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel` and `learnMoreUrl`. psl-1-5 (P2) deleted the upsell, and Block D step 3 says to leave such an entry "unless the code it named was deleted". This is the deleted-code case, so removing them is the maker's call at the gate. The count would then move from 64 to 57, with `check-package.test.ts` following. This is not a defect and needs no sibling task.
3. The 1.0.0 mirror's tree matches. The clone's start tree `db6e9119…` is the tree gl-7-2 recorded as `compare_j: git tree`, so the public `main` is still exactly the 1.0.0 commit.

## Predecessor Deviations and their effect on the rehearsal

I read the newest generator and evaluator results of psl-3-1, psl-3-2, psl-3-3, psl-3-4, psl-3-4a and psl-3-5, and the open notes addressed to psl-3-6.

- psl-3-1 D1: "`scripts/prefix-rename/allowlist.yaml:71` … `example:` pointer went from `scripts/check-package.mjs:90` to `:174`." Effect: none on the rehearsal. It is a line pointer in a tracked file. psl-3-1's real effect is that the packager writes `build/<channel>/`, so the script reads `build/github/…` (the chapter's Blocks F and I already say so).
- psl-3-2 D1 and D2: allowlist pointer `:174` to `:295`, and a test-only edit to `src/editor/bootstrap.test.tsx`. Effect: none (psl-3-2 recorded that no shipped byte changed).
- psl-3-3: None. It added the updater, which is why the `github` and `wporg` ZIPs differ by `includes/Updater/` and the `Update URI` header.
- psl-3-4 D1: allowlist pointer `:111`, plus the retry's `cases.json` addition. Effect: it fixes the `update.json` inputs. `last_updated` is the committer date of the last commit touching the plugin directory, so the `update.json` digest is tied to that commit (see the plan below).
- psl-3-4a and psl-3-5: None. psl-3-5's version bump is the commit `last_updated_commit` now names.
- Open notes read (greppable `COORDINATION-NOTE (open): [… → psl-3-6]`): the Block F `ok_lines` and Block N download-fallback Lows, the `unrun_blocks` note, the 1.0.1 shas-from-an-uncommitted-tree note (superseded by this task's committed-tree values), the Block B item 5 paragraph note, and the psl-3-3 `live` sandbox scenario to re-run after publishing. They are carried in the `For execute:` lines.

## Step 0: the release build

The free stack was up (`make up SITE=free`, all four containers Running). The status over the plugin directory and over Block F's whole `inputs` list was empty, and no `VITE_*` variable was set. `npm run release:free` exited 0. The log has `OK: every rule passed` twice and no `WARNING: building from UNCOMMITTED`.

| Value | Printed by the build | `sha256sum` |
|---|---|---|
| `github` ZIP | `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842` | equal |
| `wporg` ZIP | `5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c` | equal |
| `update.json` | `5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950` | equal |

`jq '{version, package, sha256, last_updated}' build/github/update.json` gives:

```
version: 1.0.1
package: https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip
sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842   (the github ZIP's)
last_updated: 2026-11-26T14:21:52Z
```

The build also printed `[update-json] last_updated_commit: 7f715d149f38580101c889a1b399f50f3c6a364c`. These shas replace the psl-3-5 values (`5c5346f7…`, `5d432c84…`, `72812193…`), which came from an uncommitted tree. Both ZIP digests match psl-3-5's, and only the `update.json` digest moved, as the open note predicted.

After Step 1's rebuild I ran `npm run release:free` a second time. It again exited 0 with two OK lines, and all three sha256s are unchanged.

## Step 1: the Block D preview (read-only)

Counts since `<LAST_RELEASE_COMMIT>` `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3`, run at HEAD `7f715d14`. The prompt's task-creation figure was 11, and HEAD has moved since then (psl-3-4a and psl-3-5 touched `src/`), so the counts are now 14, 14 and 3.

| Pathspec | Commits |
|---|---|
| the chapter's (`src build-profiles vite-plugins site/web/app/plugins/section-editor-kit-pro`) | 14 |
| the chapter's plus `pro` | 14 |
| `-- pro` alone | 3 |

Every `pro` commit also touched the old pathspec, so today the missing `pro` pathspec changes nothing. The 3 commits are what a `pro`-only release would miss, and the chapter has no `pro` pathspec.

The chapter-path check holds. `pro/vite.config.ts` line 22 sets `outDir: path.resolve(repoRoot, 'site/web/app/plugins/section-editor-kit-pro/dist')`, which is the directory the script reads (`…/dist/assets`). `git check-ignore` confirms `dist/` is gitignored. I ran steps 2 and 3's script exactly as the chapter has it, but with the `.mjs` in the scratchpad instead of a `mktemp` directory. `build:free` and `build:premium` both exited 0.

Output counts line: `pro-minus-free tokens: 390; already in TIER_A_IDENTIFIERS: 57; new candidates: 333`. The 1.0.0 run had 360, 64 and 296. 57 listed names plus 7 "not Pro-only" names make the 64 entries.

The marked list is in Appendix A. I did not edit `TIER_A_IDENTIFIERS`. If the maker keeps any name, the execute step edits the list and `check-package.test.ts` and Block E commits them. Block F then re-runs, and the ZIP sha256s should hold because the checker is not shipped.

## Step 2: the rehearsal script

Path: `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/rehearse-release.sh`. It is one bash script run in a single call, written in the chapter's block contract: `set -euo pipefail`, an absolute `cd`, hard stops as `if …; then echo …; exit 1; fi`, every growing output written to a file before it is read, and a `trap` that deletes the scratch directory. No `| head` appears anywhere in it.

- Fence: write-capable git targets only `$scratch/mirror`, with `git -C` on every call and the `--show-toplevel` assertion before `add`. The identity is a local throwaway (`SEK rehearsal`, signing off). The one network call is an anonymous `git clone`, and nothing is pushed. `<MIRROR_WC>` was not touched.
- A fix to gl-7-2's script: `mirror files` is not asserted equal to `files`. The script checks `mirror files = files + deleted` and `deleted = removed`, where `deleted` counts ` D` lines of `git status --porcelain` (written to a file under `$scratch/`). It then checks that D lines in the commit's diff equal `removed`.
- `git diff --no-renames --name-status HEAD~1 HEAD` is used so each changed path is exactly one A, M or D line. Block I's own `mirror files:` command is used unchanged.

Run 1 (full output, scratch path as printed). Run 2 was identical except for the scratch path.

```
scratch: /tmp/tmp.uUCVWDzuqE
clone start (informational, as found): commit 7ce46ec948b2961eb50f57d79156a886123e16d8 tree db6e91195b7ddffa0d35b686f8b866b2049d89b9
--- assembler run 1
[mirror-free] artifact zip sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
[mirror-free] files: 416
[mirror-free] tree: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
[mirror-free] removed: 33
status lines: 119
mirror files: 449
deleted (status ' D' lines): 33
--- assembler run 2
[mirror-free] artifact zip sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
[mirror-free] files: 416
[mirror-free] tree: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
[mirror-free] removed: 0
--- release assets (exact file names for Block N)
asset: section-editor-kit.zip sha256 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
asset: update.json sha256 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
--- rehearsal values
rehearsal_github_zip_sha256: 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842
rehearsal_wporg_zip_sha256: 5d432c84ea8082446899c3d4052cfd9ca2c88496288bd3fc721bf2b39662644c
rehearsal_update_json_sha256: 5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950
rehearsal_version: 1.0.1
rehearsal_clone_start_tree: db6e91195b7ddffa0d35b686f8b866b2049d89b9
rehearsal_files: 416
rehearsal_tree_hash: 51cb281c15dbf99969aaf74ad10a8e3738ec0f5d7c807a67b1fa78c033813aeb
rehearsal_removed: 33
rehearsal_git_tree: 9f24ec4c5ce02432878389ba5fb0c89b5209e09d
rehearsal_tracked: 416
rehearsal_executables: 2
rehearsal_mirror_files: 449
rehearsal_changes: A 33, M 53, D 33
rehearsal_idempotent: yes
```

(The npm banner lines `> section-editor-kit@0.0.0 mirror:free` and `> node scripts/assemble-release-mirror.mjs …` are omitted above.) The numbers cross-check: status lines 119 = 33 deleted + 33 new + 53 modified; mirror files 449 = 416 + 33; D lines 33 = `removed`. All three channels of the two-artefact parity check (mirror against the unzipped release ZIP, outside `.git` and `.github`) were empty. The clone's start commit `7ce46ec9…` is informational only. The real run must reproduce the tree id `9f24ec4c…`, not any commit id.

## Step 3: the plan for the gate

Each fact is from its record, not from memory.

- `<VERSION>`: `1.0.1`.
- `<LAST_RELEASE_COMMIT>`: `d7d0ab72a9363dc037a7d6e32df479e0432c6cd3` (gl-7-2 `execute-result-1.md`, `release_commit:`).
- `<MIRROR_WC>`: `/data/projects/section-editor-kit-mirror` (gl-7-2 `mirror_wc:`).
- `<GIT_USER_NAME>`: `worldofth` (gl-7-2 `git_user_name:`).
- `<NOREPLY_EMAIL>` and `<SIGNING_KEY_PUBLIC_PATH>`: the `noreply_email:` and `signing_key_public_path:` lines of `.context/praxis/specs/archive/go-live/tasks/gl-6-1/handoffs/runbook-result-1.md`. gl-7-2's `h_settings:` line shows Block H set the same two values locally. I do not copy them here.
- `<RELEASE_COMMIT>`: HEAD at the run. It is `7f715d14…` today. If Block E commits Tier A edits it moves, and then Block F re-runs.
- Blocks expected to be no-ops or already done:
  - B: psl-3-5 moved every surface to 1.0.1, so the check passes with no edit. The docs-site changelog entry is also done (psl-3-5).
  - C: the `.pot` files were regenerated in psl-3-5, so the diff is empty.
  - E: "nothing to commit" unless Block D adds names.
  - H: `<MIRROR_WC>` already exists from 1.0.0, so the clone branch has still never run. The block takes the existing-copy path, fetches `origin main` and requires `HEAD` equal to `origin/main`.
- Irreversible blocks: K (push of `main`), M (push of the tag) and O (Publish release). Block N is a saved draft, the last point where either asset can be replaced.
- The real run's Block I must print the same four lines and `mirror files: 449`, and Block J's commit must have `HEAD^{tree}` `9f24ec4c5ce02432878389ba5fb0c89b5209e09d`.
- A change to any plugin file would move `last_updated` and so the `update.json` digest (but not the ZIPs). Only `scripts/` edits from Block D leave it alone, because the date follows the last commit touching `site/web/app/plugins/section-editor-kit`.

## For execute

1. Block D step 1: record the missing `pro` pathspec as a chapter correction. The chapter's pathspec predates psl-1-5, which moved Pro's editor code to `pro/src/`. Counts today: 14 (chapter's), 14 (plus `pro`), 3 (`-- pro` alone).
2. Block D step 3: the maker decides the Tier A candidates and the 7 "not Pro-only" upsell names (Appendix A). If any name changes, edit `scripts/check-package.mjs` and the two length assertions in `scripts/check-package.test.ts`, run the vitest file, and let Block E commit them. Block F then re-runs, and the rehearsal values are compared again.
3. Block I: `mirror files:` is 449, not 416. Record that `mirror files = files + removed` (416 + 33) on a later release, and edit the Pass text, which says the equality holds "on a clean first release" and today reads as if it holds always.
4. Block F: the `ok_lines="$(rg -o -F … | wc -l)"` line stops silently under `pipefail` when `rg` matches nothing, so "expected 2, saw 0" cannot print (psl-3-4 note). Fix it when the run edits the chapter, for example `|| true`, or read the log from a file with `rg -c`.
5. Block N: the download-fallback fence echoes the file-name checks without exiting on a mismatch (psl-3-4 note). Add `exit 1`.
6. Block B item 5: the "version above is read from the plugin header" paragraph also moves in the docs-site changelog (psl-3-5 note). Add one line to the chapter.
7. The `unrun_blocks` list in `release-free.md` and in the README Chapters row is `[D, F, G, I, N, O, P]`. The documentation step removes each letter after a clean run.
8. After Block O and P, close the psl-3-3 note: re-run the `scripts/pro-sandbox.sh` `live` scenario against an installed 1.0.1 (stub only the wordpress.org update-check URL) and expect `no_update` with "View details" working.
9. The real run's Block D, F and I values must equal the rehearsal's. In particular, `HEAD^{tree}` after Block J is `9f24ec4c5ce02432878389ba5fb0c89b5209e09d`, and Block F's three sha256s are the ones above (or newly recorded and compared if Block E changed an input).

## For psl-3-review

- Block D's pathspec lacks `pro`. A later release with only `pro/` changes would skip the Tier A refresh. Consider a chapter edit that adds `pro` to the step 1 pathspec.
- Block F's `rg … | wc -l` under `pipefail` and Block N's non-exiting fallback checks (carried Lows from psl-3-4, routed here for the run).
- 7 `TIER_A_IDENTIFIERS` entries name code psl-1-5 deleted.

## Deviations

None.

## Appendix A: the Block D preview

<details>
<summary>Counts, "not Pro-only" entries and the marked candidate list (333 of 333 accounted for)</summary>

Counts line: `pro-minus-free tokens: 390; already in TIER_A_IDENTIFIERS: 57; new candidates: 333`.

`TIER_A_IDENTIFIERS entries that are not Pro-only in this build: 7`: `GreyedOutTab`, `upsellStrings`, `isGlobalSectionEditContext`, `globalSectionsUpsellDescription`, `installProCta`, `learnMoreLabel`, `learnMoreUrl`. Reason to drop: the upsell they named was deleted by psl-1-5 (P2), which is the chapter's "unless the code it named was deleted" case.

Marking is a reading aid, not a decision. It follows Block D step 3's rules (keep: component, hook, island-entry and module names; REST and payload field names; PHP-localised globals; BEM class fragments; migration-engine identifiers; Pro upsell strings. Drop: generic English words from comments, CSS-in-JS property names, local handler and state names, library glyph imports, and anything the free bundle also needs). The classification was done by a rule script (`classify.mjs` in the scratchpad), and every candidate landed in exactly one group.

KEEP: component, hook and module names (8): GLOBAL_SECTION_WRAPPER_CONFIG, GLOBAL_WRAPPER_SECTION_LIST, GlobalSectionField, GlobalSectionOrphanReconciliation, GlobalSectionsTab, __globalWrapper, __global_wrapper__, readGlobalSectionsExtension. Reason: Pro's global-sections modules and wrapper markers.

KEEP: PHP-localised global and payload field names (18): affectedPages, globalSections, globalSectionsStrings, globalSectionsTabLabel, lastIndexed, lastIndexedLabel, maxUpdatedAt, post_id, scopeHandleAriaLabel, scopeHandleEmptyMessage, scopeHandleErrorInputPlaceholder, scopeHandleErrorMessage, scopeHandleFieldLabel, scopeHandleLoadingPlaceholder, scopeHandlePlaceholder, sekeditorp, unique_id, updated_at. Reason: Pro's localised data and REST payload fields. `post_id`, `unique_id` and `updated_at` are the weakest here: they look generic, and the gate fails at Block F if the free bundle also holds them.

KEEP: BEM class fragments (15): dialog__error, dialog__fetch, dialog__iframe, dialog__loading, migration__action, migration__applied, migration__content, migration__delete, migration__deleted, migration__edit, migration__edited, migration__inline, migration__last, migration__preview, migration__section. Reason: Pro's usage-dialog and mass-migration UI classes.

KEEP (weaker, heuristic): migration-engine identifiers and Pro-only UI strings (89): Migrations, acceptFailedFallback, acceptedStatus, actionColumnHeader, actionsColumnHeader, allCategoriesOption, applyAllCompleteMessage, applyAllFailedFallback, applyAllFailedMessage, applyingEllipsis, cancelLabel, checkboxFalseLabel, checkboxTrueLabel, closeLabel, currentValueColumnHeader, deleteConfirmTitlePrefix, deleteConfirmTitleSuffix, deleteEmLabel, deleteLabel, deleteValueFailedFallback, deleteValueLabel, deleteWarningMessage, deletedStatus, deletingEllipsis, editAsJsonPlaceholder, editInNewTab, editedStatus, emptyMessage, errorFragmentBannerText, errorInputPlaceholder, failedToDeleteGlobalSection, failedToLoadGlobalSections, failedToLoadPreview, failedToLoadSectionUsage, failedToLoadSectionUsageFallback, failedToLoadUsageDataFallback, globalSectionDeleted, globalSectionDeletedHint, globalSectionLoadFailed, globalSectionLoading, invalidJsonError, invalidNumberError, kindColumnHeader, kindLabel, loadingMigrationPreview, loadingPlaceholder, loadingPreviewEllipsis, loadingSectionUsage, loadingUsageEllipsis, manuallyEditLabel, migrationPreviewFetchFailedFallback, noGlobalSectionSelected, noGlobalSectionsYet, noPendingChanges, noSectionUsageIndexedYet, noSectionsMatchSearch, notUsedOnAnyPage, pagesUsingTitle, pendingChangeCountSuffix, popupFetchFailedFallback, popupTitle, postColumnHeader, postTitle, postTypeTabLabel, preflightErrorMessage, removedSuffix, requestFailedWithStatus, rowActionSeparator, ruleArrowSuffix, ruleColumnHeader, ruleDeleteSuffix, rulePrefix, ruleReasonSeparator, searchGlobalSectionsPlaceholder, sectionColumnHeader, sectionPreviewIframeTitle, sectionTabLabel, shapeColumnHeader, statusColumnHeader, submitFailedFallback, submitLabel, submitting, titleRuleSeparator, unknownErrorFallback, usageCountColumnHeader, usageForTitle, usageLabel, viewPagesLabel, wpApiFetch. Reason: Pro-only migration and usage UI strings. The generic-looking ones (`cancelLabel`, `closeLabel`, `submitLabel`, `submitting`, `emptyMessage`, `loadingPlaceholder`, `kindLabel`, `usageLabel`, `wpApiFetch`) are the likeliest to be dropped on review: they read as generic UI words, and a future free string with the same name would fail the gate.

DROP: generic English words from comments and local variables (96): Actions, Applied, Applying, Current, DISABLED, Deleted, Deleting, Edited, Global, Literal, Manually, Mirrors, Processed, Rebuild, Reference, Regular, Relocated, Rendered, Selector, Submit, Verified, absent, accepted, affordance, anyway, applies, applying, attempted, banner, banners, carried, configs, convention, corresponds, decision, declined, decoupled, defensive, deleting, depending, distinct, editing, elsewhere, evaluated, external, extractItems, filteredRows, functional, globals, identical, indexed, itself, leafKey, leafValue, leaving, mountPoint, network, normally, notice, orphan, parsedValue, pathFrom, precedent, processed, published, purely, ranked, rebuild, refValue, registration, regular, renderStatus, repetitive, resident, responseMap, restore, rewritten, rowLabel, rowName, rowState, sharing, straight, strong, strongest, summary, synthetic, tokens, treats, trimmed, unaffected, uncoerced, uniqueId, uniqueIds, unless, upsell, wording.

DROP: local handler, state, setter and reducer names (73): acceptLabel, activeChangeKey, activeResult, applyAllStatus, applyingAll, capturedEditValue, changeKey, currentValueDisplay, editContext, editError, editHref, editUrl, editValue, fetchError, fetchKeyRef, fetchReducer, fetchResult, fetch_start, fetch_success, handleAccept, handleApplyAll, handleCancelEdit, handleConfirm, handleDelete, handleDeleteValue, handleDialogueOpenChange, handleOpenEdit, handlePreviewSubmit, handleRowClick, handleSubmitEdit, hasErrorFragment, isConfirming, isDeleting, isDone, isPreviewDisabled, isSubmitting, onApplied, onConfirm, onPreview, onSubmit, openPopup, popupHtml, popupOpen, previewColonLabel, previewDispatch, previewLabel, previewReducer, previewRefreshKey, previewShowsRemovedPrefix, previewState, refreshPreview, retryLabel, setAffectedPages, setApplyAllStatus, setFetchResult, setIsConfirming, setLastIndexed, setMode, setPopupEndpoint, setPopupOpen, setPopupTitle, setPreviewChange, setPreviewRefreshKey, setRowState, setScopeHandle, setScopeType, setSubmittedHandle, setSubmittedScopeType, setSummary, setUsageOpen, submittedHandle, submittedScopeType, usageOpen.

DROP: CSS-in-JS properties and local style constants (17): ARROW_GLYPH, alignItems, borderRadius, empCls, emptySpanClass, errCls, errorSpanClass, flexWrap, listStyleType, marginBottom, monospace, ruleArrowGlyph, srcDoc, srcdoc, striped, widefat, wordBreak.

DROP: free-owned registry API names (4): registerEditorEffect, registerFieldComponent, registerSectionList, registerSelectorTab. Reason: free's `src/` defines them (psl-1-4). Free tree-shakes them out of its bundle today, but a future free caller would fail the gate.

DROP: library glyph or UI-library component imports (4): DialogFooter, ExternalLink, TriangleAlert, triangle.

DROP: minifier-generated local names (9): DO1OVe, __internal__, _state, a6xqqp, gplh6r, juzpu7, p32p05, resolve2, wmoenq.

Group totals: 8 + 18 + 15 + 89 = 130 keep, 96 + 73 + 17 + 4 + 4 + 9 = 203 drop, 333 in all.

</details>

## Validations

- `npm run release:free`: exit 0, `OK: every rule passed` twice, run twice with identical sha256s.
- End state: `git status --porcelain` shows only `?? .context/praxis/specs/public-source-launch/tasks/psl-3-6/handoffs/rehearse-release.sh` (this task's `handoffs/`; the result and reflection files are written after this check and are also inside it); `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty; `git rev-parse HEAD` is `7f715d149f38580101c889a1b399f50f3c6a364c`, equal to the start.
- Scratch directories from both rehearsal runs were deleted by the `trap`.

next_step: evaluator
