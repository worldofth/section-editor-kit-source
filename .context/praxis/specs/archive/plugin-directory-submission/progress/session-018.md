# Session 018: pds-3-review (Phase 3 review, review-fix)

**Task:** pds-3-review, Phase 3 review: Release pipeline (`review_type: phase-review`, `phase_number: 3`)
**Status:** passed
**Type:** review-fix
**Verdict:** REQUEST_CHANGES (iteration 1), every finding remediated in one inline review-fix pass

## Summary

The Phase 3 review recommended REQUEST_CHANGES with 0 critical, 1 high, 1 medium and 5 low findings. The human chose "code fix all" and approved all lesson and template changes. The review-fix step fixed H1, M1 and L1 to L5 with nothing deferred, and all gates are green: type-check, lint, 2237/2237 tests, both builds, `make up` for both sites, and PHP tests (free 798 with 1 pre-existing skip, premium 317). Two `package:free` runs give the same sha256 as pds-3-1 and the review (`ef78eb31...fcf7b0`). `check:package` exits 1 on `placeholder-urls` (`section-editor-kit.php:31`) only, and exits 0 with the loud BYPASSED banner under `--allow-placeholder-urls`. Phase 3 is closed. A focused re-review of `scripts/check-package.mjs` and `compareSource` is optional, because the rule is new.

## Review findings

The review verified the artifact independently. It found 101/101 tracked files byte-identical, no maps or symlinks, `vendor/` with `--no-dev` and real `sek-core`, a complete classmap, and a deterministic ZIP. It ran 20 mutations plus a clean control and a forced Docker-failure run, and `git status` was clean before and after. All four maker decisions are implemented as decided, and every allowlist reason is true. Gaps were found only in gate coverage.

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| H1 | High | No rule compares the artifact's non-`dist/` content with current source; an artifact with `AdminPages.php`, `starter/` and `languages/` deleted passed exit 0 | Fixed: new CLI rule `source-parity` (`compareSource`, pure, 12 Vitest cases; reuses the exported `classifyTrackedPaths`; also covers `vendor/section-editor-kit/sek-core/src` against `packages/sek-core/src`) |
| M1 | Medium | `placeholder-urls` skipped 54 shipped text files (starter YAML, demo fixtures) | Fixed: scope widened to every text file outside third-party `vendor/` (Tier B scope); 4 Vitest cases; no new live hits |
| L1 | Low | A stripped `dist/` file (`vite.svg`, `sprites/test-icons.svg`) that reappeared passed freshness | Fixed: `isStrippedDistPath` exported from `package-free.mjs` and ignored on the build side only; the test at `:587` split |
| L2 | Low | Docker-down `package:free` ended in a raw stack trace | Fixed: `PackageFreeError` class (19 throws) and a named "Docker is not reachable" error |
| L3 | Low | `release-pipeline.md` showed the wrong step order | Fixed: chain is SNAPSTART, CLASSIFY, BUILD, FDIST, STAGE, COMPOSER, CLASSMAP, TREE, ZIP, SNAPEND |
| L4 | Low | One stale `(open)` note, plus a new check-package token note to emit | Fixed: flip done in review-fix; the new note is emitted below by this step |
| L5 | Low | The status snapshot did not cover the bundle's inputs | Fixed: `SOURCE_STATUS_PATHS` adds `src`, `public`, `build-profiles`, `vite.config.ts`, `package.json`, `package-lock.json` |

## Human decisions

Decision 1 was REQUEST_CHANGES with scope "fix all" (H1, M1, L1 to L5, every severity). Decision 2 approved lesson Suggested Actions 1 to 6. Decision 3 approved template Recommendations 1 to 5. The human's responses, verbatim: "code fix all" and "lessons and templates approve".

The human did not answer the four sign-off points explicitly. The orchestrator applied the reviewer's read to each and surfaced them to the human for override. No override has been recorded. The points as recorded:

