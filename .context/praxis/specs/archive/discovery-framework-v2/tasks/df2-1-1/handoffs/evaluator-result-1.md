# Evaluator Result: df2-1-1

```yaml
# Evaluator Result: df2-1-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback
feedback:
  - issue: "S6 anti-pattern grep — `question-ledger` appears once in the deliverable"
    why: >
      The S6 deliberate-deletion sweep requires zero hits for `question-ledger`.
      The term appears at line 169 of `.frameworks/discovery/routes/discovery-framework/SKILL.md`
      inside the `## What This Route Does NOT Do` section:
        "Does not write to a question-ledger. The question-ledger surface is not part
        of the v2 per-framework SKILL contract — coverage gaps that the user chooses
        not to extend are noted in the session artefact's prose and
        `session-retrospective-notes`, not appended to a separate ledger file."
      The generator prompt at line 71 explicitly instructed the generator to include
      this statement in `## What This Route Does NOT Do`, but at line 81 it also
      stated "No `question-ledger` references" and at line 112 directed a zero-hit
      confirmation. This internal contradiction in the generator prompt caused the
      finding. The evaluator's S6 sweep is an absolute anti-pattern check: presence
      anywhere in the deliverable is a finding, regardless of section. The S6
      wording does not carve out an exemption for `## What This Route Does NOT Do`.
    suggestion: >
      Remove the `question-ledger` mention from `## What This Route Does NOT Do`
      entirely, or rephrase so the term does not appear. The negative intent —
      that coverage gaps go into the artefact's prose and `session-retrospective-notes`
      rather than a ledger file — can be expressed without naming the v1 surface.
      For example: "Does not write coverage gaps to any external ledger file. Gaps
      the user chooses not to extend are noted in the session artefact's prose and
      `session-retrospective-notes`." This preserves the semantic intent, removes
      the prohibited term, and passes the S6 sweep.
    files:
      - ".frameworks/discovery/routes/discovery-framework/SKILL.md"

# Phase Notes
phase_notes:
  S1: "pass — file exists at .frameworks/discovery/routes/discovery-framework/SKILL.md"
  S2: "pass — all six frontmatter fields present: name, description (begins with required text), argument-hint, user-invocable, model: opus, effort: max"
  S3: "pass — all seven H2 sections present in exact required order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Boundaries, What This Route Does NOT Do"
  S4: "pass — exactly three Phase H3s: Phase 1 — Subject Load and Re-entry Check, Phase 2 — Conversational Workshop Loop, Phase 3 — Artefact Close. No Phase 4 (Framework Filter and Ordering) survives."
  S5: "pass — exactly four Element H3s: Element 1 — Re-entry Detection, Element 2 — Coverage-Map Tracking (Manual, v1), Element 3 — Session-Artefact Format, Element 4 — Commit Discipline. No Element 5 (Skip-with-Reason Logging) survives."
  S6: "FAIL — `question-ledger` returns one hit (line 169). All other anti-pattern greps (Per-Framework Facilitator Notes, skipped-frameworks, multi-framework, skip-log, Skip-with-Reason, category-conditional branching) return zero hits."
  S7: "pass — all four referenced paths exist: .context/discovery/frameworks/ikigai.md, .context/discovery/questions/ikigai/index.yaml, .frameworks/discovery/routes/discovery/SKILL.md, .frameworks/discovery/references/communication-style.md"
  S8: "pass — git status shows only .frameworks/discovery/routes/discovery-framework/ (new) and task handoff files (.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/). No source code files touched."
  P1: "pass — H2 set mirrors v1 with the two deliberate changes: Five-Element Contract → Four-Element Contract, Per-Framework Facilitator Notes deleted."
  P2: "pass — frontmatter field set (name, description, argument-hint, user-invocable, model, effort) matches v1 convention."
  P3: "pass — SKILL body is predominantly flowing paragraphs with prose-over-lists discipline. Bullet lists appear only at genuinely enumerable surfaces: Context Loading load sequence (numbered list), Element 1 routing options (three-item bulleted list), Element 3 YAML appendix key descriptions (bulleted), Element 4 commit step sequence (numbered), and the H1/prose/separator/YAML appendix file shape in Element 3."
  Po: "skipped — praxis-framework content authored AT this project FOR this project's discovery framework workflow. Rationale documented in evaluator prompt Phase Po section."
  Q1: "pass — SKILL instructs runtime to read framework definitions, question indices, and preferences at dispatch. No assumed content."
  Q2: "pass — Phase 1 gate: 'Wait for user to explicitly approve moving forward, then proceed to Phase 2.' Phase 2 gate: 'Wait for user to explicitly approve moving forward, then proceed to Phase 3.' Phase 3 gate: 'Wait for user to explicitly approve moving forward.' All three use explicit-approval wait language and no autonomous transitions."
  Q3: "pass — Boundaries section explicitly states: 'Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents. The three phase gates are required for re-entry — they are load-bearing rather than ceremonial.'"
  Q4: "pass — Philosophy and Lifecycle Role explicitly states: 'You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This SKILL does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work.'"
  Q5: "pass — Element 3 YAML appendix lists exactly four required keys: questions-deployed, lenses-touched, session-retrospective-notes, re-entry-markers. skipped-frameworks is absent."
  Q6: "pass — Context Loading steps 4 and 5 read only the single dispatched framework's definition and question index. No loop or category-iteration over sibling frameworks. Step 3 reads the registry index only to locate the single entry matching the framework id."
  Q7: "pass — Element 4 commit discipline: one commit per invocation; git add scoped to single artefact path; commit subject '{framework-id} session for {subject-id} (v{n})'; 'update' variant for continue-routing case; never git add . or -A."

# Verdict
verdict: iterate
iteration: 1
```
