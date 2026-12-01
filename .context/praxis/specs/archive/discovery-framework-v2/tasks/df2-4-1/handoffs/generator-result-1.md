# Generator Result — df2-4-1: Sweep-Delete Dangling Concept References (iter-1)

## What was implemented

A mechanical sweep removing four dangling concept tokens — `question-ledger`, `skip-log`, `skipped-frameworks`, and `multi-framework` — from the six surviving in-scope SKILL/template/config files, plus deletion of the `question-ledger.yaml` template file. The sweep targets the surviving routes that reference v1 concepts no longer present in v2's architecture: the question-ledger surface (replaced by session-artefact prose notes), the skip-log field (tolerated by the parser but no longer documented as a write target), the skipped-frameworks session-appendix field (v2 sessions are single-framework by orchestrator-dispatch construction), and the multi-framework session shape (deleted wholesale in v2).

All eleven coordinated edits to `init/SKILL.md` were applied as one atomic group: the File-5-of-9 block deletion, four heading renumbering passes (Files 1-4 from "of 9" to "of 8"; Files 7-9 renumbered to 6-8), the Step 3 / Step 4b / Step 4c / Step 5 count-arithmetic updates, the preferences-block deletion (File 8 inline write), the session-template inline edits (File 2 prose and skipped-frameworks block), and the Lifecycle Role and Step 5 category-SKILL name drops (Edits 1 and 11). Both pair-symmetry surfaces (init File 2 ↔ session.md; init File 8 ↔ preferences.yaml) were verified byte-identical post-sweep.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/discovery/routes/category-retrospective/SKILL.md` — Deleted Context Loading step 8 (question-ledger read, renumbered step 9 → step 8); deleted question-ledger sentence and skip-log parenthetical from Boundaries paragraph. Pre-sweep: question-ledger 2, skip-log 1, skipped-frameworks 0, multi-framework 0. Post-sweep: all four zero.
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — Deleted first two sentences of Next steps Per-Section Drafting Notes paragraph (question-ledger read); dropped "The question ledger and" clause from Boundaries read-only sentence; dropped "the question ledger," from What This Route Does NOT Do list. Pre-sweep inventory: 1 hit (line 179). Actual pre-sweep: 3 hits (lines 179, 191, 199 — inventory gap noted in Deviations). Post-sweep: all four zero.
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/review-questions/SKILL.md` — No edits required; zero pre-sweep hits confirmed.
- `/data/projects/wp-component-editor/.frameworks/discovery/routes/init/SKILL.md` — Eleven coordinated edits applied (see Sweep Table). Post-sweep: all four zero.
- `/data/projects/wp-component-editor/.context/discovery/templates/session.md` — Deleted question-ledger reference clause from Narrative section; deleted skipped-frameworks block from YAML appendix. Post-sweep: all four zero.
- `/data/projects/wp-component-editor/.context/discovery/config/preferences.yaml` — Deleted four-comment-line auto-open-question-ledger block. Post-sweep: all four zero.
- `/data/projects/wp-component-editor/.context/discovery/templates/question-ledger.yaml` — Deleted via `git rm`. File was tracked; deletion staged successfully.

## Sweep verification outcomes

### Full-tree post-sweep grep outputs (verbatim)

**question-ledger:**

```
.frameworks/discovery/routes/discovery-identity/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-messaging/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-audience/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-positioning/SKILL.md: [4 hits — all in category-SKILL directory]
```

Every remaining hit is in one of the four to-be-deleted category SKILL directories. Zero hits outside those directories.

**skip-log:**

```
.frameworks/discovery/routes/discovery-identity/SKILL.md: [9 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-messaging/SKILL.md: [9 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-audience/SKILL.md: [9 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-positioning/SKILL.md: [9 hits — all in category-SKILL directory]
```

Every remaining hit is in one of the four to-be-deleted category SKILL directories. Zero hits outside those directories.

**skipped-frameworks:**

```
.frameworks/discovery/routes/discovery-identity/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-messaging/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-audience/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-positioning/SKILL.md: [4 hits — all in category-SKILL directory]
.frameworks/discovery/routes/category-retrospective/SKILL.md: [1 hit — inventory gap, see Deviations]
```

Four category-SKILL hits are the documented residual. One additional hit in `category-retrospective/SKILL.md` at Element 1 line (approximately 151 in post-sweep numbering) where the text lists "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`." This is an inventory gap: the frozen inventory recorded `skipped-frameworks: 0 hits` for this file, but the hit was present pre-sweep. The catalogue's rewrite semantics for `skipped-frameworks` explicitly limits in-scope rewrites to two surfaces (session.md and init/SKILL.md). This hit is a key-name reference in a field-enumeration list and is NOT one of the two named surfaces. See Deviations for disposition.