1. **Allowlist contents.** Approve as is: all seven entries kept (four PHP Pro-detection guards, the `admin-chrome.css:11` comment unchanged, the two bundle placeholder shapes). Follow-up: none.
2. **`--allow-placeholder-urls` until pds-6-1.** Keep the loud bypass for pds-5-2's loop, and pds-5-2 asserts the BYPASSED hit list is exactly `section-editor-kit.php:31`. No rule-behaviour change. Follow-up: the new note `[pds-3-review → pds-5-2]` (below), which closes L4.
3. **Release wiring.** Keep `package:free` and `check:package` as separate steps sequenced by the Phase 6 runbook. Follow-up: add a `release:free` script (package then check, no flag) at pds-6-1 once it can be green. Emitted below as `[pds-3-review → pds-6-1]`, alongside the standing `[pds-3-2 → pds-6-1]`.
4. **Tier A freshness.** Accept the 64-name snapshot. Follow-up: a pds-6-2 runbook step to re-derive pro-minus-free by pds-1-2's method at each release where Pro gained features, and review new names into `TIER_A_IDENTIFIERS`. Emitted below as `[pds-3-review → pds-6-2]`.

## Remediation applied

All remediation was a single inline review-fix pass with no wave commits; the orchestrator commits it together with this session.

- **Code:** `scripts/check-package.mjs` (H1 `source-parity`, M1 scope, L1 build-side ignoring, header now naming two subprocess call sites: `git ls-files` and `build:free`) and `scripts/package-free.mjs` (L2 `PackageFreeError`, L5 `SOURCE_STATUS_PATHS`, the `isStrippedDistPath` export).
- **Tests:** `scripts/check-package.test.ts` gained 20 cases and now has 114 (was 94). The sub-groups are: 12 for `source-parity`, 4 for the M1 scope, and the L1 split with 4 cases (artifact-side presence, build-side differences, predicate reuse, `.map` not co-firing).
- **Meta-config:** `.context/praxis/config/commands.json` notes for `package-free` and `check-package` (snapshot paths, named errors, the two CLI rules, widened scope, co-firing, exit-2 causes).
- **Register:** `session-016.md:70` `[pds-3-1 → pds-3-2]` flipped to `(closed: phase-3-review)` with a resolution clause (L4).
- **Diagram:** `.context/praxis/diagrams/architecture/release-pipeline.md`, updated by review-fix.
- **Lessons:** new `composer-path-repo-install-follows-the-lock` (weight 2); `schema-generation-invariant` sharpened and 3 to 4; `host-vs-container-path-discipline` and `enumerate-then-reconcile-for-completeness-contracts` sharpened; `subprocess-injection-via-args-array` 3 to 4. `total_lessons` 91 to 92.
- **Templates:** `generator/node-build-script.md`, `evaluator/generative-artefact-pipeline-verification.md`, `documentation/deviation.md`, `evaluator/prompt.md`, `review/phase-review.md`, `generator/general.md`, `composition-diagram.md`, and `.frameworks/praxis/routes/create-plan/SKILL.md`.
- **Mutation re-verification** (scratch copies, one at a time): H1a and H1b now exit 1 (were 0), L1 now exit 1 (was 0), M1a and M1b fail `placeholder-urls`, L2 prints the named error with no stack, L5 warns with the release-input paths, and the clean control exits 0.

## Deferrals

None from the review. Two small Section 1 prompt-improvement items were not applied because they were outside the recorded Decision 3 scope: `node-build-script.md` Acceptance Reasoning (`tsc -b` type-checks `scripts/*.test.ts`) and `deviation.md` Step 5 (no piped exit status under zsh). They may be approved separately.

## Follow-on tasks suggested

No tasks were created, and no fractional-phase task (3.5) exists. Follow-ups are carried as coordination notes (below) to pds-5-2, pds-6-1 and pds-6-2.

## Lessons applied

`subprocess-injection-via-args-array`, `schema-generation-invariant`, `host-vs-container-path-discipline`, `enumerate-then-reconcile-for-completeness-contracts`, `composer-path-repo-install-follows-the-lock`.

## Validation

type-check exit 0; lint exit 0 (with `build/section-editor-kit` present); test exit 0 (136 files, 2237/2237); `build:free` and `build:premium` exit 0; `make up SITE=free`, `make up SITE=premium` and `make isAccessible` exit 0 (HTTP 200); `make test` exit 0 (free 798 tests with 1 pre-existing skip, premium 317). `npm run package:free` twice: identical sha256 `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0`. `npm run check:package`: exit 1, `placeholder-urls` only, `source-parity` and `freshness` PASS. With `--allow-placeholder-urls`: exit 0, BYPASSED, hit list `section-editor-kit.php:31` only.

