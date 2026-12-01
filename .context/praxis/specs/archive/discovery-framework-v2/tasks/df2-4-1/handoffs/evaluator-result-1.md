# Evaluator Result — df2-4-1: Sweep-Delete Dangling Concept References (iter-1)

## Preliminary checks

### Validations array

Read from `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`:

```yaml
validations: []
```

Confirmed empty. This evaluator variant (sweep-verification) applies.

---

## Phase S — Structural Verification

### S1 — `git status` reflects the inventory's union scope

Command run: `cd /data/projects/wp-component-editor/ && git status --short`

Output:

```
 M .context/discovery/config/preferences.yaml
D  .context/discovery/templates/question-ledger.yaml
 M .context/discovery/templates/session.md
 M .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/index.yaml
 M .frameworks/discovery/routes/category-retrospective/SKILL.md
 M .frameworks/discovery/routes/init/SKILL.md
 M .frameworks/discovery/routes/synthesise-foundation/SKILL.md
?? .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/generator-result-1.md
?? .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/process-reflection-generator.md
```

**Assessment:**

The six expected source files are all present:
- `M  .context/discovery/config/preferences.yaml` — PRESENT
- `D  .context/discovery/templates/question-ledger.yaml` — PRESENT (staged deletion via `git rm`)
- `M  .context/discovery/templates/session.md` — PRESENT
- `M  .frameworks/discovery/routes/category-retrospective/SKILL.md` — PRESENT
- `M  .frameworks/discovery/routes/init/SKILL.md` — PRESENT
- `M  .frameworks/discovery/routes/synthesise-foundation/SKILL.md` — PRESENT

Task bookkeeping artefacts present and expected:
- `M  .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/index.yaml` — bookkeeping, expected
- `?? .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/generator-result-1.md` — generator handoff, expected
- `?? .context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/process-reflection-generator.md` — generator process reflection, expected

`review-questions/SKILL.md` does NOT appear in git status — confirmed; the generator made no unprescribed edit to this file. PASS.

No unexpected source files appear. Frozen task-creation artefacts (`frozen-catalogue.md`, `sweep-targets.md`, `out-of-scope.md`, `init-coordinated-edits.md`) do not appear in git status. PASS.

**S1 verdict: PASS**

### S2 — File deletion confirmed

Command run: `cd /data/projects/wp-component-editor/ && ls .context/discovery/templates/question-ledger.yaml 2>&1`

Output:

```
".context/discovery/templates/question-ledger.yaml": No such file or directory (os error 2)
```

File does not exist on disk. `git status` shows `D  .context/discovery/templates/question-ledger.yaml` (staged deletion). Both conditions met.

**S2 verdict: PASS**

### S3 — Init SKILL count arithmetic consistency

File: `.frameworks/discovery/routes/init/SKILL.md`

**Check 1 — Step 3 prose count**

Command: `rg -n 'eight' .frameworks/discovery/routes/init/SKILL.md` (targeted read of line 79 area)

Line 79: "Step 3 has two parts. First, write the **eight** inline files with the exact content shown in the code block beneath each heading; each file lives at the stated path, relative to the project root."

Count word is `eight`. PASS.

**Check 2 — File-N-of-M headings**

Command run: `cd /data/projects/wp-component-editor/ && rg -n '### File . of .' .frameworks/discovery/routes/init/SKILL.md`

Output:

```
81:### File 1 of 8 — `.context/discovery/frameworks/index.yaml`
179:### File 2 of 8 — `.context/discovery/templates/session.md`
241:### File 3 of 8 — `.context/discovery/templates/category-synthesis.md`
283:### File 4 of 8 — `.context/discovery/templates/brand-foundation.md`
365:### File 5 of 8 — `.context/discovery/templates/questions-index.yaml`
397:### File 6 of 8 — `.context/discovery/templates/question-detail.md`
443:### File 7 of 8 — `.context/discovery/templates/framework-detail.md`
490:### File 8 of 8 — `.context/discovery/config/preferences.yaml`
```

Exactly 8 headings. Every heading ends with `of 8`. No heading reads `of 9`. PASS.

**Check 3 — Step 4b verification table row count**

Read lines 583-598 of init/SKILL.md. Table shows rows 1 through 10. No row mentions `question-ledger.yaml`. PASS.

**Check 4 — Step 4c parse-check prose**

Line 602: "Parse each YAML file (`frameworks/index.yaml`, `templates/questions-index.yaml`, `config/preferences.yaml`, and the 13 copied-in `questions/{framework-id}/index.yaml` files) as YAML."

Three named YAML files: `frameworks/index.yaml`, `templates/questions-index.yaml`, `config/preferences.yaml`. Plus 13 copied-in framework-id index files. No `question-ledger.yaml` in the list. PASS.

**Check 5 — Step 5 success report**

Line 619: "Created 6 directories and wrote 8 scaffold files inline plus copied 13 framework-definition files and 13 framework question corpora from .frameworks/discovery/templates/."

Inline scaffolds list (lines 626-632): `frameworks/index.yaml, templates/session.md, templates/category-synthesis.md, templates/brand-foundation.md, templates/questions-index.yaml, templates/question-detail.md, templates/framework-detail.md, config/preferences.yaml` — exactly 8 entries. No `templates/question-ledger.yaml` in the list. PASS.

**Check 6 — Step 5 final paragraph workshop skills**

Lines 637-640: "Next step: no further setup is required — the discovery orchestrator (`discovery`) can load the registry and dispatch the unified `discovery-framework` SKILL to run a session against any framework in the registry."

Skills named: `discovery` and `discovery-framework`. No category-SKILL names (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) appear. PASS.

**S3 verdict: PASS — all six consistency checks pass**

---

## Phase P — Pattern-Parity

### P1 — Pure-substitution character of the edits

