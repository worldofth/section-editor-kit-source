# Phase 5 Review

You are reviewing Phase 5 of the discovery-framework spec. Phase 5 authored three sibling category-session skills (discovery-positioning, discovery-audience, discovery-messaging) replicating the canonical pattern from Phase 4's discovery-identity, plus a small routes.md update marking the four category skills as authored. The phase's primary risk is **replication-debt** — flaws or drift in any sibling propagate across the corpus and get amplified when downstream routes (category-retrospective, synthesise-foundation) start reading the artefacts.

This prompt adapts `.context/praxis/templates/review/phase-review.md` to prioritise replication-debt risks specifically. Read the parent template in full first; everything below refines or adds to it for Phase 5's particular shape.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Spec context

- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`
- **Phase number**: 5
- **Phase title**: Remaining category skills
- **Tasks in phase**: disc-5-1 (discovery-positioning), disc-5-2 (discovery-audience), disc-5-3 (discovery-messaging), disc-5-4 (routes.md update), disc-5-review (this task)

## Context loading

Per `phase-review.md`, load context in order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify tasks for Phase 5 — note IDs, statuses, complexity, deviations, lessons fields.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Filter `sessions` array for entries whose `task_id` matches any task in Phase 5. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each Phase 5 task, read `.context/praxis/specs/discovery-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These describe the prompt design intent; compare against execution outcomes.

4. **Previous review check**: Glob `.context/praxis/specs/discovery-framework/reviews/phase-5-review.md` and `.context/praxis/specs/discovery-framework/reviews/phase-5-re-review.md`. If a previous review exists, this is a re-review — read it to scope the diff to remediation commits only.

5. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 5's start and end commits (look for `[disc-5-1]`, `[disc-5-2]`, `[disc-5-3]`, `[disc-5-4]` commit messages).

6. **Git diff**: `cd /data/projects/wp-component-editor/ && git diff [phase-start]..HEAD` to see all changes.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` and detail files for lessons prescribed in any Phase 5 task — particularly `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`, `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline`.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Phase 4 reference**: Read `.frameworks/discovery/routes/discovery-identity/SKILL.md` in full. This is the canonical sibling that Phase 5's three new skills replicate. Every parity check in this review uses discovery-identity as the source of truth.

10. **Phase 4 review**: Read `.context/praxis/specs/discovery-framework/reviews/phase-4-review.md`. The HIGH cross-source-schema-parity finding from that review is the load-bearing precedent for Phase 5's primary risk.

## Phase 5-specific review priorities

Standard `phase-review.md` covers Security, Type Safety, Logic Correctness, Pattern Consistency, Performance, Test Coverage, and Assumption Validation Log. For Phase 5, the substantive risk is replication-debt; weight the analysis toward the following dimensions in addition to the standard set.

### Priority 1 — Cross-source schema parity across the four sibling SKILL.md files

discovery-identity (Phase 4) is the canonical source for Element 4's appendix schema. The three new sibling SKILL.md files must mirror it verbatim. Verify:

1. Run an appendix-key parity grep across all four files. The SKILL.md files present appendix keys in markdown prose-bullet format (`` - `key` — description ``), not as YAML block keys. The grep pattern must match the prose-bullet format — a `^\s*(key):` anchor returns silent empty output indistinguishable from parity confirmation and must not be used:
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-positioning/SKILL.md | sort -u
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-audience/SKILL.md | sort -u
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-messaging/SKILL.md | sort -u
   ```
   All four files surface the same five hyphenated keys. Silent empty output is a pattern mismatch, not parity confirmation.

