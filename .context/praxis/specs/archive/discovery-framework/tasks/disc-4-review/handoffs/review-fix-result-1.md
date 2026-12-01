# Review Fix: Phase 4

## Scope Acknowledgement

- **Code findings to fix:** H1 (HIGH), M1 (MEDIUM), M2 (MEDIUM), L1 (LOW). H1 is the canonical schema-parity fix; M1 and M2 are treated as components of H1's resolution. L1 adds the formal BLOCK/REQUEST_CHANGES/APPROVE keyword to disc-4-2 findings.md Recommendations.
- **Lesson recommendations:** Add `cross-source-schema-parity` as a new lesson (approved as written).
- **Template catalogue recommendations:** Apply all four recommendations from the review report (approved as written) — new `generator/session-skill.md` sub-template; "Autonomous-vs-Live Boundary" section in `generator/audit.md`; evaluator one-line clarification on untracked-file Read vs git diff in `evaluator/prompt-markdown-only.md`; Bash probe batch-isolation + subagent heredoc guidance in `generator/skill-implementation.md`.

## Complexity Assessment

**Inline fix path.** All scoped findings are small, contained, and well-described in the review report. H1 + M1 are a mechanical rename-pass on init's session template (File 2 of 9) and preferences template (File 9 of 9); M2 is a single-row spec.md Assumption Validation Log transition; L1 is a one-line keyword insertion. Decision 2 and Decision 3 are additive (new lesson file + new template file + surgical edits to two existing templates + catalogue sync). Total files affected: 10. No architectural change; no bounded re-author; no task creation needed.

Authoritative-source decision for H1: Element 4's **hyphen form** wins, per the spec.md Data Models section's existing hyphen convention and per the audit's own reading (the spec is the earliest authoritative source). This makes init's session template (File 2 of 9) and the preferences template (File 9 of 9) the documents to align.