**category-retrospective/SKILL.md:** Read git diff (confirmed via file read). The deletion of Context Loading step 8 (question-ledger read, ~5 lines) and the step 9 → step 8 renumbering are paragraph-level deletions. The Boundaries paragraph deletion of the question-ledger sentence and skip-log parenthetical clause is surgical. The surrounding paragraph about the framework registry being a non-mutation target reads naturally after deletions. No new H2/H3 headings added or removed. No body reorderings. PASS.

**synthesise-foundation/SKILL.md:** Three `question-ledger` references deleted (lines 179, 191, 199). Each was a sentence or clause deletion. No structural reshapes; no heading changes. The Next steps paragraph at line 179 now reads as a standalone downstream-readiness-signals paragraph without question-ledger references. Boundaries paragraph at line 191 now reads "The question corpus is read-only." (or equivalent; the "question ledger and" clause dropped). PASS.

**init/SKILL.md:** The File-5-of-9 block deletion is a large deletion (H3 heading + intro paragraph + fenced YAML block + `---` separator). The renumbering of File headings 1-4 from `of 9` to `of 8` and Files 6-9 renumbered to Files 5-8 produces multiple moderate insertions. The diff reads as "delete File 5 block + renumber surviving file headings + drop question-ledger from three coordinated lists" rather than as a wholesale rewrite. No new H2/H3 headings added. The File 5 of 9 H3 deletion removes one heading from the file. This is within the prescribed scope. PASS.

**session.md:** Clause deletion at line 19 (now ends "flag it here."). YAML block deletion of `skipped-frameworks: []` plus four-line comment block. Minimal deletion, no structural reshapes. PASS.

**preferences.yaml:** Four-comment-line block deletion. No structural reshape. PASS.

**P1 verdict: PASS**

### P2 — Symmetric edits between surfaces

**Pair 1 — init File 2 of 8 inline write (lines 179-237) ↔ `.context/discovery/templates/session.md`**

Init File 2 of 8 inline write, line 204: "When confidence in an answer is low, flag it here."

Standalone `session.md`, line 19: "When confidence in an answer is low, flag it here."

Both identical. PASS.

Init File 2 of 8 inline write YAML block (lines 208-236): `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers` fields present. No `skipped-frameworks` field. Content between four-backtick fence and standalone session.md is byte-identical. PASS.

**Pair 2 — init File 8 of 8 inline write (lines 490-519) ↔ `.context/discovery/config/preferences.yaml`**

Init File 8 of 8 inline write (lines 494-518): ends with `prompt-for-session-notes-at-close` block. No `auto-open-question-ledger-on-session-start` block.

Standalone `preferences.yaml` (lines 1-24): ends with `prompt-for-session-notes-at-close` block. No `auto-open-question-ledger-on-session-start` block.

Both surfaces identical. PASS.

**P2 verdict: PASS — both pair-symmetry surfaces confirmed byte-identical after sweep**

---

## Phase Sw — Sweep Verification

### Sw1 — Pre-sweep grep against the inventory baseline (re-run)

All four greps run independently. The greps scope to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, and `.context/discovery/config/` — except `multi-framework` which scopes only to `.frameworks/discovery/`.

**Grep 1 — `question-ledger`**

Command: `cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/`

Output (verbatim):

