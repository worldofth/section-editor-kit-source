# Task-creation review, round 3 (delta)

Scope: the round-2 fix diff (`scratchpad/round2.diff`) for psl-1-3, psl-1-5, psl-1-6 and psl-1-review, checked read-only against the live tree on 2026-11-24. Unchanged prompt text was not re-reviewed. The path legend is the same as rounds 1 and 2: paths are relative to `.context/praxis/specs/public-source-launch/tasks/`, using `gen`/`eval`/`doc`/`tcr`/`man` and `rev/prompt`, `rev/hd`, `rev/doc`. `FREE` and `PRO` are the two plugin directories. "r2-N" means round-2 fact-table row N; I reused that row's check because the fact is identical.

**Bottom line:** every round-2 finding is fixed, and the documentation-prompt observation is addressed too. All 35 facts in the changed hunks are true. I found three new Low items: two are wording left behind by the fixes, and one is an incomplete list. Nothing is High or Medium. **Open: H 0, M 0, L 3. Recommendation: APPROVE.**

## Prior-finding verification

| ID | Status | Fix location (current file:line) |
|---|---|---|
| R2-H1 | RESOLVED | 1-6/gen:77 now records the run as "unproven in Phase 1". It says no later task runs it and that psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare, with `validations: [type-check, lint, test, export-source]`. 1-6/doc:21 now triggers on "recorded as unproven in Phase 1", and its note asks psl-4-2's task creation to add a `spot-check-free` run. rev/prompt:115 and rev/hd:50 add "its task creation must add the run; the plan has none today". 1-6/eval:37, 1-6/man:16 and :19, and 1-6/tcr:25 say the same. Leftover: the sign-off triggers still say "owned by Phase 4" (R3-L1). |
| R2-H2(a) | RESOLVED | 1-6/gen:61 now says `docs-site/`'s tracked files are in the export (D12), only its ignored `.astro/` and `dist/` are not, and a fresh monorepo clone has no `docs-site/`. The list of ignored inputs is still incomplete (R3-L2). |
| R2-H2(b) | RESOLVED | rev/prompt:77 now rests the parse check on the `/mermaid-diagram update` result (`documentation/standard.md` Step 4) plus the fence diff, with an L-finding fallback. `mermaid-cli` stays banned. |
| R2-H2(c) | RESOLVED | 1-6/eval:37 names all three checks, "after each dispatch". |
| R2-H2(d) | RESOLVED | 1-5/gen:28 uses the full path `site/web/app/plugins/section-editor-kit-pro tests/e2e`. The command exits 0. |
| R2-L1 | RESOLVED | 1-3/gen:31 now reads "19 `rg` hits: 18 from … `:716` to `:1212`, plus … `:1317` inside … (`:1302`)". The stale comments at `:995-996`, `:1028`, `:1036` and `:1051` are named, to be reworded per lesson `refactors-replace`. |
| R2-L2 | RESOLVED | 1-6/gen:62 now uses "the current `build` script with `--force` added … re-read `package.json`". The optional fix was applied as well: the real-tree re-run is `npx tsc -b --force --noEmit`. |
| Obs. (rev/doc "check it still parses") | RESOLVED | rev/doc:33 now runs the update through `/mermaid-diagram update` (documentation template Step 5) with "do not run `mermaid-cli` here". A wording nit remains (R3-L3). |

## Live-tree fact table (changed hunks)

