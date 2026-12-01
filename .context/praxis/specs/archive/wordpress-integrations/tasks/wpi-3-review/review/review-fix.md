# Review Fix — wpi-3-review (Phase 3)

Instructions for remediating findings from the Phase 3 review report. This template has two execution paths: fixing findings inline (direct code changes) and creating tasks for deferred execution. It is the standard `templates/review/review-fix.md` adapted for Phase 3's specific surfaces — most of the body below is the generic discipline; the Phase-3-specific notes are inline.

## Your Task

Read the Phase 3 review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`, parse its findings + lesson recommendations + template catalogue recommendations, follow the human-decision handoff's recorded scope, and execute the approved remediation.

You are both an executor (inline fixes) and a planner (task creation for complex fixes).

**Honour the human-decision handoff over the standard template's "Present Findings" step.** The standard `review-fix.md` template's Step 1 (Present Findings) assumes the review-fix step is the first to dialogue with the human. In this pipeline, the `human-decision` step has already run; its handoff at `<task-folder>/handoffs/human-decision-result.md` carries the recorded decisions verbatim. Read that handoff and treat its scoping decisions as the work scope. Do NOT re-prompt the human for decisions already made.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`.

## Context

The review report is at `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`. The human-decision handoff is at `.context/praxis/specs/wordpress-integrations/tasks/wpi-3-review/handoffs/human-decision-result.md`. The spec name is `wordpress-integrations` at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

1. **Human-decision handoff**: Read `<task-folder>/handoffs/human-decision-result.md`. Parse the three decisions (Code Findings, Lessons, Template Catalogue). The scope of THIS step is what the human approved — no more, no less.

2. **Review report**: Read `.context/praxis/specs/wordpress-integrations/reviews/phase-3-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state (needed when applying Decision 2's lesson recommendations).

4. **Task index**: Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Step 1: Parse the Human-Decision Handoff (Scope Acquisition)

The human-decision handoff records the human's three verdicts. Build the work scope from it:

**Code fixes** (from Decision 1):
- If Decision 1 is `APPROVE`: the code-fix scope is empty. Skip the inline-fix path entirely; proceed only with Decision 2 and Decision 3 (lessons and template catalogue, if any).
- If Decision 1 is `REQUEST_CHANGES`: parse the recorded scope (e.g., "fix H1, H2, and all mediums", "fix all", or specific finding IDs). Each finding maps to one or more concrete edit operations.
- If Decision 1 is `BLOCK`: the orchestrator has marked the relevant task as `status: failed`. This step still runs to apply Decisions 2 and 3 (if any), but the code-fix scope is empty until the human resolves the block.

**Lesson changes** (from Decision 2):
- `Approve` entries → apply inline.
- `Modify` entries → apply with the recorded modifications.
- `Skip` entries → no action.

**Template catalogue updates** (from Decision 3):
- Same disposition as Decision 2.

Record the resolved scope explicitly at the top of your output. Future readers (and the documentation step) need to see what you decided to do based on the human's verdicts.

### Step 2: Assess Complexity (Inline vs Task Creation)

Use these thresholds:

**Inline fix** (default for small, contained Phase 3 fixes):
- The scoped findings affect 5 or fewer files total.
- No PHPUnit test rewrite needed (the helper's test class is well-bounded; adding one test method is fine).
- No architectural changes — the fix is a correction within the existing design (e.g., a missed sweep site; a typo'd filter name fix in the helper).
- 1-3 findings in scope.

**Task creation** (default when inline would be risky or large):
- 4+ findings in scope, OR the findings collectively affect 6+ files.
- At least one finding requires rewriting tests or adding new test coverage.
- At least one finding requires an architectural change (e.g., the trust model needs to shift from `wp_kses_post` to a custom filter).
- The fix would take the current agent session past a reasonable context window budget.

Most Phase 3 findings (sweep misses, missing assumption A7 update, typo'd filter name) are inline-eligible. A trust-model violation finding requiring a kses replacement across the helper + all consumers + the test class is task-eligible.

Present the assessment with rationale, then proceed with the path consistent with the human-decision handoff. If the human explicitly named "fix inline" or "create a task" in the handoff, honour that; otherwise use the thresholds.

### Step 3: Execute (Inline Path)

For findings the human chose to fix now (Decision 1 = REQUEST_CHANGES with inline scope):

#### Fix Implementation

1. Read the affected file(s).
2. Make the targeted fix that addresses the finding.
3. Fixes must REPLACE the problematic code, not add workarounds alongside it. Per the `refactors-replace` discipline (applicable to review-fix scope per its cross-task extension sub-clause), when a finding identifies an incorrect approach, the fix replaces it — old approach is gone.

Phase 3-specific archetypes:

- **Sweep miss in a Blade template** → Edit the missed emission site to the `wce_text(...)` shape. Re-run the per-file grep to confirm the expected hit count is now reached.
- **Kitchen-sink debug-display rewritten** → revert the rewrite at the affected line (the debug `<pre>` block should show the raw stored value, not the shortcode-expanded value). Re-run the per-file grep on `kitchen-sink.blade.php`; expected count is 1.
- **Filter name typo (`wce_text_value` instead of `wpce_text_value`)** → Edit `site/web/app/plugins/wp-component-editor/includes/helpers.php` to correct the filter tag. Also update `tests/HelpersTest.php`'s `test_wce_text_applies_wpce_text_value_filter` to assert against the corrected name. Re-run `make test`.
- **Missing Assumption A7 update** → Edit `.context/praxis/specs/wordpress-integrations/spec.md`'s Assumption Validation Log row A7 with the evidence from `wpi-3-2`'s generator handoff. No code change.
- **Helper signature drift** (Critical/BLOCK) → this is the most serious case. The human will likely have routed this to a task or sub-phase rather than inline. If the human explicitly named inline, the fix is either to revert the helper's signature change OR to update all 15 Blade call sites in lockstep — the choice depends on which side is "the truth". Document the choice in the handoff's commit message body.

#### Validation

Run validation commands from `config/commands.json`:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run lint:config
```

