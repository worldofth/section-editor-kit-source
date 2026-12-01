# Documentation Result: ms-8-2 (iteration 1)

## Handoff Summary

session_file: `.context/praxis/specs/marketing-site/progress/session-028.md`

session_number: 28

task_status_intent_received:
```yaml
status: passed
failure_count: 0
reason: ""
```

task_status_change:
```yaml
from: pending
to: passed
```

phase_completed: null

## Commit Message

```
[ms-8-2]: chore - Extract docs-site and marketing-site into standalone nested repos

Both sites are now initialized as independent nested git repos inside the monorepo
working tree, with their own .git directories and initial-commit histories. The
monorepo untracked both directories and added anchored gitignore rules. Root
netlify.toml was removed; each site carries its own standalone netlify.toml with
NODE_VERSION pinning. The starter-kit ZIP is committed in marketing-site. All
nested-repo build gates (type-check, build, test, field-reference) pass in place
and in isolated clones, proving both repos self-contained and independently
deployable. Monorepo HEAD unchanged; both extraction blocks (untrack + root edits)
recorded staged and as working-tree changes ready for task commit.

Extraction pipeline (generator prepare, evaluator review, human EXECUTE gate,
post-extraction-verify) ran to completion with all 14 verification checks passed
(7 monorepo-side, 4 per nested repo, 2 fresh-clone sequences, 7 in-place gates).

docs-site initial commit: 7b7a3880b2c878852e28415bef1350a7bb2e9ce2 (128 files)
marketing-site initial commit: d8a614a4b0e9c6feb94c0f031d3bbef26b8bdbc6 (74 files)
MONO_SHA at extraction: 062f57b8

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Deviations Recorded

Seven deviations recorded at task level; three budget-counted, four pre-approved non-counted:

1. **Committed starter-kit ZIP** (pre_approved: true, budget_counted: true)
   - Type: `requirement_change`
   - Description: marketing-site/.gitignore no longer ignores public/downloads/, ZIP committed into nested repo with maintenance procedure (regenerate in monorepo, commit in nested repo).

2. **Netlify config move to docs-site** (pre_approved: true, budget_counted: true)
   - Type: `requirement_change`
   - Description: Created docs-site/netlify.toml with standalone config; appended NODE_VERSION to marketing-site/netlify.toml; root netlify.toml removed at extraction.

3. **NODE_VERSION added** (pre_approved: true, budget_counted: false)
   - Type: `requirement_change`
   - Description: [build.environment] NODE_VERSION = "24.9.0" in both nested netlify.toml files.
   - Rationale: Bundled with Deviation 2 (same edit operation).

4. **Remotes deferred** (pre_approved: true, budget_counted: false)
   - Type: `requirement_change`
   - Description: Block E (git remote add) not executed — no URLs supplied at extraction gate.

5. **Extended extraction pipeline** (pre_approved: true, budget_counted: false)
   - Type: `technical_constraint`
   - Description: In-pipeline extraction gate (rehearsal + evaluator + human EXECUTE/ABORT choice) + post-extraction-verify step.
   - Rationale: Guards irreversibility and proves isolated-build readiness.

6. **Root edits deferred to runbook** (pre_approved: true, budget_counted: false)
   - Type: `technical_constraint`
   - Description: All root .gitignore and netlify.toml mutations deferred to runbook blocks executed at extraction time.
   - Rationale: Preserves abort capability during preparation.

7. **No nested .gitignore additions forced** (pre_approved: false, budget_counted: false)
   - Type: `technical_constraint`
   - Description: Parity check identified no file asymmetries requiring new nested .gitignore entries.

**Meta-level update**: `meta.deviation_tracking.current_count` incremented from 17 to 19 (three budget-counted deviations: ZIP, netlify move, NODE_VERSION). Task ms-8-2 added to `tasks_with_deviations`.

## Assumption Log Audit Notes

**Spec**: marketing-site (`.context/praxis/specs/marketing-site/spec.md`)

**AVL rows reviewed**: A1–A6 (all six rows considered).

**Rows updated**: A4 only.

**A4 disposition (partial-evidence, status remains Pending)**:
- Isolated-clone evidence appended to A4's Validation Method and Outcome cells.
- ms-1-2 + ms-8-1 + ms-8-2 evidence chain proves copy-by-copy mechanism is fidelity-safe at deployment scale (two generated artefacts each copied exactly once, both byte-identical, both build correctly in isolated clones).
- Evidence does NOT address re-copy reliability or drift-detection machinery over maintenance cycles.
- Status remains `Pending`; terminal decision deferred to ms-8-review per task prompt.
- `git diff -- spec.md` confirms A4 row cells updated with evidence and open-questions framing.

**Rows not updated**: A1, A2, A3 (already `Confirmed` from earlier phases), A5, A6 (no new evidence or phase-scope changes).

## Coordination Notes

**Sweep verification**: `rg -n 'COORDINATION-NOTE \(open\)'` across all progress sessions confirms greppable tokens present for all open notes.

**Notes closed** (flipped in source sessions):

1. **[ms-6-1 → ms-8-2]** ZIP commitment — flipped in session-021.md line 116 to `(closed: ms-8-2)`. Resolution: ZIP now committed in nested marketing-site repo (initial commit SHA d8a614a4..., line 70).

2. **[ms-8-1 → ms-8-2]** root netlify.toml move — flipped in session-027.md line 34 to `(closed: ms-8-2)`. Resolution: docs-site/netlify.toml created and tracked; root file removed.

**Notes re-carried** (4 standing notes unchanged, carried forward):

1. COORDINATION-NOTE (open): [ms-7-1] PostHog live-key wiring deferred to follow-up spec.
2. COORDINATION-NOTE (open): [ms-7-2] netlify.toml and sitemap deploy-ready, live Netlify wiring deferred.
3. COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README wp.org URL-swap owner corrected to plugin-directory-submission spec.
4. (NEW) COORDINATION-NOTE (open): [ms-8-2 → live-wiring follow-up spec] Both nested repos' CI/CD wiring must be repointed; remote provisioning deferred.

## Diagrams

No diagrams for this task (diagrams array empty). Topology diagram deferred per task prompt.

## Lessons Applied

1. **agent-git-discipline**: All write-capable git operations scoped to scratch or orchestrator control; read-only git against monorepo only.
2. **schema-generation-invariant**: ZIP regenerated via `npm run build:kit` exactly once, verified byte-identical, inspected for forbidden patterns.
3. **handoff-runtime-read**: Live files read before every edit; no assumptions about content.
4. **test-failures-never-out-of-scope**: All 14 verification checks passed (7 in-place gates per site + fresh-clone gates).

## Orchestrator Notes

**Task commit composition**: The commit includes already-staged 200 `D` (deleted site-path entries) plus unstaged root `.gitignore` and `netlify.toml` changes (stage these explicitly or use `git add -- .gitignore netlify.toml` before committing; never `git add -A` or `git add -f` on site paths). Both sites are now gitignored so `git add -A` cannot re-add them.

**Next task**: `ms-8-review` (both ms-8-1 and ms-8-2 are passed; review dependencies satisfied).