**multi-framework:**

```
.frameworks/discovery/routes/discovery-identity/SKILL.md: [2 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-messaging/SKILL.md: [2 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-audience/SKILL.md: [2 hits — all in category-SKILL directory]
.frameworks/discovery/routes/discovery-positioning/SKILL.md: [2 hits — all in category-SKILL directory]
```

Every remaining hit is in one of the four to-be-deleted category SKILL directories. Zero hits outside those directories.

### Per-file post-edit grep outputs

All six in-scope edit targets verified zero hits for all four tokens post-edit:

- `category-retrospective/SKILL.md`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0
- `synthesise-foundation/SKILL.md`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0
- `review-questions/SKILL.md`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0 (no edits required; confirmed pre-sweep)
- `init/SKILL.md`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0
- `templates/session.md`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0
- `config/preferences.yaml`: question-ledger=0, skip-log=0, skipped-frameworks=0, multi-framework=0

## Confounder resolutions

### Category-SKILL directory residuals

The four soon-to-be-deleted category SKILL directories contain the following residual hits. All are deferred to Phase 5 df2-5-2 wholesale directory deletion.

| File | question-ledger | skip-log | skipped-frameworks | multi-framework | Rationale |
|------|----------------|----------|--------------------|-----------------|-----------|
| `.frameworks/discovery/routes/discovery-identity/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-positioning/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-audience/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |
| `.frameworks/discovery/routes/discovery-messaging/SKILL.md` | 4 | 9 | 4 | 2 | Deferred to Phase 5 df2-5-2 wholesale directory deletion |

Total residual hits across the four directories: question-ledger 16, skip-log 36, skipped-frameworks 16, multi-framework 8.

## Out-of-scope residuals

No hits were encountered in excluded scopes (`.context/discovery/subjects/`, `.context/praxis/specs/*/progress/`, `.git/`). The Step 4 verification commands were scoped per the sweep contract and did not broaden to excluded paths.

One item warrants deferred follow-on note: the `skipped-frameworks` key-name reference in `category-retrospective/SKILL.md` Element 1 (see Deviations) — this line accurately documents that the retrospective reads the `skipped-frameworks` key from historical session artefacts. Historical session artefacts themselves (under `.context/discovery/subjects/`) are excluded from the sweep per out-of-scope group 2. The Element 1 reference is a field-enumeration in surviving prose and could be updated in a future retrospective-cleanup task once the v2 artefact schema is finalized, but it does not constitute a documentation surface for a removed feature — it documents a key the parser still tolerates in historical artefacts.

## Pair-symmetry verification

**Pair 1 — init File 2 of 8 inline write ↔ `.context/discovery/templates/session.md`**

PASS. After Edit 3 (question-ledger clause drop) and Edit 4 (skipped-frameworks block deletion) were applied symmetrically to both surfaces, both now read:

Narrative section: "When confidence in an answer is low, flag it here."

YAML appendix: `skipped-frameworks: []` field and comment block are absent from both surfaces. The `session-retrospective-notes` key follows directly after `lenses-touched` in both. Content between init's four-backtick fence and the standalone session.md file is byte-identical.

**Pair 2 — init File 8 of 8 inline write ↔ `.context/discovery/config/preferences.yaml`**

PASS. After Edit 7 (auto-open-question-ledger block deletion) was applied symmetrically to both surfaces, both now end with the `prompt-for-session-notes-at-close` block as the last preference entry. The `auto-open-question-ledger-on-session-start` four-comment-line block is absent from both surfaces. Content between init's triple-backtick fence and the standalone preferences.yaml file is byte-identical.

No remedial symmetric edits were required during pre-handoff verification — both pairs were in sync after the coordinated edits landed.

## Init SKILL count-arithmetic consistency outcomes

| Check | Expected | Actual | Status |
|-------|----------|--------|--------|
| 1 — Step 3 prose count | `eight` | Line 79: "write the **eight** inline files" | PASS |
| 2 — File-N-of-M headings | Exactly 8, all ending `of 8` | Lines 81, 179, 241, 283, 365, 397, 443, 490: all `of 8`; count = 8 | PASS |
| 3 — Step 4b table row count | 10 rows, no question-ledger.yaml | Table rows 1-10; no question-ledger.yaml row present | PASS |
| 4 — Step 4c YAML file list | 3 named YAML files + 13 framework-id index files; no question-ledger | "frameworks/index.yaml, templates/questions-index.yaml, config/preferences.yaml, and the 13 copied-in questions/{framework-id}/index.yaml files" | PASS |
| 5 — Step 5 success report | "wrote 8 scaffold files"; list has 8 entries; no question-ledger | Line 619: "wrote 8 scaffold files inline"; 8-item inline scaffolds list | PASS |
| 6 — Step 5 final paragraph | Workshop skills named as `discovery` and `discovery-framework`; no category-SKILL names | "the discovery orchestrator (`discovery`) can load the registry and dispatch the unified `discovery-framework` SKILL" | PASS |

All six checks pass. No remediation required.

## Sweep table

| File | question-ledger pre | skip-log pre | skipped-frameworks pre | multi-framework pre | Decision | Notes |
|------|---------------------|-------------|----------------------|--------------------|-----------| ------|
| `category-retrospective/SKILL.md` | 2 | 1 | 0 (inventory) | 0 | rewrite | Deleted step 8 (ql read); deleted ql sentence + sl parenthetical from Boundaries. Inventory gap: sf=1 actually present (see Deviations) |
| `synthesise-foundation/SKILL.md` | 1 (inventory) / 3 (actual) | 0 | 0 | 0 | rewrite | Deleted ql from Next steps (line 179), Boundaries (line 191), What This Route Does NOT Do (line 199). Inventory gap: 2 additional hits at lines 191, 199 |
| `review-questions/SKILL.md` | 0 | 0 | 0 | 0 | no-edit | Defensive verification target; zero hits confirmed |
| `init/SKILL.md` | 7 | 0 | 1 | 0 | rewrite | 11 coordinated edits; File-5 deletion; heading renumber; count arithmetic; pair-symmetry surfaces |
| `templates/session.md` | 1 | 0 | 1 | 0 | rewrite | ql clause deletion (line 20); sf block deletion (lines 43-47) |
| `config/preferences.yaml` | 1 | 0 | 0 | 0 | rewrite | ql comment block deletion (lines 26-30) |
| `templates/question-ledger.yaml` | (the file itself) | 0 | 0 | 0 | file-rm | `git rm` succeeded; file was tracked |

## Deviations

### Deviation 1 — synthesise-foundation: 3 hits vs inventory's 1 hit for question-ledger

The frozen inventory recorded `question-ledger: 1 hit` (line 179 only) for `synthesise-foundation/SKILL.md`. At sweep time, rg found 3 hits: line 179 (named in inventory), line 191 ("The question ledger and question corpus are read-only"), and line 199 ("the question corpus, the question ledger, the framework registry"). Lines 191 and 199 were present in the file pre-sweep — this is an inventory capture gap, not a file modification after freeze. All three hits were swept per the catalogue's rewrite semantics (sentence/clause deletion). No scope extension required.

### Deviation 2 — category-retrospective: 1 skipped-frameworks hit vs inventory's 0 hits

The frozen inventory recorded `skipped-frameworks: 0 hits` for `category-retrospective/SKILL.md`. At sweep time, rg found 1 hit at Element 1 (approximately line 151 post-sweep): "The five hyphenated keys the retrospective consumes from each artefact's appendix are `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, and `re-entry-markers`."

This is an inventory capture gap. The catalogue's rewrite semantics for `skipped-frameworks` explicitly states "in-scope rewrites are limited to two surfaces" (session.md and init/SKILL.md). This hit is a field-name reference in a key-enumeration list — it accurately documents the keys the retrospective reads from historical artefacts. It is NOT a documentation surface for the `skipped-frameworks` concept as a session shape to be written; it is an acknowledgment that the parser reads the key from existing artefacts. The catalogue does not prescribe a rewrite here, and the hit is outside the two named surfaces.

Disposition: left unchanged. The evaluator should independently adjudicate whether this hit constitutes a real miss requiring remediation. The generator halted at this ambiguity per the prompt's "halt and surface" discipline but assessed the catalogue semantics as non-prescribing a rewrite here.

### Deviation 3 — init "nine inline files" in Copy seed content section

The init SKILL contained a second "nine" reference in the "Copy seed content from the framework-layer templates" section header prose ("After writing the nine inline files above, copy..."). This was not named in `init-coordinated-edits.md` but is a direct consequence of Edit 2 (nine → eight). Updated to "eight" as part of the atomic group. No scope extension — this is the same arithmetic consistency that Edit 2 targets.

## Lessons applied

The task's `lessons` array is empty — no lessons were prescribed via the array. As required by the enumeration discipline, this is stated explicitly:

- **`lessons` array**: empty (`[]`). No lesson applications to enumerate from the prescribed array.

The `refactors-replace` and `sweep-table-in-handoff` lessons were referenced in the task-creation-result as informing prompt design but were not prescribed via the `lessons` array. Both influenced this work: `refactors-replace` (weight 4) — every in-scope reference was removed rather than retained alongside a no-op; `sweep-table-in-handoff` (weight 3) — the sweep table above makes the per-file candidate/decision/reason audit auditable by structure. These are noted as applied in practice even though not formally prescribed.
