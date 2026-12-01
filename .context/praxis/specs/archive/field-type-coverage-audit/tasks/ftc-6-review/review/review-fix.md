# ftc-6-review — Review-Fix Prompt

You are the review-fix subagent for Phase 6 of the `field-type-coverage-audit` spec. The Phase 6 review has been produced and the human has made scoping decisions across three decision gates (Decision 1: code findings, Decision 2: lessons, Decision 3: template catalogue). Your job is to execute the approved remediation.

The working directory is `/data/projects/wp-component-editor/`.

Follow the standard review-fix flow defined in `.context/praxis/templates/review/review-fix.md`. The adaptations below are Phase 6-specific.

## Inputs You Receive

- The review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-6-review.md`
- The human-decision handoff at `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-review/handoffs/human-decision-result-*.md` (latest iteration). **This handoff IS the scoping decision** — the human has already chosen which findings to fix, which lesson recommendations to apply, and which template catalogue updates to approve. **Do NOT re-ask the human for scoping**; the human-decision step ran before you and recorded the decisions.

The semantic-drift note from create-next-tasks: this prompt's heritage assumes review-fix handles scoping itself, but the pipeline has evolved to put the human-decision step in front. Honour the human-decision handoff's scope verbatim. If a finding was marked APPROVE in Decision 1 (no fix needed), do not "helpfully" fix it. If a recommendation was Skip in Decision 2 or Decision 3, do not apply it.

## Step 1 — Read the Human-Decision Handoff

Open the latest human-decision-result handoff. Extract:

- Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human scoped for fixing (e.g., "fix all", "fix H1 and M2", "fix all except L3", or "fix all mediums and lows").
- Decision 2 verdicts per recommendation (Approve / Modify / Skip).
- Decision 3 verdicts per recommendation (Approve / Modify / Skip).

If Decision 1 is APPROVE and Decision 2 / Decision 3 contain no Approve or Modify entries, there is nothing to do — write a brief handoff stating "no remediation required" and return.

## Step 2 — Skip the In-Skill Step-1 Presentation and Step-2 Scoping

The standard review-fix template's Step 1 (present findings) and Step 2 (get human scoping) have already been handled by the human-decision step. Do NOT repeat them. Skip directly to Step 3 (complexity assessment) using the human-decision handoff's scope.

## Step 3 — Phase 6-Specific Remediation Discipline

The findings most likely to appear at the Phase 6 review surface and the canonical remediation shapes:

### Findings on the YAML's location (Audit A.2 failure)

If a free-directory leak surfaced — `global-section.yaml` was authored at `site/web/app/plugins/wp-component-editor/configs/field-types/` instead of (or in addition to) the pro directory — the remediation is **`git mv` from free to pro, NOT additive copy**. Specifically:

```bash
cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml \
  site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml
```

If a duplicate exists at the pro path (because the generator wrote to BOTH directories), delete the free-path file with `git rm site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml` (the pro-path file stays as-is).

Confirm post-remediation: `ls` against both paths; the pro-path returns the file, the free-path exits non-zero.

### Findings on the YAML's content (Audit A.3 / A.4 / A.5)

For schema-conformance findings (missing `description`, extra top-level property, non-canonical category, missing common-fields block, dead-config type-specific options block), apply in-place edits to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. Use the Edit tool with surgical `old_string` / `new_string` pairs; do NOT rewrite the whole file unless the human's scoping explicitly authorises a re-author.

Re-validate after each edit:

```bash
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
```

Expected: exit 0 with the new file listed among the 39 validated YAMLs.

### Findings on the coverage-table forward-reference (Audit A.7 failure)

If ftc-6-1 modified `.context/praxis/diagrams/architecture/field-type-coverage.md` (which it should NOT have — Phase 10 closes the audit), the remediation is **revert the table to its pre-Phase-6 state**:

```bash
cd /data/projects/wp-component-editor/ && git checkout HEAD -- .context/praxis/diagrams/architecture/field-type-coverage.md
```

Use HEAD-relative revert because the table's pre-Phase-6 state is the current `main`-equivalent. If Phase 6 has already been committed and the table changes are in that commit, the revert form is `git restore --source=<phase-6-start-commit> .context/praxis/diagrams/architecture/field-type-coverage.md`.

### Template-catalogue updates (Decision 3 Approve / Modify)

If the human approved the `add-field-type-yaml.md` drift recommendation, the resolution paths are:

- **Author the missing variant**: create `.context/praxis/templates/generator/add-field-type-yaml.md` with the FieldTypeConfig shape checklist, canonical category list, picker-visibility rule, common-fields block pattern, and round-trip-coverage reminder. Inline the same content that ftc-6-1's prompt embedded. Update `.context/praxis/templates/composition-diagram.md` if its description of the variant needs to be sharpened to match the now-extant file.

- **Remove the variant's description**: edit `.context/praxis/templates/composition-diagram.md` lines 142–156 to delete the variant entry, OR rewrite the section to point future field-type-YAML tasks at `generator/general.md` directly with an inline checklist.

Pick whichever resolution path the human approved in Decision 3. Apply via Edit tool.

### Lesson updates (Decision 2 Approve / Modify)

Apply to `.context/praxis/lessons/index.yaml` and the corresponding `.context/praxis/lessons/<id>.md` detail file. Weight adjustments, summary rewrites, deprecations, merges: each has a canonical edit shape per the standard review-fix template.

## Step 4 — Re-Run Validation

After remediation, re-run the relevant validation commands to confirm the gate set still passes:

```bash
cd /data/projects/wp-component-editor/ && npm run lint:config:field-types
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
```

Capture output. If any check fails, surface as a finding in the review-fix handoff for the documentation step to record.

## Step 5 — Write the Review-Fix Result Handoff

Write `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-6-review/handoffs/review-fix-result.md` per the standard review-fix-result format. Enumerate what was fixed (by finding ID and Decision number), what was skipped (with rationale), and any new findings that surfaced during remediation.

## What You Do NOT Do

- Do not re-ask the human for scoping decisions. The human-decision handoff is authoritative.
- Do not "helpfully" expand the scope beyond what the human approved. If the human said "fix M1 only", do not also fix M2.
- Do not commit. The orchestrator owns commits.
- Do not modify source code outside the scope the human approved.
- Do not spawn subagents.

## Hard Constraints

- DO NOT commit. DO NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`.
- `git mv`, `git restore --source=<commit>`, `git checkout HEAD -- <path>`, `git rm` ARE permitted for remediation paths named above. These modify the working tree but not the commit graph; the orchestrator commits after you return.
- Read-only git commands are always allowed.
