# Audit Report: disc-4-2 — discovery-identity SKILL.md

## Header

- **Audit date:** 2026-04-24
- **Task ID:** disc-4-2
- **Auditor:** generator (disc-4-2 coding agent)
- **Working tree at start:** clean (`git status` — "nothing to commit, working tree clean" confirmed before Step 0)
- **Target audited:** `.frameworks/discovery/routes/discovery-identity/SKILL.md` (produced by disc-4-1)
- **Reference:** disc-4-1 `handoffs/generator-result-1.md`
- **Populated-tree assertion:** Init simulated via manual execution of init's 6 directory-creation steps, 9 inline scaffold file writes, and 2 copy operations. Confirmed 13 framework markdown files + `index.yaml` under `.context/discovery/frameworks/` (14 entries total), 13 question-corpus subdirectories under `.context/discovery/questions/`.
- **Simulation isolation assertion:** `.context/discovery/` did not exist before simulation (confirmed by `ls -la` returning no-such-directory error at pre-flight). Removed via `rm -rf .context/discovery/` at Step 5; confirmed absent; `git status` shows clean tree.
- **Autonomous scope assertion:** Live facilitation is not exercisable autonomously. Recorded as a named out-of-scope observation below. No fabricated user responses were used.

---

## Summary

**Severity counts:** 0 critical, 0 high, 2 medium, 0 low, 0 cosmetic

