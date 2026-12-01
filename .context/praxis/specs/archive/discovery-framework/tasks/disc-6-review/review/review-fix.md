# Review Fix: Phase 6

You are remediating findings from the Phase 6 review. Read `.context/praxis/templates/review/review-fix.md` end-to-end first; everything below adapts it to Phase 6's specific shape.

## Working directory

`/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Context

- **Review report**: `.context/praxis/specs/discovery-framework/reviews/phase-6-review.md`
- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`

## Context loading

1. Read the review report. Parse all findings by severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`). Parse Lesson Recommendations and Template Catalogue Recommendations sections.
2. Read the human-decision handoff at `.context/praxis/specs/discovery-framework/tasks/disc-6-review/handoffs/human-decision-result.md`. The human's scoping decisions define your work scope. **Honour the human-decision scoping over the review-fix template's Step 1-2 dialogue** — the human-decision step has already happened in the main thread. Do not re-ask scoping questions.
3. Read `.context/praxis/lessons/index.yaml` for current lesson state.
4. Read `.context/praxis/specs/discovery-framework/tasks/index.yaml` for current task state, phase information, and `meta.total_tasks` count.
5. Read `.context/praxis/config/commands.json` for validation commands.

## Phase 6-specific remediation patterns

### Cross-source schema parity violations (HIGH precedent)

Two canonical sources in play: Element 4 of discovery-identity (+ init File 2, + init File 3 for the retrospective's write target); init Files 6/7/8 (for review-questions' mutation targets).

- **Retrospective schema-read drift** — if the review surfaced the retrospective uses underscore-form variants of appendix keys or drift from init's File 3 synthesis section names, realign to discovery-identity's Element 4 (hyphenated form) and init's File 3 (three sections: Tensions held, Cross-session patterns, Session citations). Do NOT change discovery-identity or init's session template — those are the canonical sources.
- **Retrospective synthesis-write drift** — if the retrospective's Element 3 misses any of the three init File 3 sections or uses different names, realign to init File 3 verbatim.
- **Review-questions mutation-target drift** — if review-questions uses hyphenated-form key names (mistaking Element 4's convention for the index-file convention) or drift from init's Files 6/7/8 section names, realign to init's templates (snake_case for index keys, exact markdown H2 names for detail sections). Do NOT change init.

### Shared-vs-subject write-scope leaks in review-questions (HIGH)

If the review found a `subjects/` write target or a subject-id in the argument-hint for review-questions, tighten the skill:

1. Remove any subject-id reference from the `argument-hint` frontmatter field.
2. Remove any `subjects/` path from the Boundaries write-scope paragraph.
3. Add or strengthen the "no subject scope" Boundaries statement, explicitly excluding `.context/discovery/subjects/` as a write target.
4. Remove any Context Loading step that would read `.context/discovery/subjects/` (review-questions has no reason to read session artefacts — that signal belongs to category-retrospective).

### Human-approval gate omissions or misplacements (HIGH)

If the review surfaced a missing or misplaced gate:

- **Retrospective Phase 2 → Phase 3 gate**: ensure the canonical praxis gate sentence (*"Wait for user to explicitly approve moving forward, then proceed to Phase 3."*) appears immediately before Phase 3's prose, and Phase 3's opening paragraphs reference the APPROVED proposal rather than autonomous mutation.
- **Review-questions per-operation gates**: each operation's Phase 2 → Phase 3 transition must carry a gate sentence. If any operation's gate is missing, add it. If any operation's Phase 3 prose describes autonomous mutation, rewrite to reference the approved proposal.
- In both cases, Element 2 must document the gate as load-bearing.

### Tension-holding fixes (MEDIUM-HIGH, retrospective)

If the review found resolution-oriented prose in the retrospective's Element 3 (phrases like "resolves tensions", "reconciles framework differences"), replace with holding-oriented prose:

- Use "hold, not resolve" semantic explicitly.
- The synthesis names tensions and their sources and leaves them open.
- The downstream synthesise-foundation route engages with tensions; the retrospective never resolves them.

Do NOT preserve the old prose as a fallback — replace it with the holding-oriented form.

### Structural contamination fixes

- **Retrospective four-phase-four-element contamination** (MEDIUM): if the retrospective carries a spurious Phase 4 or a fourth element borrowed from the session-skill template, remove the extra phase/element. Three phases, three elements is correct.
- **Review-questions single-flow contamination** (HIGH): if review-questions is structured as a single four-phase flow with operations as parallel paths rather than three distinct H3 operations each with four phases, restructure to the three-operations-H3-with-four-phases-each shape. This is a substantial structural rewrite; recommend re-review after.

### History-field mandate gaps (MEDIUM)

If either skill is missing the history-field mandate in Element 2/3 or in Boundaries, add the mandate with an explicit "no mutation without a history entry" statement.

### Provenance marker gaps (MEDIUM)

If the skills do not carry distinct provenance markers:

- Retrospective: history entries use "retrospective session for subject X, category Y" form.
- Review-questions: history entries use "deliberate corpus work by user via review-questions" form.

Missing markers break the audit chain. Add example history-entry shapes showing the markers.

### Generic facilitator notes (MEDIUM)

For generic facilitator-note findings, re-read the category (for retrospective) or operation (for review-questions) specifics documented in the static context files. Rewrite the generic paragraphs with specific signal:

- Retrospective per-category: identity has tension-richness, positioning converges, audience has cx-journey depth gradient, messaging has IS-vs-SOUNDS signal.
- Review-questions per-operation: add operations test with read-aloud, update operations distinguish clarification-vs-drift, retire/merge operations preserve history.

### Portability leaks (HIGH)

If the portability grep surfaced hits, scrub the named identifiers (wp-component-editor, WordPress, npm, Docker, site/web/app, etc.) from the affected SKILL.md. Phase precedent treats any hit as HIGH severity.

## Inline Execution Path

The standard review-fix template's Step 4 onward applies. Implement fixes directly:

1. For each in-scope finding, read the affected files.
2. Make the targeted fix that addresses the finding.
3. Fixes REPLACE the problematic content, not add workarounds alongside it.
4. After applying fixes, re-run the relevant evaluator-style greps to confirm the fix landed:
   - Cross-source schema parity greps (Element 4 keys for retrospective; init Files 6/7/8 keys for review-questions)
   - Shared-vs-subject write-scope greps for review-questions
   - Human-approval gate count greps for both skills
   - Tension-holding positive + anti-grep pair for retrospective
   - Provenance marker greps for both skills
   - Portability greps for both SKILL.md files

## Apply Lesson Changes

If Decision 2 approved any lesson changes, apply per `review-fix.md`'s Apply Lesson Changes section. The most likely Phase 6 change is **`cross-source-schema-parity` weight 3 → 4 promotion** if Phase 6 demonstrated the discipline generalises beyond sibling-replication (clean parity across two different canonical-source alignments in two different skills). Edit `.context/praxis/lessons/index.yaml` to update the `weight` field and extend the detail file's Validation section with Phase 6 evidence.

## Apply Template Catalogue Changes

If Decision 3 approved any template changes, apply per `review-fix.md`'s Apply Template Catalogue Changes section. Possible Phase 6 changes:

- Add a `generator/retrospective-skill.md` catalogue entry if the retrospective pattern (analysis → dialogic review → execution) is approved for future recurrence.
- Add a `generator/corpus-work-skill.md` catalogue entry if the operation-scoped pattern is approved for future recurrence.

Both are premature if no second instance or concrete forward use case exists. Prefer observations-only in that case.

For any template change, also update `composition-diagram.md` per `review-fix.md`'s "Update composition-diagram.md for any template file change" section.

## Validation

Phase 6 deliverables are markdown-only; validation commands from `commands.json` (type-check, lint, test, build) are not applicable. Validation here is the post-fix grep set:

```
cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md | sort -u
cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "Tensions held|Cross-session patterns|Session citations" .frameworks/discovery/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "argument-hint:" .frameworks/discovery/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "\\.context/discovery/subjects/" .frameworks/discovery/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/
```

Expected results: parity key set identical across the two files for the retrospective-identity comparison; zero underscore-form hits in retrospective; three synthesis-section names present; no subject-id in review-questions argument-hint; no subjects/ write targets in review-questions; gate count ≥ 3 for retrospective and ≥ 9 for review-questions; zero portability hits.

## Progress Documentation

Record a progress session documenting what was fixed, which findings were addressed, and the post-fix grep outcomes. Use `type: review-fix` for the session entry. The disc-6-review documentation step will write the progress session; your handoff feeds it.

## Recommend Re-Review

After fixes are complete, recommend whether a re-review is warranted. For Phase 6, re-review is warranted if:
- Any HIGH finding required substantial rework (not a one-line substitution)
- review-questions required structural rework (single-flow → three-operation)
- Cross-source schema parity required realigning multiple sections across a skill
- Tension-holding required rewriting Element 3's prose significantly

Trivial fixes (one-line substitutions, prose tightening, one-off gate additions) generally do not warrant re-review.

## What you do NOT do

- Do not modify discovery-identity or any Phase 5 sibling SKILL.md unless the human explicitly directs (those are canonical sources for the retrospective's Element 4 reads).
- Do not modify init's SKILL.md unless the human explicitly directs (Files 2/3/6/7/8 are the canonical mutation-target and synthesis-format schemas).
- Do not stage or commit (the orchestrator handles commits).
- Do not write the progress session yourself (the documentation step does that).

## Output format

Write `handoffs/review-fix-result.md` per `review-fix.md`'s Output Format section. List findings addressed, deferred findings, lesson changes applied, template catalogue changes applied (with composition-diagram sync note), and validation outcome.