**35 facts checked: 35 true, 0 false, 0 unverifiable.**

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 1-3 | gen:31 | `rg -n getGlobalContentTypeConfig FREE/tests` gives 19 hits | rg | TRUE (19 lines, all in `ConfigLoaderTest.php`) |
| 2 | 1-3 | gen:31 | 18 of those hits fall between the block header at `:716` and `:1212` | rg | TRUE (:716 … :1212; :996 is one of them, in the docblock of a test that stays, which the next sentence of the prompt explains) |
| 3 | 1-3 | gen:31 | The global assertion is at `:1317`, inside `test_default_loader_resolves_svg_path_in_every_getter` at `:1302` | rg (r2-18) | TRUE |
| 4 | 1-3 | gen:31 | `test_get_config_for_post_type_global_does_not_invoke_global_validator` is around `:1031` | rg (r2-19) | TRUE (:1031) |
| 5 | 1-3 | gen:31 | The tests that stay are around `:998` and `:1031` | `rg -n 'function test_'` | TRUE (`test_regular_post_type_with_global_section_field_does_not_throw` :998; :1031) |
| 6 | 1-3 | gen:31 | Comments at `:995-996`, `:1028`, `:1036` and `:1051` name the deleted validator or getter | rg (r2-74) | TRUE |
| 7 | 1-3 | gen:31 | Lesson `refactors-replace` exists and is in the task's lessons | `lessons/index.yaml:60`; `tasks/index.yaml:94` | TRUE |
| 8 | 1-3 | gen:31 | The completeness sweep covers only `includes/` | 1-3/eval:28 (`rg … site/web/app/plugins/section-editor-kit/includes`) | TRUE |
| 9 | 1-5 | gen:28 | `rg -n "src/main\.tsx\|src/admin/" site/web/app/plugins/section-editor-kit-pro tests/e2e` runs | probe (r2-70) | TRUE (exit 0) |
| 10 | 1-5 | gen:28 | That command finds every manifest-key site the prompt names | probe output | TRUE (`AssetLoader.php:70`; `AdminPages.php` admin keys :559, :655, :754, :859 and four `src/main.tsx` reads :592, :690, :789, :898; `AssetLoaderTest.php:48, :69, :80, :96`) |
| 11 | 1-6 | gen:61 | `docker/free-site/.env` and `test-results/` are gitignored | r2-47 | TRUE |
| 12 | 1-6 | gen:61 | `docs-site/`'s ignored build output is `.astro/` and `dist/` | `docs-site/.gitignore`; `ls -a docs-site` | TRUE (both ignored and present; `node_modules/` is also ignored but rsync's `--exclude node_modules` already drops it) |
| 13 | 1-6 | gen:61 | The export carries `docs-site/`'s tracked files (spec D12) | `spec.md:38` ("as plain directories from their own `git ls-files`") | TRUE |
| 14 | 1-6 | gen:61 | A fresh monorepo clone has no `docs-site/` | `.gitignore:55` `/docs-site/`; `docs-site/.git` (r2-63) | TRUE |
| 15 | 1-6 | gen:61 | Spec D12 excludes the premium Docker sites | r2-45 | TRUE |
| 16 | 1-6 | gen:62 | `npx tsc -b --force --noEmit` is the forced form of `type-check` | `package.json:20` `tsc -b --noEmit`; r2-75 | TRUE |
| 17 | 1-6 | gen:62 | `build` today is `tsc -b && vite build`, so the forced form is `npx tsc -b --force && npx vite build` | `package.json:7`; r2-75 | TRUE |
| 18 | 1-6 | gen:62 | psl-1-5 may have changed `package.json` | 1-5/gen:55 (edits `build:premium`, adds `test:pro`, `type-check:pro`) | TRUE |
| 19 | 1-6 | gen:77 | psl-4-2 `validations: [type-check, lint, test, export-source]` | `index.yaml:448` | TRUE |
| 20 | 1-6 | gen:77 | psl-4-2's reproducibility gate is a clone, `npm ci`, the free build and a `dist/` byte-compare | `project-plan.md:442` | TRUE |
| 21 | 1-6 | gen:77 | No later task runs the free-only-stack Playwright run as planned | `rg -i 'playwright\|e2e\|spot-check' project-plan.md` (r2-71) | TRUE (Playwright hits are only in Phases 1-2 (:196-:309), the lesson list (:572, :577) and the risks (:659); psl-4-3 :451/:453 only executes `npm ci`, `build:free`, `test`) |
| 22 | 1-6 | doc:21 | psl-4-2's plan does not carry the run today | row 21 | TRUE |
| 23 | 1-6 | doc:21 | The note's trigger ("recorded as unproven in Phase 1") matches what gen:77 records | gen:77 vs doc:21 | TRUE |
| 24 | 1-6 | eval:37 | The three checks are `git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/` and `ls site/web/app/mu-plugins/` | `evaluator/prompt.md:856-860` (r2-72) | TRUE |
| 25 | 1-6 | eval:37 | The checks run after each dispatch | `evaluator/prompt.md:854`, `:862` ("after every Playwright dispatch") | TRUE |
| 26 | 1-6 | eval:37 | The unproven reason (global setup keys on Pro's presence) matches gen:77 | text comparison | TRUE |
| 27 | 1-6 | tcr:25, man:16, :19 | These summaries match the gen/doc/eval hunks | text comparison | TRUE |
| 28 | rev | prompt:77 | `documentation/standard.md` Step 4 invokes `/mermaid-diagram update` | `standard.md:264`, `:271` | TRUE |
| 29 | rev | prompt:77 | `/mermaid-diagram update` validates syntax against reference files and runs no render | `SKILL.md:49-55` (step 2 reads the reference file, step 6 validates), `:156` (r2-73) | TRUE |
| 30 | rev | prompt:77 | `phase-review.md` § Running Validation: the classifier denies `mermaid-cli` | r2-66 | TRUE |
| 31 | rev | doc:33 | The review documentation template's Step 5 uses `/mermaid-diagram update` | `documentation/review.md:134`, `:143` | TRUE (Step 5 also has an `update-status … outdated` path for major or uncertain changes, `:144-145`; see R3-L3) |
| 32 | rev | doc:33 | `/mermaid-diagram update` validates the syntax | row 29 | TRUE |
| 33 | rev | prompt:115, hd:50 | The plan has no free-only-stack run today | row 21 | TRUE |
| 34 | 1-3, 1-5 | man:20; man:19 | The Round-2 lines match the hunks | text comparison | TRUE |
| 35 | rev | man:20 | The Round-2 line matches the hunks | text comparison | TRUE |

## New findings

### High

None.

### Medium

None.

### Low

**R3-L1. The sign-off triggers still say "owned by Phase 4", which psl-1-6 can no longer record (left behind by the R2-H1 fix).** psl-1-6 now records the run as "unproven in Phase 1" (1-6/gen:77, doc:21, eval:37). The changed line rev/prompt:115, and rev/hd:49 next to it, still read "if psl-1-6 recorded it as owned by Phase 4 (a note to psl-4-2)". rev/prompt:79 ("deferral from psl-1-6 to psl-4-2") and rev/man:15 ("deferred it to psl-4-2") use the same old framing. The gate still fires, because the parenthetical keys on the note, so this is Low. But a reader taking the words literally could decide the condition is not met. That would bring back the R2-H1 risk that the Testing Strategy line-2 item gets signed off without ever running.
- **Fix, rev/prompt:115.** "- **The free-only-stack e2e run**, if psl-1-6 recorded it as unproven in Phase 1 (its `## A1 evidence` says so and its documentation step emitted a note to psl-4-2): confirm psl-4-2 as the owner (its task creation must add the run; the plan has none today), or name another. If psl-1-6 ran it green, there is nothing to decide."
- **Fix, rev/hd:49.** "- **The free-only-stack e2e run**, only if psl-1-6 recorded it as unproven in Phase 1 (a note to psl-4-2). Options:"
- **Fix, rev/prompt:79.** Replace "a free-only-stack e2e deferral from psl-1-6 to psl-4-2" with "a free-only-stack e2e run recorded as unproven, noted from psl-1-6 to psl-4-2".
- **Fix, rev/man:15.** Replace "if psl-1-6 deferred it to psl-4-2" with "if psl-1-6 recorded it as unproven and noted it to psl-4-2".
- **Probe.** `rg -n 'owned by Phase 4|deferred it to psl-4-2|deferral from psl-1-6' psl-1-review -g '!*review-*.md'` gives 4 hits today (:79, :115, hd:49, man:15). After the fix it should exit 1.

**R3-L2. psl-1-6's list of ignored inputs is incomplete (1-6/gen:61; the R2-H2(a) wording).** The sentence lists three ignored inputs (`docker/free-site/.env`, `test-results/`, `docs-site/`'s `.astro/` and `dist/`). It reads as if those were all of them. The rsync copy also carries other gitignored paths a Phase 4 export lacks: `.claude/parallel-worktrees/`, `site/.env`, `site/vendor/`, both plugins' `vendor/`, `playground/src/generated/`, `playwright/`, and `marketing-site/` (also a D12 plain directory, with ignored `.astro/` and `dist/`). Today `git status --ignored --porcelain | rg -c '^!!'` gives 45. So the record understates how much narrower the proof is than an export.
- **Fix, 1-6/gen:61.** Replace the "Record that the copy still holds …" sentences with: "Record that the copy still holds gitignored inputs a Phase 4 export will not: list them with `git -C "$scratch/repo" status --ignored --porcelain | rg '^!!'` and record the count (today this includes `docker/free-site/.env`, `test-results/`, the plugins' `vendor/`, `playground/src/generated/`, and the nested `docs-site/` and `marketing-site/` repos with their ignored `.astro/` and `dist/`). The export carries `docs-site/`'s and `marketing-site/`'s tracked files (spec D12); a fresh monorepo clone has neither. This proof is narrower than a fresh clone."
- **Probe.** The same command in the real tree exits 0 and lists 45 entries. The rsync copy keeps `.git` (only `node_modules` is excluded), so `git -C` works in the scratch copy.