```
.frameworks/discovery/routes/discovery-identity/SKILL.md:7. Optionally, `.context/discovery/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, retrospective-notes prompting, question-ledger surfacing) for the rest of the session. Absence of the file is not an error; all preferences have documented defaults.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Confirm the subject id loaded in Context Loading. If the path `.context/discovery/subjects/{subject-id}/` already exists, summarise what is present: which identity-category sessions have completed (by reading the filenames under `sessions/`), any open entries in `.context/discovery/subjects/{subject-id}/question-ledger.yaml`, and any prior notes the user has left. For each of the four identity frameworks, probe whether a session artefact already exists under the subject and, if so, surface Element 1's re-entry options so the user can choose between continuing, starting a fresh version, or switching.
.frameworks/discovery/routes/discovery-identity/SKILL.md:At natural break points — every five or so questions, or when the user's energy signals a lull — surface the current coverage state. Name which lenses have been touched, which remain, and ask whether to extend into a gap, defer a gap to the question ledger, or close the framework. If the user flags the framework as complete (explicitly by saying so, or implicitly by offering nothing further on any open lens), move to the next framework in the sequence. If the user declines a framework mid-sequence, invoke Element 2's skip-with-reason flow before moving on. If coverage gaps remain at close and the user chooses to defer rather than extend, append a question-ledger entry under `.context/discovery/subjects/{subject-id}/question-ledger.yaml` so the gap survives into a future session.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-audience/SKILL.md:7. Optionally, `.context/discovery/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, retrospective-notes prompting, question-ledger surfacing) for the rest of the session. Absence of the file is not an error; all preferences have documented defaults.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Confirm the subject id loaded in Context Loading. If the path `.context/discovery/subjects/{subject-id}/` already exists, summarise what is present: which audience-category sessions have completed (by reading the filenames under `sessions/`), any open entries in `.context/discovery/subjects/{subject-id}/question-ledger.yaml`, and any prior notes the user has left. For each of the three audience frameworks, probe whether a session artefact already exists under the subject and, if so, surface Element 1's re-entry options so the user can choose between continuing, starting a fresh version, or switching.
.frameworks/discovery/routes/discovery-audience/SKILL.md:At natural break points — every five or so questions, or when the user's energy signals a lull — surface the current coverage state. Name which lenses have been touched, which remain, and ask whether to extend into a gap, defer a gap to the question ledger, or close the framework. If the user flags the framework as complete (explicitly by saying so, or implicitly by offering nothing further on any open lens), move to the next framework in the sequence. If the user declines a framework mid-sequence, invoke Element 2's skip-with-reason flow before moving on. If coverage gaps remain at close and the user chooses to defer rather than extend, append a question-ledger entry under `.context/discovery/subjects/{subject-id}/question-ledger.yaml` so the gap survives into a future session.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:7. Optionally, `.context/discovery/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, retrospective-notes prompting, question-ledger surfacing) for the rest of the session. Absence of the file is not an error; all preferences have documented defaults.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Confirm the subject id loaded in Context Loading. If the path `.context/discovery/subjects/{subject-id}/` already exists, summarise what is present: which messaging-category sessions have completed (by reading the filenames under `sessions/`), any open entries in `.context/discovery/subjects/{subject-id}/question-ledger.yaml`, and any prior notes the user has left. For each of the three messaging frameworks, probe whether a session artefact already exists under the subject and, if so, surface Element 1's re-entry options so the user can choose between continuing, starting a fresh version, or switching.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:At natural break points — every five or so questions, or when the user's energy signals a lull — surface the current coverage state. Name which lenses have been touched, which remain, and ask whether to extend into a gap, defer a gap to the question ledger, or close the framework. If the user flags the framework as complete (explicitly by saying so, or implicitly by offering nothing further on any open lens), move to the next framework in the sequence. If the user declines a framework mid-sequence, invoke Element 2's skip-with-reason flow before moving on. If coverage gaps remain at close and the user chooses to defer rather than extend, append a question-ledger entry under `.context/discovery/subjects/{subject-id}/question-ledger.yaml` so the gap survives into a future session.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:7. Optionally, `.context/discovery/config/preferences.yaml` if the file is present. Honour facilitator preferences (tone, retrospective-notes prompting, question-ledger surfacing) for the rest of the session. Absence of the file is not an error; all preferences have documented defaults.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Confirm the subject id loaded in Context Loading. If the path `.context/discovery/subjects/{subject-id}/` already exists, summarise what is present: which positioning-category sessions have completed (by reading the filenames under `sessions/`), any open entries in `.context/discovery/subjects/{subject-id}/question-ledger.yaml`, and any prior notes the user has left. For each of the three positioning frameworks, probe whether a session artefact already exists under the subject and, if so, surface Element 1's re-entry options so the user can choose between continuing, starting a fresh version, or switching.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:At natural break points — every five or so questions, or when the user's energy signals a lull — surface the current coverage state. Name which lenses have been touched, which remain, and ask whether to extend into a gap, defer a gap to the question ledger, or close the framework. If the user flags the framework as complete (explicitly by saying so, or implicitly by offering nothing further on any open lens), move to the next framework in the sequence. If the user declines a framework mid-sequence, invoke Element 2's skip-with-reason flow before moving on. If coverage gaps remain at close and the user chooses to defer rather than extend, append a question-ledger entry under `.context/discovery/subjects/{subject-id}/question-ledger.yaml` so the gap survives into a future session.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
```

All hits are in `.frameworks/discovery/routes/discovery-{identity,audience,messaging,positioning}/SKILL.md`. Zero hits outside those four directories. PASS.

**Grep 2 — `skip-log`**

Command: `cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/`

Output (verbatim):

```
.frameworks/discovery/routes/discovery-messaging/SKILL.md:The skill reads widely from the discovery context tree but writes narrowly — only session artefacts under the active subject and skip-log entries on the framework registry. Question weights, framework definitions, and the question corpus itself are read-only from the session's perspective; those are the retrospective and review-questions routes' concerns, not this route's.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Append a skip-log entry to the framework's registry entry in `.context/discovery/frameworks/index.yaml`. The shape of the entry, placed under the framework's entry in the `frameworks:` array:
.frameworks/discovery/routes/discovery-messaging/SKILL.md:skip-log:
.frameworks/discovery/routes/discovery-messaging/SKILL.md:The `session-phase` field captures whether the skip happened before any questions were deployed for the framework (pre-session; happens when the user adjusts the sequence at Phase 2's gate) or after some questions had been deployed and the user decided to stop partway through (mid-session; happens inside Phase 3's loop). If the framework entry does not already carry a `skip-log` key, create the key with a single-entry array; otherwise append to the existing array.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Skip-log updates to `.context/discovery/frameworks/index.yaml` (Element 2's pre-session or mid-session skips) are committed *together with* the sibling artefacts written in the same session, not as a separate commit. The skip-log entry is logically part of the session's record and a reviewer reading the session commits should see the skip in the same changeset as the artefacts that explain it. When a session covered three frameworks and skipped a fourth, the four commits are: three artefact commits (one per covered framework) and the skip-log change folded into one of those three commits (typically the first, as a co-occurring co-authored note in the commit body) rather than as a separate orphan commit. A session that *only* skipped a framework and wrote no artefacts has no Phase 4 close because Phase 4 is the artefact-close phase — the skip is recorded in the registry and committed as part of the next sibling artefact's commit if one exists, or committed alone with a `pre-session skip log: {framework-id} for {subject-id}` subject line if the entire session was a pre-session skip.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:The route commits its own writes per Element 5's commit discipline. Each framework artefact gets its own commit; skip-log changes are folded into the sibling artefact's commit rather than orphaned. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`) to mirror the route's narrow write-scope. The commit step is part of the route's responsibility, not a downstream user task.
.frameworks/discovery/routes/discovery-audience/SKILL.md:The skill reads widely from the discovery context tree but writes narrowly — only session artefacts under the active subject and skip-log entries on the framework registry. Question weights, framework definitions, and the question corpus itself are read-only from the session's perspective; those are the retrospective and review-questions routes' concerns, not this route's.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Append a skip-log entry to the framework's registry entry in `.context/discovery/frameworks/index.yaml`. The shape of the entry, placed under the framework's entry in the `frameworks:` array:
.frameworks/discovery/routes/discovery-audience/SKILL.md:skip-log:
.frameworks/discovery/routes/discovery-audience/SKILL.md:The `session-phase` field captures whether the skip happened before any questions were deployed for the framework (pre-session; happens when the user adjusts the sequence at Phase 2's gate) or after some questions had been deployed and the user decided to stop partway through (mid-session; happens inside Phase 3's loop). If the framework entry does not already carry a `skip-log` key, create the key with a single-entry array; otherwise append to the existing array.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Skip-log updates to `.context/discovery/frameworks/index.yaml` (Element 2's pre-session or mid-session skips) are committed *together with* the sibling artefacts written in the same session, not as a separate commit. The skip-log entry is logically part of the session's record and a reviewer reading the session commits should see the skip in the same changeset as the artefacts that explain it. When a session covered three frameworks and skipped a fourth, the four commits are: three artefact commits (one per covered framework) and the skip-log change folded into one of those three commits (typically the first, as a co-occurring co-authored note in the commit body) rather than as a separate orphan commit. A session that *only* skipped a framework and wrote no artefacts has no Phase 4 close because Phase 4 is the artefact-close phase — the skip is recorded in the registry and committed as part of the next sibling artefact's commit if one exists, or committed alone with a `pre-session skip log: {framework-id} for {subject-id}` subject line if the entire session was a pre-session skip.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective.
.frameworks/discovery/routes/discovery-audience/SKILL.md:The route commits its own writes per Element 5's commit discipline. Each framework artefact gets its own commit; skip-log changes are folded into the sibling artefact's commit rather than orphaned. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`) to mirror the route's narrow write-scope. The commit step is part of the route's responsibility, not a downstream user task.
.frameworks/discovery/routes/discovery-identity/SKILL.md:The skill reads widely from the discovery context tree but writes narrowly — only session artefacts under the active subject and skip-log entries on the framework registry. Question weights, framework definitions, and the question corpus itself are read-only from the session's perspective; those are the retrospective and review-questions routes' concerns, not this route's.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Append a skip-log entry to the framework's registry entry in `.context/discovery/frameworks/index.yaml`. The shape of the entry, placed under the framework's entry in the `frameworks:` array:
.frameworks/discovery/routes/discovery-identity/SKILL.md:skip-log:
.frameworks/discovery/routes/discovery-identity/SKILL.md:The `session-phase` field captures whether the skip happened before any questions were deployed for the framework (pre-session; happens when the user adjusts the sequence at Phase 2's gate) or after some questions had been deployed and the user decided to stop partway through (mid-session; happens inside Phase 3's loop). If the framework entry does not already carry a `skip-log` key, create the key with a single-entry array; otherwise append to the existing array.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Skip-log updates to `.context/discovery/frameworks/index.yaml` (Element 2's pre-session or mid-session skips) are committed *together with* the sibling artefacts written in the same session, not as a separate commit. The skip-log entry is logically part of the session's record and a reviewer reading the session commits should see the skip in the same changeset as the artefacts that explain it. When a session covered three frameworks and skipped a fourth, the four commits are: three artefact commits (one per covered framework) and the skip-log change folded into one of those three commits (typically the first, as a co-occurring co-authored note in the commit body) rather than as a separate orphan commit. A session that *only* skipped a framework and wrote no artefacts has no Phase 4 close because Phase 4 is the artefact-close phase — the skip is recorded in the registry and committed as part of the next sibling artefact's commit if one exists, or committed alone with a `pre-session skip log: {framework-id} for {subject-id}` subject line if the entire session was a pre-session skip.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective.
.frameworks/discovery/routes/discovery-identity/SKILL.md:The route commits its own writes per Element 5's commit discipline. Each framework artefact gets its own commit; skip-log changes are folded into the sibling artefact's commit rather than orphaned. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`) to mirror the route's narrow write-scope. The commit step is part of the route's responsibility, not a downstream user task.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:The skill reads widely from the discovery context tree but writes narrowly — only session artefacts under the active subject and skip-log entries on the framework registry. Question weights, framework definitions, and the question corpus itself are read-only from the session's perspective; those are the retrospective and review-questions routes' concerns, not this route's.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Append a skip-log entry to the framework's registry entry in `.context/discovery/frameworks/index.yaml`. The shape of the entry, placed under the framework's entry in the `frameworks:` array:
.frameworks/discovery/routes/discovery-positioning/SKILL.md:skip-log:
.frameworks/discovery/routes/discovery-positioning/SKILL.md:The `session-phase` field captures whether the skip happened before any questions were deployed for the framework (pre-session; happens when the user adjusts the sequence at Phase 2's gate) or after some questions had been deployed and the user decided to stop partway through (mid-session; happens inside Phase 3's loop). If the framework entry does not already carry a `skip-log` key, create the key with a single-entry array; otherwise append to the existing array.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Every artefact this route writes is committed before the Phase 4 close gate fires. The commit step is a required part of Phase 4, not a downstream user task — leaving artefacts uncommitted in the working tree exposes them to `git restore`, accidental amendment into an unrelated commit, or quiet loss when the user moves to another branch. The route's write-scope discipline (sessions and question-ledger entries under `.context/discovery/subjects/{subject-id}/`; skip-log entries under `.context/discovery/frameworks/index.yaml`) is matched by a corresponding commit discipline.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Skip-log updates to `.context/discovery/frameworks/index.yaml` (Element 2's pre-session or mid-session skips) are committed *together with* the sibling artefacts written in the same session, not as a separate commit. The skip-log entry is logically part of the session's record and a reviewer reading the session commits should see the skip in the same changeset as the artefacts that explain it. When a session covered three frameworks and skipped a fourth, the four commits are: three artefact commits (one per covered framework) and the skip-log change folded into one of those three commits (typically the first, as a co-occurring co-authored note in the commit body) rather than as a separate orphan commit. A session that *only* skipped a framework and wrote no artefacts has no Phase 4 close because Phase 4 is the artefact-close phase — the skip is recorded in the registry and committed as part of the next sibling artefact's commit if one exists, or committed alone with a `pre-session skip log: {framework-id} for {subject-id}` subject line if the entire session was a pre-session skip.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:The route commits its own writes per Element 5's commit discipline. Each framework artefact gets its own commit; skip-log changes are folded into the sibling artefact's commit rather than orphaned. Staging is scoped narrowly (per-file `git add`, never `git add .` or `-A`) to mirror the route's narrow write-scope. The commit step is part of the route's responsibility, not a downstream user task.
```

All hits are in `.frameworks/discovery/routes/discovery-{messaging,audience,identity,positioning}/SKILL.md`. Zero hits outside those four directories. PASS.

**Grep 3 — `skipped-frameworks`**

Command: `cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/`

Output (verbatim):

```
.frameworks/discovery/routes/discovery-audience/SKILL.md:Synthesise the session into the artefact format specified in Element 4. Write the prose reasoning trail as flowing paragraphs — not bullet lists — covering what was asked, what surfaced, where depth emerged, and where friction appeared. Populate the YAML appendix with `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`. Ask the user for quick retrospective notes before sealing the file: "Anything you want to capture before closing — a tension you noticed, a follow-up you want to carry forward, a signal for a future retrospective?"
.frameworks/discovery/routes/discovery-audience/SKILL.md:Also append an entry to the skipped-frameworks appendix array of every artefact that does get written in this session (Element 4). The registry entry is the durable cross-session record; the artefact entry is the per-session record that the retrospective reads alongside the sessions that were completed.
.frameworks/discovery/routes/discovery-audience/SKILL.md:  - `skipped-frameworks` — an array, each entry of shape `{framework-id, reason}`. Used when the session spanned the audience category and one or more frameworks in the sequence were declined via Element 2. For a single-framework session this array is empty.
.frameworks/discovery/routes/discovery-audience/SKILL.md:**Multi-framework sessions produce one artefact file per framework, not a single combined file.** When a single invocation of discovery-audience runs workshops across two or more audience frameworks in the same sitting, the skill writes a separate artefact file for each framework the session actually covered, at its own `{framework-id}-v{n}.md` path. The prose section under each file's H1 documents only that framework's portion of the conversation; the YAML appendix in each file carries only that framework's `questions-deployed` and `lenses-touched`. The `session-retrospective-notes` string may repeat verbatim across the sibling files if the user's closing annotations cover multiple frameworks — the duplication is deliberate because the retrospective route aggregates across artefacts later. When a framework in the invocation is skipped (Element 2), no artefact file is written for that framework; its skip is recorded only in the registry's skip-log and in the `skipped-frameworks` appendix array of the sibling artefacts that were written. The per-framework H2 sub-headings described under "Prose section" above are only for grouping a single framework's prose under its own coverage-map sub-lenses — they are not a mechanism for aggregating multiple frameworks into one file. A future generator replicating this pattern for messaging must preserve the one-file-per-framework rule.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Synthesise the session into the artefact format specified in Element 4. Write the prose reasoning trail as flowing paragraphs — not bullet lists — covering what was asked, what surfaced, where depth emerged, and where friction appeared. Populate the YAML appendix with `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`. Ask the user for quick retrospective notes before sealing the file: "Anything you want to capture before closing — a tension you noticed, a follow-up you want to carry forward, a signal for a future retrospective?"
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Also append an entry to the skipped-frameworks appendix array of every artefact that does get written in this session (Element 4). The registry entry is the durable cross-session record; the artefact entry is the per-session record that the retrospective reads alongside the sessions that were completed.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:  - `skipped-frameworks` — an array, each entry of shape `{framework-id, reason}`. Used when the session spanned the messaging category and one or more frameworks in the sequence were declined via Element 2. For a single-framework session this array is empty.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:**Multi-framework sessions produce one artefact file per framework, not a single combined file.** When a single invocation of discovery-messaging runs workshops across two or more messaging frameworks in the same sitting, the skill writes a separate artefact file for each framework the session actually covered, at its own `{framework-id}-v{n}.md` path. The prose section under each file's H1 documents only that framework's portion of the conversation; the YAML appendix in each file carries only that framework's `questions-deployed` and `lenses-touched`. The `session-retrospective-notes` string may repeat verbatim across the sibling files if the user's closing annotations cover multiple frameworks — the duplication is deliberate because the retrospective route aggregates across artefacts later. When a framework in the invocation is skipped (Element 2), no artefact file is written for that framework; its skip is recorded only in the registry's skip-log and in the `skipped-frameworks` appendix array of the sibling artefacts that were written. The per-framework H2 sub-headings described under "Prose section" above are only for grouping a single framework's prose under its own coverage-map sub-lenses — they are not a mechanism for aggregating multiple frameworks into one file.
.frameworks/discovery/routes/category-retrospective/SKILL.md:The appendix shapes read here mirror `discovery-identity`'s Element 4 (the canonical source for category-session artefact format) and init's File 2 session template; any drift is a finding. The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Synthesise the session into the artefact format specified in Element 4. Write the prose reasoning trail as flowing paragraphs — not bullet lists — covering what was asked, what surfaced, where depth emerged, and where friction appeared. Populate the YAML appendix with `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`. Ask the user for quick retrospective notes before sealing the file: "Anything you want to capture before closing — a tension you noticed, a follow-up you want to carry forward, a signal for a future retrospective?"
.frameworks/discovery/routes/discovery-identity/SKILL.md:Also append an entry to the skipped-frameworks appendix array of every artefact that does get written in this session (Element 4). The registry entry is the durable cross-session record; the artefact entry is the per-session record that the retrospective reads alongside the sessions that were completed.
.frameworks/discovery/routes/discovery-identity/SKILL.md:  - `skipped-frameworks` — an array, each entry of shape `{framework-id, reason}`. Used when the session spanned the identity category and one or more frameworks in the sequence were declined via Element 2. For a single-framework session this array is empty.
.frameworks/discovery/routes/discovery-identity/SKILL.md:**Multi-framework sessions produce one artefact file per framework, not a single combined file.** When a single invocation of discovery-identity runs workshops across two or more identity frameworks in the same sitting, the skill writes a separate artefact file for each framework the session actually covered, at its own `{framework-id}-v{n}.md` path. The prose section under each file's H1 documents only that framework's portion of the conversation; the YAML appendix in each file carries only that framework's `questions-deployed` and `lenses-touched`. The `session-retrospective-notes` string may repeat verbatim across the sibling files if the user's closing annotations cover multiple frameworks — the duplication is deliberate because the retrospective route aggregates across artefacts later. When a framework in the invocation is skipped (Element 2), no artefact file is written for that framework; its skip is recorded only in the registry's skip-log and in the `skipped-frameworks` appendix array of the sibling artefacts that were written. The per-framework H2 sub-headings described under "Prose section" above are only for grouping a single framework's prose under its own coverage-map sub-lenses — they are not a mechanism for aggregating multiple frameworks into one file. A future generator replicating this pattern for positioning, audience, or messaging must preserve the one-file-per-framework rule.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Synthesise the session into the artefact format specified in Element 4. Write the prose reasoning trail as flowing paragraphs — not bullet lists — covering what was asked, what surfaced, where depth emerged, and where friction appeared. Populate the YAML appendix with `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`. Ask the user for quick retrospective notes before sealing the file: "Anything you want to capture before closing — a tension you noticed, a follow-up you want to carry forward, a signal for a future retrospective?"
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Also append an entry to the skipped-frameworks appendix array of every artefact that does get written in this session (Element 4). The registry entry is the durable cross-session record; the artefact entry is the per-session record that the retrospective reads alongside the sessions that were completed.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:  - `skipped-frameworks` — an array, each entry of shape `{framework-id, reason}`. Used when the session spanned the positioning category and one or more frameworks in the sequence were declined via Element 2. For a single-framework session this array is empty.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:**Multi-framework sessions produce one artefact file per framework, not a single combined file.** When a single invocation of discovery-positioning runs workshops across two or more positioning frameworks in the same sitting, the skill writes a separate artefact file for each framework the session actually covered, at its own `{framework-id}-v{n}.md` path. The prose section under each file's H1 documents only that framework's portion of the conversation; the YAML appendix in each file carries only that framework's `questions-deployed` and `lenses-touched`. The `session-retrospective-notes` string may repeat verbatim across the sibling files if the user's closing annotations cover multiple frameworks — the duplication is deliberate because the retrospective route aggregates across artefacts later. When a framework in the invocation is skipped (Element 2), no artefact file is written for that framework; its skip is recorded only in the registry's skip-log and in the `skipped-frameworks` appendix array of the sibling artefacts that were written. The per-framework H2 sub-headings described under "Prose section" above are only for grouping a single framework's prose under its own coverage-map sub-lenses — they are not a mechanism for aggregating multiple frameworks into one file. A future generator replicating this pattern for audience or messaging must preserve the one-file-per-framework rule.
```

**Assessment for `skipped-frameworks` grep:**

Hits in the four category-SKILL directories: confirmed across all four (`discovery-{audience,messaging,identity,positioning}/SKILL.md`). These are the documented residual for Phase 5 df2-5-2 deletion.

**One additional hit outside the four directories:**

`.frameworks/discovery/routes/category-retrospective/SKILL.md`: "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`."

