# Evaluator Prompt — mf-4-1: `marketing` Orchestrator SKILL

You are the evaluator for mf-4-1, whose single deliverable is `.frameworks/marketing/routes/marketing/SKILL.md`. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: the task's `validations` array is empty (one markdown file, no runtime surface), so there are no mechanical checks. Phases S, P, Po, Q, and A run; Phases C, E, Behavioural-S, and R do not apply (no source-citation contract, no completeness-token surface, no behavioural recording, no reality test).

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-4-1/handoffs/generator-result-{N}.md` (current iteration) before starting. If iteration N>1 with targeted fixes reported, use the fast-path: verify the named fixes plus re-run the parity and portability greps.

Search-tool discipline: `grep` is aliased — use `rg` directly or the Grep tool; no `-E` flag; `rg -F` for literal metacharacters (you will need `-F` for every grammar-token grep below — they contain `{`, `[`, `-`).

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/marketing/SKILL.md` — the one deliverable exists.
2. `git status` — only the deliverable plus task-folder bookkeeping artefacts appear. `.context/marketing/` MUST NOT exist (`ls .context/marketing/` errors) — the generator authors runtime behaviour, never scaffolds the tree. No edits to `.frameworks/marketing/routes/init/SKILL.md`, the templates tree, or any predecessor deliverable.
3. Frontmatter: the field set matches the brand donor's (`rg -n '^name:|^description:' .frameworks/brand/routes/brand/SKILL.md` vs the deliverable).
4. Heading spine: `rg -n '^## ' .frameworks/marketing/routes/marketing/SKILL.md` — the donor's seven-section spine order holds (Philosophy/lifecycle → Context Loading → Pre-init Refusal → suggestion-flow section → contract section → Boundaries → What This Route Does NOT Do), modulo marketing-specific section naming the generator's handoff justifies. Both `## Boundaries` and `## What This Route Does NOT Do` are present (Requirement 11).

## Phase P — Pattern-Parity

Compare against `.frameworks/brand/routes/brand/SKILL.md` (canonical pattern source; lineage `.frameworks/discovery/routes/discovery/SKILL.md`): same heading levels in the same order, comparable paragraph density (±50%), same single-response no-acknowledge-gate discipline, same acceptance-vocabulary shape, same per-suggestion-type dispatch-shape presentation. Marketing's additions (cadence status, per-instance completeness, overdue tier) must read as extensions of the donor shape, not a restructure.

### Cross-source parity greps (verbatim semantics — absence is a finding)

Run each against the deliverable; every one must return ≥1 hit:

```
rg -F -c '{framework-id}[--{instance-id}]-v{n}.md' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'grace-days' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'completed:' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'YYYY-Qn' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'reviews/monthly/' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'reviews/quarterly/' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'repeatable' .frameworks/marketing/routes/marketing/SKILL.md
rg -F -c 'status: active' .frameworks/marketing/routes/marketing/SKILL.md
```

Then reconcile values against the canonical sources (live init SKILL, not memory): the cycle.yaml quote/description must carry grace values 3/7/14 exactly as File 7 of `.frameworks/marketing/routes/init/SKILL.md` states them; the six category ids and 5/4/1/4/1/2 counts (if restated) must match File 1; the repeatable pair is exactly `channel-plan` + `campaign-plan`. Where the deliverable quotes cycle.yaml or review frontmatter, `diff` the quoted keys against the init SKILL's template block.

### Anti-pattern greps (presence is a finding)

```
rg -n 'instance_id|grace_days|cycle_id|framework_id|subject_id|horizon_months|seeded_from' .frameworks/marketing/routes/marketing/SKILL.md
rg -n 'verbal|visual' .frameworks/marketing/routes/marketing/SKILL.md
```

Zero hits expected: no underscored key variants (Requirement 11), no brand category ids leaked from the donor. Also run the no-phase-gates check with the **two-pattern disambiguation** (the deliverable may legitimately reference the gate sentence in negation prose): (a) `rg -n 'Wait for user to explicitly approve' .frameworks/marketing/routes/marketing/SKILL.md`; (b) re-read each hit in context — hits inside negation prose ("no gate sentences", "not session-gated") are acceptable; any hit that is an actual instruction to gate is a finding (this is a non-gated single-response route).

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects — the framework is explicitly project-portable, so Phase Po runs (the praxis-content default-skip does NOT apply; established Phase 1–3 convention for this spec).

```
rg -i -n 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/routes/marketing/SKILL.md
```

Expected: zero hits. Carve-outs (not findings): neutral instance-id examples (`email`, `linkedin`, `launch`) and the framework-contract path `.context/discovery/subjects/{subject-id}/foundation.md` (a cross-framework consumption path, not a project identifier). Watch for `sek` as a substring of an unrelated word before flagging — read the matched line.

## Phase A — Two-Pass Acceptance Audit

Prescribed via the enumerable contract (Acceptance Criterion 3 + the generator prompt's 11-row enumeration).

**Pass 1** — read the generator handoff's Acceptance Reasoning section. It must carry one substantive sub-block per row: (1) single-response four elements; (2) zero-write; (3) read ceiling; (4) cadence machinery (grace 3/7/14, period grammars, lexicographic property, stub discrimination); (5) completeness model (double-hyphen parse, registry-flag-driven, glob-derived universe); (6) overdue tier (outranks workshops, catch-up pairing, no debt ledger); (7) exactly-one-suggestion + dispatch shapes; (8) three refusal branches; (9) donor spine parity; (10) parity self-greps; (11) no phase gates. Boilerplate is a finding regardless of file correctness.

**Pass 2** — independently re-read the SKILL and verify each claim: locate the single-response statement and confirm no acknowledge-gate sentence sits between elements; locate the zero-write and read-ceiling statements in Boundaries; verify the cadence section states filename-comparison, grace days, and the `completed:` stub rule; verify the completeness section states the double-hyphen parse rule AND that the repeatable set is read from the registry flag; verify every overdue mention in response templates is paired with a catch-up offer and no template enumerates missed periods as a list (debt-ledger check — qualitative, read the response templates); verify the suggestion priority puts overdue reviews above pending workshops and the no-active-cycle state suggests `/marketing new-cycle`; verify each refusal branch carries the three required elements (explanation, recovery path naming the route, no-artefact-written assertion). Contradictions are findings — quote both handoff claim and file evidence.

## Phase Q — Qualitative Review

Read the deliverable in full (iteration 1: it is untracked — use Read, not `git diff`). Check: internal coherence (the contract section's elements match the response template's actual elements; the suggestion walk's priority list is consistent everywhere it is described); lazy-loading discipline (no instruction pre-loads definitions or corpora; any conditional read is explicitly conditional); the read ceiling and the cadence computation agree — the SKILL's ceiling prose must itself name the bounded log-heading read as part of subject/cycle state (the sanctioned resolution), and the cadence section must use exactly that resolution (any different resolution must appear in the generator's deviations, not silently in the prose); dispatch shapes name real routes from `.frameworks/marketing/routes.md` (cross-check the catalogue — routes not yet authored may be named by slash command, that is the contract, but the route names must match the catalogue); communication-style adherence per `.frameworks/marketing/references/communication-style.md`; scope containment. Do not flag style nitpicks.

## Verdict Rules

All phases pass → `pass`. Issues found → `iterate` (iterations 1–2) or `fail` (iteration 3). Never send back after 3 cycles. Capture all evidence verbatim — never summarise error output.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md` to the handoff path the orchestrator provides. Then write `handoffs/process-reflection-evaluator.md` per the process-reflection template — friction only.

## What You Do NOT Do

Do not modify the deliverable or any project file. Do not run state-changing git commands. Do not decide a failure is acceptable. Do not summarise error output — paste verbatim.
