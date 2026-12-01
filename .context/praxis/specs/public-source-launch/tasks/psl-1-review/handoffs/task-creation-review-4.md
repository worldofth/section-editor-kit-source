Lows-only round

# Task-creation review, round 4 (Lows-only delta)

**Scope.** I re-checked only the hunks in `scratchpad/round3.diff`, against the live tree, read-only, on 2026-11-24:
- 1-6/gen:61
- 1-6/man:20
- rev/doc:33
- rev/man:15, :21
- rev/hd:49
- rev/prompt:79, :93, :115

Paths and abbreviations follow rounds 1 to 3. Paths are relative to `.context/praxis/specs/public-source-launch/tasks/`. "r3-N" means round-3 fact-table row N, and "r2-N" means round-2 row N.

**Bottom line:** All three round-3 Lows and the A(d) observation are fixed, and nothing regressed. All 24 facts asserted in the edited hunks are true. I found three new Lows, all wording precision in the edited hunks. Nothing is High or Medium. **Open: H 0, M 0, L 3. Recommendation: APPROVE.**

## A. Prior-finding verification

| ID | Status | Evidence (current file:line) |
|---|---|---|
| R3-L1 | RESOLVED | rev/prompt:115 now reads "if psl-1-6 recorded it as unproven in Phase 1 (its `## A1 evidence` says so and its documentation step emitted a note to psl-4-2)". rev/hd:49 reads "only if psl-1-6 recorded it as unproven in Phase 1 (a note to psl-4-2)". rev/prompt:79 reads "a free-only-stack e2e run recorded as unproven, noted from psl-1-6 to psl-4-2". rev/man:15 reads "if psl-1-6 recorded it as unproven and noted it to psl-4-2". Round 3's probe `rg -n 'owned by Phase 4\|deferred it to psl-4-2\|deferral from psl-1-6' psl-1-review -g '!*review-*.md'` now exits 1. The only remaining "if deferred" is the historical Round-1 line at rev/man:19, which is a record and was correctly left alone. |
| R3-L2 | RESOLVED | 1-6/gen:61 now lists the copy's ignored inputs with `git -C "$scratch/repo" status --ignored --porcelain \| rg '^!!'` and records the count. It names `marketing-site/` alongside `docs-site/`, and says both are in the export (D12) but missing from a fresh clone. 1-6/man:20 summarises the change. A wording nit remains: R4-L1. |
| R3-L3 | RESOLVED | rev/doc:33 now follows Step 5. A minor change uses `/mermaid-diagram update {path} "{description}"`, with "do not add a second" changelog entry. A major or uncertain change uses `update-status {path} outdated "Review-fix psl-1-review: {reason}"`. `mermaid-cli` is still banned. rev/man:21 summarises the change. A trigger nit remains: R4-L3. |
| Obs. A(d) | RESOLVED | rev/prompt:93 now ends "with how each was proven, or that it is unproven and noted to psl-4-2 (never MET on an ownership claim alone)". A verdict nit remains: R4-L2. |

## B. Fact table (edited hunks)

**24 facts checked: 24 true, 0 false, 0 unverifiable.**

