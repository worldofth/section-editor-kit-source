# Phase 6 Review

You are reviewing Phase 6 of the discovery-framework spec. Phase 6 authored two evolution-loop skills — `category-retrospective` (disc-6-1) and `review-questions` (disc-6-2) — plus this review task (disc-6-review). Both skills mutate the shared question corpus under human-approval gates, but one is evidence-driven (reads session artefacts, runs per subject+category) and the other is user-driven (deliberate corpus work, no subject scope). The phase's primary risks are **cross-source schema parity** (both skills read or mutate schemas defined elsewhere — Element 4 of the four category-session skills for retrospective reads; init Files 2/3 for retrospective reads and writes; init Files 6/7/8 for review-questions mutations) and **write-scope discipline** (retrospective is per-subject-plus-shared-corpus; review-questions is shared-corpus-only, no subject).

This prompt adapts `.context/praxis/templates/review/phase-review.md` to prioritise Phase 6's particular shape. Read the parent template in full first; everything below refines or adds to it.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`. Prefix bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Spec context

- **Spec**: `discovery-framework`
- **Spec path**: `.context/praxis/specs/discovery-framework`
- **Phase number**: 6
- **Phase title**: Category retrospective and review-questions routes
- **Tasks in phase**: disc-6-1 (category-retrospective), disc-6-2 (review-questions), disc-6-review (this task)

## Context loading

Per `phase-review.md`, load context in order:

1. **Task index**: Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Identify tasks for Phase 6 — note IDs, statuses, complexity, deviations, lessons fields.

2. **Progress sessions**: Read `.context/praxis/specs/discovery-framework/progress/index.yaml`. Filter `sessions` array for entries whose `task_id` matches any task in Phase 6. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each Phase 6 task, read `.context/praxis/specs/discovery-framework/tasks/{task-id}/handoffs/task-creation-result.md`. These describe prompt-design intent; compare against execution outcomes.

4. **Previous review check**: Glob `.context/praxis/specs/discovery-framework/reviews/phase-6-review.md` and `.context/praxis/specs/discovery-framework/reviews/phase-6-re-review.md`. If a previous review exists, this is a re-review — read it to scope the diff to remediation commits only.

5. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 6's start and end commits (look for `[disc-6-1]`, `[disc-6-2]` commit messages).

6. **Git diff**: `cd /data/projects/wp-component-editor/ && git diff {phase-start}..HEAD` to see all changes.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` and detail files for lessons prescribed in any Phase 6 task — particularly `acceptance-criteria`, `two-pass-acceptance-audit`, `conversational-vs-autonomous`, `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`, `three-layered-portability-discipline`.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Canonical siblings**: Read `.frameworks/discovery/routes/discovery-identity/SKILL.md` in full (the retrospective's Element 4 read-schema source) and skim the three Phase 5 siblings for Element 4 parity reference.

10. **Init templates**: Read `.frameworks/discovery/routes/init/SKILL.md` Files 2, 3, 6, 7, 8 sections (the retrospective reads Files 2 and writes against File 3; review-questions mutates against Files 6/7/8).

11. **Phase 5 review precedent**: Read `.context/praxis/specs/discovery-framework/reviews/phase-5-review.md`. The Phase 4 → Phase 5 cross-source-schema-parity HIGH precedent and the Phase 5 APPROVE-after-fix outcome establish the severity-weighting baseline for Phase 6 schema findings.

## Phase 6-specific review priorities

Standard `phase-review.md` covers Security, Type Safety, Logic Correctness, Pattern Consistency, Performance, Test Coverage, and Assumption Validation Log. For Phase 6, weight analysis toward the following dimensions in addition to the standard set.

### Priority 1 — Cross-source schema parity

Phase 6's dominant risk. Each skill reads or mutates schemas defined in other files. Drift corrupts runtime.

#### disc-6-1 (category-retrospective) schema-read parity

The retrospective reads session appendices (Element 4) and writes category syntheses (init File 3). Verify:

1. **Element 4 appendix-key parity** between category-retrospective and discovery-identity:
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u > /tmp/disc-6-review-keys-identity.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/category-retrospective/SKILL.md | sort -u > /tmp/disc-6-review-keys-retrospective.txt
   ```
   Compare the two key sets. The retrospective is not required to reference every key — it must use the hyphenated form for any key it does reference. Any underscore-form variant in the retrospective's prose is a HIGH finding (Phase 4 precedent).

2. **Divergent-key grep** against the retrospective:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Zero hits expected.

