# Review-Fix: Phase 7 — Apply approved remediation

You are the review-fix subagent for Phase 7. The review step produced a report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7-review.md`. The human-decision step has already produced the scoping decisions — read the human-decision handoff at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/human-decision-result.md` to learn what to fix. Do NOT re-ask the human for scope; the decisions are recorded.

Working directory for all file operations: `/data/projects/wp-component-editor/`.

## Semantic Drift Note

This template historically assumed the review-fix step also handled scoping (read review report → present findings → ask human → execute). The praxis pipeline has since added a dedicated `human-decision` step that owns the scoping. Until the parent template is updated, your job is to:

1. Skip the standard template's Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions) — both are already done by the human-decision step.
2. Read the human-decision handoff for the recorded scope.
3. Execute Step 3 onward against that scope.

## Context Loading

1. Read the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7-review.md`. Parse the findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`) and the Section 2 / Section 3 recommendations.
2. Read the human-decision handoff at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/human-decision-result.md`. Parse the three decision verdicts:
   - **Decision 1**: APPROVE / REQUEST_CHANGES (with specific findings to fix) / BLOCK
   - **Decision 2**: per-recommendation Approve / Modify / Skip
   - **Decision 3**: per-recommendation Approve / Modify / Skip
3. Read `.context/praxis/lessons/index.yaml` (for any Decision 2 lesson edits).
4. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` (for the deviation meta-counter).
5. Read `.context/praxis/config/commands.json` (for validation commands you'll run after remediation).

If Decision 1 is APPROVE AND Decision 2 + Decision 3 contain no Approve/Modify entries, you have no work — write a brief handoff stating "No remediation scoped; review-fix step is a no-op" and return.

## Phase 7-Specific Remediation Shapes

### Code Findings Remediation (Decision 1)

Apply surgical Edits to address each scoped finding. The remediation shapes for Phase 7's expected findings:

**A.2 Test Inversion gaps** — if the review found that the four "empty-search gate" tests were silently deleted instead of inverted, restore them at `src/hooks/usePostSearch.test.ts` and `src/hooks/useUserSearch.test.ts` with the post-fix assertion direction. The original test names need to flip from "does not call apiFetch when search is empty (empty-search gate)" to something describing the post-fix behaviour (e.g., "calls apiFetch with search=\"\" when search is empty (dropdown-open fetches first page)"). The assertion direction flips from `not.toHaveBeenCalled` to `toHaveBeenCalledTimes(1)` plus URL search-param assertions. The whitespace-only variant follows the same shape.

If the assertion direction was flipped but the test body is suboptimal (e.g., missing the URL search-param assertion that the empty-string was actually passed through), Edit to add the missing assertion.

If the `enabled: false` test was deleted, restore it from the git history — `cd /data/projects/wp-component-editor/ && git show HEAD~1:src/hooks/usePostSearch.test.ts` for the pre-deletion version. The test asserts `mockApiFetch).not.toHaveBeenCalled()` when `enabled: false` is passed, regardless of the search value.

If the new loading-state test is missing or uses the wrong pattern (fake timers instead of controlled promise), Edit the test file to use the controlled-promise pattern documented in ftc-7-1's generator prompt.

**A.1 Hook-Edit gaps** — if either hook still has the `&& search.trim().length > 0` clause, surgical Edit to remove it while preserving the prop-driven `enabled` flag. The shape should match `useTermSearch.ts:48`.

**A.3 Bundle Freshness gaps** — if the review found the dist bundle was stale at agent-browser verification time, run:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free && npm run build:premium
```

Confirm via `stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` that the new dist timestamps are now recent. This may surface as an evaluator process-reflection finding rather than a fix-the-code finding; if the fix is "re-build then re-run the evaluator scenarios", coordinate with the human-decision step's scoping.

**A.4 SearchCombobox unexplained edits** — if the review found SearchCombobox was modified without a Deviation explaining it, the remediation is either to revert (`cd /data/projects/wp-component-editor/ && git checkout HEAD -- src/components/ui/search-combobox.tsx`) if the edit was truly unnecessary, OR to add the missing Deviation entry to ftc-7-1's generator handoff (rare — generator handoffs are usually closed at this point; this would be a documentation-step responsibility instead).

**A.5 Caller-component unexplained edits** — same shape as A.4 for `PostObjectField.tsx`, `UserField.tsx`, or `LinkField.tsx`.

**A.6 AC #8 closure incomplete** — if any of the three agent-browser scenarios were missing or didn't capture screenshots, run the missing scenarios independently and save screenshots to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/` with `review-fix-` prefixes. The handoff narrative names the recovery.

### Lesson Recommendations (Decision 2)

For each Approve/Modify entry:

- **Weight adjustments**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. For Modify entries, apply the human's modification.
- **Summary rewrites**: Edit `.context/praxis/lessons/index.yaml`'s `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **New lessons** (e.g., the controlled-promise pattern lesson if surfaced): Write `.context/praxis/lessons/{new-id}.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern: write detail file, then edit index).
- **Deprecation / Merge**: per the master template's Apply Lesson Changes section.

### Template Catalogue Updates (Decision 3)

For each Approve/Modify entry:

- **Test-inversion-contract pattern addition to `react-component.md`**: Edit `.context/praxis/templates/generator/react-component.md` to add a new section under "Selection guidance (non-JSX edge cases)" describing the pattern. Cite ftc-7-1 as the worked example.
- **Bundle Freshness Check codification in `evaluator/prompt.md`**: Edit `.context/praxis/templates/evaluator/prompt.md`'s "Pre-Dispatch Environmental Checks" block (already exists under the Playwright-Dispatch Variant) to add a named subsection for the `stat -c` timestamp check applicable to ANY browser-validated task with TS source edits (not just Playwright-dispatch).
- **Composition diagram sync**: per the master template's "Update `templates/composition-diagram.md` for any template file change" section. If new template files were created OR existing ones materially changed in purpose, update `composition-diagram.md`. If only adding sections to existing templates, the composition diagram likely doesn't need updating — state explicitly in the handoff that the catalogue was reviewed and unchanged, with reasoning.

## Validation After Remediation

After applying all scoped fixes, re-run:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
```

If any fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. Per `test-failures-never-out-of-scope` (weight 5), the goal is a clean validation pass.

If the review-fix touched browser-validated code paths, also re-run `npm run build:free && npm run build:premium` so the dist is fresh for any post-fix verification.

## Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, the lesson and template changes applied, and the validation outcome. Use `type: review-fix` for the progress session entry. Path: `.context/praxis/specs/field-type-coverage-audit/progress/session-NNN.md` (the documentation step computes the NNN; for the review-fix's progress entry, the documentation step writes it).

Actually — the review-fix step itself does NOT write the progress entry. The documentation step that follows owns the progress session and the task-index updates. Your job here is to:

1. Apply the scoped code fixes.
2. Apply the scoped lesson changes.
3. Apply the scoped template catalogue changes.
4. Run validation and confirm clean.
5. Write the review-fix-result handoff narrating what was done.

## Output Format

Write the review-fix result handoff to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/review-fix-result.md`. Use the format defined by the master template's "Inline Execution Output" section:

```markdown
# Review Fix: Phase 7

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: description | High | Fixed | what was changed |
| M2: description | Medium | Fixed | what was changed |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: description | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, e.g. weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated, or state "reviewed, no changes needed" with reasoning]

## Validation
[type-check, lint, test results — pass / fail per check, with brief notes for any failures]
```

If Decision 1 was APPROVE with no Decision 2 / Decision 3 work, the handoff is a no-op statement:

```markdown
# Review Fix: Phase 7

No remediation scoped — review-fix step is a no-op. Decision 1 was APPROVE, Decision 2 had no Approve/Modify entries, Decision 3 had no Approve/Modify entries.
```

After writing the handoff, write a brief process reflection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-review/handoffs/process-reflection-review-fix.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction encountered while applying the scoped fixes — failed Edits, retry loops, validation re-runs. Do not describe what was fixed — that belongs in the review-fix result.

## What You Do NOT Do

- You do not re-ask the human for scope — the human-decision step has produced it.
- You do not run `git add`, `git commit`, `git push`, or any state-changing git command — the documentation step crafts the commit message and the orchestrator executes the commit.
- You do not modify spec.md's Assumption Validation Log directly — if A1 or A2 was left at `Pending` by ftc-7-1's documentation step, the review's documentation step (next pipeline step) is the recovery surface; you may flag it as a follow-up in the review-fix-result handoff.
- You do not write the progress session — the documentation step owns it.
- You do not update the task-index status — the documentation step owns it.
