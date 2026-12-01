# Evaluator Prompt — mf-6-3: `check` route SKILL

You are the evaluator for mf-6-3, whose single deliverable is `.frameworks/marketing/routes/check/SKILL.md` — the marketing framework's ad-hoc idea-evaluation route. The task's `validations` array is empty (markdown-only deliverable); there are no mechanical checks. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S, P, Po, A, and Q run; Phases C, E, R, and Behavioural-S do not apply. Read that template's Search-Tool Discipline, Verdict Rules, and What You Do NOT Do sections at runtime and honour them; the phases below are the task-specific substance.

Working directory: `/data/projects/wp-component-editor/`. Prefix all commands with `cd /data/projects/wp-component-editor/ && `. Do not omit the prefix because your cwd happens to match — literal compliance is what makes the rule auditable.

Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-6-3/handoffs/generator-result-{N}.md` (current iteration) before starting.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/check/SKILL.md` — the deliverable exists. It is the ONLY deliverable.
2. `git status` — the only modified/new files are the deliverable plus task-folder bookkeeping. No source code, no other route files, no donor edits.
3. `ls .context/marketing/` must return "No such file or directory".
4. Frontmatter: `name: check`, `description` (with trigger phrases), `argument-hint`, `user-invocable: true`, `model:` all present between `---` delimiters.
5. Heading spine (donor parity): `rg -n '^## ' .frameworks/marketing/routes/check/SKILL.md` — expect Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, a conversational evaluation flow, a Three-Element Contract, Boundaries, What This Route Does NOT Do, in a coherent order mirroring `.frameworks/brand/routes/check/SKILL.md`'s spine.
6. Four refusal branches: read the Pre-init Refusal section — foundation absent, marketing tree absent, subject not bootstrapped, no active cycle, in that order. Closing-sentence contract: `rg -F -c 'No check was run.' .frameworks/marketing/routes/check/SKILL.md` — expect ≥ 4. Confirm the plan-absent case is NOT among the refusals — it is a named degraded mode (a plan-absent refusal is a **High** finding: it contradicts the human-ratified degradation decision and would make the route useless early-cycle).

## Phase P — Pattern-Parity

Canonical sources: the brand check donor (shape only), the synthesise-plan SKILL's Plan Schema element, init File 7 (capacity block) and File 13 (plan section names), the spec Data Models `check/` line, and the landed siblings' refusal shape. Read the live blocks (locate by heading, not line number) and compare against the deliverable's restatements.

Verbatim greps (absence is a finding) — run each as a separate `rg -F` call against the deliverable:

