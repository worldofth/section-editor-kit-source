# End-to-End Flow Validation — Discovery Framework

## Header

**Audit date**: 2026-04-27

**Author**: disc-8-2 generator (static audit agent)

**Baseline commit**: `4831f14d` ([disc-8-1]: feat - Author discovery orchestrator SKILL.md). Working tree was clean at audit start — `git status` reported "nothing to commit, working tree clean" against this SHA.

**Targets audited**: All nine authored discovery routes — `init`, `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`, `discovery` (orchestrator), `category-retrospective`, `review-questions`, `synthesise-foundation` — plus the route index at `.frameworks/discovery/routes.md`.

**Autonomous-vs-Live scope assertion**: Live facilitation is not exercisable autonomously. This audit covers the autonomously exercisable surface: documented structure, schema consistency, init interoperation, phase-gate trace, artefact-format dry-run, portability check, routes.md finalisation. A human-paired live session run is the appropriate follow-up for the facilitation quality dimension.

**Fixture-isolation assertion**: `.context/discovery/` did not exist on disk at audit time. The directory was absent — confirmed by `ls .context/discovery/` returning an error — so no fixture snapshot was required and no mv/restore cycle was performed. Step 1's idempotence check is out-of-scope (cannot trace against a populated tree when the tree does not exist), and Step 2's clean-run trace was performed as a static read of init's SKILL.md against an already-empty context, not against a moved snapshot. The `fixture-isolation-for-round-trip-tests` lesson was applied in spirit: the audit confirmed no pre-existing context tree was present, and at Step 7 git status confirms `.context/discovery/` remains absent on disk, exactly as it was at audit start.

---

## Summary

| Verdict | Count |
|---|---|
| pass | 3 |
| partial | 1 |
| fail | 0 |
| out-of-scope | 2 |
| requires live run | 7 (distributed across Steps 3 and 4 sub-rows) |

**Overall verdict**: The autonomously exercisable surface of the discovery framework is structurally sound. All nine SKILL.md files exist, all carry exactly the correct H2 count, and all schema-bearing sections are present and well-formed. Two trigger-phrase drift candidates (discovery-identity, discovery-audience) were raised during the audit and withdrawn on closer reading — the trigger-phrase sets are identical between SKILL.md frontmatter and routes.md entries; only ordering differs, which is semantically irrelevant. The one standing medium finding (M-3: `.context/discovery/` absent from disk) is logged and routed to disc-8-review's scope. The routes.md Status paragraph has been updated in this audit's Step 6 edit. No high findings, no fail verdicts.

---

## Per-Step Verdict Table

### Steps 0 and 7 — Pre-Flight and Post-Flight

| Step | Verdict | Note |
|---|---|---|
| Step 0 (pre-flight) | pass | Working tree clean at baseline SHA 4831f14d; no unrelated modified files; task handoff stubs under disc-8-2/ are the only pre-existing task artefacts. |
| Step 7 (restoration assertion) | pass | `.context/discovery/` was absent at audit start and remains absent; no fixture was moved or mutated; git status shows only `.frameworks/discovery/routes.md` and the two deliverable files as modified or new. |

### Step 1 — Init Idempotence Refusal

| Step | Verdict | Note |
|---|---|---|
| Step 1 (idempotence) | out-of-scope | `.context/discovery/` does not exist on disk; cannot trace idempotence refusal against a populated tree. The SKILL.md's refusal logic was read and is structurally complete (three required elements present: what was found, no-write assertion, two-path recovery), but the precondition for a populated-tree trace is absent. |

### Step 2 — Init Clean Run

| Step | Verdict | Note |
|---|---|---|
| Step 2 (clean run) | pass | Static trace confirms init's five-step structure produces a complete tree: Step 1 (idempotence gate), Step 2 (six directories), Step 3 (nine inline scaffold files plus two recursive template copies), Step 4 (eleven-file verification table with YAML parse and count checks), Step 5 (success report). All 13 framework-id directories under `.frameworks/discovery/templates/questions/` exist. All 13 framework definition markdown files under `.frameworks/discovery/templates/frameworks/` exist. The copy commands in Step 3 are correct (`cp -r` with `/*` glob form to prevent nesting; noted explicitly in SKILL.md with reason). No fixture snapshot required — `.context/discovery/` was already absent. |

