# Evaluator Prompt — mf-6-1: `new-cycle` route SKILL

You are the evaluator for mf-6-1, whose single deliverable is `.frameworks/marketing/routes/new-cycle/SKILL.md` — the marketing framework's cycle-rollover route. The task's `validations` array is empty (markdown-only deliverable); there are no mechanical checks. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S, P, Po, A, and Q run; Phases C, E, R, and Behavioural-S do not apply. Read that template's Search-Tool Discipline, Verdict Rules, and What You Do NOT Do sections at runtime and honour them; the phases below are the task-specific substance.

Working directory: `/data/projects/wp-component-editor/`. Prefix all commands with `cd /data/projects/wp-component-editor/ && `. Do not omit the prefix because your cwd happens to match — literal compliance is what makes the rule auditable.

Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-6-1/handoffs/generator-result-{N}.md` (current iteration) before starting.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/new-cycle/SKILL.md` — the deliverable exists. It is the ONLY deliverable.
2. `git status` — the only modified/new files are the deliverable plus task-folder bookkeeping (handoffs, process reflections). No source code, no other route files, no init or review SKILL edits, no routes.md edits.
3. `ls .context/marketing/` must return "No such file or directory" — the authoring task must not scaffold the context tree.
4. Frontmatter: `name: new-cycle`, `description` (with trigger phrases), `argument-hint`, `user-invocable: true`, `model:` all present between `---` delimiters.
5. Heading spine (init-subject parity): `rg -n '^## ' .frameworks/marketing/routes/new-cycle/SKILL.md` — expect a Lifecycle Role, Argument Contract, Context Loading, Pre-Flight Gates, the horizon/derivation content, the rollover/pre-seed content, the skeleton-creation step, a Verification and Success Report, Boundaries, and What This Route Does NOT Do, in a coherent order mirroring `.frameworks/marketing/routes/init-subject/SKILL.md`'s spine.
6. Five gates: read the Pre-Flight Gates section — foundation absent, marketing tree absent, subject not bootstrapped, corrupted cycle state (≥2 active), cycle-id collision, in that order. Closing-sentence contract: `rg -F -c 'No cycle was created.' .frameworks/marketing/routes/new-cycle/SKILL.md` — expect ≥ 5 (one per gate). Confirm there is NO "no active cycle" gate — absence of an active cycle is the route's normal path, and a gate refusing it would make cycle-one bootstrapping impossible (a **High** finding).

## Phase P — Pattern-Parity

Canonical sources: the init SKILL's File 7 (cycle.yaml), File 8 (kpis.yaml), File 12 (review-quarterly), the review SKILL's Decisions element (the producer), the routes.md new-cycle entry, and the log SKILL's refusal contract. Read the live blocks (locate by `### File 7 of 14` etc., not line numbers) and compare against the deliverable's restatements.

Verbatim greps (absence is a finding) — run each as a separate `rg -F` call against the deliverable. For patterns that begin with a dash, use the end-of-options guard `rg -F -- '<pattern>'` — without the `--`, rg parses the leading `- ` as a flag and exits with `unrecognized flag`:

- `rg -F -- '- {channel or pillar}: double-down | adjust | stop — {one-line rationale}'` — ≥ 1 (the full producer grammar, em-dash included; this is the byte-exact producer-consumer pin. Then open the live `review/SKILL.md` and init File 12 and confirm all three occurrences are byte-identical — a three-way mismatch anywhere is a **High** finding: this is the seam mf-5-review left "reasoned, not exercised")
- `seeded-from` — ≥ 1; `horizon-months` — ≥ 1; `hours-per-week` — ≥ 1; `budget-per-month` — ≥ 1 (cycle.yaml key parity)
- `grace-days: 3` / `grace-days: 7` / `grace-days: 14` — ≥ 1 each (the cadence defaults verbatim)
- `{YYYY}-h1` and `{YYYY}-h2` — ≥ 1 each (derivation grammar in init File 7's expanded surface form, the deliverable's byte-target. routes.md states the same grammar collapsed as `{YYYY}-{h1|h2}` — confirm the deliverable agrees with it semantically; a zero-hit of the expanded form against routes.md is expected and NOT a finding)
- `status: active` — ≥ 1 and `status: closed` — ≥ 1 (cycle-state vocabulary)
- `completed:` — ≥ 1 (filled-review discriminator)
- `kpis: []` — ≥ 1 (empty-register stub form)
- `reviews/quarterly/` — ≥ 1 (seed read surface)

Anti-pattern greps (presence is a finding) — each expects 0 hits:

- `seeded_from`, `double_down`, `grace_days`, `horizon_months` — underscored variants (the producer-consumer anti-finding)
- `situation-input` — the human-ratified design decision: no seed file, no new artefact class. Any hit is a **High** finding
- `Aligned` / `Adjustable` / `Misaligned` — brand check's verdict vocabulary must not leak
- `.context/brand` — donor path residue
- `logic-treatment` — brand donor's replaced key

No-gate check (two-pattern, negation-prose aware): (a) `rg -n -F 'Wait for user to explicitly approve moving forward' .frameworks/marketing/routes/new-cycle/SKILL.md`; (b) for each hit, read the line in context — a hit inside negation prose is legitimate; a hit that is an actual gate instruction is a **High** finding. Acceptance condition: positive hits minus negation-prose hits = 0. Cross-check against the generator handoff's stated negation-prose count. The early-close confirmation and the pre-write affirmative are in-exchange confirmations, not phase gates — do not flag them.

Pin sentences: `rg -F -c 'any drift is a finding' .frameworks/marketing/routes/new-cycle/SKILL.md` — ≥ 2 (one pinning cycle.yaml to init File 7, one pinning the Decisions grammar to the review SKILL's element and init File 12). Read both and confirm they name those sources.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects; the praxis default-skip does NOT apply (spec convention, Phases 1–5 precedent). Run:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/new-cycle/SKILL.md
```

Expected: zero matches. Any hit is a portability leak — capture the location, set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

Pass 1: read the generator handoff's Acceptance Reasoning section. It must enumerate (not summarise) at least: frontmatter field set; heading spine; five gates + closing sentence count; no "no active cycle" gate; zero-gate count with negation-prose reconciliation; the derivation table (both horizons + the January–June / July–December half-selection rule + routes.md byte-agreement); the seed-cycle selection rule (active first, else most recent by cycle-id ordering); the filled-review filter keyed on `completed:`; surface-never-synthesise; the no-seed-file decision (zero `situation-input` hits); seeded-from semantics including the `none` edge (no prior cycle, or prior cycle without a filled quarterly review); the early-close confirmation; the single prior-cycle edit (status flip only — no other file in the closing cycle touched); the skeleton inventory (cycle.yaml + kpis.yaml + six directories; no plan.md, no stub reviews); cadence defaults verbatim; the commit-discipline element (atomic rollover staging scoped to the skeleton plus the flipped cycle.yaml, never `git add .`/`-A`); both parity pins with re-grep results; portability self-check. Boilerplate ("all criteria met") is a finding regardless of file state.

Pass 2: independently verify each claim against the deliverable — your Phase S/P greps cover most rows; re-read the rollover and skeleton sections for the behavioural claims. Walk Acceptance Criterion 7 in `spec.md` clause-by-clause against the deliverable: derives the cycle-id from horizon + start date; enforces at-most-one-active-cycle; pre-seeds from the closing cycle's quarterly reviews when a prior cycle exists. Contradictions are findings — quote both sides.

## Phase Q — Qualitative Review

Read the deliverable in full (untracked on iteration 1 — use Read, not `git diff`). Assess:

- **Mechanical coherence**: after the one horizon question, everything is deterministic — derivation, skeleton, seed read, close. Judgment creep (the route weighing which decisions "matter", proposing objectives, summarising strategy) is a finding: judgment belongs to the Category 1 workshops.
- **Surface-never-synthesise**: the carried-forward decisions are presented verbatim with period provenance, not merged or editorialised. Check the rollover prose does not quietly aggregate ("overall, the quarter suggests...").
- **Scope discipline**: the route must not run workshops, write KPI entries or the capacity envelope, create or close reviews, write logs/calendar/plan.md, or compute cadence status. Check Boundaries and NOT-Do carry these, and that the flow prose doesn't quietly do them anyway.
- **Producer-consumer accuracy**: the consumer-side description of the Decisions section must match the live review SKILL's element — including that the section exists only on the quarterly tier and that only filled reviews carry decisions. Read the live producer section to confirm.
- **Invariant reasoning**: the at-most-one-active-cycle invariant holds at the commit boundary (skeleton write + prior close = one atomic action). The corrupted-state gate leaves resolution with the user.
- **No-pre-seed and early-close tone**: plain, shame-free, actionable — a prior cycle without filled reviews gets an honest note, not a reproach; the recovery-partner posture applies to rollover too.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md`.

## Verdict

Per the base template's rules: all phases pass → `pass`; issues found → `iterate` (iterations 1–2) or `fail` (iteration 3). Never summarise error output — paste verbatim. Do not modify the deliverable.

After writing your evaluator result (format: `.context/praxis/templates/handoff/evaluator-result.md`) to the handoff path the orchestrator provides, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