| # | Task | file:line | Asserted fact | Check | Result |
|---|---|---|---|---|---|
| 1 | 1-6 | gen:61 | `git status --ignored --porcelain \| rg '^!!'` lists the ignored paths in a repo | live run in the real tree | TRUE (exit 0, 45 `!!` lines; matches r3 R3-L2 probe) |
| 2 | 1-6 | gen:61 | `git -C "$scratch/repo"` works in the rsync copy | `ls -ld .git` (a real directory, not a gitfile); gen:59's rsync only has `--exclude node_modules` | TRUE (`.git` is copied whole) |
| 3 | 1-6 | gen:61 | `docker/free-site/.env` exists and is gitignored | `git check-ignore -v` gives `.gitignore:27:.env`; `ls` | TRUE (r2-47, r3-11) |
| 4 | 1-6 | gen:61 | `test-results/` exists and is gitignored | `.gitignore:35`; `ls` | TRUE (r3-11) |
| 5 | 1-6 | gen:61 | The plugins' `vendor/` exists and is gitignored | `section-editor-kit/.gitignore:1` and `section-editor-kit-pro/.gitignore:1` (`vendor/`); both exist | TRUE in the real tree. In the scratch copy, Pro's `vendor/` is deleted with the Pro plugin earlier in the same step (R4-L1) |
| 6 | 1-6 | gen:61 | `playground/src/generated/` exists and is gitignored | `.gitignore:50`; `ls` | TRUE |
| 7 | 1-6 | gen:61 | `docs-site/` and `marketing-site/` are nested repos ignored by the monorepo | `.gitignore:55` `/docs-site/`, `:56` `/marketing-site/`; `docs-site/.git` and `marketing-site/.git` exist | TRUE |
| 8 | 1-6 | gen:61 | Both have ignored `.astro/` and `dist/` | all four directories exist. Each nested repo's own `.gitignore` lists `dist/` and `.astro/`. The monorepo ignores them through `:55` and `:56` | TRUE. `git status` shows each nested repo as one `!! docs-site/` or `!! marketing-site/` line, so `.astro/` and `dist/` do not get lines of their own (R4-L1) |
| 9 | 1-6 | gen:61 | The export carries `docs-site/`'s and `marketing-site/`'s tracked files (spec D12) | `spec.md:38`: "`docs-site/` and `marketing-site/` as plain directories from their own `git ls-files`" | TRUE |
| 10 | 1-6 | gen:61 | A fresh monorepo clone has neither directory | `.gitignore:55-56` | TRUE (r3-14 extended to `marketing-site/`) |
| 11 | 1-6 | gen:61 | Spec D12 excludes the premium Docker sites (unchanged clause) | r2-45 / r3-15 | TRUE |
| 12 | 1-6 | man:20 | The Round-3 line matches the gen:61 hunk | text comparison | TRUE |
| 13 | rev | doc:33 | Step 5 of `documentation/review.md` routes a minor change to `/mermaid-diagram update {path} "{description}"` | `review.md:143` | TRUE |
| 14 | rev | doc:33 | Step 5 routes a major or uncertain change to `update-status {path} outdated "Review-fix {task-id}: …"` | `review.md:144`, `:145` | TRUE. The prompt's "Review-fix psl-1-review: {reason}" is this pattern with the task id filled in |
| 15 | rev | doc:33 | The `update` syntax is `update <path> <description>` | `SKILL.md:45` | TRUE |
| 16 | rev | doc:33 | `update` validates the syntax | `SKILL.md:55` (step 6); r3-29 | TRUE |
| 17 | rev | doc:33 | `update` sets the `updated` date and a changelog entry itself | `SKILL.md:53` (step 4), `:54` (step 5) | TRUE |
| 18 | rev | doc:33 | The `update-status` syntax is `update-status <path> <new-status> [reason]`, and `outdated` is a valid status | `SKILL.md:64`, `:66` | TRUE |
| 19 | rev | doc:33 | `mermaid-cli` is denied in dispatched steps (unchanged clause) | r2-66 / r3-30 | TRUE |
| 20 | rev | prompt:115 | psl-1-6 records the unproven run in `## A1 evidence` | 1-6/gen:77 ("say so in `## A1 evidence`"); gen:69 | TRUE |
| 21 | rev | prompt:115; hd:49; prompt:79; man:15 | psl-1-6's documentation step emits the note to psl-4-2 under the "recorded as unproven in Phase 1" trigger | 1-6/doc:21 | TRUE (same trigger wording as r3-23) |
| 22 | rev | prompt:115 | The plan has no free-only-stack run today (unchanged clause) | r3-21 / r3-33 | TRUE |
| 23 | rev | prompt:93 | The note goes to psl-4-2, and Appendix A's verdict vocabulary includes MET | 1-6/doc:21; rev/prompt:88 ("MET, UNMET or MET-PROVISIONALLY") | TRUE |
| 24 | rev | man:15, :21 | The summary lines match the hunks (R3-L1 triggers and notes line, A(d), R3-L3 Step 5 routing) | text comparison | TRUE |

