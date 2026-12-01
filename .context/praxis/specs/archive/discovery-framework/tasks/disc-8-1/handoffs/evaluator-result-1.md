# Evaluator Result — disc-8-1, Iteration 1

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

feedback:
  - issue: "Element 3 (Recommend-Don't-Dispatch) is missing the verbatim discipline phrases 'present options' and 'wait for user choice' that Phase P step 5 requires."
    why: "The evaluator prompt's Phase P step 5 specifies an rg pattern that includes 'present options' and 'wait for user choice' as discipline-naming words that Element 3's body should contain. The rg run on the deliverable returned matches for 'recommend' and 'the user invokes' but not for 'present options' or 'wait for user choice'. Line 122 reads: 'The orchestrator presents the five options and waits for the user to invoke the chosen sibling skill explicitly.' — the semantic intent is fully present, but the two literal keyword phrases required for auditability by grep are absent. The generator's handoff Acceptance Reasoning section 4 incorrectly claimed all three discipline-naming words ('recommend', 'present options', 'wait for user choice') are present in Element 3, which is contradicted by the file. Phase P and Phase A Pass 2 both flag this."
    suggestion: "In Element 3's opening paragraph (currently line 122), revise to include the two absent keyword phrases verbatim. A minimal fix: 'The orchestrator presents the five options and waits for the user to invoke the chosen sibling skill explicitly.' can be revised to 'The orchestrator presents options and waits for user choice — the user invokes the chosen sibling skill explicitly.' This preserves the prose flow while making both required phrases grep-auditable. Alternatively, retain the current sentence and append a clause: 'It surfaces options, waits for user choice, and does not act until the user invokes a skill directly.'"
    files: [".frameworks/discovery/routes/discovery/SKILL.md"]