This hit is at `category-retrospective/SKILL.md` line 151 — a surviving route outside the four to-be-deleted directories. The generator surfaced this as Deviation 2. Per the catalogue's declared rewrite semantics: "in-scope rewrites are limited to two surfaces" (session.md and init/SKILL.md). The catalogue explicitly bounds the rewrite surface for `skipped-frameworks` to those two surfaces; this hit is outside both named surfaces.

**Evaluator adjudication:** This hit is an inventory capture gap — the frozen inventory recorded `skipped-frameworks: 0 hits` for `category-retrospective/SKILL.md` but the hit was present pre-sweep. The catalogue's rewrite semantics deliberately excluded this hit from the in-scope surface (the semantics are explicit: "limited to two surfaces"). The generator surfaced the hit as Deviation 2 and correctly left it unchanged per the catalogue's semantics. The hit is a key-name reference in a field-enumeration list documenting what keys the retrospective reads from artefacts — it is not a documentation surface for `skipped-frameworks` as a write-target feature. As a key-name in a "the parser reads these five keys" sentence, it remains accurate even after v2 because historical artefacts retain the field and the retrospective parser does encounter it.

This is a **documented residual outside the four directories with a valid catalogue-semantics rationale**. It is flagged as a Low observation (not a remediation-required finding) because: (1) the catalogue explicitly declared this hit out of the rewrite scope; (2) the generator surfaced it as a deviation; (3) the prose remains accurate as a parser-reads description. The phase-review audience may decide whether a future cleanup task should address it.

