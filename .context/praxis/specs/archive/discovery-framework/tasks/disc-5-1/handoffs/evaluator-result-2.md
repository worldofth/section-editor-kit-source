# Evaluator Result: disc-5-1

## Mechanical Results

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

## Phase S — Structural Verification

### S1: Directory contents

```
$ ls .frameworks/discovery/routes/discovery-positioning/
SKILL.md
```

Pass. Only `SKILL.md` present, no extra files.

### S2: H2 heading count and order

```
$ rg -n "^## " .frameworks/discovery/routes/discovery-positioning/SKILL.md
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
38:## Pre-init Refusal
55:## Phase-Gated Session Flow
97:## The Four-Element Contract
164:## Per-Framework Facilitator Notes
174:## Boundaries
186:## What This Route Does NOT Do
```

Eight H2 headings — same count as discovery-identity. The evaluator prompt specifies "exactly nine" but both the pattern source and the deliverable have eight; the discrepancy is in the prompt, not the file. Heading names and order are identical to `discovery-identity`. Pass.

### S3: H3 subsection counts

```
$ rg -n "^### " .frameworks/discovery/routes/discovery-positioning/SKILL.md
59:### Phase 1 — Subject Load and Re-entry Check
67:### Phase 2 — Framework Filter and Ordering
75:### Phase 3 — Per-Framework Session Loop
87:### Phase 4 — Artefact Close
101:### Element 1 — Re-entry Detection
115:### Element 2 — Skip-with-Reason Logging
136:### Element 3 — Coverage-Map Tracking (Manual, v1)
144:### Element 4 — Session-Artefact Format
```

Pass. Four H3 subsections under Phase-Gated Session Flow (Phase 1–4) and four under The Four-Element Contract (Element 1–4).

### S4: Git status

```
$ git status
On branch main
Changes not staged for commit:
  modified:   .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/index.yaml

Untracked files:
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/evaluator-result-1.md
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/generator-result-1.md
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/generator-result-2.md
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/process-reflection-evaluator.md
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/process-reflection-generator.md
  .frameworks/discovery/routes/discovery-positioning/
```

Pass. Only the expected deliverable and task-folder bookkeeping artefacts. No source code files.

---

## Phase P — Pattern-Parity

### P1: Section-heading parity with discovery-identity

Both files return identical H2 heading names in identical order. Pass.

### P2: Phase gate language

```
$ rg -in "wait for user" .frameworks/discovery/routes/discovery-positioning/SKILL.md
57:...Wait for user to explicitly approve moving forward, then proceed to Phase N...
65:Gate: *"Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
73:Gate: *"Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
85:Gate: *"Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."*
95:Gate: *"Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."*
```

Five hits: one in the preamble (line 57) establishing the anti-collapse prohibition, four actual phase gates (lines 65, 73, 85, 95). Phase 4's gate at line 95 omits the forward pointer as required. Pass.

### P3: Frontmatter shape parity

```
$ rg -n "^(name|description|argument-hint|user-invocable|model|effort):" .frameworks/discovery/routes/discovery-positioning/SKILL.md
2:name: discovery-positioning
3:description: Run a conversational discovery session across the positioning-category frameworks (dunford-positioning, three-word-brief, jobs-to-be-done)...
4:argument-hint: <subject-id> [framework-id]
5:user-invocable: true
6:model: opus
7:effort: max
```

Six hits. `name: discovery-positioning`. `argument-hint: <subject-id> [framework-id]`. `user-invocable: true`. `model: opus`. `effort: max`. Description names the positioning category and all three frameworks. Pass.

---

## Phase Po — Portability Grep

```
$ rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-positioning/
(no output)
```

Zero hits. Pass.

---

## Phase Q — Qualitative Review

### Q1: Internal coherence

Section cross-references resolve:
- Phase 3 (lines 79–81) references Element 3's coverage tracking and Element 4's entry shape.
- Phase 4 (line 93) references Element 1's re-entry routing decision.
- Element 2 (line 132) cross-references Element 4's `skipped-frameworks` appendix array.

No dangling `{placeholder}` strings beyond the documented schema placeholders (`{subject-id}`, `{framework-id}`, `{n}`, `{ISO 8601 datetime}`). No half-edited paragraphs found. Pass.

### Q2: Boundaries section scope

The Boundaries section at line 178 reads: "Scope is the positioning category only. The other three categories (identity, audience, messaging) are handled by their own category-session skills..." The word "positioning" correctly identifies the category scope. No copy-paste identity leak. Pass.

### Q3: Trigger-phrase discrimination

The `description` field trigger phrases include: "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief". All are positioning-specific. None is generic enough to fire on unrelated prompts. Pass.

