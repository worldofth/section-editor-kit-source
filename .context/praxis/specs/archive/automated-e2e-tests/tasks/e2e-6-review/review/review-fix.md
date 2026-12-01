# Review Fix Prompt: e2e-6-review — Phase 6 (Spot-Check Suite v1)

You are remediating findings from the Phase 6 review report. The human-decision step has recorded which findings to address; you read both handoffs (review report at `handoffs/review-result.md` and human-decision handoff at `handoffs/human-decision-result.md`), then execute scoped remediation.

This adapts `.context/praxis/templates/review/review-fix.md`. The base template owns the universal review-fix discipline — read review report and human-decision, plan, execute scoped remediation, write a sweep table for coordinated changes, validate, document. Phase 6 examples below are illustrative — actual scope is whatever the human-decision handoff records.

## Working Directory

All commands and file operations run from the project root: `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`. For PCRE look-around, prepend `--pcre2`.

## Your Task

Read the Phase 6 review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md` and the human-decision handoff at `handoffs/human-decision-result.md`. The human-decision handoff records:

- Decision 1: which code findings to fix (or BLOCK if critical issues unresolved).
- Decision 2: which lesson recommendations to apply.
- Decision 3: which template catalogue recommendations to apply.

Honour the human-decision scope — do NOT re-ask the human, do NOT re-scope. The review-fix subagent's job is execution, not re-deliberation.

## Context Loading

1. **Review report**: `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), all lesson recommendations from Section 2, all template recommendations from Section 3, all Phase 6-Specific Analyses appendix items.

2. **Human-decision handoff**: `handoffs/human-decision-result.md`. The recorded scope for code, lessons, and templates.

3. **Lessons index**: `.context/praxis/lessons/index.yaml` (needed for any lesson edits).

4. **Task index**: `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` (needed if remediation requires task creation; most Phase 6 remediation is inline).

5. **Composition diagram**: `.context/praxis/templates/composition-diagram.md` (needed if any template-catalogue recommendation adds, modifies, or removes a template — the diagram is the catalogue index and MUST be updated in sync).

6. **Config**: `.context/praxis/config/commands.json` for validation commands.

## Step 1: Plan Remediation

For each scoped code finding, plan the fix:
- The affected file(s).
- The specific change (replacement, addition, or removal).
- Whether the fix is contained (1–3 files, no test rewrites) or escalating (4+ files, test rewrites, architectural change). Phase 6 fixes are typically contained — spec files are isolated; the multi-layer-assertion gap fix is a per-spec addition; the cross-source schema parity drift fix is a global rename.

Phase 6-specific remediation patterns (illustrative — actual scope is whatever human-decision says):

- **Multi-layer-assertion gap** (e.g., a save-path spec asserts UI but not on-disk YAML): the fix is to add the on-disk YAML assertion to the spec body. Read the spec file, locate the UI assertion, add the on-disk YAML read + assertion AFTER it (UI fails fast, on-disk catches save-handoff breaks).

- **Cross-source schema parity drift** (e.g., a spec uses `wce-e2e-test` instead of `wce_e2e_test`): the fix is a byte-exact rename. Use the Edit tool's `replace_all: true` ONLY if the drift is contained to a single file; otherwise apply per-file edits to avoid accidentally renaming legitimate hyphenated identifiers elsewhere.

- **Premium-only spec misplaced** (e.g., the live-preview spec lives under `tests/e2e/free/`): the fix is `git mv tests/e2e/free/<file> tests/e2e/premium/<file>`. Run `rg -F` afterward to verify no path references in other files broke.

- **Wall-clock budget over** (e.g., spot-check-free completed in 145000ms): the fix is in the spec authoring — typically reducing per-test setup overhead (move from `beforeEach` to `beforeAll` where safe), parallelising via `workers` in `playwright.config.ts` (BUT the project plan defers POM and topology changes; check if a workers-tuning fix is in scope or if the budget needs renegotiation), or simplifying assertions. Handle per the review report's specific recommendation.

- **Fixture YAML drifted in `git status`** (e.g., a spec saved through to a committed shipped fixture without restoring it): the fix is two-part — restore the fixture to HEAD (`git checkout -- tests/e2e/fixtures/sections/<handle>.yaml`) AND add a per-test cleanup in the offending spec's `afterEach`. Surface the original cleanup gap as a Section 2 lesson recommendation if not already in the report.

- **Cleanup invariant violated** (e.g., `git diff site/web/app/themes/` is non-empty): the fix is OUT OF SCOPE for spec authoring. The mu-plugin's filter override is broken OR the env-var propagation chain is broken. Recommend BLOCK on Decision 1 (the human should have already done so) and create a new task or sub-phase for the propagation fix. Do NOT proceed by editing specs to read from the wrong path.

## Step 2: Execute Code Remediation

For each scoped finding the human approved, apply the fix per the plan. Fixes must REPLACE the problematic code, not add workarounds alongside it. When the review identifies a multi-layer-assertion gap, ADD the missing layer in the right place — do not author a parallel "extended" version of the spec.

If multiple findings share a root cause (e.g., three specs all missing the on-disk YAML assertion), build a sweep table:

| Finding | File | Change |
|---|---|---|
| H1 | tests/e2e/free/spot-check-section-yaml-save.spec.ts | Added on-disk YAML assertion at line N |
| H2 | tests/e2e/premium/spot-check-section-yaml-save.spec.ts | Same pattern, line N |
| H3 | tests/e2e/free/spot-check-post-type-yaml-save.spec.ts | Same pattern, line N |

