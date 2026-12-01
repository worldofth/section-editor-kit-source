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
  overall: passed

# Phase Notes
phase_notes:
  S1: "pass — file exists at .frameworks/discovery/routes/discovery-framework/SKILL.md"
  S2: "pass — all six frontmatter fields present and correct: name: discovery-framework; description begins with 'Run one conversational discovery framework session against a subject.'; argument-hint: <subject-id> <framework-id>; user-invocable: true; model: opus; effort: max"
  S3: "pass — all seven H2 sections present in exact required order: Philosophy and Lifecycle Role (line 12), Context Loading on Startup (line 20), Pre-init Refusal (line 36), Phase-Gated Session Flow (line 53), The Four-Element Contract (line 87), Boundaries (line 143), What This Route Does NOT Do (line 157)"
  S4: "pass — exactly three Phase H3s: Phase 1 — Subject Load and Re-entry Check (line 57), Phase 2 — Conversational Workshop Loop (line 65), Phase 3 — Artefact Close (line 75). No Phase 4 survives."
  S5: "pass — exactly four Element H3s: Element 1 — Re-entry Detection (line 91), Element 2 — Coverage-Map Tracking (Manual, v1) (line 105), Element 3 — Session-Artefact Format (line 113), Element 4 — Commit Discipline (line 128). No Element 5 survives."
  S6: "pass — all seven anti-pattern greps return zero hits: Per-Framework Facilitator Notes (exit 1), skipped-frameworks (exit 1), question-ledger (exit 1 — the iter-1 finding is confirmed resolved), multi-framework (exit 1), skip-log (exit 1), Skip-with-Reason (exit 1), category/framework-id conditional branching (exit 1). General skip hand-inspection: only two acceptable generic occurrences ('skip the retrospective prompt' in Phase 3, 'Does not skip the commit step' in What This Route Does NOT Do) — both are generic usage, not v1 Element 2 surfaces."
  S7: "pass — all four referenced paths exist: .context/discovery/frameworks/ikigai.md, .context/discovery/questions/ikigai/index.yaml, .frameworks/discovery/routes/discovery/SKILL.md, .frameworks/discovery/references/communication-style.md"
  S8: "pass — git status shows only .frameworks/discovery/routes/discovery-framework/ (new, untracked) and task bookkeeping files (.context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/index.yaml modified, various handoff .md files untracked). No source code files (.ts, .tsx, .php), no YAML or markdown outside the deliverable tree."
  P1: "pass — H2 set mirrors v1 with the two deliberate changes: Five-Element Contract → Four-Element Contract; Per-Framework Facilitator Notes deleted (no replacement). All other five H2 sections (Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, Boundaries, What This Route Does NOT Do) appear in matching order."
  P2: "pass — frontmatter field set (name, description, argument-hint, user-invocable, model, effort) matches v1 convention exactly."
  P3: "pass — SKILL body is predominantly flowing prose paragraphs. Bullet lists appear only at genuinely enumerable surfaces: Context Loading numbered load sequence (items 1–7), Element 1 routing options (Continue / Fresh v{n+1} / Switch — three-item bulleted list), Element 3 YAML appendix key descriptions (four bulleted entries), Element 4 commit sequence (four numbered steps). No section is predominantly bulleted."
  Po: "skipped — praxis-framework content authored AT this project FOR this project's discovery framework workflow. Rationale documented in evaluator prompt Phase Po section."
  Q1: "pass — SKILL instructs runtime to read framework definitions (.context/discovery/frameworks/{framework-id}.md), question indices (.context/discovery/questions/{framework-id}/index.yaml), and preferences (.context/discovery/config/preferences.yaml) at dispatch. No content is assumed; all reads are conditional on runtime state."
  Q2: "pass — Phase 1 gate: 'Wait for user to explicitly approve moving forward, then proceed to Phase 2.' Phase 2 gate: 'Wait for user to explicitly approve moving forward, then proceed to Phase 3.' Phase 3 gate: 'Wait for user to explicitly approve moving forward.' All three use explicit-approval wait language. No gate collapses into an autonomous transition."
  Q3: "pass — Boundaries section (line 145) states: 'Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents. The three phase gates are required for re-entry — they are load-bearing rather than ceremonial, and they are what makes mid-session close-and-resume possible.'"
  Q4: "pass — Philosophy and Lifecycle Role section (line 16) states: 'You are a single-voice facilitator dialoguing directly with the user in the main conversation thread. This SKILL does not spawn sub-agents, does not delegate to sibling routes, and does not orchestrate parallel work.'"
  Q5: "pass — Element 3 YAML appendix (lines 122–126) lists exactly four required keys: questions-deployed, lenses-touched, session-retrospective-notes, re-entry-markers. skipped-frameworks is absent."
  Q6: "pass — Context Loading step 3 reads the registry only to locate the single entry matching the supplied framework id; step 4 reads only {framework-id}.md; step 5 reads only {framework-id}/index.yaml. No loop or iteration over sibling frameworks. Lazy-context-loading commitment is honoured."
  Q7: "pass — Element 4 commit discipline: one commit per invocation; git add scoped to single artefact path (never git add . or -A); commit subject '{framework-id} session for {subject-id} (v{n})'; 'update' variant for continue-routing case; commit hash surfaced at Phase 3 close gate."

# Verdict
verdict: pass
iteration: 2
```