**Grep 4 — `multi-framework`**

Command: `cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/`

Output (verbatim):

```
.frameworks/discovery/routes/discovery-messaging/SKILL.md:Write the artefact(s) to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision (continue appends to the existing file; fresh opens v{n+1}). When the session covered multiple frameworks, write one artefact file per framework — see Element 4's multi-framework clause.
.frameworks/discovery/routes/discovery-messaging/SKILL.md:The commit shape follows the per-framework artefact rule: *one commit per framework artefact written*, not one commit per session-invocation. A single-framework session produces one commit. A multi-framework session that covered three frameworks produces three commits, each scoped to that framework's artefact path. The reason is consistency with the per-framework artefact rule itself — Element 4 forbids combining multi-framework session content into a single file precisely so the retrospective can read them independently; combining them into a single commit would re-create the entanglement at the git-history layer. Per-framework commits also let future reviewers revert a single framework's session without disturbing siblings.
.frameworks/discovery/routes/discovery-audience/SKILL.md:Write the artefact(s) to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision (continue appends to the existing file; fresh opens v{n+1}). When the session covered multiple frameworks, write one artefact file per framework — see Element 4's multi-framework clause.
.frameworks/discovery/routes/discovery-audience/SKILL.md:The commit shape follows the per-framework artefact rule: *one commit per framework artefact written*, not one commit per session-invocation. A single-framework session produces one commit. A multi-framework session that covered three frameworks produces three commits, each scoped to that framework's artefact path. The reason is consistency with the per-framework artefact rule itself — Element 4 forbids combining multi-framework session content into a single file precisely so the retrospective can read them independently; combining them into a single commit would re-create the entanglement at the git-history layer. Per-framework commits also let future reviewers revert a single framework's session without disturbing siblings.
.frameworks/discovery/routes/discovery-identity/SKILL.md:Write the artefact(s) to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision (continue appends to the existing file; fresh opens v{n+1}). When the session covered multiple frameworks, write one artefact file per framework — see Element 4's multi-framework clause.
.frameworks/discovery/routes/discovery-identity/SKILL.md:The commit shape follows the per-framework artefact rule: *one commit per framework artefact written*, not one commit per session-invocation. A single-framework session produces one commit. A multi-framework session that covered four frameworks produces four commits, each scoped to that framework's artefact path. The reason is consistency with the per-framework artefact rule itself — Element 4 forbids combining multi-framework session content into a single file precisely so the retrospective can read them independently; combining them into a single commit would re-create the entanglement at the git-history layer. Per-framework commits also let future reviewers revert a single framework's session without disturbing siblings.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:Write the artefact(s) to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, choosing `{n}` per Element 1's re-entry routing decision (continue appends to the existing file; fresh opens v{n+1}). When the session covered multiple frameworks, write one artefact file per framework — see Element 4's multi-framework clause.
.frameworks/discovery/routes/discovery-positioning/SKILL.md:The commit shape follows the per-framework artefact rule: *one commit per framework artefact written*, not one commit per session-invocation. A single-framework session produces one commit. A multi-framework session that covered three frameworks produces three commits, each scoped to that framework's artefact path. The reason is consistency with the per-framework artefact rule itself — Element 4 forbids combining multi-framework session content into a single file precisely so the retrospective can read them independently; combining them into a single commit would re-create the entanglement at the git-history layer. Per-framework commits also let future reviewers revert a single framework's session without disturbing siblings.
```