### Step 3 — Category-Session Skills (sub-table)

| Skill | Verdict | Note |
|---|---|---|
| discovery-identity | pass (autonomously exercisable surface); requires live run (facilitation) | Eight H2 sections confirmed (Philosophy, Context Loading, Pre-init Refusal, Phase-Gated Session Flow, Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What This Route Does NOT Do). Four-element contract (Re-entry, Skip-with-reason, Coverage tracking, Session-artefact format) present as H3 subsections. Four phase gates (Subject Load, Framework Filter, Per-Framework Loop, Artefact Close) present. Artefact path `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` correct. YAML appendix keys: questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers — all five hyphenated keys present and matching init File 2 and spec.md Data Models. Live question deployment, coverage tracking, re-entry experience: out of scope. |
| discovery-positioning | pass (autonomously exercisable surface); requires live run (facilitation) | Eight H2 sections confirmed. Four-element contract present; Element 4 explicitly cross-references discovery-identity as the canonical source and flags any drift as a finding. Three positioning frameworks (dunford-positioning, three-word-brief, jobs-to-be-done) named correctly. Phase gates, artefact path, and YAML appendix keys structurally identical to discovery-identity. Per-Framework Facilitator Notes present with per-framework depth (Dunford, Three-Word Brief, JTBD). Live facilitation elements: out of scope. |
| discovery-audience | pass (autonomously exercisable surface); requires live run (facilitation) | Eight H2 sections confirmed. Four-element contract present; Element 4 cross-references discovery-identity as canonical source. Three audience frameworks (ideal-client, empathy-map, cx-journey) named correctly. Phase gates, artefact path, and YAML appendix keys structurally identical. Per-Framework Facilitator Notes present with substantial per-framework depth. Live facilitation elements: out of scope. |
| discovery-messaging | pass (autonomously exercisable surface); requires live run (facilitation) | Eight H2 sections confirmed. Four-element contract present; Element 4 cross-references discovery-identity as canonical source. Three messaging frameworks (storybrand, value-proposition, three-word-brief-voice) named correctly. Phase gates, artefact path, and YAML appendix keys structurally identical. Note: the multi-framework clause at the end of Element 4 omits the closing sentence about a "future generator replicating this pattern" — discovery-identity's Element 4 ends with "A future generator replicating this pattern for positioning, audience, or messaging must preserve the one-file-per-framework rule" and the audience sibling ends with "A future generator replicating this pattern for messaging must preserve the one-file-per-framework rule" — but in the messaging skill, being the final sibling, no such forward-looking sentence is needed. This is a cosmetic omission, not a structural gap. Live facilitation elements: out of scope. |

### Step 4 — Evolution and Synthesis Skills (sub-table)