## C. New findings (edited hunks only)

### High

None.

### Medium

None.

### Low

**R4-L1. 1-6/gen:61's "today this includes" example list does not match what the command prints in the scratch copy.** The step deletes the Pro plugin before it lists the ignored paths. So only the free plugin's `vendor/` remains, not "the plugins' `vendor/`" (row 5). Also, `git status --ignored` prints each nested repo as a single `!! docs-site/` or `!! marketing-site/` line. Their `.astro/` and `dist/` will not appear as separate entries (row 8). The count will also differ from the real tree's 45. Expect about 42, because `docker/premium-site/.env`, Pro's `dist/` and Pro's `vendor/` are gone. A generator that checks its listing against the example could report a false mismatch. The command itself is authoritative, so this is Low.
- **Fix, 1-6/gen:61.** Replace the parenthetical with: "(today this includes `docker/free-site/.env`, `test-results/`, the free plugin's `vendor/`, `playground/src/generated/`, and one entry each for the nested `docs-site/` and `marketing-site/` repos, whose own ignored `.astro/` and `dist/` the export also leaves out; the count is lower than the real tree's because the Pro deletions above remove `docker/premium-site/.env` and Pro's `dist/` and `vendor/`)".
- **Probe.** `git status --ignored --porcelain | rg '^!!' | rg 'premium-site|section-editor-kit-pro'` lists 3 entries in the real tree today. All 3 are removed in the copy.

**R4-L2. rev/prompt:93 rules out MET for an unproven Testing Strategy line-2 item but does not say which verdict it gets.** Appendix A's vocabulary is MET, UNMET or MET-PROVISIONALLY (rev/prompt:88). "Never MET on an ownership claim alone" still leaves room for MET-PROVISIONALLY. That is the ownership-based pass the A(d) observation set out to prevent. UNMET is not on the REQUEST_CHANGES list (rev/prompt:101-109), so naming it does not conflict with the sign-off route at :115.
- **Fix, rev/prompt:93.** Replace "or that it is unproven and noted to psl-4-2 (never MET on an ownership claim alone)" with "or, if unproven and noted to psl-4-2, UNMET in Phase 1 with the note cited and carried to the free-only-stack sign-off point (never MET or MET-PROVISIONALLY on an ownership claim alone)".

**R4-L3. rev/doc:33 says "follow Step 5" but keeps a narrower trigger than Step 5 has.** The prompt fires only "If review-fix edited a diagram". `documentation/review.md:136` runs Step 5 whenever review-fix "touch[ed] any code that would affect diagrams". If review-fix changes code that a Phase 1 diagram depicts without editing the diagram, Step 5 is skipped. That diagram can then drift with no `outdated` flag. The trigger clause predates this round, but this hunk is the one that now points readers at Step 5. The review step has already checked the diagrams before review-fix (rev/prompt:77), so this is Low.
- **Fix, rev/doc:33.** Replace "If review-fix edited a diagram, follow the documentation template's Step 5." with "If review-fix edited a diagram, or touched code that a Phase 1 diagram depicts (use the review-fix handoff's file list, per Step 5), follow the documentation template's Step 5."

## D. Overall

- **Round-3 items:** 4 of 4 RESOLVED (R3-L1, R3-L2, R3-L3 and the A(d) observation). None UNRESOLVED or REGRESSED.
- **Edited-hunk facts:** 24 of 24 true. No FALSE row.
- **Open:** **H 0**, **M 0**, **L 3** (R4-L1 at 1-6/gen:61, R4-L2 at rev/prompt:93, R4-L3 at rev/doc:33).
- **Recommendation: APPROVE.** The stop rule is met: no High or Medium is open. The three Lows are precision edits with exact fix text. None blocks dispatching psl-1-1 to psl-1-6.
  - R4-L1 touches only psl-1-6's generator prompt.
  - R4-L2 and R4-L3 touch only psl-1-review's files, so they can land any time before that task is dispatched.
  - None of the fixes introduces a new fact beyond rows 5, 8 and 23 and `review.md:136`, all checked above.