All hits are in `.frameworks/discovery/routes/discovery-{messaging,audience,identity,positioning}/SKILL.md`. Zero hits outside those four directories. PASS.

### Sw2 — Post-sweep zero-hit grep (re-run)

Second independent run of all four greps. Output is identical to Sw1. Working-tree state did not shift between Sw1 and Sw2 runs. PASS.

### Sw3 — Namespaced-form count parity check

`Sw3: N/A — sweep is paragraph-level deletion, no namespaced-form substitution surface.`

The one partial substitution that does land is Edit 11 in `init-coordinated-edits.md`: the four category-SKILL names in init's Step 5 success report are replaced with `discovery` and `discovery-framework`. Verified at lines 637-640: "the discovery orchestrator (`discovery`) can load the registry and dispatch the unified `discovery-framework` SKILL to run a session against any framework in the registry." The two surviving SKILL names appear; no category-SKILL names appear. PASS.

### Sw4 — Confounder verification

Generator's "Confounder resolutions" section documents the following:

| File | question-ledger | skip-log | skipped-frameworks | multi-framework | Rationale |
|------|----------------|----------|--------------------|-----------------|-----------|
| `.frameworks/discovery/routes/discovery-identity/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-positioning/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-audience/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-messaging/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |

The Sw1/Sw2 grep outputs confirm all four category-SKILL directories carry the documented residual hits. Every hit surfaced by Sw1/Sw2 that lives inside those four directories is named in the generator's confounder section.

One additional confounder surface NOT in the generator's confounder table: `category-retrospective/SKILL.md` line 151 (`skipped-frameworks` key-name reference). The generator surfaced this separately as Deviation 2, not in the Confounder resolutions table. This hit is documented by the generator; the placement in Deviations rather than Confounders is a minor presentation choice, not a missing entry.

**Sw4 verdict: PASS** — all Sw1/Sw2 hits outside the four category-SKILL directories are documented (as Deviation 2); all hits inside the four directories are named in the Confounder resolutions table.

### Sw5 — Out-of-scope exclusion completeness check

**Scope-broadening checks:**

1. The four `rg -F` commands in Sw1/Sw2 do NOT scope to `.context/discovery/subjects/`. CONFIRMED — the commands scope to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, `.context/discovery/config/` only. PASS.

2. The commands do NOT scope to `.context/praxis/specs/`. CONFIRMED. PASS.

3. The commands do NOT scope to `.git/`. CONFIRMED. PASS.

**Excluded-scope completeness verification:**

Command run: `cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .context/discovery/subjects/wp-component-editor/sessions/ | head -5`

Output:

```
.context/discovery/subjects/wp-component-editor/sessions/ikigai-v1.md:skipped-frameworks: []
.context/discovery/subjects/wp-component-editor/sessions/three-word-brief-voice-v1.md:skipped-frameworks: []
.context/discovery/subjects/wp-component-editor/sessions/archetypes-v1.md:skipped-frameworks: []
.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md:skipped-frameworks: []
.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v1.md:skipped-frameworks: []
```

Hits are inside `sessions/` — existing v1 session artefacts carrying `skipped-frameworks: []` in their YAML appendices. These are the historical record the project plan deliberately preserved. Not findings. PASS.

**Sw5 verdict: PASS**

### Phase Sw Verdict

All sub-checks:
- Sw1: PASS — all hits exclusively in four category-SKILL directories (plus one documented `skipped-frameworks` deviation in category-retrospective, adjudicated as catalogue-bounded residual)
- Sw2: PASS — identical to Sw1; working-tree state stable
- Sw3: N/A by design — documented
- Sw4: PASS — all confounders documented
- Sw5: PASS — no scope broadening; excluded-scope residuals are expected historical record

**Phase Sw overall verdict: PASS**

---

## Phase Q — Qualitative Review

### Q1 — Surviving prose reads naturally after paragraph-level deletions

**`category-retrospective/SKILL.md` Boundaries paragraph (line 238 area):**

Read lines 238-256. The Boundaries section reads coherently. The paragraph at line 256 ("Every other file in `.context/discovery/` is read-only from the retrospective's perspective. Session artefacts under `.context/discovery/subjects/{subject-id}/sessions/` are immutable records...") is a complete, self-contained paragraph. No orphaned connector from the question-ledger or skip-log deletions is visible. PASS.

**`synthesise-foundation/SKILL.md` Next steps paragraph (line 179):**

Line 179: "Next steps surfaces downstream readiness signals. Name which downstream frameworks are ready to consume this foundation (design system, frontend, messaging architecture) and what each would need to proceed. If any foundation section is thin because a synthesis was thin, note the area where additional discovery would strengthen the foundation."

Reads as a coherent standalone paragraph about downstream readiness signals. No question-ledger reference. No orphaned connector. PASS.

**`init/SKILL.md` Lifecycle Role paragraph (line 10):**

Line 10: "...so the workshop skills (`discovery` and `discovery-framework`) have somewhere to read from and write to."

The parenthetical sits naturally where the longer category-SKILL list used to be. PASS.

**`init/SKILL.md` Step 5 final paragraph (Edit 11):**

Lines 637-640: "Next step: no further setup is required — the discovery orchestrator (`discovery`) can load the registry and dispatch the unified `discovery-framework` SKILL to run a session against any framework in the registry."

Prose scans naturally. No awkward residual. PASS.

**Q1 verdict: PASS**

### Q2 — Cross-references remain consistent

No cross-references between the five edited files that would break after both ends were edited. The synthesise-foundation Boundaries paragraph references the question corpus but not the question ledger. The category-retrospective Boundaries paragraph references the framework registry but not the question ledger. No anticipated cross-reference drift found. PASS.

### Q3 — Code-fence integrity (init SKILL specifically)

Command run: `cd /data/projects/wp-component-editor/ && rg -c '^```' .frameworks/discovery/routes/init/SKILL.md`

Output: `24`

Count is 24 — even (every opening fence has a closing fence). PASS.

The File 2 of 8 inline write uses a four-backtick outer fence to scope a nested triple-backtick YAML block. Read lines 179-237 confirms the four-backtick fence (` ```` `) opens at line 185 and closes at line 237. Balanced. PASS.

**Phase Q verdict: PASS**

---

## Phase Po — Skipped

**What the deliverable is and its path:** A sweep over six surviving SKILL/template/config files under `.frameworks/discovery/` and `.context/discovery/templates/` + `.context/discovery/config/`, plus the deletion of one tracked template file (`.context/discovery/templates/question-ledger.yaml`). The deliverable is in-repo framework infrastructure, not a portable scaffold other projects copy.

**Why project-bound is the correct framing:** The discovery framework tree lives in this project's repo as the canonical home for the framework's authoring. Other projects copy the framework via the init route's seed mechanism; the sweep edits the canonical authoring surface, not the seeded copy.

**What the standard grep would surface and why not findings:** A portability grep against the swept files would surface project-bound filepath references (e.g., `.context/discovery/subjects/wp-component-editor/` in surviving prose, references to `.frameworks/discovery/routes/`). These are correct for the surface being authored; they are not portability findings because the surface IS this project's authoring surface.

**Why running anyway would be worse than skipping:** Running Phase Po would surface known-non-findings; the surface would have to be filtered per known-correct project-bound paths, consuming evaluator budget on confirmed-correct surface.

**Exemption claim from `three-layered-portability-discipline`:** The three-layered-portability-discipline lesson (weight 3) governs project-portable deliverables — this is not one of those. The exemption is per the codification in `evaluator/prompt-markdown-only.md` and `evaluator/sweep-verification.md`; this evaluation cites the nine-consecutive-recurrence codification rather than re-deriving the rationale.

---

## Summary of Findings

### Observations (not requiring remediation)

**Observation 1 — `skipped-frameworks` key-name reference in `category-retrospective/SKILL.md` line 151 (Low)**

`category-retrospective/SKILL.md` line 151 contains: "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`."