**R3-L3. rev/doc:33 doubles the work `/mermaid-diagram update` already does and leaves out Step 5's outdated path.** `/mermaid-diagram update` already sets the `updated` field and adds a changelog entry (SKILL.md:52-53). So the extra "and update its `updated` date and changelog" invites a second changelog entry. Also, `documentation/review.md` Step 5 routes major or uncertain changes to `update-status … outdated` (:144-145), which the prompt does not mention.
- **Fix, rev/doc:33.** "- **Diagrams.** If review-fix edited a diagram, follow the documentation template's Step 5. For a minor change, invoke `/mermaid-diagram update {path} "{description}"`; it validates the syntax and sets the `updated` date and a changelog entry itself, so do not add a second. For a major or uncertain change, invoke `/mermaid-diagram update-status {path} outdated "Review-fix psl-1-review: {reason}"`. Do not run `mermaid-cli` here. Record the decision either way."
- **Probe.** rows 29 and 31.

### Observations (no action)

- Rev/prompt:93, Appendix A(d) ("with how each was proven or which phase owns it"), is unchanged and outside this delta. Now that rev/prompt:115 states the plan has no run, a reviewer should not mark Testing Strategy line 2 MET on an ownership claim alone. If R3-L1 is applied, A(d) could add "or that it is unproven and noted to psl-4-2".
- In 1-3/gen:31, the "18 hits from `:716` to `:1212`" include `:996`, a docblock in the `:998` test, which stays. The next sentence names that test as staying, so the instruction is unambiguous.
- Every Round-2 line in the manifests and in 1-6/tcr:25 matches its hunk.

## Overall assessment

- **Round-2 items:** all 8 RESOLVED (R2-H1, R2-H2 a-d, R2-L1, R2-L2, and the documentation-prompt observation). None UNRESOLVED or REGRESSED.
- **Live-tree facts:** 35 of 35 true.
- **Open:** **H 0**, **M 0**, **L 3** (R3-L1, R3-L2, R3-L3).
- **Recommendation: APPROVE.** No High or Medium items are open. The three Lows each have a probed fix, and the human asked for all findings to be fixed, so apply them as well. None of them blocks dispatching psl-1-1 to psl-1-6. R3-L1 and R3-L3 only touch psl-1-review's files, so the fixes can land any time before that task is dispatched.
