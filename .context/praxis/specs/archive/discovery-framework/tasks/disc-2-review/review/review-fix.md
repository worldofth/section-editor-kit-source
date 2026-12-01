# Review-Fix Prompt: disc-2-review

You are remediating findings from the Phase 2 review AND executing the framework-count decision locked by the human-decision gate. This step runs when either:

- The human-decision step chose REQUEST_CHANGES on Decision 1 (code findings), OR
- The human-decision step chose a framework-count option (Decisions 4) that requires file-level remediation (Option B or Option C)

If the human chose APPROVE on Decision 1 AND OPTION_A on Decision 4, the pipeline skips this step and proceeds directly to documentation.

Read `handoffs/human-decision-result.md` before scoping. It contains all four decisions and their scope clarifications. The review report is at `.context/praxis/specs/discovery-framework/reviews/phase-2-review.md`.

Follow the canonical review-fix template at `.context/praxis/templates/review/review-fix.md` for the overall procedure (present findings, accept scoping, assess complexity, execute remediation). This phase's specifics extend the template.

## Phase 2 remediation specifics

Phase 2 deliverables are markdown and YAML under `.frameworks/discovery/templates/`. Remediation categories expected:

### Category A — Code-finding remediation (from Decision 1 = REQUEST_CHANGES)

- **Portability bleed**: targeted word-level edits removing authoring-project identifiers
- **Schema divergence across categories**: bring drifted index.yaml / detail files / framework-definition files back into parity with the category-majority shape. If fix scope is small (1-2 index.yamls drifted), inline. If scope is large (multiple categories drifted substantively), propose task-creation under the template's three-path decision.
- **Source-citation gaps**: rewrite or retire specific question detail files flagged with shaky citations. When retiring, update the framework's index.yaml `total_questions` and `questions` array, remove the `.md` file.
- **Empty-lens coverage**: author a new question for any lens flagged as empty. Use the framework's primary-source list (in its framework-definition file) to draw the new question from.
- **Acceptance-Reasoning remediation**: if a task's Acceptance Reasoning was flagged as boilerplate, that is a record-only finding — you cannot rewrite a prior task's handoff history. Note in your handoff that the finding is recorded but not remediable; future generators should produce substantive Acceptance Reasoning as the two-pass-audit lesson demands.
- **Qualitative question-quality issues**: targeted rewrites of specific questions (leading → open, double-barreled → single-focus, assumption-laden → neutral). Preserve the history entry's source citation; note the rewrite in the history's weight-history array with reason.

### Category B — Framework-count remediation (from Decision 4)

Execute the branch matching the human's Decision 4 value:

#### Branch A — OPTION_A (keep 13 frameworks)

No corpus file changes. Update spec.md:

- Change references to "12 frameworks" to "13 frameworks" in the Problem Statement, Epistemic Humility, Requirements, and Architecture Overview sections as appropriate
- Update the Implementation Phases table if it references the count
- Do NOT change other spec content

### Branch B — OPTION_B (merge into 12 with voice-scoped lenses)

Execute in this order:

1. **Read three-word-brief-voice's contents**:
   - `ls .frameworks/discovery/templates/questions/three-word-brief-voice/` and note all detail files
   - Read the index.yaml to see the coverage_lenses and the per-question lens values

2. **Migrate questions into three-word-brief**:
   - For each question detail file in three-word-brief-voice/, determine the voice-scoped lens name it would carry in three-word-brief (map `tone-dimensions` → `voice-tone-dimensions`, `voice-words` → `voice-words`, `application-in-practice` → `voice-application`, or whatever natural mapping works and is documented in the handoff). Use a `voice-` prefix to keep the voice lenses visually separate from the positioning lenses (brand-filter-words, trade-offs-declared).
   - Move each detail file from `three-word-brief-voice/` to `three-word-brief/`. Use `git mv` (or equivalent write+delete pair) so history is preserved where possible.
   - Update each migrated detail file's history section with a `migrated-from: three-word-brief-voice on {ISO date}` note.

3. **Update three-word-brief's index.yaml**:
   - Append the new voice-scoped lens IDs to `coverage_lenses`
   - Append the migrated question entries to the `questions` array with their new (voice-prefixed) `lens` values
   - Increment `total_questions`
   - Confirm `total_questions` matches the number of `.md` files in the directory after migration