Document the sweep in the review-fix handoff so the documentation step can record it cleanly.

## Step 3: Apply Lesson Recommendation Changes

For each Decision-2 Approve/Modify item:

- **New lesson**: write `.context/praxis/lessons/{id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern). The new lesson's frontmatter and body follow `templates/lesson-detail.md`. The index entry includes `id`, `weight` (1–5 integer), `category`, `summary`, `file`.
- **Weight adjustment**: Edit `lessons/index.yaml` to update the `weight` field. If the change crosses a category-typical threshold, mention in the review-fix handoff so reviewers can verify.
- **Summary rewrite**: Edit `lessons/index.yaml`'s `summary` field AND the corresponding `lessons/{id}.md` detail file's summary section if it has a separate "summary" line (the detail file's body always begins with the lesson's What-we-learned framing; preserve that, update the summary line if separate).
- **Deprecation**: remove the entry from `lessons/index.yaml`, delete `lessons/{id}.md`, decrement `total_lessons`.

Phase 6 candidate new lessons (per the human-decision scope; the review report's Section 2 frames the candidates):

- `multi-layer-assertion-shape` if the pattern proved load-bearing and is worth codifying as transferable.
- `playwright-fixture-isolation-runtime-verified` if Phase 6 closed the e2e-3-3 carry-forward S7 — the lesson would name the three-layer env-var propagation chain and the smoke verification protocol.

## Step 4: Apply Template Catalogue Changes

For each Decision-3 Approve/Modify item:

- **New template**: write the new template file at `.context/praxis/templates/<category>/<name>.md` per `templates/lesson-detail.md`-equivalent shape (frontmatter + sections matching how `composition-diagram.md` documents existing templates).
- **Modified template**: Edit the template file. Replace the old description entirely; do not preserve both versions.
- **Deprecated template**: remove the file (`rm .context/praxis/templates/<category>/<name>.md`).

**ALWAYS update `composition-diagram.md` in sync.** This is non-negotiable per the base template's discipline:

For new template files: add a descriptive subsection under the appropriate category heading; explain what the template contains, what patterns it embeds, what kinds of tasks it suits, two concrete examples; add an entry to the Template Reference list at the bottom; update selection-guidance prose in sibling subsections that need to contrast the new template against existing ones.

For renamed/removed/modified templates: update the diagram entry, the Template Reference list, and any cross-references in other subsections.

Phase 6 candidate new templates (per the human-decision scope):

- `generator/playwright-spec-multi-layer.md` if approved — would inherit from `playwright-spec.md` and add the multi-layer-assertion + fixture-isolation-runtime-invariant + apiFetch-rejection-shape + independent-spec-discipline sections. Update `composition-diagram.md` to add a subsection under Generator Templates and update `playwright-spec.md`'s selection-guidance block.

Verification checklist before finishing:

- Every template file under `.context/praxis/templates/` has a subsection in `composition-diagram.md` (or is documented as a sub-component of one that is).
- Every subsection in `composition-diagram.md` points to a file that exists.
- The Template Reference list and the per-category subsections agree on which templates exist.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

## Step 5: Validation

After all remediation is applied, run validation per `.context/praxis/config/commands.json`:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- (If code fixes touched the build path) `npm run build`
- (If spec files were modified) re-dispatch `npx playwright test --project=spot-check-free` and `--project=spot-check-premium` and verify wall-clock per environment is still under 120000ms; verify the post-run cleanup invariant (`git status site/web/app/mu-plugins/`, `git diff site/web/app/themes/`, `ls site/web/app/mu-plugins/`) holds.

If any validation fails, fix the errors. Fix ALL validation errors, including pre-existing ones not caused by the current fixes (per `test-failures-never-out-of-scope`, weight 5).

## Step 6: Write Review-Fix Handoff

Write `handoffs/review-fix-result.md` per `templates/handoff/`-equivalent shape, including:

- Findings addressed table (finding ID, severity, status, notes).
- Deferred findings table (with reason for each).
- Sweep table for coordinated changes (if applicable).
- Lesson changes applied (each item, by ID, with the change made).
- Template catalogue changes applied (each item, with the change made; explicit `composition-diagram.md` sync confirmation).
- Validation results (type-check, lint, test, build, optional Playwright dispatch with wall-clocks, cleanup invariant verification).
- Recommendation: re-review or proceed-to-documentation.

## Step 7: Recommend Re-Review (Conditional)

If the remediation touched code that affects spec behaviour (multi-layer-assertion additions, schema-parity renames, premium-only spec relocation), recommend a re-review pass. The orchestrator can choose to invoke a phase-6-re-review.md if the remediation scope warrants verification.

If the remediation was purely lesson + template catalogue work (no code changes), no re-review is needed — the documentation step closes the task.

## Boundaries

- You do not re-scope the human's decisions. The human-decision handoff is authoritative.
- You do not modify Phase 1/2/3/4/5 artefacts unless the review report's findings explicitly named them as remediation targets and the human approved.
- You do not commit changes — the orchestrator handles that.
- You do not run git stage/push commands.
- You do not spawn sub-agents.

## What This Prompt Does NOT Cover

- The kitchen-sink scenario authoring (Phase 7 — `e2e-7-1` territory).
- Modifications to `.frameworks/praxis/routes/run-e2e/SKILL.md` (Phase 5 closed; only Phase 6's specific recommendations could touch it, and only if the human approved).
- Docker compose / FPM pool conf changes for the carry-forward S7 propagation (out of scope for spec authoring; if the cleanup invariant violation surfaced this gap, it should have BLOCKed Decision 1 and triggered a separate fix commit).
