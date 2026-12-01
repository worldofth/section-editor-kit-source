## Session 7 - 2026-06-04T15:45:00Z

### Task: df2-4-1 - Sweep-delete dangling concept references across surviving routes and templates
**Status**: passed
**Complexity**: 2hr

### Summary

The generator successfully applied a mechanical sweep removing four dangling concept tokens — `question-ledger`, `skip-log`, `skipped-frameworks`, and `multi-framework` — from six surviving discovery framework files plus deletion of the `question-ledger.yaml` template file. The sweep reflected a v1→v2 architecture transition: the question-ledger surface (replaced by session-artefact prose notes), the skip-log field (tolerated by parser but no longer documented), the skipped-frameworks session-appendix shape (v2 sessions are single-framework by orchestrator construction), and the multi-framework session archetype (deleted wholesale in v2).

The evaluator completed Phase S (Structural Verification), Phase P (Pattern-Parity), Phase Sw (Sweep Verification), and Phase Q (Qualitative Review), all returning PASS verdicts. The evaluator deliberately skipped Phase Po (Portability) with a five-element documented rationale: the sweep targets project-bound discovery framework infrastructure, not portable scaffolding other projects copy. Two low-severity observations were documented (both expected, non-remediation-required residuals). No findings requiring generator remediation surfaced.

### Changes

The sweep touched seven files total: six in-place edits plus one file deletion via `git rm`.

**Edited files:**

1. `.frameworks/discovery/routes/category-retrospective/SKILL.md` — Deleted Context Loading step 8 (question-ledger read); deleted question-ledger sentence and skip-log parenthetical from Boundaries paragraph. Pre-sweep: 2 question-ledger, 1 skip-log. Post-sweep: all four tokens zero.