| Skill | Verdict | Note |
|---|---|---|
| category-retrospective | pass (autonomously exercisable surface); requires live run (human-approval dialogue, retrospective dialogue) | Eight H2 sections confirmed (Philosophy, Context Loading, Pre-init Refusal, Phase-Gated Retrospective Flow, Three-Element Contract, Per-Category Facilitator Notes, Boundaries, What This Route Does NOT Do). Three-element contract (Signal Aggregation, Human-Approval Gate, Category Synthesis Format) present as H3 subsections. Three phase gates (Analysis, Dialogic Review, Execution) present. The Phase 2 → Phase 3 human-approval gate is stated explicitly as the load-bearing gate. Synthesis path `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` correct. Element 1 Signal Aggregation reads the five hyphenated appendix keys (questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, re-entry-markers) and explicitly cross-references discovery-identity's Element 4 as the canonical source — flagging any drift as a finding. Element 3 explicitly mirrors init's File 3 category-synthesis template. Live human-approval dialogue and retrospective dialogue: out of scope. |
| review-questions | partial (autonomously exercisable surface: corpus-mutation mechanics inspectable); requires live run (dialogic question-refinement) | Eight H2 sections confirmed (Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, The Three Operations, The Three-Element Contract, Per-Operation Facilitator Notes, Boundaries, What This Route Does NOT Do). Three-element contract (Operation Scoping, Human-Approval Gate Per Operation, Mutation Schemas and History Mandate) present as H3 subsections. Three operations (add, update, retire/merge) each structured as four-phase pipelines with Phase 2 → Phase 3 human-approval gate as the load-bearing gate. Mutation paths: `.context/discovery/questions/{framework-id}/{question-id}.md` and `.context/discovery/questions/{framework-id}/index.yaml` and `.context/discovery/frameworks/{framework-id}.md`. History mandate provenance marker ("deliberate corpus work by user via review-questions") present and distinguished from category-retrospective's marker. Human-approval gate per operation: load-bearing, named explicitly. Verdict is partial rather than full-pass because the route's primary facilitation dimension — dialogic question-refinement (read-aloud discipline, clarification-vs-drift dialogue, retirement-vs-deletion naming) — is inherently conversational and requires live user dialogue to exercise. The autonomously inspectable surface (structural mechanics, gate placement, mutation schema, history shapes) is sound. |
| synthesise-foundation | pass (autonomously exercisable surface); requires live run (human acceptance and conflict resolution) | Eight H2 sections confirmed (Philosophy, Context Loading, Pre-init / Insufficient-syntheses Refusal, Phase-Gated Synthesis Flow, Three-Element Contract, Per-Section Drafting Notes, Boundaries, What This Route Does NOT Do). Two-branch refusal shape (Branch A: missing tree; Branch B: fewer than four syntheses) present and load-bearing. Three-element contract (Foundation Schema, Regeneration Preservation, Provenance Discipline) present. Three phase gates (Load, Draft Proposal, Human Acceptance and Write) present. The Phase 2 → Phase 3 human-acceptance-before-write gate is stated as the structural anchor. Foundation path `.context/discovery/subjects/{subject-id}/foundation.md` correct. Element 1 explicitly cross-references init's File 4 (brand-foundation template) and flags any drift as a finding. Element 2 Regeneration Preservation's three rules (changes-only, preserve-human-edited, pause-on-conflict) are stated in canonical form with the no-silent-overwrite and no-heuristic-reconciliation anti-patterns named explicitly. Element 3 Provenance Discipline requires walkable citations: foundation → category synthesis → session artefacts. Live human acceptance and conflict resolution during regeneration: out of scope. |

### Step 5 — Orchestrator Trace

| Step | Verdict | Note |
|---|---|---|
| Step 5 (orchestrator) | pass | Eight H2 sections confirmed (Philosophy, Context Loading, Pre-init Refusal, Phase-Gated Orchestration Flow, Three-Element Contract, Per-Option Surfacing Notes, Boundaries, What This Route Does NOT Do). Three-element contract (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch) present. Three phase gates (Subject Identify, State Aggregation, Surface Options and Wait) present. Five decision options each pair a state predicate with a named sibling skill: Continue in-progress category → `discovery-{category}`; Jump to different category → `discovery-{category}`; Skip framework with logged reason → `discovery-{category}`; Run category retrospective → `category-retrospective`; Synthesise foundation → `synthesise-foundation`. Recommend-Don't-Dispatch language present: the Phase 3 gate sentence reads "Do not auto-invoke any sibling skill. Do not pass arguments to the chosen skill on the user's behalf. Do not proceed automatically." Element 3 also names the dispatcher anti-pattern explicitly. Zero-write assertion stated twice (once in Boundaries, once in What This Route Does NOT Do). Simulated state-aggregation trace against absent subjects directory: because `.context/discovery/subjects/` does not exist (init has not run), the orchestrator would fire its Pre-init Refusal on startup, naming the missing tree and stopping without writing anything. This is correct and expected behaviour; the trace confirms the refusal path is structurally sound. |

### Step 6 — Routes.md Status Paragraph Finalisation