4. **Update three-word-brief's framework-definition**:
   - Under `## Coverage map`, append the new voice-scoped lens bullets with one-line descriptions
   - Under `## Facilitator notes`, add a paragraph noting the dual scope (brand-filter words for positioning; voice words for tone/application) and when each is relevant in a session
   - Under `## Primary sources`, append the voice-relevant sources from three-word-brief-voice.md (NN/g tone-of-voice, Ann Handley, etc.)
   - Update `## Purpose` to reflect the two-scope framing

5. **Delete the three-word-brief-voice directory and framework-definition file**:
   - `rm -r .frameworks/discovery/templates/questions/three-word-brief-voice/`
   - `rm .frameworks/discovery/templates/frameworks/three-word-brief-voice.md`

6. **Do NOT update spec.md's framework count** (12 stays; spec was already "12 frameworks").

### Branch C — OPTION_C (retire three-word-brief-voice)

Execute in this order:

1. **Delete** `.frameworks/discovery/templates/questions/three-word-brief-voice/` directory and all contents
2. **Delete** `.frameworks/discovery/templates/frameworks/three-word-brief-voice.md`
3. **Do NOT migrate** any questions from three-word-brief-voice into three-word-brief
4. **Do NOT update spec.md's framework count** (12 stays)

### Category C — Lesson and assumption-log updates (from Decisions 2)

If the human accepted lesson updates (Decision 2 = ACCEPT_ALL or ACCEPT_SUBSET):

- For weight changes: Edit `.context/praxis/lessons/index.yaml` to update the lesson's `weight` value
- For new lessons: Write the new `lessons/{id}.md` detail file first, then Edit the index to append the new entry and increment `total_lessons`
- For the A5 assumption validation log update: Edit spec.md's Assumption Validation Log table to set A5's Current Status, Validated When (today's date), Validation Method, and Outcome fields

### Category D — Template catalogue updates (from Decision 3)

If the human accepted template catalogue changes (Decision 3 = ACCEPT_ALL or ACCEPT_SUBSET):

- Extend the `evaluator/prompt-markdown-only.md` template with the Source-Citation Spot-Check phase (or update to reference it conditionally when `spec-assumption-verification` is prescribed)
- Extend `generator/skill-implementation.md` with Acceptance Reasoning enumeration guidance
- Update `templates/composition-diagram.md` with the Predecessor Output runtime-read pattern description

## Scoping discipline

Honour the human-decision handoff. It records all four decisions and scope clarifications. Do not re-prompt the human — the four-gate human-decision step has already run.

If the human-decision handoff is ambiguous on a specific finding or decision, re-read the review report's classification — do not ask the human again. The report is authoritative.

## Execution

Apply scoped edits. After each edit, re-read the changed file to verify the edit did not introduce new findings.

For Branch B (Option B merge), execute the five migration steps in order — do NOT parallelise across steps, because later steps read state the earlier steps created. You can parallelise Writes within a step (e.g., all detail-file moves in step 2 can batch).

For Branch C (Option C retire), the deletions are independent and can batch.

Re-run the portability grep after remediation completes:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/templates/
```

Expected: zero hits. If hits appear, the remediation introduced a portability leak; fix before handoff.

## Boundaries

- You do not run tests — the phase has no runtime validations.
- You do not modify source code (`.ts`, `.tsx`, `.php`) — Phase 2 is markdown/YAML only. Flag any finding that somehow implicates source code.
- You do not commit or stage changes — the orchestrator handles commits after documentation.
- You do not update `tasks/index.yaml` task statuses — documentation owns that.
- You do not apply remediation for decisions the human did not authorise. If Decision 2 was REJECT, do not update lessons even if the review report recommended changes.

## Output Format

Write `handoffs/review-fix-result.md` following the review-fix handoff format. Enumerate:

- Each Code-finding remediation applied or deliberately skipped (with reason)
- Which Category B branch ran (A / B / C) and the specific file operations executed
- Any lesson or assumption-log updates applied (Category C)
- Any template catalogue updates applied (Category D)
- Portability grep re-verification result

Write a process reflection to `handoffs/process-reflection-review-fix.md` using the canonical format. Focus on tool-call friction during remediation — failed edits, search retries, migration step ordering issues, handoff-loading friction.