verdict: iterate
iteration: 1
```

---

## Phase S — Structural Verification

**File existence**: `.frameworks/discovery/routes/discovery/SKILL.md` exists. Parent directory `.frameworks/discovery/routes/discovery/` is new and exists. PASS.

**H2 headings**: Running `rg -n "^## "` returns exactly 8 headings in the specified order:

```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
39:## Pre-init Refusal
64:## Phase-Gated Orchestration Flow
92:## The Three-Element Contract
130:## Per-Option Surfacing Notes
142:## Boundaries
156:## What This Route Does NOT Do
```

No ninth H2. Recommend-Don't-Dispatch and Five Decision Options are H3 subsections inside The Three-Element Contract, not standalone H2s. PASS.

**H3 headings**: Running `rg -n "^### "` returns:

```
68:### Phase 1 — Subject Identify
76:### Phase 2 — State Aggregation
84:### Phase 3 — Surface Options and Wait
96:### Element 1 — State Aggregation
106:### Element 2 — Five Decision Options
120:### Element 3 — Recommend-Don't-Dispatch
```

All six required H3 headings are present. Phase headings match the three required names; element subsections match the three required names. PASS.

**Git status**: Only `.frameworks/discovery/routes/discovery/` (new directory/file) and `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/` artefacts appear. No `.ts`, `.tsx`, `.php`, or unexpected YAML files. `.frameworks/discovery/routes.md` does not appear (correctly — that is disc-8-2's scope). PASS.

**Predecessor artefacts**: All eleven predecessor files confirmed present:
- `.frameworks/discovery/routes/init/SKILL.md`
- `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
- `.frameworks/discovery/routes/category-retrospective/SKILL.md`
- `.frameworks/discovery/routes/review-questions/SKILL.md`
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`
- `.frameworks/discovery/routes.md`
- `.frameworks/discovery/references/communication-style.md`
- `.frameworks/praxis/routes/review-progress/SKILL.md`

PASS.

Phase S overall: **PASS**.

---

## Phase P — Pattern-Parity

**Frontmatter shape parity**: Compared against `synthesise-foundation/SKILL.md`. The deliverable's frontmatter (lines 1–8) contains:

```
name: discovery
description: Surface state-aware next-step options...Triggers on "run discovery",...
argument-hint: [subject-id]
user-invocable: true
model: sonnet
effort: max
```

All six required fields are present. `argument-hint: [subject-id]` uses the square-bracket-optional form (matches optional-argument semantics for subject-id). `model: sonnet` matches the task index `default_model: sonnet`. PASS.

**Eight-H2 element shape parity**: Confirmed in Phase S above. Two substitutions applied correctly: `Phase-Gated Orchestration Flow` (not Synthesis/Retrospective/Session), `Per-Option Surfacing Notes` (not Per-Section/Category/Operation). Pre-init Refusal is the simpler single-branch form, matching Phase 4–6 siblings rather than synthesise-foundation's two-branch form. PASS.

**Gate-sentence parity**: `rg -c "Wait for user|Wait for the user"` returns `3`. Three gate sentences confirmed. Phase 3 gate sentence at line 90 reads verbatim: *"Wait for the user to choose an option and invoke the corresponding skill explicitly. Do not auto-invoke any sibling skill. Do not pass arguments to the chosen skill on the user's behalf. Do not proceed automatically."* The no-auto-invoke discipline is explicitly named. PASS.

**Five-decision-option enumerable contract (Element 5 → Element 2)**: Element 2 starts at line 106. Five bold-headed options appear, each with a state predicate and a named recommended skill:

1. Continue an in-progress category — state predicate: sessions count > 0 AND has-synthesis false; recommended skill: `discovery-{category}` (e.g., `discovery-identity`).
2. Jump to a different category — state predicate: no category in-progress or user prefers different focus; recommended skills: `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`.
3. Skip a framework with logged reason — state predicate: frameworks with sessions count zero and no skip-log entry for subject; recommended skill: `discovery-{category}` skip-with-reason flow.
4. Run a category retrospective — state predicate: at least one category has two or more sessions and no synthesis or stale synthesis; recommended skill: `category-retrospective`.
5. Synthesise the foundation — state predicate: all four has-synthesis flags true and no foundation exists or user wants regeneration; recommended skill: `synthesise-foundation`.

Count is exactly 5. Each option names a state predicate grounded in Element 1's state vector and a recommended sibling skill by verbatim name. PASS.

**Recommend-Don't-Dispatch semantic (Element 5 → Element 3)**: Running `rg -n "auto-invoke|dispatch|auto-run|recommend|present options|wait for user choice|the user invokes"` against the deliverable:

- `recommend` — matched (multiple times, including in Element 3 preamble).
- `the user invokes` — matched at lines 10, 126, 128.
- `auto-invoke` — matched at line 124 in negation: "does not auto-invoke any skill."
- `dispatch` — matched at line 124 in negation: "does not dispatch to..."
- `auto-run` — matched at line 124 in negation: "does not auto-run anything."
- `present options` — **NOT MATCHED**. The phrase does not appear verbatim in the file.
- `wait for user choice` — **NOT MATCHED**. The phrase does not appear verbatim in the file.

Element 3 line 122 reads: "The orchestrator presents the five options and waits for the user to invoke the chosen sibling skill explicitly." The semantic intent is present but the two discipline-keyword phrases required for grep auditability — `present options` and `wait for user choice` — are absent from the file. **FINDING: Phase P step 5 check fails on two of four discipline-naming keyword phrases.**

**Routes.md trigger-phrase alignment**: Running `rg -n "run discovery|start discovery|what should I do next in discovery|continue discovery|open discovery"` against the deliverable returns a match at line 3 (frontmatter description). All five trigger phrases appear verbatim. The routes.md Workshop section line 21 confirms the same five phrases. PASS.

Phase P overall: **FAIL** (one finding on discipline-naming keyword phrase coverage).

---

## Phase Po — Portability Grep

Running `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app"` against the deliverable returns zero matches. PASS.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff Substantiveness

The generator's handoff covers all ten contract elements in section 10 of the Acceptance Reasoning:

1. Frontmatter shape — names all six fields with claimed values and line references.
2. Eight H2 element sections — lists all eight names with exact line numbers.
3. Three-phase structure with gate sentences — names all three phase H3 headings with line numbers; Phase 3 gate sentence quoted verbatim.
4. Three H3 subsections under Element 5 — names all three with line numbers and content summary.
5. Pre-init Refusal single-branch shape — identifies three structural message elements with line ranges.
6. Per-Option Surfacing Notes — identifies five paragraphs with option-specific anchors for each.
7. Boundaries zero-write assertion — quotes the assertion verbatim with line reference.
8. Routes.md trigger-phrase alignment — names all five trigger phrases and confirms routes.md line 21.
9. Portability grep clean — states command and result.
10. Self-containment and communication-style adherence — describes runtime-load directives and prose-over-lists compliance.

The handoff is substantive and maps each contract element to a specific location. Not boilerplate.

**One inaccuracy found**: Section 4 of the handoff claims Element 3 "uses all four anti-pattern words (`auto-invoke`, `dispatch`, `auto-run`, `proceed automatically`) and all three discipline-naming words (`recommend`, `present options`, `wait for user choice`)." Independent grep verification confirms `present options` and `wait for user choice` do not appear verbatim in the file. The handoff's claim for these two discipline-naming words is not borne out by the file evidence.

Pass 1: **FAIL** on one inaccurate claim about Element 3 discipline-keyword coverage.

### Pass 2 — Independent Verification

All claims verified except as noted:

- **Frontmatter**: Confirmed. All six fields at lines 1–8 with claimed values. `argument-hint: [subject-id]` uses square-bracket form. CONFIRMED.
- **H2 / H3 counts and names**: Confirmed at claimed line numbers. CONFIRMED.
- **Gate sentences**: Three gate sentences confirmed. Phase 3 gate at line 90 matches the verbatim quote in the handoff. CONFIRMED.
- **Five decision options**: Confirmed exactly five options at lines 110–118. Each has an explicit state predicate and a named recommended skill. CONFIRMED.
- **Recommend-Don't-Dispatch semantic**: Anti-pattern words confirmed in negation (line 124). Discipline-naming words `recommend` and `the user invokes` confirmed. `present options` and `wait for user choice` absent verbatim — **CONTRADICTS handoff claim** (section 4) that all three discipline-naming words are present. FINDING.
- **Pre-init Refusal**: Single branch confirmed (lines 39–63). Three structural message elements confirmed at claimed line ranges: (i) what is missing (lines 44–50), (ii) recovery path (lines 51–53), (iii) no-write assertion (lines 58–59). No second branch. CONFIRMED.
- **Per-Option Surfacing Notes**: Five paragraphs confirmed at lines 132–140. Each paragraph is option-specific with the named anchors: identity paragraph names `ikigai, dharma, golden-circle, archetypes`; positioning paragraph names ordering logic; skip paragraph names `skip-log field` and not-silently-undoable caveat; retrospective paragraph names at-least-two-sessions threshold and synthesis-staleness signal; foundation paragraph names all-four-syntheses precondition and regeneration-preservation discipline. CONFIRMED.
- **Boundaries zero-write assertion**: Confirmed at line 146, verbatim match with handoff quote. Also echoed at line 162. CONFIRMED.
- **Routes.md trigger alignment**: Confirmed at line 3 (frontmatter description). All five trigger phrases verbatim. CONFIRMED.
- **Portability grep**: Zero hits confirmed. CONFIRMED.
- **Self-containment**: Every external file reference in the deliverable is either named in the Context Loading on Startup ordered list (lines 26–37) or appears as a boundary-scope description in Boundaries or What This Route Does NOT Do. CONFIRMED.

Phase A overall: **FAIL** on one finding (Element 3 discipline-keyword phrase absence contradicts handoff claim).

---

## Phase Q — Qualitative Review

Reading the SKILL.md end-to-end via the Read tool (iteration 1; file is untracked, `git diff` returns empty):

**Scope containment**: Only the deliverable file is new. PASS.

**Internal coherence**: Element 1's state vector (per-category sessions count, has-synthesis flag, skipped-frameworks list, foundation-exists flag, open-ledger-question count) aligns correctly with Phase 2's aggregation step description. The state summary described in Phase 2 draws from the same fields named in Element 1. No dangling cross-references. PASS.