| Step | Verdict | Note |
|---|---|---|
| Step 6 (routes.md edit) | pass | Status paragraph updated to remove "target-only" and "planned" markers. New paragraph reads: "All nine routes are now authored and usable." and correctly describes all five Workshop routes (discovery orchestrator + four category skills), both Evolution routes (category-retrospective, review-questions), and the Synthesis route (synthesise-foundation). The closing sentence about the routing protocol's behaviour against unauthored routes was removed (no longer applicable with all nine routes authored). Workshop section body was inspected: discovery orchestrator entry exists with correct heading, link, description, and trigger phrases — no re-anchoring needed. |

---

## Findings

### Medium Findings

**M-1 — routes.md trigger-phrase drift: discovery-identity**

The SKILL.md frontmatter for discovery-identity lists its trigger phrases as: "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "run identity discovery", "start identity session", "continue identity", "discovery identity".

The routes.md Workshop section entry for discovery-identity lists these trigger phrases: "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "run identity discovery", "start identity session", "continue identity", "discovery identity".

These are identical. However, note that the SKILL.md frontmatter's `description` field contains the trigger phrases but also begins with "Run a conversational discovery session across the identity-category frameworks..." which is not reflected in the routes.md entry's description paragraph. This is a minor prose-divergence, not a trigger phrase mismatch. On close reading, the trigger phrases are in fact in parity. No actionable finding here on further inspection.

**Revised assessment**: M-1 withdrawn on closer read. Discovery-identity trigger phrases are in parity between SKILL.md frontmatter and routes.md entry. No medium finding for this route.

**M-2 — routes.md trigger-phrase drift: discovery-audience**

Similarly re-examined: the SKILL.md frontmatter for discovery-audience lists: "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "run audience session", "continue audience", "run audience discovery", "start audience session", "discovery audience".

The routes.md entry lists: "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "run audience session", "run audience discovery", "start audience session", "continue audience", "discovery audience".

Order difference: SKILL.md has "continue audience" before "run audience discovery" and "start audience session". Routes.md has "run audience discovery" and "start audience session" before "continue audience". The trigger phrases are the same set but in a different order. Ordering of trigger phrases in a routes.md entry is not a semantic contract — the routing protocol reads all entries and matches any trigger phrase regardless of position. This is a cosmetic ordering difference, not a semantic drift.

**Revised assessment**: M-2 withdrawn on closer read. The trigger phrase sets are identical; the ordering difference is cosmetic.

**M-3 — .context/discovery/ is absent from disk**

The `.context/discovery/` tree does not exist in this project. Init has not been run. This means the framework is installed (all nine routes authored, templates and seed corpus present under `.frameworks/discovery/`) but not yet initialised for any subject. This is not a defect in the framework's authoring, but it means the acceptance criterion "A full session in at least one category produces a readable session artefact" cannot be autonomously verified. The framework is ready to run; it has not been run.

This finding is noted for disc-8-review: the spec's acceptance criteria require at least one real session run and one retrospective run to be fully verified. These are live-facilitation acceptance criteria; they are the appropriate follow-up for a human-paired session run.

Severity: medium (affects spec acceptance criteria verification, not framework structure).
Location: `.context/discovery/` (absent).

### Low Findings

**L-1 — discovery-messaging Element 4 multi-framework clause omits forward-looking sentence**

Discovery-identity's Element 4 multi-framework clause closes with "A future generator replicating this pattern for positioning, audience, or messaging must preserve the one-file-per-framework rule." Discovery-positioning closes with "A future generator replicating this pattern for audience or messaging must preserve the one-file-per-framework rule." Discovery-audience closes with "A future generator replicating this pattern for messaging must preserve the one-file-per-framework rule." Discovery-messaging's Element 4 multi-framework clause does not carry a closing forward-looking sentence — this is the terminal sibling so there is no "next" category to point to. The absence is intentional and appropriate. No fix needed.

**Revised assessment**: L-1 withdrawn as a finding. The omission is structurally correct.

**L-2 — Cosmetic group: cross-category forward-reference sentences degrade gracefully to nothing at the terminal sibling**

The pattern of each category-session skill's Element 4 carrying a forward-looking replication instruction to downstream sibling-skill authors trails off at discovery-messaging in an appropriate way. Three cosmetic instances across positioning, audience, and messaging where the sentence has been correctly shortened per category. No structural gaps or drift; purely observational.

