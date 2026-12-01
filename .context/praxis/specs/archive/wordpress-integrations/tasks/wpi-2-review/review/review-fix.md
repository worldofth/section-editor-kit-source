# Review Fix — wpi-2-review: Phase 2 review-fix

This step remediates findings approved by the human-decision step for the Phase 2 review. Read the review report and the human-decision handoff first; the human-decision handoff's scoping is the contract — do NOT re-ask the human about scope at this point. (There is a documented semantic drift between this template's original framing, which assumed it would do its own scoping, and the actual pipeline where the human-decision step owns scoping. The orchestrator passes the human-decision handoff to this step at dispatch time; honour its recorded decisions.)

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

The review report is at `.context/praxis/specs/wordpress-integrations/reviews/phase-2-review.md` within spec `wordpress-integrations` at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

1. **Review report**: `.context/praxis/specs/wordpress-integrations/reviews/phase-2-review.md`. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations). Also read Appendix A (SectionRenderService Extraction Verification) and Appendix B (REST Route Verification) for Phase 2-specific context.
2. **Human-decision handoff**: `tasks/wpi-2-review/handoffs/human-decision-result.md`. This carries the human's verdicts.
3. **Lessons index**: `.context/praxis/lessons/index.yaml`.
4. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.
5. **Config**: `.context/praxis/config/commands.json`.
6. **Relevant deliverable files** (the files most likely to need remediation):
   - `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php`
   - `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`
   - `site/web/app/plugins/wp-component-editor/includes/RestController.php`
   - `site/web/app/plugins/wp-component-editor/wp-component-editor.php`
   - `site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php`
   - `site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php`

## How to Work

### Step 1: Read the Human-Decision Handoff

The human-decision handoff names the scope of remediation. Do NOT present findings again or re-ask the human — the human has already decided. Read the handoff and proceed.

### Step 2: Assess Complexity

Phase 2's likely findings are:

- A walker shape divergence (e.g., the recursive-descent helper handles `tabs` differently from `SectionDescent`) — inline fix; edits to `SectionRenderService.php`'s private helpers.
- A permission-callback strictness drift (the new route uses `current_user_can('edit_posts')` instead of per-post) — inline fix; one-line edit to `RestController.php`'s closure.
- A test method missing from `SectionRenderServiceTest` or `RenderContentRouteTest` (e.g., the orphan-skip test, the missing-values-key test) — inline fix; append the method to the test class.
- A constructor parameter reorder regression — inline fix; edit `RestController.php`'s constructor signature and Bootstrap line.
- A missing A1 assumption-log update — inline fix; Edit `spec.md`'s A1 row.
- An undocumented additional public method on `SectionRenderService` — inline fix; either remove the method (if undocumented and unused) OR Edit `wpi-2-1`'s `generator-result-N.md` handoff to document it (creating a `generator-result-{N+1}.md` retroactively is awkward; the documentation step's session-record audit will surface the original gap).

Deliverables are PHP source code and PHPUnit tests; fixes are likely INLINE.

**Inline fix** (default for Phase 2 likely findings):
- The scoped findings affect at most 3 files.
- 1-3 findings in scope per inline batch.
- No architectural changes beyond what `wpi-2-1` / `wpi-2-2` already produced.
- The fix preserves the existing `PreviewControllerTest.php`'s byte-identical state.

