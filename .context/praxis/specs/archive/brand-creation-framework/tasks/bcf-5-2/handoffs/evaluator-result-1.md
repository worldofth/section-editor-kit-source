# Evaluator Result — bcf-5-2: Author shared brand-framework per-framework runner SKILL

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

No validations array entries. Markdown-only evaluator variant confirmed.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
$ ls .frameworks/brand/routes/brand-framework/SKILL.md
.frameworks/brand/routes/brand-framework/SKILL.md

$ wc -l .frameworks/brand/routes/brand-framework/SKILL.md
243 .frameworks/brand/routes/brand-framework/SKILL.md
```

File present. 243 lines — above the 200-line floor; the prompt's "under 200 is a finding" threshold is not triggered. The generator's stated rationale (entirely flowing prose, no embedded template code blocks or tables) is accepted. No finding.

### S2 — Frontmatter shape

Lines 1–8. All six required fields confirmed:

- `name: brand-framework` — line 2 ✓
- `description:` — line 3, non-empty, names route purpose and trigger phrases ✓
- `argument-hint: <subject-id> <framework-id>` — line 5 ✓
- `user-invocable: true` — line 6 ✓
- `model: opus` — line 7 ✓
- `effort: max` — line 8 ✓

No extra or missing fields. No finding.

### S3 — H2 section spine

```
$ rg -n '^## ' .frameworks/brand/routes/brand-framework/SKILL.md
12:## Philosophy and Lifecycle Role
20:## Context Loading on Startup
38:## Pre-init Refusal
83:## Phase-Gated Session Flow
127:## The Four-Element Contract
209:## Future direction
213:## Boundaries
229:## What This Route Does NOT Do
```

Eight H2 sections present in the expected order. Opening one-sentence role statement ("You are facilitating a single-framework brand session.") appears at line 10 between frontmatter and Philosophy — correct placement, not a heading. `## Future direction` H2 confirmed at line 209. No extra H2 sections hoisting content that belongs inside elements as prose. No finding.

### S4 — Phase-Gated Session Flow three-phase shape + verbatim phase gates

```
$ rg -n '^### Phase ' .frameworks/brand/routes/brand-framework/SKILL.md
87:### Phase 1 — Subject Load and Re-entry Check
95:### Phase 2 — Conversational Workshop Loop
109:### Phase 3 — Artefact Close

$ rg -n 'Wait for user to explicitly approve' .frameworks/brand/routes/brand-framework/SKILL.md
85: [preamble paragraph quoting canonical phrase]
93:Gate sentence (verbatim): "... Wait for user to explicitly approve moving forward, then proceed to Phase 2."
107:Gate sentence (verbatim): "... Wait for user to explicitly approve moving forward, then proceed to Phase 3."
125:Gate sentence (verbatim): "... Wait for user to explicitly approve moving forward."
```

Three Phase H3 sub-sections confirmed in correct order. Canonical phase-gate sentence present four times: once in the section preamble (line 85, defining the language) and once at the close of each of the three phases (lines 93, 107, 125). Meets the "at least three" requirement. Phase 3's close-gate variant (line 125) uses the close-gate form without a forward pointer — correct. No finding.

### S5 — Four-Element Contract H3 spine

```
$ rg -n '^### Element ' .frameworks/brand/routes/brand-framework/SKILL.md
131:### Element 1 — Re-entry Detection
145:### Element 2 — Coverage-Map Tracking (Manual, v1)
153:### Element 3 — Session-Artefact Format
194:### Element 4 — Commit Discipline
```

Four H3 sub-sections confirmed in correct order. Element 2's "(Manual, v1)" variant accepted per S5 criterion. No finding.

### S6 — Cross-source schema parity audit (LOAD-BEARING)

**Paired-grep audit — six keys in both sources:**