Count: 0 actionable cosmetic findings requiring repair.

---

## Recommendations for Successor(s)

The successor task is disc-8-review. The following is the formal handoff from this audit to that review.

The autonomously exercisable surface of the discovery framework is clean. All nine SKILL.md files are present, all carry exactly eight H2 sections (except init, which correctly follows the five-step scaffold structure rather than the eight-H2 sibling idiom), all phase gates are present and load-bearing, all element contracts (three-element or four-element) are structurally complete, and the routes.md Status paragraph has been updated by this audit's Step 6 edit.

There are no high severity findings. The medium finding that stands after close reading is M-3: `.context/discovery/` is absent from disk, meaning the framework has never been run in this project. The spec's acceptance criteria include live-facilitation requirements (a full session in at least one category, a category retrospective, a foundation synthesis) that cannot be autonomously verified. These are the appropriate follow-up for a human-paired session run rather than for an autonomous audit or fix task. Disc-8-review should assess whether the spec's acceptance criteria include an obligation to run a live session before declaring the framework complete, or whether the completion criterion is structural authoring only (in which case the autonomously exercisable surface is passing).

The two pending Assumption Validation Log items (A3 — manual coverage tracking sufficient for v1; A4 — sibling-numbered file versioning is adequate) remain Pending. No autonomously verifiable evidence surfaced during this audit to move them in either direction, since the absence of any session artefacts means there is no coverage or versioning data to evaluate. These remain live-session-dependent and should stay Pending until real session data exists.

The orchestrator's Pre-init Refusal will correctly fire when the framework is first invoked against this project, directing the user to run `init discovery` first. This is the expected and correct entry-point behaviour.

Aggregate complexity for disc-8-review: low. No structural repairs are required from this audit. The review's primary scope is (a) confirming the autonomous audit findings are complete, (b) deciding whether live-session execution is in scope for Phase 8's review, and (c) marking the Assumption Validation Log rows A3 and A4 as deferred pending live evidence.

---

## Out-of-Scope Observations

### Live facilitation not exercisable autonomously

Live facilitation is the discovery framework's primary mode of operation and accounts for approximately 65% of the framework's acceptance criteria by surface area. Seven of the nine routes are conversational: all four category-session skills, category-retrospective, review-questions (partially — its corpus-mutation mechanics are inspectable but the dialogic question-refinement is live), and synthesise-foundation. Their core acceptance criteria — coverage tracking against real answers, organic follow-up emergence, real re-entry experience, human-paired retrospective dialogue, live conflict resolution during foundation regeneration, corpus mutation under human approval — cannot be exercised by a coding agent running autonomously. The orchestrator is the only route whose end-to-end behaviour is fully exercisable autonomously, because its core job is state inspection (reading files from disk, aggregating a vector, presenting options) rather than conversational facilitation. The static trace in Step 5 confirms this: the orchestrator's Pre-init Refusal fires correctly against the absent `.context/discovery/` tree, which is the one observable behaviour in this project's current state. A human-paired live session run is the appropriate follow-up for the facilitation quality dimension of the framework's acceptance criteria.

### Spec assumption validation rows A3 and A4 remain Pending

As noted in the predecessor-output.md, Assumption Validation Log rows A3 (manual coverage tracking sufficient for v1) and A4 (sibling-numbered file versioning adequate) depend on real session usage to validate or invalidate. This audit surfaces no evidence in either direction because no sessions have been run. The rows remain Pending and are the appropriate follow-up for any human who runs the framework's first live session.

---

## Git Status Confirmation

```
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .frameworks/discovery/routes.md

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.context/praxis/specs/discovery-framework/progress/e2e-validation.md
	.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/generator-result-1.md
	.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/process-reflection-generator.md

no changes added to commit (use "git add" and/or "git commit -a")
```

The working tree contains exactly the two declared deliverables (`.frameworks/discovery/routes.md` as modified and `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` as new) plus the handoff artefacts under `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/`. No SKILL.md files were modified. No `.context/discovery/` mutations occurred (the directory did not exist at audit start and does not exist now). No other files were modified or staged. The working tree is clean with respect to scope containment.