This hit is outside the four to-be-deleted category-SKILL directories. The frozen inventory recorded `skipped-frameworks: 0 hits` for this file — an inventory capture gap. The catalogue's rewrite semantics for `skipped-frameworks` explicitly state "in-scope rewrites are limited to two surfaces" (session.md and init/SKILL.md); this hit is outside those two named surfaces. The generator surfaced this as Deviation 2, assessed it as outside the prescribed rewrite scope, and left it unchanged. The evaluator concurs: the hit is a key-name reference in a field-enumeration sentence documenting what keys the parser reads from historical artefacts. The prose remains accurate because historical session artefacts carry `skipped-frameworks: []` and the retrospective encounters the key when reading them. This is not a remediation-required finding; it is a documented residual outside the catalogue's prescribed scope. A future retrospective-cleanup task may address it once the v2 artefact schema is finalised.

**Observation 2 — `discovery-identity` reference in init File 2 inline write (Low, expected)**

`init/SKILL.md` line 213 contains `discovery-identity` inside the session.md template's YAML comment block: "contract in `.frameworks/discovery/routes/discovery-identity/SKILL.md` and the spec.md Data Models section." This is a schema attribution cross-reference embedded in a comment, not one of the Edit 1 or Edit 11 targets. The `init-coordinated-edits.md` explicitly scopes in-init edits to the Lifecycle Role parenthetical (Edit 1) and the Step 5 final paragraph (Edit 11) only. This hit is outside both named edit scopes and is correctly left in place.

No findings requiring remediation.

---

## Mechanical Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All phases pass:
- Phase S (S1, S2, S3): PASS
- Phase P (P1, P2): PASS
- Phase Sw (Sw1–Sw5): PASS — Sw3 N/A by design
- Phase Q (Q1, Q2, Q3): PASS
- Phase Po: Skipped with documented five-element rationale

Two low-severity observations documented (both confirmed as expected, non-remediation-required residuals). No findings requiring generator remediation.