2. Run a divergent-key grep for underscore-form variants against the three new files:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
   ```
   Zero hits. Any underscore-form is a HIGH finding (the same severity Phase 4 review elevated the original drift to).

3. Read each new sibling's Element 4 prose and confirm:
   - The five keys are documented in the same order
   - The field shapes for `questions-deployed` entries match (`{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`)
   - The `confidence-on-answer` enum is `high | medium | low`
   - The `re-entry-markers` shape is null or `{predecessor, continuation-point}`
   - The multi-framework rule is preserved
   - The canonical-source pin sentence is present in each new sibling's Element 4

4. Confirm the skip-log schema parity:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "skip-log:" .frameworks/discovery/routes/*/SKILL.md
   cd /data/projects/wp-component-editor/ && rg -n "session-phase:" .frameworks/discovery/routes/*/SKILL.md
   ```
   All four sibling skills should document the same `{subject, timestamp, reason, session-phase}` shape.

### Priority 2 — Stale-identity-reference grep across the three new files

```
cd /data/projects/wp-component-editor/ && rg -in "identity|ikigai|dharma|golden-circle|archetypes" .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Zero hits expected. Any hit is a stale-reference finding from disc-4-1 leaking through replication. Severity depends on context:
- A leak in the description, frontmatter, or Boundaries section: HIGH (the file claims to be the wrong category somewhere it matters)
- A leak in a comment or example: MEDIUM
- A leak in generic prose where `purpose` is meant in the dictionary sense: not a finding, but record as observation

Also run cross-sibling stale-reference grep on disc-5-2 and disc-5-3:
```
cd /data/projects/wp-component-editor/ && rg -in "positioning|dunford|jobs-to-be-done|three-word" .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

For discovery-messaging, `three-word` references that name three-word-brief-voice (this category) are legitimate; references to `three-word-brief` (positioning) are legitimate ONLY in the IS-vs-SOUNDS-split prose. Anywhere else, flag.

For discovery-audience, all hits in this grep are findings.

### Priority 3 — Per-framework facilitator-note quality

For each of the three new sibling skills, read the Per-Framework Facilitator Notes section. Verify:

1. Three paragraphs, one per framework in the category.
2. Each paragraph names the framework explicitly.
3. Each paragraph surfaces a framework-specific failure mode (with the lens named) and a specific facilitation move.
4. Each paragraph names cross-recruitment with another framework where applicable.
5. The prose is framework-specific, not boilerplate. Spot-check by asking: would this paragraph make sense if you replaced the framework name with a different framework's name? If yes, it is too generic — a finding.
6. Spot-check 1-2 facilitator notes per skill against the framework definition file at `.frameworks/discovery/templates/frameworks/{framework-id}.md`. The note should not contradict the definition file's coverage map or facilitator notes.

For discovery-audience specifically, confirm the cx-journey paragraph references the user's UX/CX background as licence for deeper facilitation moves. Without this, the SKILL.md misses a documented category-specific affordance.

For discovery-messaging specifically, confirm the three-word-brief-voice paragraph carries the IS-vs-SOUNDS-split discipline (references the deliberate split with positioning's three-word-brief, treats consistency-or-tension as diagnostic, warns against collapsing). This is load-bearing because the framework count was the subject of the Phase 2 disc-2-4 decision; collapsing the surfaces in disc-5-3 partially undoes that decision.

### Priority 4 — Trigger-phrase discrimination per category

Read each new sibling's frontmatter `description` field. Verify the trigger phrases are discriminating (specific to the category) rather than generic (could fire on unrelated prompts). The category names alone (`positioning`, `audience`, `messaging`) are borderline-generic; the framework-specific phrases provide discrimination.

For each skill, ask: would a user typing one of these phrases unambiguously want this skill? If a phrase is generic enough to overlap with another skill or with non-discovery work, flag.

### Priority 5 — routes.md trigger-phrase alignment

After disc-5-4 runs, `.frameworks/discovery/routes.md`'s Workshop section should list each of the four category routes with `Trigger phrases:` lines that align with each SKILL.md's `description` field's trigger-phrase set.

For each of the four category routes:
1. Read the SKILL.md frontmatter `description` field's trigger phrases.
2. Read the routes.md entry's `Trigger phrases:` line.
3. Confirm the routes.md line is a faithful summary subset of the SKILL.md description's triggers — no phrases in routes.md that do not appear in the SKILL.md, no major omissions of distinctive phrases.

### Priority 6 — Status paragraph accuracy

Read `.frameworks/discovery/routes.md`'s Status paragraph. Confirm it names all five authored routes (init plus four category skills) and identifies the four target-only routes (orchestrator, category-retrospective, review-questions, synthesise-foundation). A stale Status paragraph is a documentation finding.

### Priority 7 — Lesson alignment verification

For each Phase 5 task with a non-empty `lessons` field, perform the standard three-step verification (prescribed → self-reported → code-evidence). The prescribed lessons across the phase are `acceptance-criteria`, `two-pass-acceptance-audit`, `three-layered-portability-discipline` for the three sibling skills, and (implicitly) `cross-source-schema-parity` was applied even though not formally prescribed. Verify the latter — the canonical-source pin in each new Element 4 is the code evidence of cross-source-schema-parity application.

## Standard analysis dimensions (apply per `phase-review.md`)

Run the standard dimensions in addition to the priorities above:

- Security (low risk for markdown-only authoring; spot-check for credentials or paths that should not be committed)
- Type safety (not applicable — markdown only)
- Logic correctness (the SKILL.md prose describes runtime behaviour; spot-check that the described behaviour is internally consistent)
- Pattern consistency (the four siblings share a structural pattern — this is Priority 1 and 2 above, but also check H2 ordering, H3 conventions, gate language)
- Performance (not applicable — markdown only)
- Test coverage (not applicable — markdown only)
- Assumption Validation Log: Phase 5 validates A1 ("Nine-skill surface is the right decomposition") more strongly because three additional category skills now exist. If the Phase 5 work confirmed or qualified the assumption, ensure spec.md's Assumption Validation Log reflects it. An unchanged "Refined" row for A1 is acceptable if Phase 5 added no new evidence; an unchanged "Pending" row would be a finding (but A1 is already "Refined" from Phase 4).

## Process observations

Read all `process-reflection-*.md` files from each Phase 5 task's `handoffs/` directory. Aggregate friction points across the three sibling-replication tasks specifically — recurring friction is signal that the `generator/session-skill.md` template or the predecessor-output static context could be improved.

## Template Catalogue Recommendations

Phase 5 was the validating run for `generator/session-skill.md`. If it served the three replication tasks well without per-task adaptation pressure, that is signal to keep the template as-is. If the three sibling task-creation-result handoffs report repeated customisations of the same kind, recommend folding the customisation into the template. Pay particular attention to the predecessor-output and category-context static-context patterns — if every Phase 5 task needed them, recommend documenting the pattern in `composition-diagram.md` so future replication tasks pick it up.

## Recommendation decision

Per `phase-review.md`:

- **APPROVE**: All priority checks pass; minor issues can be addressed later.
- **REQUEST_CHANGES**: At least one priority check surfaces findings that should be addressed before Phase 6 begins. Phase 6 (category-retrospective and review-questions) reads the session artefacts produced by Phase 5's skills; schema drift here would corrupt every retrospective downstream.
- **BLOCK**: Critical issues (e.g., a sibling SKILL.md is structurally broken, schema drift would make the artefacts unreadable). Mark the relevant task as `status: failed`.

## Output format

Save the report to `.context/praxis/specs/discovery-framework/reviews/phase-5-review.md` (or `phase-5-re-review.md` if this is a re-review). Use the standard three-section structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus the final decision, per `phase-review.md`.

The Code Findings section should organise findings by severity (Critical / High / Medium / Low). Findings with IDs (C1, H1, M1, L1, etc.) numbered sequentially within severity. Cross-source schema parity violations are HIGH (precedent set by Phase 4 review). Stale-identity-reference leaks in load-bearing sections are HIGH; in non-load-bearing sections, MEDIUM. Generic facilitator notes are MEDIUM. Trigger-phrase discrimination issues are LOW unless they would cause a routing collision.
