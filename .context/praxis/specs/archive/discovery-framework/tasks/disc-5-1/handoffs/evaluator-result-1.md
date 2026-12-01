# Evaluator Result: disc-5-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed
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

**Count discrepancy note**: The evaluator prompt specifies "exactly nine H2 headings." The file has 8. However, running the same check against the pattern source `discovery-identity/SKILL.md` also returns exactly 8 H2 headings in the same order. The count in the prompt appears to be incorrect; both files match each other's structure. Heading order and names are identical to `discovery-identity`. Parity passes.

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
  modified: .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/index.yaml

Untracked files:
  .context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/generator-result-1.md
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

Five hits: one in the preamble (line 57) establishing the pattern, four actual phase gates (lines 65, 73, 85, 95). Phase 4's gate at line 95 omits the forward pointer as required. Pass.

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
- Phase 3 (line 79–81) references Element 3's coverage tracking and Element 4's entry shape.
- Phase 4 (line 93) references Element 1's re-entry routing decision.
- Element 2 (line 132) cross-references Element 4's `skipped-frameworks` appendix array.

No dangling `{placeholder}` strings beyond the documented schema placeholders (`{subject-id}`, `{framework-id}`, `{n}`, `{ISO 8601 datetime}`). No half-edited paragraphs found. Pass.

### Q2: Boundaries section scope

The Boundaries section at line 178 reads: "Scope is the positioning category only. The other three categories (identity, audience, messaging) are handled by their own category-session skills..." The word "positioning" correctly identifies the category scope. No copy-paste identity leak. Pass.

### Q3: Trigger-phrase discrimination

The `description` field trigger phrases include: "positioning", "market", "differentiation", "value-proposition", "competitive-edge", "dunford", "jobs-to-be-done", "jtbd", "three-word brief". All are positioning-specific. None is generic enough to fire on unrelated prompts. Pass.

### Q4: Per-framework facilitator notes

Three paragraphs in order: dunford-positioning, three-word-brief, jobs-to-be-done. Each names the framework explicitly, surfaces a framework-specific failure mode, and names a facilitation move.

Spot-check against framework definition files:

**Dunford Positioning**: SKILL.md names `competitive-alternatives` avoidance (temporal reframe move), `value` lens feature-list failure (so-what follow-up), `market-category` as strategically consequential (probe deliberate vs. inherited), and JTBD recruitment. Definition file (`dunford-positioning.md`) confirms all four as documented failure modes and facilitation moves. No contradiction.

**Three-Word Brief**: SKILL.md names `brand-filter-words` blandness (competitor-claim test), `trade-offs-declared` as where the exercise earns its positioning traction, distinction from dunford-positioning (offer vs brand character), and split from `three-word-brief-voice`. Definition file (`three-word-brief.md`) confirms blandness failure mode (identical test phrasing), trade-offs lens centrality, and the deliberate `three-word-brief-voice` split. No contradiction.

**Jobs to Be Done**: SKILL.md names abstraction failure at `situation`/`motivation` lenses (milkshake reference), multi-question exploration rhythm before treating lenses as covered, `outcome` as more direct, and Dunford recruitment. Definition file (`jobs-to-be-done.md`) confirms situational push discipline, outcome directness, and Dunford cross-recruitment. No contradiction.

Pass.

### Cross-source schema parity grep

**Appendix-key parity grep**: The anchored pattern `^\s*(questions-deployed|lenses-touched|...)` returned zero hits in both files because the appendix keys appear in prose/bullet-list text rather than as YAML block keys within the document body. Re-running without the anchor:

```
$ rg -n "questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers" .frameworks/discovery/routes/discovery-identity/SKILL.md
(multiple hits at lines 77, 87, 89, 103, 107, 130, 138, 152-156)
$ rg -n "questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers" .frameworks/discovery/routes/discovery-positioning/SKILL.md
(multiple hits at lines 79, 89, 91, 105, 109, 132, 140, 156-160)
```

All five keys are present in both files. Key ordering in Element 4's documentation matches in both files: `questions-deployed` → `lenses-touched` → `skipped-frameworks` → `session-retrospective-notes` → `re-entry-markers`.

**FINDING — Minor parity deviation in `user-depth-flag` field description**:

discovery-identity (line 152):
> The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: "that one landed", "I want to stay here longer").

discovery-positioning (line 156):
> The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth.

The parenthetical example `(subjects often signal this explicitly: "that one landed", "I want to stay here longer")` is absent in discovery-positioning. The handoff claims the schema mirrors discovery-identity's Element 4 "verbatim with the category name substituted in prose where it appears." This dropped parenthetical is not a category name substitution. It is a content omission that breaks the verbatim claim.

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

The Acceptance Reasoning section covers all eight required items:

- **Phase gates**: Four verbatim citations with line numbers — substantive.
- **Four-element contract**: Each element with H3 heading citation and field-level claims — substantive.
- **Boundaries section**: Seven required statements each enumerated with citation — substantive.
- **Pre-init refusal**: Three required elements named — substantive.
- **Per-framework facilitator notes**: Three frameworks with rhythm signals named — substantive.
- **Cross-source schema parity**: Canonical-source statement cited and parity table provided — substantive.
- **Stale-reference grep**: Zero hits claimed (with the three "identity" hits explained) — substantive.
- **Portability grep**: Zero hits claimed — substantive.

Pass 1 passes. The section is non-boilerplate throughout.

### Pass 2 — Independent verification

**Phase gates**: Re-run confirmed five hits at lines 57, 65, 73, 85, 95. Handoff citations (lines 65, 73, 85, 95) match. Verbatim text confirmed against file. Pass.