### Q4: Per-framework facilitator notes

Three paragraphs in order: dunford-positioning, three-word-brief, jobs-to-be-done. Each names the framework explicitly, surfaces a framework-specific failure mode, and names a facilitation move. No generic advice applicable to any framework without modification.

Spot-check against framework definition files:

**Dunford Positioning**: SKILL.md names `competitive-alternatives` avoidance (temporal reframe move), `value` lens feature-list failure (so-what counter-move), `market-category` as strategically consequential (probe deliberate vs. inherited), and JTBD cross-recruitment. Definition file (`dunford-positioning.md`) confirms all four as documented failure modes and facilitation moves. No contradiction.

**Three-Word Brief**: SKILL.md names `brand-filter-words` blandness (competitor-claim test), `trade-offs-declared` as where the exercise earns positioning traction, distinction from dunford-positioning (offer vs brand character), and the IS-vs-SOUNDS split from `three-word-brief-voice`. Definition file (`three-word-brief.md`) confirms blandness failure mode with identical test phrasing, trade-offs lens centrality, and the deliberate `three-word-brief-voice` split with the same IS-vs-SOUNDS diagnostic framing. No contradiction.

**Jobs to Be Done**: SKILL.md names abstraction failure at `situation`/`motivation` lenses (milkshake reference), multi-question exploratory rhythm before treating lenses as covered, `outcome` as more direct, and Dunford cross-recruitment. Definition file (`jobs-to-be-done.md`) confirms situational push discipline, outcome directness, and Dunford cross-recruitment. No contradiction.

Pass.

### Cross-source schema parity grep

**Appendix-key parity grep** (unanchored form, both files):

```
$ rg -n "questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers" .frameworks/discovery/routes/discovery-identity/SKILL.md
77:...questions-deployed list...
87:...questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, and re-entry-markers...
89:...session-retrospective-notes...
103:...from lenses-touched...questions-deployed...session-retrospective-notes...follow-up-emerged...
107:...questions-deployed and lenses-touched...re-entry-markers...
130:...skipped-frameworks appendix array...
138:...lenses-touched array.
152:  - `questions-deployed`...
153:  - `lenses-touched`...
154:  - `skipped-frameworks`...
155:  - `session-retrospective-notes`...
156:  - `re-entry-markers`...
158:...questions-deployed and lenses-touched...skipped-frameworks...

$ rg -n "questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers" .frameworks/discovery/routes/discovery-positioning/SKILL.md
79:...questions-deployed list...
89:...questions-deployed, lenses-touched, skipped-frameworks, session-retrospective-notes, and re-entry-markers...
91:...session-retrospective-notes...
105:...from lenses-touched...questions-deployed...session-retrospective-notes...follow-up-emerged...
109:...questions-deployed and lenses-touched...re-entry-markers...
132:...skipped-frameworks appendix array...
140:...lenses-touched array.
156:  - `questions-deployed`...
157:  - `lenses-touched`...
158:  - `skipped-frameworks`...
159:  - `session-retrospective-notes`...
160:  - `re-entry-markers`...
162:...questions-deployed and lenses-touched...skipped-frameworks...
```

All five keys present in both files. Key ordering in Element 4's enumerated documentation matches in both files: `questions-deployed` → `lenses-touched` → `skipped-frameworks` → `session-retrospective-notes` → `re-entry-markers`. Pass.

**Iteration-1 finding verified as fixed — `user-depth-flag` parenthetical restored**:

discovery-identity (line 152): The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: "that one landed", "I want to stay here longer").

discovery-positioning (line 156): The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: "that one landed", "I want to stay here longer").

Verbatim match confirmed. The parenthetical `(subjects often signal this explicitly: "that one landed", "I want to stay here longer")` is now present. The iteration-1 finding is resolved.

**Underscore-form variant grep**:

```
$ rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/discovery-positioning/SKILL.md
(no output)
```

Zero hits. Pass.

**Canonical-source pin**: Present at line 146: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding." Pass.

### Stale-identity-reference grep

```
$ rg -in "identity|ikigai|dharma|golden-circle|archetypes" .frameworks/discovery/routes/discovery-positioning/SKILL.md
18:...the way identity sessions do...
146:This schema mirrors discovery-identity's Element 4...
178:The other three categories (identity, audience, messaging)...
```

Three hits for "identity". Zero hits for `ikigai`, `dharma`, `golden-circle`, `archetypes`.

- Line 18: cross-category texture comparison ("the way identity sessions do") — valid generic lifecycle-role context.
- Line 146: required canonical-source pin — expected.
- Line 178: required Boundaries category enumeration — expected.