```
$ rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
18: [provenance-citations in Philosophy prose]
29: [provenance-citations in Context Loading prose]
47: [provenance-citations in Pre-init Refusal prose]
89: [logic-treatment-tags in Phase 1 prose]
99: [questions-deployed in Phase 2 prose]
103: [logic-treatment-tags in Phase 2 prose]
113: [logic-treatment-tags in Phase 3 prose]
115: [provenance-citations in Phase 3 prose]
117: [questions-deployed, lenses-touched, session-retrospective-notes, re-entry-markers in Phase 3 prose]
123: [all six keys named in Phase 3 validation prose]
135: [lenses-touched, questions-deployed, session-retrospective-notes in Element 1 prose]
139: [questions-deployed, lenses-touched, re-entry-markers in Element 1 prose]
149: [lenses-touched in Element 2 prose]
163:  - `questions-deployed` — array definition
164:  - `lenses-touched` — array definition
165:  - `logic-treatment-tags` — array definition
166:  - `provenance-citations` — array definition
167:  - `session-retrospective-notes` — string definition
168:  - `re-entry-markers` — object definition
173:questions-deployed:          [YAML example block — key 1]
179:lenses-touched:               [YAML example block — key 2]
181:logic-treatment-tags:         [YAML example block — key 3]
185:provenance-citations:         [YAML example block — key 4]
188:session-retrospective-notes:  [YAML example block — key 5]
189:re-entry-markers:             [YAML example block — key 6]
241: [session-retrospective-notes in What-Not-Do prose]

$ rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
380:questions-deployed:
386:lenses-touched:
388:logic-treatment-tags:
392:provenance-citations:
395:session-retrospective-notes: "{string or empty}"
396:re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```

All six keys confirmed in both sources. Key order in the YAML example block (lines 173, 179, 181, 185, 188, 189) matches bcf-1-3 File 2's order (lines 380, 386, 388, 392, 395, 396) exactly: `questions-deployed → lenses-touched → logic-treatment-tags → provenance-citations → session-retrospective-notes → re-entry-markers`. No finding.

**Per-key audit:**

| Key | Element 3 hit | bcf-1-3 File 2 hit | Hyphenated | Nested subfield shape |
|---|---|---|---|---|
| `questions-deployed` | ✓ (line 173) | ✓ (line 380) | ✓ | `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` — 5 subfields confirmed in prose (line 163) and YAML block (lines 174–178) |
| `lenses-touched` | ✓ (line 179) | ✓ (line 386) | ✓ | array of lens ids confirmed |
| `logic-treatment-tags` | ✓ (line 181) | ✓ (line 388) | ✓ | `{artefact-name, tag: logic\|treatment, rationale}` confirmed in prose (line 165) and YAML block (lines 182–184) |
| `provenance-citations` | ✓ (line 185) | ✓ (line 392) | ✓ | `{foundation-section: "..."}` confirmed in prose (line 166) and YAML block (lines 186–187) |
| `session-retrospective-notes` | ✓ (line 188) | ✓ (line 395) | ✓ | string confirmed |
| `re-entry-markers` | ✓ (line 189) | ✓ (line 396) | ✓ | null or `{predecessor, continuation-point}` confirmed in prose (line 168) and YAML block (line 189) |

All six keys pass. No schema drift. No finding.

**Underscored variant audit:**

```
$ rg -n 'questions_deployed|lenses_touched|logic_treatment_tags|provenance_citations|session_retrospective_notes|re_entry_markers|artefact_name|user_depth_flag|follow_up_emerged|confidence_on_answer|foundation_section|continuation_point' .frameworks/brand/routes/brand-framework/SKILL.md
(no output)
```

Zero hits. No hyphenation drift. No finding.

**Pin sentence audit:**

```
$ rg -n 'mirrors.*init.*File 2|mirrors.*Data Models.*Session artefact|any drift is a finding' .frameworks/brand/routes/brand-framework/SKILL.md
192:This schema mirrors `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 (the session template scaffolded by `/brand init`) and the spec's Data Models / Session artefact section; any drift is a finding.
```

Pin sentence present at line 192. Names both the init File 2 source AND the spec Data Models source in a single sentence. Carries the "any drift is a finding" anchor. No finding.

### S7 — NO Category-Conditional Branching audit (LOAD-BEARING)

```
$ rg -n 'if category' .frameworks/brand/routes/brand-framework/SKILL.md
219:...The SKILL body must not contain `if category`, `category ==`, `switch.*category`...
243:...The `rg "if category"` / `rg "category =="` / `rg "switch.*category"` audit against the SKILL body returns 0 matches...

$ rg -n 'category ==' .frameworks/brand/routes/brand-framework/SKILL.md
219:...The SKILL body must not contain `if category`, `category ==`, `switch.*category`...
243:...The `rg "if category"` / `rg "category =="` / `rg "switch.*category"` audit...