- `check/{date}-{slug}.md` — ≥ 1 (the note path shape; subject-scoped)
- `Fits the plan` / `Fits with adjustment` / `Outside the plan` (or the deliverable's cased variants — read the assessment section first, then grep the exact outcome names it defines) — ≥ 1 each; exactly three outcomes must be defined
- `## Channel roles` and `## Capacity allocation` — ≥ 1 each (the plan sections the route reads; confirm they match the live synthesise-plan SKILL's section names byte-for-byte)
- `hours-per-week` — ≥ 1 (capacity arithmetic reads the envelope)
- `status: active` — ≥ 1 (cycle resolution)
- `synthesise-plan` — ≥ 1 (the degraded mode's pointer)

Anti-pattern greps (presence is a finding) — each expects 0 hits:

- `Aligned`, `Adjustable`, `Misaligned` — the brand verdict vocabulary. Any hit is a **High** finding: the marketing route set treats these as donor leakage by settled convention (every evaluator since mf-5-1 anti-greps them), and this route — the donor's closest adaptation — is where the leak is most likely
- `.context/brand` — donor path residue
- `foundation-section` used as a read surface for the evaluation (the route evaluates against the plan, not the discovery foundation; the foundation appears only in refusal Branch 1's existence probe)
- `race_stage`, `cycle_id`, `hours_per_week` — underscored variants
- `logic-treatment` — brand donor's replaced key

No-gate check (two-pattern, negation-prose aware): (a) `rg -n -F 'Wait for user to explicitly approve moving forward' .frameworks/marketing/routes/check/SKILL.md`; (b) for each hit, read the line in context — negation-prose hits are legitimate; an actual gate instruction is a **High** finding. Acceptance condition: positive hits minus negation-prose hits = 0. Cross-check against the generator handoff's stated count. The optional-note offer and the outcome delivery are ordinary conversation, not gates — do not flag them.

Pin sentence: `rg -F 'any drift is a finding' .frameworks/marketing/routes/check/SKILL.md` — ≥ 1, naming the Data Models check entry and init-subject's skeleton. Read it and confirm.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects; the praxis default-skip does NOT apply (spec convention, Phases 1–5 precedent). Run:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/check/SKILL.md
```

Expected: zero matches. Any hit is a portability leak — capture the location, set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

Pass 1: read the generator handoff's Acceptance Reasoning section. It must enumerate (not summarise) at least: frontmatter field set; heading spine; four refusal branches + closing-sentence count; zero-gate count with negation-prose reconciliation; the plan-absent degradation rows (degrade-not-refuse, provisional-against-sources marking, the nothing-to-check-against honest close); the three marketing-native outcomes with the zero-hit result for the three brand verdict words; the capacity-arithmetic requirement (numbers named against the envelope); the ≤10-exchange discipline; the optional-note element (offered once, written only on yes, path shape, self-defined light schema); the note pin with re-grep result; the conditional commit discipline (no note → no commit, staging scoped to the note file); the plan-never-edited boundary; portability self-check. Boilerplate ("all criteria met") is a finding regardless of file state.

Pass 2: independently verify each claim against the deliverable — your Phase S/P greps cover most rows; re-read the evaluation flow and contract sections for the behavioural claims (the note is offered once, not pushed; a declined-idea outcome points at the note as the survival mechanism; the outcome may point at the calendar workflow or log route but never writes to them). Walk Requirement 8 in `spec.md` clause-by-clause: evaluates against channel roles, pillars, capacity, and the explicitly-not-doing list, in a short conversation, with an optional note artefact committed when produced. Contradictions are findings — quote both sides.

## Phase Q — Qualitative Review

Read the deliverable in full (untracked on iteration 1 — use Read, not `git diff`). Assess:

- **Lightweight coherence**: does the flow actually stay inside a short conversation? Ceremony creep (state summaries, multi-step confirmations, coverage tracking, a mandatory note) is a finding — the productivity-tool contract is load-bearing.
- **Grounded outcomes**: every outcome names its evidence — the plan line, the pillar, the explicitly-not-doing entry, or the arithmetic. An outcome shape that permits ungrounded verdicts ("doesn't feel aligned") is a finding.
- **Capacity-adversary fidelity**: the arithmetic is named in plain numbers when the idea carries recurring cost; check the flow prose actually requires it rather than mentioning it decoratively.
- **Idea-respecting tone**: "outside the plan" is a verdict about this cycle's plan, not the idea's worth; the note is the survival mechanism for declined ideas. A dismissive or gatekeeping tone is a finding — the framework's recovery-partner posture extends here.
- **Scope discipline**: the route never edits plan.md, cycle.yaml, sessions, logs, or calendar pieces; the note carries no authority over the plan. Check Boundaries and NOT-Do carry these and the flow doesn't quietly violate them.
- **Degraded-mode honesty**: plan-absent evaluation is marked provisional and points at synthesise-plan; the no-sources case closes honestly without a manufactured verdict.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md`.

## Verdict

Per the base template's rules: all phases pass → `pass`; issues found → `iterate` (iterations 1–2) or `fail` (iteration 3). Never summarise error output — paste verbatim. Do not modify the deliverable.

After writing your evaluator result (format: `.context/praxis/templates/handoff/evaluator-result.md`) to the handoff path the orchestrator provides, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