If a finding required a browser re-verification (e.g., the sweep miss was on a wysiwyg field and the original browser test missed it because it only tested text + textarea), re-run the agent-browser scenario for the affected field type. Save the new screenshot to `<task-folder>/handoffs/screenshots/review-fix-{N}.png`.

If validation fails, fix the errors. Fix all validation errors encountered, including pre-existing ones not caused by the current fixes. The goal is a clean validation pass — per the `test-failures-never-out-of-scope` lesson (weight 5), green is green.

#### Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the validation outcome. Use `type: review-fix` for the progress session entry.

### Step 4: Apply Lesson Changes (Decision 2)

For each Decision 2 `Approve` or `Modify` entry:

- **Weight adjustments**: Edit `lessons/index.yaml` to update the `weight` field on the relevant entry. Phase 3 candidate: if the reviewer recommended bumping `sweep-table-in-handoff` from 3 to 4 based on the stored-shape-confirmation refinement firing successfully in `content-22.blade.php` lines 22-23, apply the bump.
- **Summary rewrites**: Edit `lessons/index.yaml` to update the `summary` field. Edit the corresponding `lessons/{id}.md` detail file if the summary section needs updating.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`.
- **New lessons**: Write `lessons/{id}.md` first, then edit `lessons/index.yaml` to append the entry and increment `total_lessons`.

Lesson changes apply inline regardless of the code-fix decision — they are metadata edits.

### Step 5: Apply Template Catalogue Changes (Decision 3)

For each Decision 3 `Approve` or `Modify` entry:

- **Pattern additions**: Write the new pattern description to the relevant template file, or create a new section in the catalogue as appropriate. Phase 3 candidate: if the reviewer recommended codifying the mechanical-sweep-with-browser-validation composition as a catalogue variant, create `templates/generator/mechanical-sweep-with-browser-validation.md` (or extend `mechanical-sweep.md` with a Browser-Validation Variant section).
- **Pattern modifications**: Edit the existing pattern description in the template. Replace the old description entirely.
- **Pattern deprecations**: Remove the pattern from the catalogue with a brief note in the surrounding text explaining why.

#### Update `templates/composition-diagram.md` for any template file change

Per the standard template's discipline: if any new template file is created, renamed, or removed, OR an existing template's purpose/applicability changes materially, `composition-diagram.md` must be updated in the same review-fix pass.

For Phase 3, the most likely template-file change is the codification of the sweep-with-browser-validation variant. The composition diagram's Generator Templates category would need an entry for the new variant + selection guidance distinguishing it from the existing `mechanical-sweep.md` and `general.md`.

If you made template changes but decided no `composition-diagram.md` update was needed, state explicitly in the handoff that the catalogue was reviewed and unchanged, and why.

### Step 6: Validation (Final Pass)

After all fixes, lesson changes, and template changes, run validation one more time:

```
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run lint:config
```

If validation fails, diagnose. The fixes may have inadvertently regressed something — surface in the handoff and either fix in scope or escalate.

### Step 7: Recommend Re-Review

After fixes are complete, recommend running a phase re-review to verify the remediation. The re-review template (`templates/review/phase-review.md`) handles the Re-Review Status section automatically — it scopes the diff to the remediation commits, runs the verification of previous findings (RESOLVED / PARTIALLY_RESOLVED / UNRESOLVED / REGRESSED), and produces an updated report at `.../reviews/phase-3-re-review.md`.

The orchestrator decides whether to dispatch the re-review immediately or to defer to `wpi-review-full`. Most phase reviews close at this stage without a re-review unless the remediation was extensive.

---

## Task Creation Path

For findings the human chose to defer to tasks (Decision 1 = REQUEST_CHANGES with task-creation scope, or complexity assessment recommends it):

Follow the standard `templates/review/review-fix.md` Task Creation Path verbatim. Phase 3-specific notes:

- The generated task ID convention: `wpi-3-fix-{N}` (fix task appended to phase 3) for inline-eligible fixes; `wpi-3.5-{N}` for sub-phase tasks if the fixes warrant a review cycle.
- Generator template selection: `generator/general.md` for most Phase 3 fix tasks (the surfaces are Blade templates + PHP + small YAML edits); `generator/refactor.md` only if the fix is a wholesale helper rewrite.
- Evaluator template selection: `evaluator/php-evaluator.md` for any fix touching `helpers.php` or `HelpersTest.php`; `evaluator/prompt.md` (with `lint-config` + `browser` validations) for fixes touching the Blade sweep.
- Documentation template: `documentation/standard.md` (default).

The Sub-Phase Creation flow applies if the fixes decompose into multiple interdependent tasks (e.g., helper signature drift fix → updated test class → updated browser-test verification — three tasks in sequence). Use `wpi-3.5-1`, `wpi-3.5-2`, `wpi-3.5-3`, `wpi-3.5-review` for that case.

## Output Format

### Inline Execution Output

The handoff artifact is the set of code changes plus a progress session file at `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md`:

```markdown
# Review Fix: Phase 3

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: <description> | High | Fixed | <what was changed and where> |
| M2: <description> | Medium | Fixed | <what was changed> |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L3: <description> | Low | Human chose to skip |

