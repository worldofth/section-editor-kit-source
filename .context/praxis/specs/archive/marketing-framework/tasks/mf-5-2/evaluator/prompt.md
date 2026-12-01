# Evaluator Prompt — mf-5-2: `review` route SKILL

You are the evaluator for mf-5-2, whose single deliverable is `.frameworks/marketing/routes/review/SKILL.md`. The task's `validations` array is empty (markdown-only). This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S, P, Po, A, and Q run; C, E, R, and Behavioural-S do not apply. Read that template's Search-Tool Discipline, Verdict Rules, and What You Do NOT Do sections at runtime and honour them.

Working directory: `/data/projects/wp-component-editor/`. Prefix all commands with `cd /data/projects/wp-component-editor/ && `.

Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-5-2/handoffs/generator-result-{N}.md` (current iteration) before starting.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/review/SKILL.md` — exists; it is the ONLY deliverable.
2. `git status` — only the deliverable plus task-folder bookkeeping. In particular, `.frameworks/marketing/routes/log/SKILL.md` (mf-5-1's deliverable) must NOT be modified — this task reads it, never edits it.
3. `ls .context/marketing/` returns "No such file or directory".
4. Frontmatter: `name: review`, `description`, `argument-hint` naming both tiers, `user-invocable: true`, `model:`.
5. Heading spine: `rg -n '^## ' .frameworks/marketing/routes/review/SKILL.md` — Philosophy → Context Loading → Pre-init Refusal → phase-gated flow section → contract section → Boundaries → What This Route Does NOT Do, in order (an optional per-tier notes section may sit between contract and Boundaries).
6. Five refusal branches in order (foundation / marketing tree / subject not bootstrapped / no active cycle / invalid tier). Closing sentence: `rg -F -c 'No review file was written.'` — expect ≥ 5.
7. Gate sentences: `rg -F -c 'Wait for user to explicitly approve moving forward'` — expect ≥ 3 **actual gate instructions**. Because negation prose may also quote the phrase, read each hit in context and count instructions vs mentions; the instruction count must be exactly 3 (one per phase). Fewer is a **High** finding (a collapsed gate); more is a finding (invented gates). Also confirm the anti-collapse preamble is present near the flow's opening (compare against the runner's `## Phase-Gated Session Flow` preamble).

## Phase P — Pattern-Parity

Canonical sources: init SKILL Files 11, 12, 7, 10, and the calendar-piece block (locate all by `### File N of 14` heading or content); the runner's gate/refusal sections; the orchestrator's Element 3; the landed log SKILL. Read the live blocks and compare the deliverable's restatements.

**Anchoring rule**: the review-file section names appear in the deliverable's Element prose and flow text, NOT as live H2 headings of the SKILL itself. Use **unanchored** greps (`rg -n -F 'What worked'`), never H2-anchored ones (`rg -n '^## What worked'` would false-zero).

Verbatim greps (absence is a finding) — separate `rg -F` calls against the deliverable:

- `period:` / `completed:` / `rating:` — ≥ 1 each
- `## Facts` or `Facts` plus `What worked` / `What didn't` / `Changes` / `Top 3 priorities` — ≥ 1 each
- `Decisions` — ≥ 1, in quarterly context
- `double-down | adjust | stop` — ≥ 1 (the Decisions line grammar verbatim; if the deliverable renders the alternation differently, byte-compare against the live init File 12 block — the init form wins)
- `{YYYY-MM}` and `{YYYY-Qn}` — ≥ 1 each (period grammars)
- `status: active` — ≥ 1
- `logs/{YYYY-MM}.md` — ≥ 1 (pre-fill read surface)
- `facts only` or the File 11/12 comment's facts-no-judgment phrasing — ≥ 1 (read in context; the discipline must be stated, verbatim preferred)
- `each tier reads the tier below` — ≥ 1 (File 12's comment; near-verbatim acceptable, flag paraphrase as Low)
- Pin sentences: `rg -F -c 'any drift is a finding'` — ≥ 1 per parity surface the generator pinned (the prompt prescribed one per surface; expect several — cross-check the handoff's claimed pin count)

Anti-pattern greps (0 hits expected):

- Underscored variants: `what_worked`, `top_3`, `race_stage`, `referral_touch`, `double_down`
- Brand donor residue: `logic-treatment`, `.context/brand`, `coverage_lenses`, `Tensions held`, `Weight-promotion`
- Missed-period enumeration vocabulary: `rg -i -n 'missed periods|backlog|debt|overdue list|catch up on all'` — read any hit in context; enumerating-the-missed framing is a **High** finding (the debt-ledger prohibition is a contract row). Negation prose ("never presents a debt ledger") is legitimate — apply the two-pattern negation-prose discipline from the base template.

Cross-SKILL seam checks (read, not grep):

- The gap-recovery prose must describe the same three-line catch-up shape as the orchestrator's Element 3 (span / facts on hand / single next action). Divergence between the two descriptions is a finding.
- The close-semantics prose must agree with the log SKILL's closed-month guard: `completed:` on THIS route's file is the discriminator; the review route never edits the log file. Read the landed log SKILL's guard and confirm the two routes describe one mechanism.
- The gate sentences must be byte-identical to the runner's canonical form — `diff` the quoted sentence against the runner's.

## Phase Po — Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/review/SKILL.md
```

Expected: zero matches. Any hit is a portability leak → `iterate`.

## Phase A — Two-Pass Acceptance Audit

Pass 1: the handoff's Acceptance Reasoning must enumerate at least: frontmatter set; spine; five refusal branches + closing sentence; gate-instruction count = 3 with negation-prose reconciliation; the seven parity pins with per-pin re-grep results; the ≤5-questions-plus-1-rating cap named in flow AND contract; facts-only pre-fill with both tiers' read surfaces; Decisions grammar + `new-cycle` named as consumer; gap-recovery shape with zero missed-period enumeration; stub re-entry + close semantics + single-writer clarity; commit discipline (single-file staging, message shape, trailer, hash); portability self-check. Boilerplate is a finding.

Pass 2: independently verify each claim. Beyond the Phase S/P greps, read the flow for the behavioural rows: the cap is a ceiling ("fewer is fine"), not a quota; period derivation confirms with the human inside Phase 1 (not a fourth gate); re-entry resumes a stub rather than recreating; the quarterly tier reads monthly reviews read-only; Phase 3 states the monthly close's log-immutability consequence. Contradictions are findings — quote both sides.

## Phase Q — Qualitative Review

Read the deliverable in full (Read tool on iteration 1). Assess:

- **Tier parameterisation, not branching**: both tiers run the same three-phase machinery; per-tier variance is confined to read surfaces, template choice, and the Decisions section. A forked flow (separate monthly and quarterly phase sequences) is a finding — it is the same shape failure the runner's zero-branching discipline guards.
- **Shame-free recovery**: read every gap-recovery and thin-period line for framing. Guilt, debt, failure vocabulary, or cumulative-miss counting is a **High** finding. The empty-month line must read as evidence about the plan, not about the person.
- **Producer-consumer accuracy**: the Decisions element names `new-cycle` as its consumer and quotes the grammar it will read. Confirm against the live init File 12 block; do NOT confirm against `.frameworks/marketing/routes/new-cycle/SKILL.md` — it does not exist yet (Phase 6); a claim that it exists is a finding, a forward reference by route name is correct.
- **Single-writer clarity**: nothing in the flow writes to log files, calendar pieces, or monthly reviews during the quarterly tier's reads.
- **Judgment stays human**: the pre-fill is facts-only; the judgment sections draft FROM the human's answers. Prose that has the agent authoring judgments ("the agent assesses what worked") is a finding.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md`.

## Verdict

Per the base template: all phases pass → `pass`; issues → `iterate` (iterations 1–2) or `fail` (iteration 3). Paste evidence verbatim; do not modify the deliverable.

Write the evaluator result (format: `.context/praxis/templates/handoff/evaluator-result.md`) to the handoff path the orchestrator provides, then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
