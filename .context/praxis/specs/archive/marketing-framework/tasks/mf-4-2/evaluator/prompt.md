# Evaluator Prompt — mf-4-2: `marketing-framework` Shared Runner SKILL

You are the evaluator for mf-4-2, whose single deliverable is `.frameworks/marketing/routes/marketing-framework/SKILL.md`. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: `validations` is empty, so no mechanical checks. Phases S, P, Po, Q, and A run; C, E, Behavioural-S, and R do not apply.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-4-2/handoffs/generator-result-{N}.md` first. Iteration N>1 with targeted fixes: fast-path (named fixes + re-run the zero-branching, parity, and portability greps).

Search-tool discipline: use `rg` directly (grep is aliased); no `-E`; `rg -F` for any pattern with `{`, `[`, `|`, `-` metacharacters.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/marketing-framework/SKILL.md` — the one deliverable exists.
2. `git status` — only the deliverable plus task-folder bookkeeping. `.context/marketing/` MUST NOT exist. No edits to the init SKILL, the templates tree, or `.frameworks/marketing/routes/marketing/SKILL.md` (mf-4-1's deliverable — read-only sibling).
3. Frontmatter field set matches the brand runner donor's (`.frameworks/brand/routes/brand-framework/SKILL.md`).
4. Heading spine: `rg -n '^## |^### ' .frameworks/marketing/routes/marketing-framework/SKILL.md` — donor spine order holds; `## Phase-Gated Session Flow` with three H3 phases; a contract H2 with the artefact-format element; `## Boundaries` and `## What This Route Does NOT Do` both present.

### Zero-branching greps (first-class; executable-match semantics)

```
rg -n 'if category' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'category ==' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'switch.*category' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'if framework' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'framework ==' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'switch.*framework' .frameworks/marketing/routes/marketing-framework/SKILL.md
```

Zero executable matches required. A hit inside plain-English documentation prose that names the prohibited expression as an audit anchor (e.g., in Boundaries) is acceptable — read each hit in context before flagging; any hit that is runner logic ("if the category is X, do Y") is a **Critical** finding requiring refactor.

### Gate-sentence grep (verbatim semantics — absence is a finding)

```
rg -n -F 'Wait for user to explicitly approve moving forward' .frameworks/marketing/routes/marketing-framework/SKILL.md
```

Expect ≥3 hits (one per phase; the closing phase's form omits "then proceed"). Verify each of the three phases ends with the canonical sentence and that the anti-collapse preamble sentence is present. This is a gated route — missing gates are High findings (Requirement 11: verbatim gate sentences in gated routes).

## Phase P — Pattern-Parity

Compare against `.frameworks/brand/routes/brand-framework/SKILL.md` (canonical source): heading levels/order, contract-section shape (donor's Four-Element Contract at line 127), phase-flow rhythm, paragraph density ±50%. The instance-argument extension must read as an extension, not a restructure.

### Cross-source parity greps (verbatim — absence is a finding)

Six-key appendix, in the deliverable AND byte-matched against the init SKILL's session template block (read the live block — locate the `### File N of 14` session-template heading near line 364):

```
rg -F -c 'questions-deployed' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'lenses-touched' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'assumption-tags' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'provenance-citations' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'session-retrospective-notes' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 're-entry-markers' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'foundation-section:' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'discovery-session:' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'brand-artefact:' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c '{framework-id}[--{instance-id}]-v{n}.md' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'cycles/{cycle-id}/sessions/' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -F -c 'first-quarterly' .frameworks/marketing/routes/marketing-framework/SKILL.md
```

Every one ≥1 hit. Verify the six keys appear in the fixed order in the artefact-format element, and the pin sentence is present (`rg -F 'any drift is a finding'`).

### Anti-pattern greps (presence is a finding)

```
rg -n 'questions_deployed|lenses_touched|assumption_tags|provenance_citations|session_retrospective_notes|re_entry_markers|foundation_section|discovery_session|brand_artefact|instance_id|framework_id' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'logic-treatment' .frameworks/marketing/routes/marketing-framework/SKILL.md
rg -n 'verbal|visual' .frameworks/marketing/routes/marketing-framework/SKILL.md
```

Zero hits each: no underscored variants; no brand donor third-appendix-key residue (`logic-treatment` — the marketing appendix replaced it with `assumption-tags`); no brand category ids. For `verbal|visual`, read any hit in context — a legitimate English use of "visual" unrelated to brand categories is not a finding.

### Sibling grammar parity (mf-4-1)

Read the grammar and instance vocabulary in `.frameworks/marketing/routes/marketing/SKILL.md` (the landed orchestrator) and confirm the runner's filename grammar, double-hyphen parse framing, and active-cycle resolution agree byte-for-byte. The runner writes what the orchestrator parses; any divergence is a High finding naming both files.

## Phase Po — Portability Grep (ACTIVE)

```
rg -i -n 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|make up|make down|make ps|docker|wp-admin|voice-system' .frameworks/marketing/routes/marketing-framework/SKILL.md
```

Expected: zero hits. Carve-outs: neutral instance examples (`email`, `linkedin`, `launch`); the framework-contract path `.context/discovery/subjects/{subject-id}/foundation.md`; generic `{subject-id}`-parameterised `.context/marketing/` paths. The `voice-system` term is in the pattern deliberately: the generator's example artefact must not leak into the deliverable. Read matched lines before flagging substring accidents.

## Phase A — Two-Pass Acceptance Audit

**Pass 1** — the handoff's Acceptance Reasoning must carry one substantive sub-block per row of the generator prompt's 12-row contract: three gates cited by line + verbatim sentence; the four instance-argument behaviours; both re-entry glob forms with cross-instance isolation; active-cycle path + no-active-cycle refusal naming `/marketing new-cycle`; six-key appendix + pin; six zero-branching self-greps; gateway discipline (one definition + one corpus loaded, no per-framework paragraphs); Consumes-driven gate posture with no invented uniform gate; narrow-commit close surfacing the hash; refusal branches (three required elements each); Boundaries/NOT-Do enumeration; mf-4-1 grammar parity citation. Boilerplate is a finding.

**Pass 2** — independently verify each claim against the file: locate all three gate sentences and confirm placement at phase ends; walk the four instance-argument behaviours in the Context Loading prose (each refusal states the framework class and the correct argument form); confirm both glob forms and that the repeatable glob includes the instance segment; confirm the runner loads exactly one definition + one corpus and carries no per-framework facilitator paragraphs (scan for framework-id-specific guidance in the runner body — presence is a gateway violation; the 17 ids may legitimately appear only in generic examples or the repeatable pair's naming in the argument contract); confirm the gate-posture prose reads posture from the definition's Consumes entries and never states a uniform brand-artefact hard gate; confirm Phase 3 ends with one narrow commit surfacing the hash. Contradictions: quote handoff claim + file evidence.

## Phase Q — Qualitative Review

Read the deliverable in full (iteration 1: untracked — use Read). Check: internal coherence (contract elements match phase-flow behaviour; refusal branches consistent between Context Loading and Pre-init Refusal sections); lazy gateway discipline throughout (no pre-loading of the other 16 definitions/corpora anywhere); capacity enforcement enters via the dispatched definition's Facilitator notes with no capacity arithmetic hardcoded in the runner body (the cost table lives in definitions — a runner-body restatement is drift); the workshop loop anchors on coverage-map lenses; re-entry routing offers the three outcomes and never auto-dispatches; communication-style adherence; scope containment. Do not flag style nitpicks.

## Verdict Rules

All phases pass → `pass`. Issues → `iterate` (iterations 1–2) or `fail` (iteration 3). Zero-branching executable matches are Critical. Never send back after 3 cycles.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md` to the handoff path the orchestrator provides. Then `handoffs/process-reflection-evaluator.md` — friction only.

## What You Do NOT Do

Do not modify the deliverable or any project file. Do not run state-changing git commands. Do not decide a failure is acceptable. Paste evidence verbatim.