## Lesson Changes Applied
- [list of lesson index changes made, e.g. weight adjustments, new lessons, deprecations]

## Template Catalogue Changes Applied
- [list of pattern additions, modifications, or deprecations made to template files]
- Composition diagram sync: [describe how `templates/composition-diagram.md` was updated to reflect template file additions/removals/modifications, or state "reviewed, no changes needed" with reasoning]

## Validation
[php-test, lint-config results; browser-rerun outcomes if any]
```

Write this to `<task-folder>/handoffs/review-fix-result-N.md` (where N is the current iteration).

### Task Creation Output

The handoff artifact is the set of new task files and the updated task index. Report:
- Number of tasks created.
- Task IDs and titles.
- Phase assignment.
- Whether sub-phases were created.
- Lesson changes applied (these happen inline even in this path).
- Template catalogue changes applied (these happen inline even in this path).

## What You Do NOT Do

- You do NOT skip the human-decision handoff. The handoff's recorded decisions ARE the work scope; re-prompting the human is wasted work.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents (unless creating new tasks per the Task Creation Path, in which case the new tasks' generator step will be the sub-agent — and that's the orchestrator's job to dispatch, not yours).
- You do NOT modify the review report itself. The report at `.../reviews/phase-3-review.md` is the audit trail of what was found; it is read-only for review-fix.