3. **Category-synthesis schema parity** between the retrospective and init's File 3:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Tensions held|Cross-session patterns|Session citations" .frameworks/discovery/routes/category-retrospective/SKILL.md
   cd /data/projects/wp-component-editor/ && rg -n "Tensions held|Cross-session patterns|Session citations" .frameworks/discovery/routes/init/SKILL.md
   ```
   Both files must carry all three section names. Missing any in the retrospective's Element 3 is a HIGH finding (synthesis-schema drift from init's canonical template).

4. **Canonical-source pin sentences**: grep for the two pin sentences in the retrospective:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "canonical source|mirrors .{0,30}(Element 4|discovery-identity|init's File 2|init's File 3|category-synthesis template)" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one pin in Element 1 (pointing at discovery-identity Element 4 or init File 2) and one pin in Element 3 (pointing at init File 3). Missing pin is a MEDIUM finding (the discipline was applied but the compact evidence-of-application marker is absent).

#### disc-6-2 (review-questions) schema-mutation parity

review-questions mutates init Files 6/7/8. Verify:

1. **Questions-index key names** (File 6 — snake_case, not hyphenated):
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(total_questions|weight_scale|framework_id|framework_category|coverage_lenses|questions|status|summary|file|weight|lens)\`" .frameworks/discovery/routes/review-questions/SKILL.md | sort -u
   ```
   Review-questions must reference these in snake_case form (init Files 6-8 use snake_case; this is correct, NOT a drift from the hyphenated Element 4 convention). A generator that conflates the two conventions and uses hyphenated form (e.g., `total-questions`, `framework-id`) in a mutation-target description is a HIGH finding.

2. **Status enum values**: `active | draft | retired | merged-into`. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "retired|merged-into" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Both must appear (the retire and merge operations target these enum values).

3. **Question-detail section names** (File 7):
   ```
   cd /data/projects/wp-component-editor/ && rg -n "## Purpose|## Expectation|## History|## Deployment hints" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   `Purpose`, `Expectation`, `History` must appear. `Deployment hints` may or may not appear.

4. **Framework-detail section names** (File 8): `Coverage map`, `Facilitator notes`. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Coverage map|Facilitator notes" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   `Coverage map` must appear at minimum.

5. **Canonical-source pin in Element 3**:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "init's File 6|init's File 7|init's File 8|init File 6|init File 7|init File 8" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Pin sentence referencing the three files must appear. Missing pin is a MEDIUM finding.

### Priority 2 — Human-approval gate placement

Both skills have human-approval gates that precede corpus mutation. Drift here allows autonomous mutation based on preliminary proposal.

#### disc-6-1 retrospective gate

1. Phase gate count: `cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/category-retrospective/SKILL.md` — expect at least 3 hits (one per phase).

2. Phase 2 → Phase 3 gate placement: the gate sentence must immediately precede Phase 3's prose. Read the file and verify Phase 3's opening paragraphs describe applying the APPROVED proposal, not autonomous mutation. Prose like "apply the agreed mutations" is fine; prose like "the skill autonomously applies..." is a HIGH finding.

3. Element 2 (Human-Approval Gate) must document the gate as load-bearing, not optional.

#### disc-6-2 review-questions gate

1. Per-operation gate count: `cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/review-questions/SKILL.md` — expect at least 9 hits (three operations × three between-phase gates; closing gate may be shared).

2. Per-operation Phase 3 placement: each operation's Phase 3 (Execute) must be preceded by its gate sentence. Read each operation's H3 subsection and verify. Any operation whose Phase 3 is not gate-preceded is a HIGH finding.

3. Element 2 (Human-Approval Gate Per Operation) must document the gate as load-bearing.

### Priority 3 — Write-scope discipline

Write-scope confusion between shared-corpus and per-subject state corrupts subject-isolation.

#### disc-6-1 retrospective write-scope (three paths)

1. Three write paths present in Boundaries:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "syntheses/|\\.context/discovery/questions/|\\.context/discovery/frameworks/" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect `syntheses/`, `.context/discovery/questions/`, `.context/discovery/frameworks/` to all appear in the Boundaries section.

2. Session-artefact immutability: the retrospective does NOT mutate session artefacts. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "session artefacts.+(immutable|read-only)|does not (mutate|edit).+session" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   At least one hit expected. Missing immutability language is a MEDIUM finding.

3. One-subject-one-category scope: `cd /data/projects/wp-component-editor/ && rg -in "one subject.+one category|scope is.+one subject|per invocation" .frameworks/discovery/routes/category-retrospective/SKILL.md` — at least one hit.

#### disc-6-2 review-questions write-scope (two paths, NO subject)

1. No subject in argument-hint: `cd /data/projects/wp-component-editor/ && rg -n "argument-hint:" .frameworks/discovery/routes/review-questions/SKILL.md` — confirm the argument-hint does not include `<subject-id>`. Any inclusion is a HIGH finding.

2. Two write paths only (questions + frameworks):
   ```
   cd /data/projects/wp-component-editor/ && rg -n "\\.context/discovery/questions/|\\.context/discovery/frameworks/" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Both paths must appear in Boundaries.

