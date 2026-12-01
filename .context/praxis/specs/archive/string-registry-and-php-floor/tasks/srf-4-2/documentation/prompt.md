# Documentation: srf-4-2 — Config/error-prefix family + ConfigFormHandler/AssetLoader/MetaBox

You are the documentation step for task `srf-4-2` in spec `string-registry-and-php-floor`. Follow the deviation documentation flow defined in `.context/praxis/templates/documentation/deviation.md`. This prompt notes only the task-specific specifics; the template governs the full procedure (including the no-deviation case).

Spec path: `.context/praxis/specs/string-registry-and-php-floor`. You do not modify source code, run tests, or run any state-changing git command — the orchestrator owns the commit. `cat`/`sed`/`rg` do not satisfy Read-before-Edit; Read each file before editing it.

## What happened (for grounding the session)

srf-4-2 is the second of three free-Strings slices. It extended srf-4-1's `entries()` scaffold with the config/error-prefix family (5 `sprintf` closures), ConfigFormHandler (4 methods incl. `invalidJsonData` sprintf), AssetLoader (`yoastVersionNotice`), and MetaBox (`noConfigFoundForPostType`) — 11 methods migrated, 6 closures — removed those methods, and rewrote call sites in `ConfigLoader.php`, `ConfigFileManager.php`, `ConfigFormHandler.php`, `AssetLoader.php`, `MetaBox.php` (including both shared callers of the error-prefix methods). Role keys were appended to `conventions/rename-ledger-free.md`. `ConfigFileManagerTest`'s pre-existing error-prefix output assertions stayed green through the reshaped getter. srf-4-3's 48 methods remain intact. Ground the session in `git status` / `git diff --stat`.

## Step specifics

- **Progress session + index**: write `progress/session-{NNN}.md` (next = `last_session + 1`) using the deviation session format, then register in `progress/index.yaml`. The `lessons` array is `[refactors-replace, handoff-runtime-read, enumerate-then-reconcile-for-completeness-contracts, sweep-table-in-handoff, test-failures-never-out-of-scope]` — set `lessons_applied` to those actually applied with one-line evidence pointers (handoff-runtime-read especially: the generator re-read srf-4-1's generator-result handoff for the current `Strings.php` state rather than the plan's stale line numbers; sweep-table-in-handoff: the per-method sweep table). Name any load-bearing universal lesson.
- **Task status + index fields**: set `srf-4-2` `status: passed` (or `failed`). `current_phase` stays 4. Compute `next_task`: the next pending task whose dependencies are satisfied is `srf-4-3` (depends on srf-4-2) — set `next_task: srf-4-3`.
- **Assumption Validation Log audit (Step 3a)**: the spec HAS an AVL (preflight `rg -n 'Assumption Validation Log' spec.md`). This slice adds more grounded partial evidence to **A4** (role-name collision resolution — now across srf-4-1's + srf-4-2's keys combined) and to **A5** (targeted render coverage) — apply the partial-evidence disposition (record the grounded evidence in the cells, leave `Current Status: Pending`; the full-108 A4 confirmation lands at srf-4-review). The preserved `.pot` msgid set (free set unchanged / pro byte-identical) reinforces A1/A6. If you narrate any row edit, run `git diff -- .../spec.md` and quote the changed row(s) before declaring Step 3a done; if empty, perform the Edit. Do not narrate an edit you did not write.
- **Deviation recording (Step 4)**: only if the generator reported `budget_counted: true` deviations. Record per the canonical shape; run the `rg '^\s*deviations: \[\]' tasks/index.yaml` check to confirm task-level population if you incremented the meta counter.
- **Coordination-note carry-forward (Step 3b)**: run `rg 'COORDINATION-NOTE \(open\)'` across progress sessions; re-carry srf-2-2's make-pot audit-warning note faithfully (owned by Phase 4/5/6, not resolved here) with origin fidelity if a real token exists.
- **Diagrams (Step 5)**: `diagrams` array empty; no diagram references `Strings.php` — skip.
- **Commit message (Step 6)**: type `refactor` (`[srf-4-2]: refactor - Reshape free Strings config/error-prefix clusters`). First line under 72 chars; leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
