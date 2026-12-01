## Session 008 - 2026-07-10T00:00:00Z

### Task: sba-2-review (review-fix) - Remediate Phase 2 review findings M1/L1/L2/L3 + lesson + templates
**Status**: passed
**Type**: review-fix

### What was done

Executed the review-fix step for the sba-2-review Phase 2 review (verdict APPROVE; human decision: fix ALL code findings at every severity, approve all lesson recommendations, approve all template-catalogue recommendations). Path was inline — the code findings are metadata/config edits across 4 files plus praxis lesson/template edits; no product source code touched.

**M1 (Medium) — phase-level deviation roster incomplete.** `tasks/index.yaml` `deviation_tracking.tasks_with_deviations` listed only `[sba-2-3]`; sba-2-1 and sba-2-2 both carry populated task-level `deviations` arrays. Edited the roster to `[sba-2-1, sba-2-2, sba-2-3]`. `current_count: 1` left unchanged (it counts only `budget_counted: true` deviations, of which only sba-2-3's qualifies — the roster field is not budget-scoped).

**L1 (Low) — deviation budget-count classification legibility.** sba-2-2 deviation[1] (`type: implementation_approach`, `pre_approved: false`, `budget_counted: false`) departed from the convention that only pre-approved deviations are budget-exempt. Chose the "annotate" option from the report: added a `rationale:` field explaining it is a verified-correct interpretation of the retry brief (the generator confirmed via source read + isolated before/after dispatch that config-level `use.ignoreHTTPSErrors` already propagates to the library's internal `request.newContext()`, so the prescribed `.setup.ts` edits were unnecessary rather than skipped — no behavioural difference from the brief's intended end state), so it does not consume the deviation budget.

**L2 (Low) — duplicate Playwright projects.** `playwright.config.ts`'s `kitchen-sink-free`/`kitchen-sink-premium` projects shared identical `testDir` (`tests/e2e/free` / `tests/e2e/premium`) with the `spot-check-*` projects and carried no `testMatch` — pure duplication (both projects ran the identical spec set). Removed the two `kitchen-sink-*` projects. No coverage lost: the `spot-check-*` projects (no `testMatch`) run every spec in those directories, including `kitchen-sink.spec.ts`, `migrations-*.spec.ts`, `inactive-fields.spec.ts`, `mass-migration-*.spec.ts`. Verified no live tooling depends on the removed project names — the only `--project=kitchen-sink-*` references are in immutable historical audit records under `tests/e2e/shared/*.md`; the surviving `kitchen-sink-*` code references are fixture section handles (`kitchen-sink-premium.yaml`) and spec comments, unrelated to the removed project names.

**L3 (Low) — broken `.vscode` schema path.** `.vscode/settings.json:13` mapped `schemastore.org/yamllint.json` to `file:///data/projects/wp-component-editor/.claude/specs/parallel-worktrees/tasks/index.yaml`, a non-existent path (pre-praxis-migration rot). Removed the dead mapping entirely (it validated nothing) and fixed the resulting JSON trailing-comma; the two live `section.schema.json` / `post-type.schema.json` mappings are unchanged.

**Lesson change (Section 2, approved).** Bumped `enumerate-then-reconcile-for-completeness-contracts` weight 2 → 3 in `lessons/index.yaml`; rewrote its detail-file **Validation** section to record the second same-spec application (Phase-2 closure: the inventory-independent distinct-token re-enumeration over the 668-file included set that certified the zero-grep completeness, reproduced independently by the reviewer), promoting it from "repeated" to "established."

**Template changes (Section 3, approved).**
- **Rec 1 (medium)** — `templates/generator/refactor.md`: added a **Ledger-Authorised Rename Sub-Variant** section (the `assigned_task`-column-as-authorisation contract, atomic-change-group discipline, and the mandatory pre-substitution token-vs-`assigned_task` cross-check that would have caught sba-2-1 iter-1's `WP_TESTS_LOAD_WPCE_PRO` cross-task bleed).
- **Rec 2 (high)** — `templates/evaluator/prompt.md`: added two Search-Tool Discipline carve-outs — (a) in-container `docker exec` probes use `grep`/`grep -E`, not `rg` (Alpine FPM/CLI containers lack ripgrep — three sba-2-2 iterations rediscovered `rg: not found`), and (b) completeness/closure sweeps over the project tree must use the `git ls-files`-explicit-list form (or `--hidden`) so hidden dot-paths (`.vscode/`) are not silently skipped (sba-2-3 first-pass undercount). Added a reinforcing inline note at the Phase-2b container env-var probe block.
- **Rec 3 (low)** — `templates/generator/refactor.md`: added a **Directory `git mv` Mechanics** subsection (empty-stub `rmdir` check + the `.gitignore`-silently-drops-a-regenerated-file trap).
- **Composition-diagram sync** — `templates/composition-diagram.md` `generator/refactor.md` subsection updated (What-it-contains prose + a new "Suited for" bullet for total-rename phases + a ledger-authorised-rename example) to reflect refactor.md's materially-extended applicability. The evaluator/prompt.md edits are internal search-tool discipline (no applicability/selection change) — reviewed, no composition-diagram entry needed.

### Validations

Type-check PASS (`tsc -b --noEmit`, exit 0) and lint PASS (`eslint .`, exit 0) — the `playwright.config.ts` edit is the only runtime-affecting change and both gates are green. JSON validity confirmed for `.vscode/settings.json`; YAML validity confirmed for `tasks/index.yaml` and `lessons/index.yaml`. `@playwright/test` resolves and the config now declares 4 projects (`setup-free`, `setup-premium`, `spot-check-free`, `spot-check-premium`). Did NOT run `git commit` — the orchestrator commits after the pipeline completes.

### Lessons Applied

**`enumerate-then-reconcile-for-completeness-contracts`** (bumped this pass): applied its own discipline to the L2 fix — enumerated every live and historical reference to the removed `kitchen-sink-*` project names and reconciled each to a disposition (fixture handle / spec comment / immutable audit record) before confirming removal was safe. **`refactors-replace`**: the L2 and L3 fixes REPLACE the defective config (removed the duplicate projects and the dead schema mapping outright) rather than commenting them out or leaving fallbacks; the Rec-1/Rec-3 refactor.md additions codify the same replace-not-augment discipline for total-rename phases.

### Next action

Recommend a re-review is NOT required — all findings were non-blocking (one Medium metadata edit + three Lows: two metadata, two pre-existing housekeeping) on an already-APPROVE phase, and the changes are mechanical config/metadata + praxis-infrastructure edits with no product-source impact. Mark `sba-2-review` `status: passed` (present findings + APPROVE to the human before flipping, per `requires_human_review: true`). Phase 3 (sba-3-1/3-2/3-3, strings extraction) is unblocked.

---