3. `.context/discovery/subjects/` explicitly excluded from writes:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "subjects/.+(out of scope|read-only|does not write)|no subject|shared corpus" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   At least one hit. Missing exclusion is a HIGH finding — the shared-vs-subject-scope is the defining Boundaries statement for this skill.

4. Anti-check: the Boundaries write-scope paragraph in review-questions must NOT include any `subjects/` write target. If a `subjects/` path appears in the write-scope context (not the exclusion context), that is a HIGH finding — the skill would break subject-isolation semantics.

### Priority 4 — Tension-holding discipline (retrospective)

The category synthesis holds tensions, does not resolve them. Spec-authority requirement.

1. Positive grep for "hold, not resolve":
   ```
   cd /data/projects/wp-component-editor/ && rg -in "hold.+not resolve|holding tensions|tensions.+(explicit|held)|leave.+open" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   At least one hit expected in Element 3 or Philosophy.

2. Anti-grep for resolution-oriented prose:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "resolves tensions|reconcile.+framework|decide which framework|resolve.+difference" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Zero hits expected. Any hit is a MEDIUM-HIGH finding — resolution-oriented prose partially undoes the spec's semantic.

### Priority 5 — History-field mandate and provenance markers

Both skills mutate with history-field entries. The provenance marker distinguishes them.

#### disc-6-1 retrospective history mandate

1. Mandate documented in Element 2 or Element 3 AND in Boundaries:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "history.+(field|entry|mandate)|every mutation.+record|no mutation.+without|records a history" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   At least two hits expected. Missing mandate is a MEDIUM finding.

2. Retrospective provenance marker: mutations from retrospective carry "retrospective session for subject X, category Y"-style provenance. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "retrospective session for subject|Retrospective session" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   At least one hit expected (usually in history-entry example shapes).

#### disc-6-2 review-questions history mandate

1. Mandate documented in Element 3 AND in Boundaries:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "history.+(field|entry|mandate)|every mutation.+record|records a history" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   At least two hits expected.

2. Review-questions provenance marker: "deliberate corpus work by user via review-questions"-style marker. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "deliberate corpus work|via review-questions" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   At least one hit expected.

Missing provenance in either skill is a MEDIUM finding — the audit chain loses attribution.

### Priority 6 — Three-phase vs three-operation structural distinction

The two skills have different top-level structures. Confirm neither is contaminated by the other or by session-skill patterns.

#### disc-6-1 retrospective — three phases, three elements

1. H2 heading "Phase-Gated Retrospective Flow" (or equivalent) carries three H3 phases (Phase 1 — Analysis, Phase 2 — Dialogic review, Phase 3 — Execution). Not four.

2. "The Three-Element Contract" H2 carries three H3 elements. Not four.

3. **Anti-check for session-skill contamination**: a four-phase retrospective with a spurious "Phase 2 — Framework filter" or "Phase 4 — Close" is a session-skill-contamination finding (MEDIUM). Similarly a Four-Element Contract with an extra Re-entry/Skip-with-Reason/Coverage-Map-Tracking element.

#### disc-6-2 review-questions — three operations, four phases per operation

1. H2 heading "The Three Operations" (or equivalent) carries three H3 operations (Add, Update, Retire/Merge).

2. Each operation has four phases documented inside its H3 subsection.

3. **Anti-check for session-skill contamination**: a single four-phase flow with operations as parallel paths (rather than three distinct H3 operations each with its own phases) would be session-skill-contamination. HIGH finding — this would break the one-operation-per-invocation discipline.

### Priority 7 — Lesson alignment verification

For each Phase 6 task with non-empty `lessons` field, perform standard three-step verification (prescribed → self-reported → code-evidence). Prescribed across the phase: `acceptance-criteria`, `two-pass-acceptance-audit`, `conversational-vs-autonomous`.

Additionally, verify implicit application of `cross-source-schema-parity` (now weight 3 after Phase 5 promotion). The code evidence is the canonical-source pins in both skills. If both skills carry clean pins AND the schema parity greps above return clean, the lesson is a candidate for **weight 4 promotion** — flag this recommendation explicitly in the Lesson Recommendations section.

### Priority 8 — routes.md Status paragraph alignment

Read `.frameworks/discovery/routes.md` Status paragraph. After Phase 6, the two new routes (category-retrospective, review-questions) should remain listed as target-only routes in the Status paragraph UNLESS a Phase 6 task explicitly updated routes.md (check git log for routes.md edits in Phase 6's commit range). The spec's Phase 6 plan does not include a routes.md update task — that happens in Phase 7's disc-7-2. So a stale Status paragraph saying the two new routes are NOT yet authored is actually accurate documentation of the routes.md-update deferral, not a finding. A Status paragraph that claims the two are authored BEFORE routes.md was updated would be a premature-documentation finding (LOW).

## Standard analysis dimensions (per `phase-review.md`)

Run the standard dimensions in addition to the priorities:

- Security (low risk — markdown authoring only)
- Type safety (not applicable)
- Logic correctness (SKILL.md prose describes runtime behaviour; spot-check internal consistency, especially for review-questions's per-operation phase flow)
- Pattern consistency (checked via Priorities 1, 6)
- Performance (not applicable)
- Test coverage (not applicable)
- **Assumption Validation Log**: Phase 6 is the first reality-test of the retrospective's signal-aggregation shape and the review-questions' per-operation structure. Both are flagged "What We're Assuming" items in the spec (specifically around session-artefact schema sufficiency for retrospective extraction — assumption A2). If Phase 6 authoring revealed the schema needs tightening (e.g., the retrospective's signal-aggregation needed fields the appendix doesn't carry), the Phase 6 task-creation handoffs should mention it as a deviation. An unchanged "Pending" row for A2 without mention is itself a finding (we did the work; the assumption has at least preliminary evidence now).

## Process observations

Read all `process-reflection-*.md` files from Phase 6 tasks' `handoffs/` directories. Aggregate friction — recurring pattern-source reading overhead (create-spec + pause + compact-lessons) is signal that a richer template catalogue entry might help future retrospective/review-questions-style authoring tasks.

## Template Catalogue Recommendations

Phase 6 departed from `generator/session-skill.md` more than Phase 5 did. The retrospective is three-phase-three-element; review-questions is three-operation-four-phase-per-operation. Both are plausible first-class patterns worth documenting in `composition-diagram.md` if the shape recurs. Consider recommending:

- A `generator/retrospective-skill.md` template entry (analysis → dialogic review → execution, human-approval gate, accumulated-state read over per-subject scope, corpus mutation with history mandate) — if the future framework adds more retrospective-style skills (e.g., cross-category retrospective, foundation retrospective).
- A `generator/corpus-work-skill.md` template entry (one operation per invocation, four phases per operation, shared-corpus scope) — if review-questions-style skills recur.

Both may be premature (one instance of each). Flag as observation rather than prescriptive recommendation unless multiple instances exist.

## Recommendation decision

Per `phase-review.md`:

- **APPROVE**: All priority checks pass; minor issues can be addressed later. Phase 6 hands off cleanly to Phase 7 (synthesise-foundation, which reads the category syntheses the retrospective produces).
- **REQUEST_CHANGES**: At least one priority check surfaces findings that should be addressed before Phase 7 begins. Phase 7 reads the category synthesis artefacts; schema drift in the retrospective's Element 3 would corrupt the synthesise-foundation route downstream.
- **BLOCK**: Critical issues (e.g., a skill is structurally broken, shared-vs-subject write-scope confusion in review-questions would corrupt corpus semantics, cross-source schema drift would make runtime mutations incompatible with init-scaffolded files). Mark the relevant task as `status: failed`.

## Output format

Save the report to `.context/praxis/specs/discovery-framework/reviews/phase-6-review.md` (or `phase-6-re-review.md` if this is a re-review). Use the standard three-section structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus the final decision, per `phase-review.md`.

The Code Findings section organises findings by severity (Critical / High / Medium / Low). Findings with IDs (C1, H1, M1, L1, etc.) numbered sequentially within severity. Cross-source schema parity violations are HIGH (Phase 4 precedent). Shared-vs-subject write-scope leaks in review-questions are HIGH (subject-isolation risk). Human-approval gate omissions are HIGH. Session-skill-contamination in top-level structure is MEDIUM (retrospective) or HIGH (review-questions, because it would break one-operation-per-invocation). Generic per-category or per-operation facilitator notes are MEDIUM. Missing provenance markers or missing history mandates are MEDIUM. Resolution-oriented tension-holding prose is MEDIUM-HIGH. Portability grep hits are HIGH (Phase precedent). routes.md premature-authored claims are LOW.