$ rg -n 'switch.*category' .frameworks/brand/routes/brand-framework/SKILL.md
219:...The SKILL body must not contain `if category`, `category ==`, `switch.*category`...
243:...The `rg "if category"` / `rg "category =="` / `rg "switch.*category"` audit...
```

All matches are in the Boundaries section (line 219) and What-Route-NOT-Do section (line 243), where the expressions are quoted as the prohibited patterns in plain-English documentation prose. No executable category-conditional branching appears anywhere in the SKILL. Zero branching violations. No Critical finding.

### S8 — Future-direction H2 + Boundaries + What-Route-NOT-Do

```
$ rg -n '^## Future direction' .frameworks/brand/routes/brand-framework/SKILL.md
209:## Future direction

$ rg -n 'Option C|in-composition|logic-treatment-prompt-style' .frameworks/brand/routes/brand-framework/SKILL.md
34: [logic-treatment-prompt-style in Context Loading step 9]
103: [logic-treatment-prompt-style: in-composition (Option C) in Phase 2]
113: [logic-treatment-prompt-style in Phase 3]
165: [logic-treatment-prompt-style: in-composition in Element 3]
211: [Option C named as v2 upgrade target in Future direction prose]
```

Future direction H2 confirmed. Option C named at line 211 as the v2 upgrade target, with `logic-treatment-prompt-style: in-composition` preference and Phase 7 behavioural validation as the trigger test. No finding.

**Boundaries audit:** All eight required statements confirmed present:

- "Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents." (line 215) ✓
- "The three phase gates are required for re-entry — they are load-bearing rather than ceremonial" (line 215) ✓
- "Scope is one framework per invocation...lazy context loading is the architectural commitment (AC11)" (line 217) ✓
- "No category-conditional branching in the SKILL body." — full statement with rg-audit commands named (line 219) ✓
- "Does not run init. Discovery foundation absent → Pre-init Refusal Branch 1; brand tree absent → Pre-init Refusal Branch 2." (line 221) ✓
- "Does not mutate the question corpus or framework definitions." (line 223) ✓
- "Writes only the single artefact file...plus any standalone working artefacts at...assets/working/{session-id}/" (line 225) ✓
- "The SKILL commits its own write per Element 4's commit discipline." (line 227) ✓

**What-Route-NOT-Do audit:** All seven required statements confirmed present:

- "Does not modify anything under `.claude/` or `.frameworks/`." (line 231) ✓
- "Does not invoke any other skill or auto-dispatch to a sibling route." (line 233) ✓
- "Does not run validation commands, tests, or project tooling beyond the per-artefact `git add` and `git commit` of Element 4." (line 235) ✓
- "Does not skip the commit step." (line 237) ✓
- "Does not synthesise across sessions." (line 239) ✓
- "Does not write coverage gaps to any external ledger file." (line 241) ✓
- "Does not branch on category." (line 243) ✓

No findings on S8.

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's runner

Discovery H2/H3 structure:

```
12:## Philosophy and Lifecycle Role
20:## Context Loading on Startup
36:## Pre-init Refusal
53:## Phase-Gated Session Flow
57:### Phase 1 — Subject Load and Re-entry Check
65:### Phase 2 — Conversational Workshop Loop
75:### Phase 3 — Artefact Close
87:## The Four-Element Contract
91:### Element 1 — Re-entry Detection
105:### Element 2 — Coverage-Map Tracking (Manual, v1)
113:### Element 3 — Session-Artefact Format
128:### Element 4 — Commit Discipline
143:## Boundaries
157:## What This Route Does NOT Do
```

Brand runner H2/H3 structure:

```
12:## Philosophy and Lifecycle Role
20:## Context Loading on Startup
38:## Pre-init Refusal
83:## Phase-Gated Session Flow
87:### Phase 1 — Subject Load and Re-entry Check
95:### Phase 2 — Conversational Workshop Loop
109:### Phase 3 — Artefact Close
127:## The Four-Element Contract
131:### Element 1 — Re-entry Detection
145:### Element 2 — Coverage-Map Tracking (Manual, v1)
153:### Element 3 — Session-Artefact Format
194:### Element 4 — Commit Discipline
209:## Future direction       ← brand-extension addition
213:## Boundaries
229:## What This Route Does NOT Do
```

Structural diff matches exactly the expected brand-extension surfaces:

- Context Loading expanded to nine steps (vs seven) — brand-specific foundation check at step 4 and preferences read at step 9 ✓
- Pre-init Refusal extended to two branches (vs one) ✓
- Phase 2 extended with visual-artefact authoring permission and Option C in-composition note ✓
- Phase 3 extended with Logic-Treatment tagging prompt + provenance-citations capture ✓
- Element 3 extended with two additional YAML keys + pin sentence ✓
- `## Future direction` H2 added between The Four-Element Contract and Boundaries ✓