**Four-element contract line numbers**: H3 headings confirmed at lines 101, 115, 136, 144. H2 `## The Four-Element Contract` confirmed at line 97. All handoff citations match. Field-level claims in handoff verified against the prose in each element. Pass.

**Boundaries section — FINDING (line number errors)**: The handoff claims Boundaries content at lines 175, 177, 179, 181, and 183. The actual content lines are 176, 178, 180, 182, and 184. Lines 175, 177, 179, 181, and 183 are blank separator lines. All five Boundaries citations in the handoff are off by 1. Verbatim content:

| Handoff claim | Handoff line | Actual line | Actual line content |
|---|---|---|---|
| "Runs in the main conversation thread..." | 175 | 176 | `Runs in the main conversation thread. Does not spawn sub-agents...` |
| "Does not spawn sub-agents." | 175 | 176 | (same paragraph — not a separate line) |
| "The four phase gates are required..." | 175 | 176 | (same paragraph) |
| "Scope is the positioning category only..." | 177 | 178 | `Scope is the positioning category only...` |
| "Does not run init..." | 179 | 180 | `Does not run init...` |
| "Does not mutate the question corpus..." | 181 | 182 | `Does not mutate the question corpus...` |
| "Writes only under..." | 183 | 184 | `Writes only under...` |

**Pre-init refusal**: Tree-does-not-exist explanation at line 44: `.context/discovery/ tree does not exist on disk.` (within message block). Recovery path at line 46 naming the init route: `Run the init route (the discovery framework's /init) to scaffold...`. No-artefact-written assertion at line 50: `No session artefact was written.` All three required elements confirmed. Pass.

**Per-framework facilitator notes**: Verified rhythm signals against the SKILL.md prose:
- Dunford: "temporal reframe" — confirmed at line 168. `competitive-alternatives` friction — confirmed. `value` lens feature-list move — confirmed. `market-category` deliberate-vs-inherited probe — confirmed.
- Three-Word Brief: competitor-claim blandness test — confirmed at line 170. `trade-offs-declared` lens centrality — confirmed. IS-vs-SOUNDS distinction — confirmed.
- Jobs to Be Done: milkshake reference — confirmed at line 172. Multi-question exploration rhythm at `situation`/`motivation` — confirmed. `outcome` directness — confirmed.

Pass.

**Cross-source schema parity (re-run)**:
Parity re-verified through unanchored grep. All five keys confirmed in both files with identical ordering. Canonical-source pin at line 146 confirmed.

**Minor parity deviation (confirmed)**: The `user-depth-flag` field description in discovery-positioning drops the parenthetical example present in discovery-identity. The handoff does not acknowledge this deviation; it claims verbatim mirroring "with the category name substituted in prose where it appears." This is a finding that Pass 2 surfaces: the handoff's verbatim-parity claim is not fully accurate.

**Stale-reference grep (re-run)**: Confirmed — three hits for "identity", all legitimate. Zero for other terms. Handoff claim accurate.

**Portability grep (re-run)**: Confirmed zero hits. Handoff claim accurate.

---

## Qualitative Feedback

```yaml
feedback:
  - issue: "Element 4 user-depth-flag description drops parenthetical example present in discovery-identity"
    why: >
      The SKILL.md claims at line 146 that it mirrors discovery-identity's Element 4 as the canonical
      source and that "any drift is a finding." The handoff also claims verbatim mirroring with only
      category-name substitutions. The missing parenthetical — "(subjects often signal this explicitly:
      'that one landed', 'I want to stay here longer')" — is neither a category name nor a framework
      name; its absence is a content drift not covered by the category-substitution exception.
      The facilitator's ability to recognise depth signals is operationally important; the example
      is not decorative.
    suggestion: >
      Add the parenthetical back to the user-depth-flag sentence in Element 4 (line 156) so it reads
      identically to discovery-identity's line 152: "The `user-depth-flag` is a boolean recording
      whether the user flagged the question as producing depth (subjects often signal this explicitly:
      'that one landed', 'I want to stay here longer')."
    files:
      - ".frameworks/discovery/routes/discovery-positioning/SKILL.md"

  - issue: "Handoff Boundaries line citations are all off by 1"
    why: >
      The handoff's Acceptance Reasoning claims that the seven required Boundaries statements appear
      at lines 175, 177, 179, 181, and 183. Those lines are blank separators. The actual content
      lines are 176, 178, 180, 182, and 184. While the statements themselves are present and correct,
      the off-by-one citations mean a reader using those line numbers to spot-check would land on
      blank lines, not the claimed prose. The two-pass-acceptance-audit lesson requires handoff
      claims to be specific enough for independent verification; claims pointing to blank lines
      do not meet that bar.
    suggestion: >
      Correct the Boundaries line citations in the handoff to 176, 178, 180, 182, and 184.
      Note that "Runs in the main conversation thread." and "Does not spawn sub-agents." are part
      of the same paragraph at line 176, not on separate lines.
    files:
      - ".context/praxis/specs/discovery-framework/tasks/disc-5-1/handoffs/generator-result-1.md"
```

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

Two findings require a second pass:

1. **Element 4 `user-depth-flag` content drift** (in the SKILL.md): the parenthetical example "(subjects often signal this explicitly: 'that one landed', 'I want to stay here longer')" is present in discovery-identity's canonical Element 4 but absent in discovery-positioning's Element 4. The file's own canonical-source pin at line 146 declares any drift a finding. The handoff does not acknowledge this deviation.

2. **Handoff Boundaries line citations off by 1** (in the handoff document): all five Boundaries content citations point to blank separator lines rather than the prose lines. The generator should correct the handoff and, if re-submitting the SKILL.md with the fix above, re-verify that the line numbers in the updated handoff reflect the actual file after the fix.