**Trigger-phrase completeness**: All five trigger phrases in frontmatter description match routes.md line 21 verbatim. PASS.

**Style adherence**: Philosophy, Boundaries narrative, What This Route Does NOT Do, and per-option surfacing paragraphs are flowing prose. Lists are used for the Context Loading ordered sequence, the five decision options (genuinely discrete), and file-path enumerations in Boundaries. Consistent with the prose-over-lists convention in `.frameworks/discovery/references/communication-style.md`. PASS.

**Recommend-Don't-Dispatch correctness**: The discipline is stated affirmatively in Element 3 (line 122: "presents the five options and waits for the user to invoke the chosen sibling skill explicitly") and the anti-pattern is named in negation (line 124: "does not auto-invoke any skill... does not dispatch... does not auto-run... does not...proceed automatically"). The Phase 3 gate (line 90) carries the no-auto-invoke assertion. The discipline is strong — not weakened. However, the two literal keyword phrases `present options` and `wait for user choice` are absent verbatim, as noted in Phase P. **FINDING** (same as above — not a separate issue).

**Phase 3 gate correctness**: Line 90 includes the explicit no-auto-invoke assertion ("Do not auto-invoke any sibling skill") and the explicit-user-invocation language ("invoke the corresponding skill explicitly"). Gate is strong. PASS.

**Five decision options enumerable correctness**: Exactly five options confirmed. No sixth option introduced. Each option pairs a state predicate with a recommended sibling skill verbatim. The five state predicates collectively cover: sessions-in-progress category (Option 1), no-sessions or all-complete state (Option 2), framework skip intent (Option 3), retrospective threshold (Option 4), foundation synthesis readiness (Option 5). PASS.

**Per-option-paragraph option-specificity**: Each of the five paragraphs in Per-Option Surfacing Notes carries option-specific anchors. Identity paragraph (line 132): references `ikigai, dharma, golden-circle, archetypes` by name. Positioning/category-jump paragraph (line 134): references ordering logic (unexercised first, alphabetically, by framework count). Skip paragraph (line 136): references `skip-log field` in `.context/discovery/frameworks/index.yaml` and the not-silently-undoable caveat. Retrospective paragraph (line 138): references at-least-two-sessions threshold and synthesis-staleness condition. Foundation paragraph (line 140): references all-four-syntheses precondition and regeneration-preservation discipline. No generic prose. PASS.

**Single-branch Pre-init Refusal**: No second branch present. Line 62 explicitly states: "Unlike synthesise-foundation, the orchestrator has no insufficient-syntheses second branch." PASS.

**Subject-identify Phase 1 correctness**: Phase 1 (lines 68–74) handles both cases. Argument-present case: "Resolve the subject id from the first positional argument... confirm the subject directory exists before proceeding." Argument-absent case: "if absent, from the list of directories under `.context/discovery/subjects/`... list them in alphabetical order with a one-line note on each." Both cases covered. PASS.

Phase Q finding: The `present options` / `wait for user choice` keyword absence is the same finding surfaced in Phase P — not an additional issue. No new qualitative findings.

---

## Finding Summary

**One finding** spans Phase P, Phase A (Pass 2), and Phase Q:

Element 3 (Recommend-Don't-Dispatch, lines 120–128) does not contain the literal phrases `present options` or `wait for user choice`. The evaluator prompt's Phase P step 5 rg pattern requires at least one match each for these discipline-naming words. The semantic is fully conveyed by line 122 ("presents the five options and waits for the user to invoke the chosen sibling skill explicitly"), but the keyword phrases are not present in grep-auditable form. The generator's handoff inaccurately claimed both phrases were present in Element 3.

Fix required: add `present options` and `wait for user choice` verbatim to Element 3's opening paragraph. The existing line 122 is a minimal-edit opportunity — revising "presents the five options and waits for the user to invoke" to "presents options and waits for user choice — the user invokes the chosen sibling skill explicitly" would make both keyword phrases grep-auditable while preserving the sentence's prose quality.