**Task creation** (when inline would be risky or large):
- 4+ findings in scope.
- A finding requires architectural rework (e.g., the walker's shape must be entirely re-implemented to align with `SectionDescent`, or the constructor injection pattern must be replaced with a different DI mechanism).
- A finding crosses task boundaries (e.g., the service surface needs new methods AND the REST route's handler needs corresponding changes).

**Sub-phase creation** (when work is too large for a single task):
- Findings decompose into multiple interdependent tasks each requiring their own review cycle.
- Unexpected for Phase 2's deliverable scale.

### Step 3: Apply Remediation

For each finding in scope (per the human-decision handoff):

1. **Identify the target file(s)** — usually obvious from the finding's text and the appendices.
2. **Read the file at its current state** — do NOT assume the line numbers in the review report are still accurate; the file may have shifted slightly.
3. **Apply the minimum edit** — surgical, not sweeping. The fix targets the specific finding; resist the urge to refactor surrounding code.
4. **Re-run the load-bearing verification** for the finding:
   - Refactors-replace finding: re-run the three independent greps; each must return zero hits.
   - Walker shape finding: re-read the descent helpers and confirm the discriminator-at-every-level shape.
   - Cross-source symmetry finding: re-build the parity table for the affected descent shape.
   - Permission strictness finding: re-run `rg -Fn "current_user_can('edit_post'" site/web/app/plugins/wp-component-editor/includes/RestController.php` — must return exactly one hit (the per-post form).
   - Missing test method finding: append the method, then verify discovery via `--testdox`.
   - Constructor reorder finding: re-read the signature; existing `$repository` parameter MUST come first.
   - A1 audit finding: re-read `spec.md`'s A1 row; confirm the four cells (Current Status, Validated When, Validation Method, Outcome) are filled per the Step 3a discipline.
5. **Cross-check for regressions**:
   - Run `cd /data/projects/wp-component-editor/ && make test` after the edits. The full free + premium suite must pass.
   - Re-run `cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` to confirm it remains byte-identical (a remediation that incidentally touched this file is a regression).

### Step 4: Lesson Recommendations Triage (per human-decision Decision 2)

For each lesson recommendation the human approved (or approved with edits):
- New lesson: Write `.context/praxis/lessons/{lesson-id}.md` with the prescribed body shape. Append the entry to `.context/praxis/lessons/index.yaml`'s `lessons` array and increment `total_lessons`.
- Weight adjustment: Edit the lesson's index entry's `weight` field.
- Summary rewrite: Edit the lesson's `summary` field in the index AND any user-facing reference in the detail file.

For each recommendation the human skipped, do NOT apply it.

### Step 5: Template Catalogue Recommendations Triage (per human-decision Decision 3)

For each template recommendation the human approved:
- New template: Write `.context/praxis/templates/{path}/{filename}.md`. If it requires a new directory, mkdir + place the file.
- Existing template edit: Edit the template at its existing path.
- Composition-diagram update: Edit `.context/praxis/templates/composition-diagram.md` to add the new entry or update the existing one. Match the H3 entry shape.

For each recommendation the human skipped, do NOT apply it.

### Step 6: Verify the Remediation Holistically

After applying all remediation:

1. `cd /data/projects/wp-component-editor/ && make test` — full suite passes.
2. `cd /data/projects/wp-component-editor/ && git diff --stat` — the diff stat surfaces only the files this review-fix step touched. Anything outside the expected surface is scope creep.
3. `cd /data/projects/wp-component-editor/ && git status` — no unexpected untracked files.

Re-run the Appendix A and Appendix B verifications for any finding in scope. If any verification still fails after remediation, escalate (a fix produced a new finding — recurse into another remediation pass OR surface as a follow-on task).

## What You Do NOT Do

- You do NOT modify findings the human-decision handoff did not approve. Skip them silently.
- You do NOT make architectural decisions outside the human-decision scope (e.g., introduce a new abstraction layer if the human approved only a closure tweak).
- You do NOT modify `PreviewControllerTest.php` — it must remain byte-identical. If a finding requires changes to an existing test class, that finding is out-of-scope; flag it as a follow-on task.
- You do NOT run `git add` / `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output Format

Write `handoffs/review-fix-result-N.md` (where N is the current iteration, typically 1) following the format defined in `.context/praxis/templates/handoff/review-fix-result.md` (or the project's equivalent). Include at minimum:

- **Verdict**: `fixed-inline`, `task-created`, or `escalated` (a finding remained unresolved and warrants human attention).
- **Findings remediated**: list each finding by ID (e.g., `C1`, `H2`) with a one-line summary of the remediation applied.
- **Findings skipped**: list each finding the human declined to remediate, with the human's rationale (from the human-decision handoff).
- **Files changed**: list each file with absolute path from project root. Name the methods edited / appended.
- **Lesson and template updates**: list each lesson / template catalogue change applied, with file paths.
- **Re-run verifications**: list each Appendix A / Appendix B verification re-run, with verbatim outcome.
- **Post-fix `make test` result**: pass / fail with verbatim output on fail.
- **Follow-on tasks (if any)**: any finding that could not be remediated inline and requires a follow-on task or sub-phase; the orchestrator creates the task entry based on this list.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-review-fix.md` per `handoff/process-reflection.md`. Focus on remediation friction (e.g., a fix that produced a new finding; a `--testdox` discovery anomaly after appending a test method). Do not describe what you remediated.