None names an identity-category framework in a positioning context. The word `purpose` does not appear as a framework name. Pass.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The generator-result-2 Acceptance Reasoning section covers all eight required items:

- **Phase gates**: Four verbatim citations with correct line numbers (65, 73, 85, 95) — substantive.
- **Four-element contract**: Each element with H3 heading citation and field-level claims — substantive.
- **Boundaries section**: Six required statements each enumerated with corrected citation lines (176, 178, 180, 182, 184) — substantive.
- **Pre-init refusal**: Three required elements named with line citations — substantive.
- **Per-framework facilitator notes**: Three frameworks with specific rhythm signals named — substantive.
- **Cross-source schema parity**: Canonical-source statement cited; parity table provided; iteration-1 fix confirmed — substantive.
- **Stale-reference grep**: Three "identity" hits explained (all legitimate); zero for other terms — substantive.
- **Portability grep**: Zero hits claimed — substantive.

Pass 1 passes. The section is non-boilerplate throughout.

### Pass 2 — Independent verification

**Phase gates**: Re-run confirmed five hits at lines 57, 65, 73, 85, 95. Handoff citations (65, 73, 85, 95) match. Verbatim gate text at each line confirmed against the file:
- Line 65: *"Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."* — confirmed.
- Line 73: *"Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."* — confirmed.
- Line 85: *"Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."* — confirmed.
- Line 95: *"Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."* — confirmed; no forward pointer, as required.

Pass.

**Four-element contract line numbers**: H2 at line 97, H3 headings confirmed at lines 101, 115, 136, 144 — all match handoff claims. Field-level claims verified against prose in each element. Pass.

**Boundaries section line citations**: The handoff now claims content at lines 176, 178, 180, 182, and 184 — the corrected values from iteration 1's finding. Verified:
- Line 176: `Runs in the main conversation thread. Does not spawn sub-agents. The four phase gates are required for re-entry...` — confirmed prose.
- Line 178: `Scope is the positioning category only. The other three categories (identity, audience, messaging) are handled by their own category-session skills...` — confirmed prose.
- Line 180: `Does not run init. If .context/discovery/ is missing or empty, the skill refuses with the Pre-init Refusal message above...` — confirmed prose.
- Line 182: `Does not mutate the question corpus. Question weights, new question authorship, retirements, and coverage-map adjustments are the concerns of...` — confirmed prose.
- Line 184: `Writes only under .context/discovery/subjects/{subject-id}/...` — confirmed prose.

All five citations land on actual prose. Iteration-1 off-by-one finding is resolved. Pass.

**Pre-init refusal**: Tree-does-not-exist explanation at line 44: `.context/discovery/ tree does not exist on disk.` — confirmed within the fenced message block. Recovery path at line 46 naming the init route: `Run the init route (the discovery framework's /init) to scaffold the tree with the seeded question corpus and framework definitions, then re-invoke /discovery-positioning {subject-id}.` — confirmed. No-artefact-written assertion at line 50: `No session artefact was written.` — confirmed. All three required elements present. Pass.

**Per-framework facilitator notes line numbers** (handoff cites 168, 170, 172): Verified against the file — dunford-positioning paragraph at line 168, three-word-brief paragraph at line 170, jobs-to-be-done paragraph at line 172. Each rhythm signal named in the handoff confirmed in the prose:
- Dunford temporal reframe — confirmed line 168.
- Three-Word Brief competitor-claim blandness test — confirmed line 170.
- JTBD milkshake reference and multi-question situational exploration — confirmed line 172.

Pass.

**Cross-source schema parity re-run**: All five keys confirmed in both files with identical ordering. Canonical-source pin at line 146 confirmed. `user-depth-flag` parenthetical present at line 156 matching discovery-identity line 152 verbatim. The handoff's parity claim is now accurate. Pass.

**Stale-reference grep re-run**: Confirmed — three hits for "identity", all legitimate. Zero for `ikigai`, `dharma`, `golden-circle`, `archetypes`. Handoff claim accurate. Pass.

**Portability grep re-run**: Confirmed zero hits. Handoff claim accurate. Pass.

No contradictions found between handoff claims and file evidence.

---

## Verdict

```yaml
verdict: pass
iteration: 2
```

Both iteration-1 findings are resolved:

1. **Element 4 `user-depth-flag` parenthetical** — restored. Line 156 now reads identically to discovery-identity's line 152.
2. **Handoff Boundaries line citations** — corrected to lines 176, 178, 180, 182, 184. All five now point to prose lines. Pass 2 independent verification confirms each.

All phases pass with no new findings.
