# Review-Fix — wpi-4-review

You are remediating findings the human approved during the human-decision step of Phase 4's review. The review report and the human's decision handoff are passed to you at dispatch time.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. **The review report** at `.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md` — the source of findings.
2. **The human-decision handoff** at `handoffs/human-decision-result.md` — the source of scope. The orchestrator passes this to you in addition to the review report; the scope is the human's approved subset, NOT every finding in the review report.

   **Important**: this template was authored before the human-decision step existed as its own pipeline stage. Earlier review-fix prompts ask the subagent to scope with the human directly; you do NOT. The human-decision handoff records the scoping. Follow it; do not re-ask the human.

3. **Phase 4 deliverables** as needed for the approved scope:
   - `src/integrations/yoast/index.ts` (and any split files)
   - `src/integrations/yoast/index.test.ts`
   - `vite.config.ts`
   - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`
   - `site/web/app/plugins/wp-component-editor/wp-component-editor.php`
   - `.context/praxis/specs/wordpress-integrations/spec.md` (for A3 row updates if approved)

4. **The five prescribed lessons** (for any apiFetch rejection-shape or sync-callback fix):
   - `module-store-subscribe-before-publish-effect-ordering`
   - `wp-apifetch-parse-false-rejects`
   - `acceptance-criteria`
   - `test-failures-never-out-of-scope`
   - `live-user-reproductions-belong-to-agent-browser-not-playwright`

## What to do

For each approved finding in the human-decision handoff's "Review-fix scope":

1. Identify the file:line citation from the finding.
2. Apply the suggested fix exactly as described in the review report — unless the fix description leaves room for judgement, in which case apply the cleanest implementation that resolves the finding's root cause.
3. If the fix requires re-running validations (e.g., a code change must pass type-check or test), run them after the edit. Per `test-failures-never-out-of-scope` (weight 5), any baseline failures surfaced during validation are in-scope to fix.
4. If the fix is a Critical sync-callback violation: the restructuring may be substantial (extracting the async path out of the callback into a debounced subscriber). Follow the architectural-decision-context's recommended-architecture diagram at `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md`.
5. If the fix is to the version-gate admin notice: confirm the `version_compare` direction is `'<'`, not `'>'`.
6. If the fix is to a defensive-coding gap: wrap the affected external call in try/catch.
7. If the fix is to the debounce-window selection: branch on `__FEATURE_LIVE_PREVIEW__` (500ms when true, 1000ms when false).
8. If the fix is to A3's row in spec.md: update the row per the documentation discipline.

For each approved lesson recommendation in Section 2:

1. Draft the lesson detail file at `.context/praxis/lessons/{id}.md` per `.context/praxis/templates/lesson-detail.md`.
2. Append an entry to `.context/praxis/lessons/index.yaml` with the next available id, weight per the recommendation, category, summary, and file pointer.
3. Increment `total_lessons` in the index.

For each approved template catalogue recommendation in Section 3:

1. Apply the proposed change to the relevant `.md` file under `.context/praxis/templates/`.
2. If the change introduces a new template file, also update `.context/praxis/templates/composition-diagram.md` to add an entry per the catalogue's authoring conventions.

## Bundled commit message

After all fixes are applied, recommend a commit message for the orchestrator:

```
[wpi-4-review]: fix - Phase 4 review remediation

<one-paragraph summary of fixes applied>

Findings addressed: <F-N>, <F-M>, ...
Lessons drafted: <lesson-id>, ...
Catalogue changes: <template-file>, ...

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Use `fix` if the fixes addressed bugs; `chore` if cosmetic; `feat` if a new capability was added (rare for review-fix). The single bundled commit reflects the human's REQUEST_CHANGES scope per the orchestrator-owns-commits discipline.

## Boundaries

You do NOT:

- Re-scope beyond the human's approved subset. Findings the human rejected stay rejected.
- Run `git commit` or stage files. The orchestrator owns commits.
- Spawn sub-agents.
- Write the progress session entry. The documentation step does that.

## Output

Write your handoff to `handoffs/review-fix-result.md`:

1. **Approved findings remediated**: list each finding id + brief description of the applied fix.
2. **Approved lessons drafted**: list each new lesson id + file path.
3. **Approved catalogue changes applied**: list each template file + change summary.
4. **Validations re-run**: list which validations were re-run (type-check, lint, test, build, php-test, browser) and their outcomes.
5. **Recommended commit message**: the full body.
6. **Process reflection**: write to `handoffs/process-reflection-review-fix.md` per `.context/praxis/templates/handoff/process-reflection.md`.
