# Evaluator Prompt — mf-5-1: `log` route SKILL

You are the evaluator for mf-5-1, whose single deliverable is `.frameworks/marketing/routes/log/SKILL.md` — the marketing framework's lightweight log-append route. The task's `validations` array is empty (markdown-only deliverable); there are no mechanical checks. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S, P, Po, A, and Q run; Phases C, E, R, and Behavioural-S do not apply. Read that template's Search-Tool Discipline, Verdict Rules, and What You Do NOT Do sections at runtime and honour them; the phases below are the task-specific substance.

Working directory: `/data/projects/wp-component-editor/`. Prefix all commands with `cd /data/projects/wp-component-editor/ && `. Do not omit the prefix because your cwd happens to match — literal compliance is what makes the rule auditable.

Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-5-1/handoffs/generator-result-{N}.md` (current iteration) before starting.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/log/SKILL.md` — the deliverable exists. It is the ONLY deliverable.
2. `git status` — the only modified/new files are the deliverable plus task-folder bookkeeping (handoffs, process reflections). No source code, no other route files, no init SKILL edits.
3. `ls .context/marketing/` must return "No such file or directory" — the authoring task must not scaffold the context tree.
4. Frontmatter: `name: log`, `description` (with trigger phrases), `argument-hint`, `user-invocable: true`, `model:` all present between `---` delimiters.
5. Heading spine (donor parity): `rg -n '^## ' .frameworks/marketing/routes/log/SKILL.md` — expect Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, a flow section, a contract section, Boundaries, What This Route Does NOT Do, in that order.
6. Four refusal branches: `rg -c 'Branch' .frameworks/marketing/routes/log/SKILL.md` and read the Pre-init Refusal section — foundation absent, marketing tree absent, subject not bootstrapped, no active cycle, in that order. Closing-sentence contract: `rg -F -c 'No log entry was written.' .frameworks/marketing/routes/log/SKILL.md` — expect ≥ 4 (one per branch; the closed-month guard may legitimately reuse it).

## Phase P — Pattern-Parity

Canonical sources: the init SKILL's File 10 (log template), File 11 (review-monthly frontmatter), File 7 (cycle.yaml), and the runner's refusal contract. Read the live init SKILL blocks (locate by `### File 10 of 14` etc., not line numbers) and compare against the deliverable's restatements.

Verbatim greps (absence is a finding) — run each as a separate `rg -F` call against the deliverable:

- `YYYY-MM-DD` (heading grammar) — ≥ 1
- `logs/{YYYY-MM}.md` — ≥ 1
- `published:` / `drafted:` / `note:` / `referral-touch:` — ≥ 1 each (the four recognised keys)
- `One bullet is a valid entry` — ≥ 1 (the canonical template's own sentence; the SKILL must carry the contract verbatim or near-verbatim — if paraphrased, read in context and judge whether the contract survives; flag paraphrase as a Low finding)
- `completed:` — ≥ 1 (closed-month guard discriminator)
- `status: active` — ≥ 1 (cycle resolution)

Anti-pattern greps (presence is a finding) — each expects 0 hits:

- `referral_touch` and any underscored variant of the entry keys
- `Aligned` / `Adjustable` / `Misaligned` — brand check's verdict vocabulary must not leak from the donor
- `.context/brand` — donor path residue
- `logic-treatment` — brand donor's replaced key

No-gate check (two-pattern, negation-prose aware): (a) `rg -n -F 'Wait for user to explicitly approve moving forward' .frameworks/marketing/routes/log/SKILL.md`; (b) for each hit, read the line in context — a hit inside negation prose ("carries none of the...", "no gate sentences") is legitimate; a hit that is an actual gate instruction is a **High** finding. Acceptance condition: positive hits minus negation-prose hits = 0. Cross-check against the generator handoff's stated negation-prose count.

Open-set check: the SKILL must state the key set is open (the File 10 comment's contract). Read the entry-schema element and confirm; a closed enumeration ("only these four keys") is a parity finding.

Pin sentence: `rg -F 'any drift is a finding' .frameworks/marketing/routes/log/SKILL.md` — ≥ 1, naming init File 10.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects; the praxis default-skip does NOT apply (spec convention, Phases 1–4 precedent). Run:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/log/SKILL.md
```

Expected: zero matches. Any hit is a portability leak — capture the location, set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

Pass 1: read the generator handoff's Acceptance Reasoning section. It must enumerate (not summarise) at least: frontmatter field set; heading spine; four refusal branches + closing sentence; zero-gate count with negation-prose reconciliation; entry-schema parity pins with re-grep results; closed-month guard; commit-discipline element; one-bullet-valid; the deliberately-not-imported user-initiated-only boundary; portability self-check. Boilerplate ("all criteria met") is a finding regardless of file state.

Pass 2: independently verify each claim against the deliverable — your Phase S/P greps cover most rows; re-read the flow and contract sections for the behavioural claims (one-bullet-valid appears in both flow and contract; the closed-month guard declines rather than offering to break immutability; commit staging is scoped to the single month-log file, never `git add .`/`-A`). Contradictions are findings — quote both sides.

## Phase Q — Qualitative Review

Read the deliverable in full (untracked on iteration 1 — use Read, not `git diff`). Assess:

- **Sub-two-minute coherence**: does the flow actually stay inside one short exchange? Ceremony creep (state summaries, suggestion walks, coverage tracking, re-entry probes, multi-step confirmations) is a finding — the brevity is the route's load-bearing contract.
- **Scope discipline**: the route must not compute cadence status (orchestrator's job), must not pre-fill or close reviews (review route's job), must not create subject/cycle directories. Check the Boundaries and NOT-Do sections carry these, and that the flow prose doesn't quietly do them anyway.
- **Producer-consumer accuracy**: the Philosophy or contract prose names the orchestrator's bounded log-heading read as the consumer of the headings this route writes. The claim must match the orchestrator's actual Element 3 / Context Loading step 9 behaviour — read the live orchestrator section to confirm.
- **Suggestion-path boundary**: the SKILL must NOT declare itself user-initiated-only. The orchestrator's overdue-log tier suggests this route; a donor-imported boundary contradicting that is a **High** finding (it would contradict the landed orchestrator).
- **Refusal tone and closed-month guard tone**: plain, shame-free, actionable — consistent with the framework's recovery-partner posture. A guilt-framed or debt-ledger-flavoured line is a finding.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md`.

## Verdict

Per the base template's rules: all phases pass → `pass`; issues found → `iterate` (iterations 1–2) or `fail` (iteration 3). Never summarise error output — paste verbatim. Do not modify the deliverable.

After writing your evaluator result (format: `.context/praxis/templates/handoff/evaluator-result.md`) to the handoff path the orchestrator provides, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