## Assumption Log audit

This audits the AVL in `plugin-directory-submission/spec.md` (the spec under review), not any other spec's. Phase 3 validates no assumption row, and `spec.md` was not touched by the phase or by review-fix, so no `git diff -- spec.md` hunk applies. Each row's disposition is unchanged.

- A1: unchanged (`Confirmed (code-side); closed-with-deferral`).
- A2: unchanged (terminal, `Confirmed`).
- A3: unchanged (`Pending`; validated at pds-6-3).
- A4: unchanged (terminal, `Confirmed`).
- A5: unchanged (`Pending`; pre-submission checklist).
- A6: unchanged (`Pending`; local Plugin Check run at pds-5-2).
- A7: unchanged (`Pending`; human review gate).

## Coordination notes

The sweep `rg -n 'COORDINATION-NOTE' progress/ spec.md` (before this session was written) returned 68 lines. The Phase-3 notes were dispositioned across every copy:

- `[pds-1-1 → pds-3-1]`: 4 copies (`session-001.md:102`, `session-005.md:89`, `session-007.md:78`, `session-015.md:119`), all `(closed: pds-3-1)`. The review independently verified them closed. No flip needed.
- `[pds-1-2 → pds-3-1]`: 4 copies (`session-002.md:82`, `session-005.md:91`, `session-007.md:80`, `session-015.md:121`), all `(closed: pds-3-1)`. Verified closed. No flip needed.
- `[pds-1-2 → pds-3-2]` denylist: 4 copies, all `(closed: pds-3-2)`. Verified closed. No flip needed.
- `[pds-1-2 → pds-3-2]` placeholder: 4 copies, all `(closed: pds-3-2)`. Verified closed. No flip needed.
- `[pds-3-1 → pds-3-2]` (`session-016.md:70`): the single copy was flipped by review-fix to `(closed: phase-3-review)`. The review judged it resolved in phase (reviewer mutation #17). No `(open)` copy remains.

No closure was found unsupported, so none was reopened. No stale `(open)` copy of a closed Phase-3 note was found by this step.

Re-carried open notes follow, along with three new Phase-3 notes. Each begins at the start of its line.

COORDINATION-NOTE (closed: pds-5-2): [pds-3-1 → pds-5-2] build/section-editor-kit/vendor — the artifact ships upstream package files (opis 223 files, symfony 29) that may include markdown or LICENSE files; Plugin Check exempts `vendor/` from `hidden_files`, but the other file-type checks were not run against vendor (deferred: the Plugin Check run against the packaged artifact is pds-5-2's scope, not the packager's) (resolved: pds-5-2 Pass V and Pass K ran on the artifact, no File_Type_Check item on vendor files, P063 and P001 gone; pcp-report.md § 4)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-2 → pds-6-1] check:package placeholder-urls must exit 0 after the domain swap (it currently fails only on SEK_DOCS_BASE_URL at section-editor-kit.php:31); drop --allow-placeholder-urls from pds-5-2's loop once green (deferred: the domains are bought and swapped by pds-6-1, per maker decision D1). Phase-3 review: still true; the rule set now also includes `source-parity`, which passes today.
COORDINATION-NOTE (closed: pds-4-3): [pds-2.5-1 → pds-4-3] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot is captured or wired through docs-site/src/assets/screenshots/manifest.yaml (deferred: pds-4-3 scope addendum; on its agent-browser run after a starter install, capture one docs-sized shot of the install confirmation screen, add the manifest.yaml record, and embed it on demo-sections.mdx in the nested docs-site repo) (resolved: pds-4-3 captured first-run-install-confirmation.png on the free site, added its manifest.yaml record and embedded it on getting-started/demo-sections.mdx under "What the install writes"; the four docs gates and the manifest two-way reconcile (records=30, problems=0) passed, evaluator-result-2 Phase D)
COORDINATION-NOTE (closed: pds-4-2): [pds-1-1 → pds-4-2] pcp-baseline.md — B043 (readme.txt, outdated_tested_upto_header) dispositioned readme:pds-4-2. The `Tested up to: 6.7` metadata is behind the current WordPress release (7.1 per Plugin Check's API lookup at run time). The readme owner must update this; pds-4-2 should take the target from a fresh run before submission. (resolved: pds-4-2 set `Tested up to: 7.1` in readme.txt; the Plugin Check Pass S rerun no longer reports B043)
COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6] Plugin Check honours line-scoped `// phpcs:ignore <code> -- <reason>` annotations, including on ERROR-type findings (rename, NonEnqueuedScript, OutputNotEscaped, ExceptionNotEscaped). The dev-tree evidence for A6 now exists (annotated findings and their correct honoring). Phase 5 (pds-5-2) will re-run Plugin Check against the *packaged artifact* to confirm the same safety holds at distribution time. (resolved: pds-5-2 confirmed 58 of 58 phpcs:ignore annotations honoured on the packaged artifact, A6 Confirmed; pcp-report.md § 6)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-4] starter-kit ZIP integrity: the regenerated starter-kit ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s new `sek/render_mode` opt-in; after the classic default flip, a Sage starterkit without it renders error divs (deferred: pds-6-4's unzip check covers it; original token at session-009.md:78).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, `sek_render_sections()` (`includes/helpers.php`), joins the theme-facing group; reviewer's prefix-rationale synthesis should cover it (deferred: pds-6-2 task scope; original token at session-009.md:80).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-5 → pds-6-3] A3 guarded page.php edit — validated only in PHPUnit (pds-2-3, pds-2-5) and not offered on twentytwentyone, so no live-browser evidence exists; the spec.md A3 row stays Pending (deferred: its validating step is the wp.org human review, pds-6-3)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README wp.org URL swap, re-carried to Phase 6; stays open until the swap lands (inbound from the marketing-site spec; original token at session-007.md:84, mirrored at spec.md:171; live register copy in marketing-site session-028.md).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2] the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix, anchored in project-plan.md § pds-6-2 with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2, consumed by pds-6-3 (original token at session-007.md:85).
COORDINATION-NOTE (closed: pds-5-2): [pds-3-review → pds-5-2] .context/praxis/config/commands.json check-package token — runs `npm run check:package` without the flag, which exits 1 by design until pds-6-1; pds-5-2 runs `npm run check:package -- --allow-placeholder-urls` and asserts the BYPASSED placeholder-urls hit list is exactly `section-editor-kit.php:31`, so a new placeholder cannot hide under the flag (deferred: Plugin Check on the artifact is pds-5-2's scope) (resolved: pds-5-2 BYPASSED hit list is exactly section-editor-kit.php:31 on every run; pcp-report.md § 2)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-1] package.json (repo root) — add a `release:free` script (`package:free` then `check:package`, no flag) once pds-6-1's domain swap makes the check green; until then the two steps stay separate and the Phase 6 runbook sequences them (deferred: wiring it earlier would make the packager's token exit 1 unless the flag were hard-coded; human sign-off point 3)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-2] release runbook — add a step to re-derive pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features, and review new names into `TIER_A_IDENTIFIERS` in scripts/check-package.mjs; the check-time pro-minus-free is not mechanical (392 raw names, hand-filtered), so the 64-name snapshot ages (deferred: human sign-off point 4)

Self-grep: `rg -n '^COORDINATION-NOTE \(open\)' progress/session-018.md` returns 13 lines: 10 re-carried plus 3 new (`[pds-3-review → pds-5-2]`, `[pds-3-review → pds-6-1]`, `[pds-3-review → pds-6-2]`). The eight later-phase notes (pds-4-2, pds-4-3, pds-5-2 / A6, pds-6-2 ×2, pds-6-3, pds-6-4, ms-6-2) are all re-carried, as are the Phase 3 `[pds-3-1 → pds-5-2]` and `[pds-3-2 → pds-6-1]`.

## Diagrams

`release-pipeline.md` was updated by review-fix, not by this step (it changed both scripts, so the diagram was affected). It has the corrected chain order, a new `PARITY` node, the widened placeholder scope, build-side-only freshness ignoring, and a changelog entry dated 2026-10-05. `tasks` now includes `pds-3-review`. This step makes no further change, and the diagram is not outdated.

## Next Action

Phase 3 is complete, and `current_phase` advances to 4. `next_task` is `pds-4-1` (Bump Bedrock to the latest WordPress release), whose dependencies pds-1-review, pds-2-review and pds-2.5-review are passed. A focused re-review of `compareSource` in `scripts/check-package.mjs` is optional.