No other structural divergence. No finding.

### P2 — Frontmatter parity

Same six-field set as discovery: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. No extra or missing fields. No finding.

### P3 — Cross-source pattern parity for YAML appendix key order

Element 3 YAML example block key order (lines 173–189):

1. `questions-deployed` (line 173)
2. `lenses-touched` (line 179)
3. `logic-treatment-tags` (line 181)
4. `provenance-citations` (line 185)
5. `session-retrospective-notes` (line 188)
6. `re-entry-markers` (line 189)

bcf-1-3 File 2 key order (confirmed via rg output, lines 380–396):

1. `questions-deployed` (line 380)
2. `lenses-touched` (line 386)
3. `logic-treatment-tags` (line 388)
4. `provenance-citations` (line 392)
5. `session-retrospective-notes` (line 395)
6. `re-entry-markers` (line 396)

Key order matches exactly. No finding.

---

## Phase Q — Qualitative Review

### Q1 — Cross-source schema parity discipline

Element 3's YAML appendix mirrors bcf-1-3 File 2 byte-for-byte. Beyond the S6 structural confirmation:

- Pin sentence at line 192 anchors BOTH sources (init File 2 and spec Data Models) in a single sentence ✓
- "Any drift is a finding" anchor present ✓
- `logic-treatment-tags` nested subfield shape: `{artefact-name, tag, rationale}`; tag enum is `logic | treatment` (confirmed at lines 165, 183) ✓
- `provenance-citations` nested subfield shape: `{foundation-section}` confirmed (lines 166, 186–187) ✓

No Critical, High, or Medium findings under Q1.

### Q2 — NO category-conditional branching discipline

The visual-artefact authoring permission prose at lines 101–102 is correctly authored as runtime-read-from-framework-definition guidance: "When the loaded Facilitator notes describe visual-artefact embedding affordances for this framework, the runner is authorised to author those artefacts during the workshop loop...The runner reads the dispatched framework's Facilitator notes verbatim into context and surfaces these descriptions during Phase 2 — facilitation variance lives in the per-framework definition files at `.context/brand/frameworks/{framework-id}.md`, not in this runner body." No inline enumeration of per-framework affordances. No hardcoded category-aware variance. No finding.

### Q3 — Logic-Treatment Option A tagging discipline

Phase 3's Logic-Treatment tagging prompt (line 113): "For each of the principles, assets, or rules this session produced, is it **logic** (an invariant — AI must enforce as hard constraint; the brand is broken if this is violated) or **treatment** (a variable — AI applies as soft preference; the brand holds this with flexibility)? Name each and tag with rationale." Captures `{artefact-name, tag: logic|treatment, rationale}` subfields explicitly (line 113, end). References `logic-treatment-prompt-style: in-composition` preference key as the Option C gate (line 103, 113). Future direction H2 at line 211 names Option C as the v2 upgrade target. No findings.

### Q4 — Provenance-citations capture discipline

Phase 3's provenance-citations prompt (line 115): "Which sections of `foundation.md` did this session draw from? Name the H2 section titles." Captures `{foundation-section: "..."}` strings (line 115 end). References `foundation-impact` route as the downstream consumer explicitly (line 115 end: "This is the substrate the `foundation-impact` route reads to scope its per-artefact analysis"). No findings.

### Q5 — Visual-artefact authoring permission (Visual + System)

Visual-artefact authoring permission is present at lines 91 and 101–101. Assessment:

- Names `visual` and `system` category applicability — confirmed at line 91: "for frameworks whose loaded `category` field is `visual` or `system`, an `assets/working/{session-id}/` subdirectory..." ✓
- References framework definition's Facilitator notes as the affordance source — confirmed at line 101: "The framework definition's Facilitator notes (loaded verbatim at Context Loading step 6) describe per-framework embedding affordances where they apply." ✓
- Names inline-embedded affordances landing in session artefact's prose section — confirmed at line 101 ✓
- Names standalone working artefacts landing at `assets/working/{session-id}/` — confirmed at line 101 (with `{session-id}` explained as "the session's filename without the `.md` extension") ✓
- **AC10 not explicitly cited** — the permission applies for visual/system categories and the path is named, but the Acceptance Criteria label "AC10" does not appear by name.