2. `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — Deleted three question-ledger references (lines 179, 191, 199) as sentence or clause deletions. Inventory gap noted: frozen inventory recorded 1 hit but actual pre-sweep count was 3. Post-sweep: all four tokens zero.

3. `.frameworks/discovery/routes/review-questions/SKILL.md` — No edits required; zero pre-sweep hits confirmed.

4. `.frameworks/discovery/routes/init/SKILL.md` — Eleven coordinated edits including File-5-of-9 block deletion, renumbering Files 1-4 from "of 9" to "of 8" and Files 6-9 renumbered to Files 5-8, four heading-count updates, Step 3/4b/4c/Step 5 count-arithmetic consistency, category-SKILL name replacement (Lifecycle Role and Step 5 final paragraph), preferences-block deletion, and session-template inline edits. Post-sweep: all four tokens zero.

5. `.context/discovery/templates/session.md` — Deleted question-ledger reference clause from Narrative section; deleted skipped-frameworks block (lines 43-47) from YAML appendix. Post-sweep: all four tokens zero.

6. `.context/discovery/config/preferences.yaml` — Deleted four-comment-line auto-open-question-ledger block. Post-sweep: all four tokens zero.

**Deleted file:**

7. `.context/discovery/templates/question-ledger.yaml` — Deleted via `git rm`. File was tracked; deletion staged successfully.

### Sweep verification outcomes

The Phase Sw (Sweep Verification) sub-checks confirmed the following:

**Sw1 & Sw2 — Full-tree post-sweep grep runs (two independent re-runs):**

All four token searches scoped to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, and `.context/discovery/config/` returned identical results across both runs. Post-sweep output:

- **question-ledger:** 16 total hits, all in the four to-be-deleted category-SKILL directories (discovery-identity, discovery-messaging, discovery-audience, discovery-positioning). Zero hits in surviving routes.
- **skip-log:** 36 total hits, all in the four to-be-deleted category-SKILL directories. Zero hits in surviving routes.
- **skipped-frameworks:** 16 hits in the four category directories, plus 1 hit in `category-retrospective/SKILL.md` line 151 (a key-enumeration reference; inventory capture gap; explicitly outside the two prescribed rewrite surfaces per catalogue semantics).
- **multi-framework:** 8 total hits, all in the four to-be-deleted category-SKILL directories. Zero hits in surviving routes.

**Sw3 — Namespaced-form count parity:** N/A by design (sweep is paragraph-level deletion, not substitution). One partial edit verified: the four category-SKILL names in init's Step 5 success report replaced with `discovery` and `discovery-framework`; verified at lines 637-640.

**Sw4 — Confounder verification:** All Sw1/Sw2 hits outside the four category-SKILL directories are documented. Per-directory residual counts: discovery-identity (ql 4, sl 9, sf 4, mf 2), discovery-messaging (4, 9, 4, 2), discovery-audience (4, 9, 4, 2), discovery-positioning (4, 9, 4, 2). Total residual: 16 question-ledger, 36 skip-log, 16 skipped-frameworks, 8 multi-framework.

**Sw5 — Out-of-scope exclusion:** The sweep commands correctly excluded `.context/discovery/subjects/`, `.context/praxis/specs/`, and `.git/`. Excluded-scope completeness verified: spot-check of `skipped-frameworks` in historical sessions confirms expected presence in v1 artefacts (`.context/discovery/subjects/wp-component-editor/sessions/` carries `skipped-frameworks: []` in five sampled files). Not findings.

### Pair-symmetry verification

Two coordinated surfaces underwent symmetric edits:

**Pair 1 — init File 2 of 8 inline write ↔ `.context/discovery/templates/session.md`:**

After question-ledger clause drop and skipped-frameworks block deletion, both surfaces now read identically. Narrative section: "When confidence in an answer is low, flag it here." YAML appendix contains `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers` — no `skipped-frameworks` field in either. Content between init's four-backtick fence and standalone session.md verified byte-identical.

**Pair 2 — init File 8 of 8 inline write ↔ `.context/discovery/config/preferences.yaml`:**

After auto-open-question-ledger block deletion, both surfaces end with the `prompt-for-session-notes-at-close` block as the last entry. The `auto-open-question-ledger-on-session-start` block is absent from both. Content verified byte-identical.

### Init SKILL count-arithmetic consistency

All six consistency checks passed: Step 3 prose count (eight), File-N-of-M headings (exactly 8, all ending `of 8`), Step 4b table row count (10 rows, no question-ledger.yaml), Step 4c parse-check prose (3 named YAML files, no question-ledger), Step 5 success report (wrote 8 scaffold files, no question-ledger), Step 5 final paragraph (workshop skills named as `discovery` and `discovery-framework`, no category-SKILL names).

### Confounder resolutions

The four to-be-deleted category SKILL directories contain residual references deferred to Phase 5 df2-5-2 wholesale directory deletion:

| File | question-ledger | skip-log | skipped-frameworks | multi-framework |
|------|----------------|----------|--------------------|-----------------|
| discovery-identity/SKILL.md | 4 | 9 | 4 | 2 |
| discovery-messaging/SKILL.md | 4 | 9 | 4 | 2 |
| discovery-audience/SKILL.md | 4 | 9 | 4 | 2 |
| discovery-positioning/SKILL.md | 4 | 9 | 4 | 2 |
| **Total** | **16** | **36** | **16** | **8** |

These confounders are not refinements or edge cases — they are the documented scope boundary. The four category SKILLs are explicitly slated for Phase 5 df2-5-2 deletion; their residual token references require no in-Phase-4 remediation because Phase 5 removes the entire directories. Per the Phase 5 task `df2-5-2` dependencies and the prompt's Confounder resolutions section, the residual count and per-directory hit inventory surface to Phase 5 as the documented inheritance surface, not as findings blocking this task's completion.

The additional `skipped-frameworks` hit in `category-retrospective/SKILL.md` line 151 (a key-enumeration reference: "The five hyphenated keys the retrospective consumes from each artefact's appendix are ...") is outside both the four directories and the two prescribed rewrite surfaces. The evaluator adjudicated this as a documented residual with valid catalogue-semantics rationale: the hit is a field-name reference in a parser-reads description, not a documentation surface for the removed feature. Historical session artefacts carry `skipped-frameworks: []` and remain valid; the retrospective encounters the key when reading them. This is an expected observation-level residual, not a remediation finding.

### Deviations

Three deviations surfaced by the generator; all adjudicated by the evaluator as non-remediation issues:

**Deviation 1 — synthesise-foundation: 3 question-ledger hits vs inventory's 1 hit**

Frozen inventory recorded `question-ledger: 1 hit` (line 179 only). At sweep time, rg found 3 hits: line 179 (named), line 191 ("The question ledger and question corpus..."), and line 199 ("...the question corpus, the question ledger, the framework registry"). Lines 191 and 199 were present pre-sweep — inventory capture gap, not file modification. All three swept per catalogue rewrite semantics (sentence/clause deletion). No scope extension required.

**Deviation 2 — category-retrospective: 1 skipped-frameworks hit vs inventory's 0 hits**

Frozen inventory recorded `skipped-frameworks: 0 hits`. At sweep time, rg found 1 hit at Element 1 (line ~151): key-enumeration list documenting keys the retrospective reads. Catalogue semantics explicitly limit in-scope rewrites to two surfaces (session.md, init/SKILL.md); this hit is outside both. Left unchanged per catalogue's non-prescribing scope. Evaluator concurred: the prose documents parser-read keys, not a removed write-surface feature. Adjudicated as documented residual (not a remediation finding).

**Deviation 3 — init "nine inline files" in Copy seed content section header**

Init SKILL contained a second "nine" reference in the "Copy seed content from the framework-layer templates" section header ("After writing the nine inline files above..."). Not named in coordinated-edits.md but a direct consequence of Edit 2 (nine → eight). Updated to "eight" as part of atomic group. No scope extension — same arithmetic consistency that Edit 2 targets.

### Lessons applied

The task's `lessons` array is empty — no lessons prescribed via the array. Lessons are stated explicitly here as not applicable per the enumeration discipline.

- **`lessons` array**: empty (`[]`). No lesson applications to enumerate from prescribed array.

Two lessons were referenced in task-creation as informing prompt design but were not prescribed:

- **`refactors-replace`** (weight 4) — the sweep replaced every in-scope reference rather than retaining alongside no-op, per lesson guidance.
- **`sweep-table-in-handoff`** (weight 3) — the sweep table in the generator handoff structures per-file candidate/decision/reason auditing.

Both informed the work but are noted as context, not prescriptions.

### Validations

No validations array entries — the evaluator's Phase Sw (Sweep Verification) sub-checks 1-5 comprise the load-bearing verification gate. All returned PASS.

### Process notes

The documentation step read prior handoffs to extract sweep facts (files edited, file deleted, per-file hit counts pre/post, sweep table structure, deviations), wrote the session prose integrating generator and evaluator findings, updated index entries with new session metadata, and updated task-index fields (status to `passed`, next_task to `df2-4-review`). No source-code modifications, test runs, or git commands were executed per the documentation role's scope boundaries. The commit message for the sweep deliverable appears in the documentation result handoff.