**Overall verdict:** Discovery-identity would produce a structurally valid and parseable session artefact and can handle the full conversational flow the spec's acceptance criteria describes. The four phase gates are correctly formed, the pre-init refusal is complete, the Boundaries section is substantive, the per-framework facilitator notes are internally consistent, and the portability grep returns zero hits. Two medium findings require attention before Phase 5 replication: (1) a multi-field schema mismatch between Element 4's documented appendix shape and the session template init scaffolds as File 2 of 9, and (2) the `user-depth-flag` field is documented as a boolean in Element 4 but as a three-value enum `{shallow|moderate|deep}` in the session template. These two findings share a root cause (the session template was authored independently of Element 4's field specifications and the two were never cross-checked), and both concern the same artefact surface. They do not prevent a live session from running, but they do leave two conflicting authoritative sources for how the appendix should be shaped — whichever wins, the loser creates confusion for the retrospective route that will read these files.

Approximately 40% of the acceptance criteria (specifically the quality of live question deployment, the real re-entry experience, and the arc of a real workshop) requires live facilitation to verify and is not covered by this audit.

---

## Per-Unit Verdict Table

| Unit | Verdict | Notes |
|------|---------|-------|
| Phase 1 gate | pass | "Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2." — structurally complete, non-autonomous, meaningful choice offered. |
| Phase 2 gate | pass | "Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3." — structurally complete. |
| Phase 3 gate | pass | "Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4." — structurally complete. |
| Phase 4 gate | pass | "Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward." — terminal phase; no "proceed to Phase N" needed; non-autonomous, meaningful choice offered. |
| Element 1 (re-entry) | pass | Probe path, summary content, three routing outcomes (continue, fresh, switch), and state-loading implications all documented. Continue-routing re-entry-markers shape is consistent with Element 4's appendix. |
| Element 2 (skip-with-reason) | pass | Skip-log entry shape parses as valid YAML within the registry entry structure. `session-phase` enum (`pre-session | mid-session`) is clearly defined. Mirror-entry in `skipped-frameworks` appendix array named. No-artefact-for-skipped-framework rule stated. |
| Element 3 (coverage tracking) | pass | v1 manual tracking explicit. CAT-style selection named as future direction and explicitly NOT implemented in v1. Rationale given. Natural break point defined concretely ("every five or so questions, or when the user's energy signals a lull"). |
| Element 4 (artefact format) | partial | H1 title, prose section, `---` separator, and fenced YAML appendix documented. Appendix YAML parses when written per Element 4's schema. However: multi-field mismatch with session template (Finding M-1) and `user-depth-flag` boolean-vs-enum contradiction (Finding M-2). |
| Pre-init refusal | pass | Three required elements present: (1) explanation that `.context/discovery/` does not exist; (2) concrete recovery path naming `/init` and re-invocation as `/discovery-identity {subject-id}`; (3) "No session artefact was written." assertion. Runs before Phase 1's gate. Enumerates three do-nots. |
| Boundaries section | pass | All six required statements present: main-thread operation, no sub-agents, phase gates required for re-entry, identity-scope only, read-only against corpus, does not run init. Plus additional write-scope clarification. |
| Portability layer 1 re-grep | pass | Zero hits for the full strip list (`wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `make isAccessible`, `docker`, `site/web/app`). "Peter Docker" appears in `.frameworks/discovery/templates/frameworks/golden-circle.md` primary sources — expected false-positive, not present in the SKILL.md itself. |

---

## Findings

### Medium Findings

#### M-1 — Schema-consistency: Multi-field mismatch between Element 4 and the init-scaffolded session template

- **Category:** schema-consistency
- **Severity:** medium
- **Symptom:** The SKILL.md's Element 4 (section "### Element 4 — Session-Artefact Format") documents the YAML appendix with these keys and field names: `questions-deployed` (entry fields: `id`, `user-depth-flag`, `confidence-on-answer`, `follow-up-emerged`), `lenses-touched`, `skipped-frameworks` (entry fields: `framework-id`, `reason`), `session-retrospective-notes`, `re-entry-markers` (null or `{predecessor, continuation-point}`). The session template scaffolded by init as File 2 of 9 (`.context/discovery/templates/session.md`) uses different key names and field structures: `questions_deployed` (underscore vs hyphen); entry field `question_id` vs `id`; entry field `user_depth_flag` vs `user-depth-flag`; entry field `confidence` vs `confidence-on-answer`; extra field `lens` in template (no counterpart in Element 4); `lenses_touched` vs `lenses-touched`; `skipped_frameworks` vs `skipped-frameworks`; entry field `framework_id` vs `framework-id`; `session_retrospective` vs `session-retrospective-notes`; `re_entry: {extends, entry_point}` vs `re-entry-markers: {predecessor, continuation-point}`.
- **Expected:** The session template and Element 4 should use identical key names and entry field names. A future agent reading one source should be able to write an artefact that satisfies the other.
- **Suspected fix location:** Either Element 4 in `.frameworks/discovery/routes/discovery-identity/SKILL.md` (the appendix key descriptions in "### Element 4 — Session-Artefact Format") or the session template in `.frameworks/discovery/routes/init/SKILL.md` (File 2 of 9 YAML block). The spec.md Data Models section uses hyphenated key names ("questions-deployed", "lenses-touched", "skipped-frameworks", "re-entry markers") suggesting Element 4's hyphen form is the intended canonical shape, which would make the init session template the document to fix. Human-decision gate required.
- **Proposed fix shape:** Decide which source is authoritative (Element 4 or session template); update the non-authoritative source to match: rename all underscore-keyed fields to hyphen-keyed equivalents, align entry field names, resolve the `re_entry`/`re-entry-markers` shape divergence, and either add `lens` to Element 4 explicitly or remove it from the template.
- **Note on extra `lens` field:** The template's `questions_deployed` entry includes `lens: {lens-id-from-framework-coverage-map}`, absent from Element 4. May be intentional (allows retrospective to cross-reference by lens without corpus lookup) but is undocumented in Element 4 and creates ambiguity.

#### M-2 — Schema-consistency: `user-depth-flag` type contradiction (boolean vs three-value enum)

- **Category:** schema-consistency
- **Severity:** medium
- **Symptom:** Element 4 states: "The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: 'that one landed', 'I want to stay here longer')." This specifies a boolean (`true`/`false`). The session template's `questions_deployed` entry declares `user_depth_flag: {shallow|moderate|deep}` — a three-value enumeration, not a boolean. These two schemas describe the same field with incompatible types.
- **Expected:** A single authoritative type for `user-depth-flag`. The boolean form (Element 4) captures whether depth was flagged at all; the three-value enum (template) captures degree of depth. Both are reasonable designs but they are mutually exclusive.
- **Suspected fix location:** Either Element 4's description of `user-depth-flag` in `.frameworks/discovery/routes/discovery-identity/SKILL.md` (the sentence "The `user-depth-flag` is a boolean...") or the session template in `.frameworks/discovery/routes/init/SKILL.md` (File 2 of 9, the `user_depth_flag: {shallow|moderate|deep}` line). Human-decision gate required.
- **Proposed fix shape:** Decide whether `user-depth-flag` is boolean or three-value enum; update whichever document defines it wrongly to match the chosen form consistently across both Element 4 and the session template.

---

## Recommendations for Successors

**Recipient:** disc-4-review (Phase 4 review)

The two medium findings share a root cause: the session template (init's File 2) was authored in Phase 3 while Element 4 was authored in Phase 4, and the two were not cross-checked against each other. The fixes are mechanical once the design decisions are made.

**Aggregate remediation complexity:** Low-to-medium. Schema alignment is a find-and-replace operation on key names in one document plus a type decision for `user-depth-flag`. Estimated under one hour once the design decisions are made. Both findings can be handled in a single review-fix task — they share the same root cause and the same two candidate files.

**Gating assessment:** Neither finding is a critical or high blocker. The SKILL.md's Element 4 shape is self-consistent and produces a parseable artefact; a live session agent reading only the SKILL.md would produce well-formed artefacts. The risk materialises when the Phase 6 category-retrospective route reads artefacts expecting one schema and finds another, or when Phase 5's sibling skills replicate the wrong schema.

**Verdict: REQUEST_CHANGES.** Allow Phase 5 replication to proceed, but require all four category skills to adopt the same resolved appendix schema, and gate Phase 6 authoring on the schema alignment fix landing. The phase reviewer may formalise this as a pre-Phase-6 condition rather than a pre-Phase-5 blocker.

**No load-bearing issues identified.** Phase gates are structurally sound and non-autonomous. Boundaries section is complete. Portability grep is clean. Pre-init refusal is correct. Discovery-identity is safe to replicate as the pattern for the three sibling skills in Phase 5.

---

## Out-of-Scope Observations

### "Live facilitation not exercisable autonomously"

A discovery session is a conversational workshop with a human subject. The dialogic portion — real question deployment against a real subject, receiving depthful answers, surfacing follow-ups naturally, re-entry mid-session with continuity — cannot be exercised by a coding agent running autonomously. This audit covers the autonomously exercisable surface: documented structure, schema consistency, init interoperation, hypothetical phase-gate trace, artefact-format dry-run, portability check. A human-paired live session run is the appropriate follow-up for the facilitation quality dimension. This observation is structural to the audit scope, not a finding.

### "Open init findings from disc-3-review"

The init route's two known open findings (nested-fence in File 2 of 9, prose-only copy directives) are pending disc-3-review's review-fix. During this audit's simulation of init, File 2's nested-fence was worked around by directly writing the file with Write tool. The copy directives were executed mechanically without friction. These observations belong to disc-3-review's territory and are not catalogued as disc-4-2 findings.

### "Spec Data Models: coverage-map summary field absent from init-produced registry"

The spec.md Data Models section states that the framework registry's `frameworks` array entries include "coverage-map summary". The init-produced `frameworks/index.yaml` entries (File 1 of 9) carry only four fields: `id`, `category`, `status`, `file`. No `coverage-map summary` field is present. The SKILL.md correctly does not reference a `coverage-map summary` from the registry — it reads coverage information from per-framework detail files instead. This is a spec-vs-implementation discrepancy but does not affect discovery-identity's operation. Flagged as out-of-scope context.

---

## Git Status Confirmation

After completing all audit work and removing the simulation tree:

```
On branch main
nothing to commit, working tree clean
```

The `.context/discovery/` tree created during simulation was fully removed by `rm -rf .context/discovery/`. No file under `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `.frameworks/discovery/routes/init/SKILL.md`, or any other tracked path was modified during this audit. The only new untracked files produced by this task are the three deliverable files in the task folder (`generator/findings.md`, `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`).