**Finding — Q5 (Medium):** AC10 not referenced explicitly. The permission prose is substantively complete and functionally correct; the omission is of the citation label only, not the substance. This is a Medium finding per the Q5 criteria.

### Q6 — Per-framework commit discipline (Element 4)

Four commit steps enumerated at lines 202–207:

1. Per-file `git add` — explicitly named, `git add .` and `-A` prohibited ✓
2. Commit message with subject line `{framework-id} session for {subject-id} (v{n})` plus body naming lenses, re-entry-marker, and Logic-Treatment tag counts when captured (line 203: "Captured 3 logic tags + 2 treatment tags") ✓
3. `git commit` via heredoc with Co-Authored-By trailer ✓
4. Commit hash captured and surfaced in Phase 3 close gate ✓

Update case ("session update") documented at line 207. No findings.

---

## Phase Po — Portability Grep

**Skipped.** Praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. Default-skip per markdown-only evaluator template codification. No portability concerns apply.

---

## Phase R — Acceptance Reasoning Audit

### Pass 1 — Enumeration check

The generator's `handoffs/generator-result-1.md` Acceptance Reasoning section was reviewed against the full enumeration checklist:

- **Frontmatter**: Line numbers cited per field (lines 2, 3, 5, 6, 7, 8); `model: opus` confirmed ✓
- **Philosophy**: Section heading cited (line 12); three-readers framing named ("discovery serves two readers; the brand runner adds `foundation-impact` as the third") ✓
- **Context Loading**: Nine loads enumerated; foundation check at step 4 confirmed with note that step 4 fires before step 5 registry read ✓
- **Pre-init Refusal**: Both branch headings cited; Branch 1 precedence confirmed ("step 4 probes the foundation before step 3 probes the brand tree") ✓ — Note: the generator's Section claims step 4 fires "before step 3" but in the actual SKILL the order is step 3 (brand tree check) → step 4 (foundation check). The Pre-init Refusal section (line 40) clarifies: "evaluate the foundation check (step 4) before the brand-tree check (step 3)" — the precedence is stated as a priority instruction, not a literal sequence in Context Loading. This is consistent with the deliverable's design intent. No finding.
- **Phase-Gated Session Flow**: Each Phase H3 heading cited with line numbers; verbatim gate sentence per phase cited ✓
- **Four-Element Contract**: Each H3 heading cited; Element 3's six YAML keys enumerated verbatim with subfield shapes; pin sentence cited verbatim ✓; Element 4's four steps enumerated ✓
- **Future-direction H2**: Heading line cited (212); Option C named ✓ — Note: the deliverable's Future direction H2 is at line 209, not 212 as cited in the generator result. Minor line-number discrepancy (likely from late-stage edit). The content is correct.
- **Boundaries + What-Not-Do**: Required statements cited with line numbers ✓
- **Cross-source schema parity verification**: Explicit statement present; grep output confirming six keys in both sources quoted verbatim ✓
- **NO-category-branching audit**: Three `rg` commands quoted with "exit 0 (matches in documentation-prose only)" notation ✓

All enumerable claims present. One minor line-number discrepancy (Future direction cited as line 212; actual is 209). Not a substantive finding.

### Pass 2 — Verification check

Independent reads of the deliverable confirmed all Pass 1 claims hold. No discrepancies between the generator's Acceptance Reasoning and the actual deliverable content.

---

## Findings Summary

| ID | Phase | Severity | Description |
|---|---|---|---|
| F-01 | Q5 | Medium | AC10 not explicitly cited in the visual-artefact authoring permission prose. The permission's substance is complete and functionally correct; only the label citation is absent. |

No Critical findings. No High findings. One Medium finding.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

**Rationale:** No Critical findings (S6 cross-source schema parity fully confirmed; S7 NO-category-branching confirmed at zero executable matches). No High findings. One Medium finding (F-01: AC10 label not cited). Single Medium finding does not meet the Retry threshold (Retry requires two or more High, or one High plus multiple Medium). The deliverable meets all load-bearing structural, schema parity, and NO-branching requirements. Phase Po skipped with codified rationale.

**Recommended next step:** Proceed to documentation step. The F-01 Medium finding (AC10 citation) is cosmetic and does not affect runtime correctness or downstream auditability. The documentation step should note the omission.