Type decision for `user-depth-flag`: **boolean** wins (Element 4's form). Element 4's rationale — capturing whether the user flagged the question as producing depth — is explicit in the prose; init's three-value enum was undocumented drift.

Extra `lens` field decision: **document in Element 4** rather than remove from the template. The audit's own note acknowledged it is useful (per-deployment lens recording saves a corpus lookup at retrospective time). Element 4 now documents `lens` as a required entry field; init's template retains it unchanged; cross-source parity is preserved.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1 — Element 4 vs init session template schema divergence | HIGH | Fixed | Aligned init's session template (File 2 of 9 in `.frameworks/discovery/routes/init/SKILL.md`) to Element 4's hyphen form. Renamed every underscore-keyed field: `questions_deployed` → `questions-deployed`; entry fields `question_id` → `id`, `user_depth_flag` → `user-depth-flag`, `confidence` → `confidence-on-answer`, `follow_up_emerged` → `follow-up-emerged`; `lenses_touched` → `lenses-touched`; `skipped_frameworks` → `skipped-frameworks`, entry field `framework_id` → `framework-id`; `session_retrospective` → `session-retrospective-notes`; `re_entry: {extends, entry_point}` → `re-entry-markers: {predecessor, continuation-point}` (null when no continuation). Changed `user_depth_flag: {shallow\|moderate\|deep}` to boolean `user-depth-flag: false` to match Element 4. Added schema-convention preamble comment to the template naming hyphen as canonical and pointing at Element 4 + spec.md Data Models. Updated Element 4 in discovery-identity SKILL.md to include `lens` as a required questions-deployed entry field (so init's useful cross-reference is documented canonically, not removed). Updated Phase 3's in-memory-state prose in discovery-identity to name `lens` in the entry shape. |
| M1 — preferences.yaml key convention misalignment | MEDIUM | Fixed | Aligned preferences template (File 9 of 9 in init's SKILL.md) to hyphen form: `facilitator_tone` → `facilitator-tone`; `question_weight_bump_increment` → `question-weight-bump-increment`; `prompt_for_session_notes_at_close` → `prompt-for-session-notes-at-close`; `auto_open_question_ledger_on_session_start` → `auto-open-question-ledger-on-session-start`. Added convention preamble comment naming Element-4 parity as the rationale. Updated line 89 of discovery-identity SKILL.md to reference `prompt-for-session-notes-at-close` (hyphen form). |
| M2 — spec.md Assumption Validation Log A1 does not reflect Phase 4 evidence | MEDIUM | Fixed | Transitioned A1's Current Status from "Pending" to "Refined"; filled Validated When (2026-04-24), Validation Method (Phase 4's clean pattern borrow from create-spec + pause with Boundaries and Four-Element Contract as structural sections), and Outcome (nine-skill surface holds; cross-file schema alignment caveat noted as a HIGH phase-review finding that reveals the authoring pattern's weak spot). Text mirrors the review report's proposed fix shape verbatim. |
| L1 — disc-4-2 findings.md Recommendations lacks formal verdict keyword | LOW | Fixed | Added "**Verdict: REQUEST_CHANGES.**" as the lead of the final Recommendations paragraph. Preserves all existing recommendation substance; inserts only the formal keyword plus a paragraph break to separate the verdict from the explanatory text. |

## Deferred Findings

None. All four scoped findings were fixed inline.

## Lesson Changes Applied

- **New lesson added:** `cross-source-schema-parity.md` authored at `.context/praxis/lessons/cross-source-schema-parity.md`. Category: `process`. Weight: 2 (initial). Covers the discipline of cross-checking schema parity at authoring time when a skill documents a shape that also appears in an init-scaffolded template or spec file. Includes the origin story (H1's root cause — Element 4 authored in Phase 4 with hyphen form against a Phase-3 init template with underscore form), explicit when/counter-example framing, a four-step discipline (grep at authoring; pin canonical source; evaluator confirmatory grep; first-sibling-wins in replication), and relationship notes against sibling lessons (`cross-category-schema-parity-via-predecessor-read`, `handoff-runtime-read`, `acceptance-criteria`).
- **Index updated:** `.context/praxis/lessons/index.yaml` now carries a new entry for `cross-source-schema-parity` (weight 2, category process); `total_lessons` incremented from 26 to 27.

## Template Catalogue Changes Applied

- **New template file:** `.context/praxis/templates/generator/session-skill.md` created. Inherits from `generator/skill-implementation.md`; composes create-spec phase-gating and pause accumulated-state-read shapes. Documents the required structural elements of a session-skill SKILL.md (nine sections including Philosophy-and-Lifecycle-Role, Context Loading, Pre-init Refusal, Phase-Gated Session Flow, Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What-This-Route-Does-NOT-Do), names pattern sources to read (create-spec, pause, first-authored sibling), embeds Cross-Source Schema Parity discipline at authoring time (with specific reference to the new `cross-source-schema-parity` lesson), and provides a session-skill Acceptance Reasoning enumeration spec. Suited for disc-5-1, disc-5-2, disc-5-3 directly.
- **Modified `generator/audit.md`:** Added "Autonomous-vs-Live Boundary" H2 section immediately before Boundaries. Four-element discipline for audits of conversational skills: state autonomous scope assertion in Header; record "Live facilitation not exercisable autonomously" as named out-of-scope observation with verbatim section title; name approximate percentage of acceptance criteria requiring live facilitation; do not simulate user responses or fabricate session outcomes. Composable with the existing no-fix discipline.
- **Modified `evaluator/prompt-markdown-only.md`:** One-line clarification in Phase Q step 1 — iteration-1 untracked files will not appear in `git diff`; use `Read` tool against the deliverable path instead. `git diff` reserved for later iterations and already-tracked-file modifications.
- **Modified `generator/skill-implementation.md`:** Added two "How to Work" paragraphs — "Bash probe batch-isolation" (pre-authoring probes for optional/absent paths should run in their own turn so a non-zero exit does not cancel sibling Reads) and "Write-tool policy for subagent contexts" (quoted-heredoc `<<'EOF'` fallback for when Write tool is blocked, with overwrite/append guidance and an explicit note that this is a fallback, not a primary recommendation).
- **Composition diagram sync:** `.context/praxis/templates/composition-diagram.md` updated in the same pass. New `generator/session-skill.md` subsection authored under Generator Templates with What-it-contains, Suited-for, Examples, and Selection-guidance sections; entry added to Template Reference list. Existing `generator/skill-implementation.md` subsection updated to mention Bash-probe batch-isolation and subagent heredoc fallback as of the Phase 4 review-fix update, and its Template-Reference entry extended accordingly. Existing `generator/audit.md` subsection updated to mention the Autonomous-vs-Live Boundary section and its Template-Reference entry extended. Existing `evaluator/prompt-markdown-only.md` subsection updated to mention the untracked-file Phase Q clarification.

## Re-Validation

- **Portability grep:** `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app"` against `.frameworks/discovery/routes/discovery-identity/SKILL.md` and `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` returns one hit — the documented strip-list self-reference inside findings.md's per-unit verdict row for the portability re-grep check. This is the accepted provenance exception (the audit is documenting the grep pattern it ran); the discovery-identity SKILL.md itself has zero hits.
- **Phase-gate count:** `rg -in "wait for user|user approval|before moving|before proceeding|confirm before|ready to proceed" .frameworks/discovery/routes/discovery-identity/SKILL.md` returns 9 matches — exceeds the "at least four" expectation. Four explicit phase gates (Phase 1/2/3/4 each carrying "Wait for user to explicitly approve moving forward"), plus the Phase-Gated Session Flow preamble ("wait for user approval" and "proceed to Phase N"), plus supporting prose mentions in Context Loading and Pre-init Refusal.
- **Main-thread check:** `rg -in "main conversation|main-thread|does not spawn|no sub-agent|no subagent" .frameworks/discovery/routes/discovery-identity/SKILL.md` returns 2 matches — Philosophy (line 14, "single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents") and Boundaries (line 174, "Runs in the main conversation thread. Does not spawn sub-agents."). Exceeds the "at least one" expectation.
- **Inline YAML parseability:** The updated Element-4-mirroring block in init's File 2 of 9 (the `questions-deployed` + `lenses-touched` + `skipped-frameworks` + `session-retrospective-notes` + `re-entry-markers` hyphenated shape with boolean `user-depth-flag`) parses cleanly via `python3 yaml.safe_load`. Result: `{'questions-deployed': [{'id': 'my-question-id', 'lens': 'my-lens', 'user-depth-flag': False, 'confidence-on-answer': 'high', 'follow-up-emerged': ''}], 'lenses-touched': [], 'skipped-frameworks': [], 'session-retrospective-notes': '', 're-entry-markers': None}`.
- **Working-tree cleanliness:** `.context/discovery/` is absent on disk (confirmed via `ls -la .context/discovery` returning "No such file or directory"). `git status` shows only the expected modifications: `.context/praxis/lessons/index.yaml`, `.context/praxis/specs/discovery-framework/spec.md`, `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md`, `.context/praxis/specs/discovery-framework/tasks/disc-4-review/handoffs/index.yaml` (pre-existing change from prior step), `.context/praxis/templates/composition-diagram.md`, `.context/praxis/templates/evaluator/prompt-markdown-only.md`, `.context/praxis/templates/generator/audit.md`, `.context/praxis/templates/generator/skill-implementation.md`, `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `.frameworks/discovery/routes/init/SKILL.md`, plus untracked new files `.context/praxis/lessons/cross-source-schema-parity.md`, `.context/praxis/templates/generator/session-skill.md`, and the pre-existing review-task handoffs. No source code, tests, or `.claude/` files modified.

## Re-Review Recommendation

**No re-review needed.**

The H1/M1 fix landed as a mechanical rename against a pre-agreed authoritative source (Element 4's hyphen form per the spec's Data Models). No judgement call was delegated back to the review; the authoritative-source decision is internally consistent with the review report's own proposed fix shape paragraph ("the spec.md Data Models section uses hyphenated key names... which points toward Element 4's form being the intended canonical shape"). The `lens` field decision (document in Element 4 rather than remove) aligns with the review's own "either document it in Element 4 or remove" option space.

M2's A1 row transition uses the review report's proposed text verbatim. L1's verdict-keyword insertion is a targeted one-line addition that preserves all existing substance.

Decision 2's new lesson and Decision 3's four template catalogue items were applied as written; no deviation from the review report's proposed shapes. The composition-diagram sync is complete in the same pass.

Phase 5 replication readiness is now structural-green AND schema-green. The `generator/session-skill.md` sub-template is authored and named in the catalogue, so disc-5-1 can invoke it directly. The `cross-source-schema-parity` lesson is registered and available for Phase 5 prescription.

A re-review would repeat verdicts that are structurally obvious against the fixed files (aligned key names, valid YAML, verbatim text insertions); burning the cycles would not change the verdicts.

## Artefacts Produced / Modified

### Created

- `.context/praxis/lessons/cross-source-schema-parity.md` — new lesson detail file
- `.context/praxis/templates/generator/session-skill.md` — new generator sub-template

### Modified

- `.frameworks/discovery/routes/init/SKILL.md` — File 2 of 9 (session template) and File 9 of 9 (preferences template) aligned to hyphen form; schema-convention preamble comments added to both
- `.frameworks/discovery/routes/discovery-identity/SKILL.md` — Element 4 documents `lens` field; Phase 3 in-memory-state prose names `lens`; line 89 preferences-key reference hyphenated
- `.context/praxis/specs/discovery-framework/spec.md` — A1 row of Assumption Validation Log transitioned to Refined
- `.context/praxis/specs/discovery-framework/tasks/disc-4-2/generator/findings.md` — Recommendations section carries formal "Verdict: REQUEST_CHANGES." keyword
- `.context/praxis/lessons/index.yaml` — new cross-source-schema-parity entry; `total_lessons` 26 → 27
- `.context/praxis/templates/generator/audit.md` — new Autonomous-vs-Live Boundary H2 section
- `.context/praxis/templates/generator/skill-implementation.md` — two new "How to Work" paragraphs (Bash probe batch-isolation; subagent heredoc fallback)
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — Phase Q step 1 untracked-file clarification
- `.context/praxis/templates/composition-diagram.md` — new session-skill subsection; updates to skill-implementation, audit, and prompt-markdown-only subsections; Template Reference list extended
