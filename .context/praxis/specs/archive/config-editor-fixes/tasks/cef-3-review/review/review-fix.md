# Review Fix: cef-3-review — Phase 3 audit findings remediation

You are executing review remediation for Phase 3. Unlike most review-fix runs, remediation in Phase 3 will most likely edit `findings.md` itself — not source code — because the phase's deliverable IS findings.md and the review's findings are about that document's quality. Use [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md) as the structural basis and adapt it as described below.

## Phase-3 adaptations to the standard review-fix flow

**The "inline execution" path is the default.** Code-creation paths (task creation, sub-phase creation) are almost never the right call for cef-3-review remediation because the issues are typically in findings.md, not in the codebase. If the review surfaced scope-containment violations (generator modified source during the audit), the remediation is likely to re-run cef-3-1 from a clean tree rather than a review-fix task — surface this to the human as a scoping question in Step 2 before defaulting to task creation.

**Working on `findings.md` is working on a document, not code.** The fix replaces problematic text. Follow the same "replace, do not soften" discipline — if a finding was miscategorised as Cosmetic when it should be Data Loss, move the entry to the Data Loss section and rewrite it; do not leave it in both sections "for context".

**The human-decision handoff is authoritative for scope.** The orchestrator passes the human-decision handoff to you alongside the review handoff. Read both. The human-decision handoff records which findings the human approved for fixing and which they skipped. Do not re-ask the human for scoping — the decisions are already made. Execute the approved scope.

**Orchestrator passes decision context to you.** Read `handoffs/human-decision-result.md` as part of context loading. Each of the three decision points (code findings, lessons, templates) carries its own verdict. Apply all three.

## Context loading

Load context in this order:

1. The review report: `.claude/specs/config-editor-fixes/reviews/phase-3-review.md` (or `phase-3-re-review.md` if re-review). Parse all findings by severity.
2. The human-decision handoff: `.claude/specs/config-editor-fixes/tasks/cef-3-review/handoffs/human-decision-result.md`. The three verdicts define your scope — do not override them.
3. The findings document you may be editing: `.claude/specs/config-editor-fixes/findings.md`. Read it end-to-end.
4. The lessons index: `.claude/lessons/index.yaml`, for any weight-adjustment or summary-rewrite recommendations that were approved.
5. The template catalogue if Decision 3 included catalogue changes: `.claude/templates/composition-diagram.md` plus any referenced template files.
6. The config and commands: `.claude/config/commands.json`. You will not run validation commands unless review-fix introduces code changes (rare for this phase).
7. The task index: `.claude/specs/config-editor-fixes/tasks/index.yaml`, for current task state.

## How to work

Skip Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions) from the standard template — the human-decision handoff has already recorded the scope. Begin at Step 3.

### Step 3: Assess complexity

Read the approved code findings (Decision 1) and decide whether each fix is in-place editing of `findings.md`, code-change remediation, or requires task creation. Report the assessment to the human before executing:

- **Inline edits to `findings.md`**: re-categorising findings, grouping cosmetic entries, rewriting "Suspected transformer location" citations, adding/removing Out-of-scope observations. These are metadata-grade edits; execute inline, no task creation needed.
- **Code-change remediation**: almost never the right shape for Phase 3. If the review surfaces a scope violation (generator modified source), the right response is typically to revert the source change and re-run cef-3-1, not to create a new task.
- **Task creation**: only if the human-decision handoff explicitly routed a finding to task creation. Uncommon for cef-3-review.

For Decision 2 (lessons) and Decision 3 (templates), apply inline regardless — these are always metadata edits.

### Step 4: Execute the inline path

For findings.md edits approved by the human, follow these rules:

- Re-categorisation: move the affected entry from its current severity section to the correct one. Rewrite the entry's body if the new severity changes the framing. Do not leave duplicates.
- Citation rewrites: if the review flagged an implausible "Suspected transformer location", replace it with either a plausible citation (verified by reading `ConfigTransformer.php` at the claimed line) or "Unknown — to be located during Phase 4 triage". Do not invent citations; "Unknown" is honest and safe.
- Cosmetic grouping: if the Cosmetic section had per-line bullets, collapse them into grouped observations with counts or line ranges. Preserve the information but change the shape.
- Out-of-scope observations: if the review flagged the section as missing despite observations being mentioned elsewhere, add the section with the extracted observations. If observations were genuinely absent, add an empty "No out-of-scope observations noted during audit" placeholder under the section heading.

Apply template-catalogue changes (Decision 3) per the standard review-fix template's "Apply Template Catalogue Changes" section, including the `composition-diagram.md` sync rule — if a new template variant is created for document-producing tasks, add it to the catalogue's Generator Templates section and update the Template Reference list. If the human approved only a small wording change to an existing template, do that edit and note the reason in the handoff; no catalogue edit may be needed.

Apply lesson changes (Decision 2) per the standard review-fix template's "Apply Lesson Changes" section. For cef-3-review, the likely lesson change is a weight-adjustment on `out-of-scope-validation` if the phase reinforced the lesson effectively. Edit `lessons/index.yaml` for weight adjustments and summary rewrites; write `lessons/{id}.md` first then edit the index for new lessons.

### Step 5: Validation

Since findings.md edits are markdown-only and do not run through any linter, there is no automated validation step for this phase. Do a manual self-check:

- Every Data Loss and Shape Drift finding still has a "Suspected transformer location" line.
- The Cosmetic section uses grouped observations.
- The Summary at the top of findings.md is consistent with the counts in Data Loss / Shape Drift sections.
- The Out-of-scope observations section is present (possibly empty).

If template changes were made, run the composition-diagram verification checklist from [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md): every file under `templates/` has a subsection or is a sub-component, every subsection points at a real file, the Template Reference list matches.

If lesson changes were made, verify `lessons/index.yaml` and any new `lessons/{id}.md` files are well-formed.

### Step 6: Progress documentation

Do **not** write a progress session yourself — the documentation step of cef-3-review owns session writing. Your deliverable is the remediation changes plus the review-fix handoff.

### Step 7: Recommend re-review

If code findings (Decision 1) were remediated, recommend a re-review in your handoff — the orchestrator can re-run the review step against the remediated phase to verify the fixes held. For lesson-only or template-only changes, no re-review is needed.

## Output format

Follow [.claude/templates/review/review-fix.md](.claude/templates/review/review-fix.md) "Inline Execution Output" format for the handoff at `handoffs/review-fix-result.md`, adapted for this phase:

- **Findings addressed**: table of each approved Decision 1 item with the fix description.
- **Deferred findings**: table of anything Decision 1 skipped or deferred.
- **Lesson changes applied**: summary of Decision 2 edits (weight adjustments, new lessons, summary rewrites, deprecations).
- **Template catalogue changes applied**: summary of Decision 3 edits. Include the "Composition diagram sync" line per the standard template.
- **Validation**: manual self-check results. State explicitly that no automated validations applied (markdown-only phase).

After writing the handoff, write a process reflection to `handoffs/process-reflection-review-fix.md` using [.claude/templates/handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction reading the review report, parsing the human-decision handoff, and editing findings.md.
