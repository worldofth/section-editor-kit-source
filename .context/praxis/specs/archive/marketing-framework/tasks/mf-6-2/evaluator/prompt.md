# Evaluator Prompt — mf-6-2: `synthesise-plan` route SKILL

You are the evaluator for mf-6-2, whose single deliverable is `.frameworks/marketing/routes/synthesise-plan/SKILL.md` — the marketing framework's plan-synthesis route. The task's `validations` array is empty (markdown-only deliverable); there are no mechanical checks. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phases S, P, Po, A, and Q run; Phases C, E, R, and Behavioural-S do not apply. Read that template's Search-Tool Discipline, Verdict Rules, and What You Do NOT Do sections at runtime and honour them; the phases below are the task-specific substance.

Working directory: `/data/projects/wp-component-editor/`. Prefix all commands with `cd /data/projects/wp-component-editor/ && `. Do not omit the prefix because your cwd happens to match — literal compliance is what makes the rule auditable.

Read the generator's handoff at `.context/praxis/specs/marketing-framework/tasks/mf-6-2/handoffs/generator-result-{N}.md` (current iteration) before starting.

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/synthesise-plan/SKILL.md` — the deliverable exists. It is the ONLY deliverable.
2. `git status` — the only modified/new files are the deliverable plus task-folder bookkeeping. No source code, no other route files, no init/runner/donor edits.
3. `ls .context/marketing/` must return "No such file or directory".
4. Frontmatter: `name: synthesise-plan`, `description` (with trigger phrases), `argument-hint`, `user-invocable: true`, `model:` all present between `---` delimiters.
5. Heading spine (donor parity): `rg -n '^## ' .frameworks/marketing/routes/synthesise-plan/SKILL.md` — expect Philosophy and Lifecycle Role, Context Loading on Startup, a refusal section, a Phase-Gated Synthesis Flow, a Five-Element Contract, Boundaries, What This Route Does NOT Do, in a coherent order mirroring `.frameworks/brand/routes/synthesise-system/SKILL.md`'s spine.
6. Five refusal branches: read the refusal section — foundation absent, marketing tree absent, subject not bootstrapped, no active cycle, nothing to synthesise (zero sessions), in that order. Closing-sentence contract: `rg -F -c 'No plan file was written.' .frameworks/marketing/routes/synthesise-plan/SKILL.md` — expect ≥ 5.
7. Gate count (this route IS gated — the inverse of new-cycle/check): `rg -F -c 'Wait for user to explicitly approve moving forward' .frameworks/marketing/routes/synthesise-plan/SKILL.md` — expect exactly 3 gate *instructions* after negation-prose accounting: read each hit in context; instructional occurrences must be exactly 3 (Phase 1 → 2, Phase 2 → 3, close), with "then proceed to Phase 2" / "then proceed to Phase 3" on the first two. Fewer is a **High** finding (collapsed gate — the human-acceptance-before-write anchor is load-bearing); more is ceremony creep.

## Phase P — Pattern-Parity

Canonical sources: init File 13 (plan template), File 3 (session appendix), File 7 (cycle.yaml), File 8 (kpis.yaml), the runner's filename grammar, the brand synthesise-system donor's flow/contract shape, and the log/new-cycle refusal shape. Read the live blocks (locate by heading, not line number) and compare against the deliverable's restatements.

Verbatim greps (absence is a finding) — run each as a separate `rg -F` call against the deliverable:

- Each of the seven section names as its own grep: `## Objectives`, `## Strategy summary`, `## Channel roles`, `## Quarterly themes`, `## Campaign calendar`, `## Capacity allocation`, `## Review schedule` — ≥ 1 each. Then open the live init File 13 and confirm the deliverable's ordering matches File 13's ordering (a reordering is a parity finding even when all seven names are present)
- `source: synthesise-plan` — ≥ 1; `cycle-id` — ≥ 1; `generated` — ≥ 1 (frontmatter keys)
- `--{instance-id}` or the full `{framework-id}[--{instance-id}]-v{n}.md` form — ≥ 1 (instance-aware read grammar; use `rg -F` to avoid regex metacharacter surprises)
- `plan.md` — ≥ 1 with the path shape `cycles/{cycle-id}/plan.md` appearing at least once
- `capacity:` and `cadences:` — ≥ 1 each (derivation-map read surfaces)
- `run the missing workshop` or a near-verbatim equivalent of File 13's posture line — read in context; the posture must be operational (it governs Phase 2 gap handling and Element 5), not decorative

Anti-pattern greps (presence is a finding) — each expects 0 hits:

- `voice.yaml`, `tokens.json`, `rules.json`, `llms.txt`, `theme.json`, `DTCG`, `Zeroheight` — brand bundle residue from the donor
- `.context/brand` — donor path residue
- `cycle_id`, `race_stage`, `provenance_citations`, `seeded_from` — underscored variants
- `logic-treatment` — brand donor's replaced key

Pin sentence: `rg -F 'any drift is a finding' .frameworks/marketing/routes/synthesise-plan/SKILL.md` — ≥ 1, naming init File 13. Read it and confirm.

Read-surface exclusion check: the Context Loading section must NOT list reviews or logs as read surfaces (the plan-evolution loop routes through new-cycle's pre-seed, not through synthesis). A reviews/logs read in the derivation machinery is a scope finding — check both the load list and the derivation map.

## Phase Po — Portability Grep (ACTIVE)

This deliverable ships across projects; the praxis default-skip does NOT apply (spec convention, Phases 1–5 precedent). Run:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/synthesise-plan/SKILL.md
```

Expected: zero matches. Any hit is a portability leak — capture the location, set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

Pass 1: read the generator handoff's Acceptance Reasoning section. It must enumerate (not summarise) at least: frontmatter field set; heading spine; five refusal branches + closing-sentence count; the exactly-three gate count with negation-prose reconciliation; the seven-row derivation map with named sources; sessions-required / syntheses-enrichment posture; the zero-sessions refusal threshold; latest-version-per-instance resolution; the ~2-page discipline; all five contract elements individually; the Plan Schema pin with per-section-name re-grep results; regeneration-overwrites behaviour (including the hand-edit-found-and-named case); filename-level provenance; commit scoped to plan.md only; the reviews/logs exclusion; portability self-check. Boilerplate ("all criteria met") is a finding regardless of file state.

Pass 2: independently verify each claim against the deliverable — your Phase S/P greps cover most rows; re-read the Phase 2 draft mechanics and Element 5 for the behavioural claims (gaps are named lines citing the filling workshop, never invented content and never a silently dropped heading; contradictory sources surface verbatim; presentation-level adjustments allowed at Phase 3 but no new claims). Walk Acceptance Criterion 8 in `spec.md` clause-by-clause: regenerates plan.md (~2 pages) with walkable provenance and no hand-authored content beyond what sessions carry. Contradictions are findings — quote both sides.

## Phase Q — Qualitative Review

Read the deliverable in full (untracked on iteration 1 — use Read, not `git diff`). Assess:

- **Transform coherence**: the route extracts and arranges, never invents. Judgment creep (the route proposing objectives, ranking channels, resolving contradictions itself) is a finding — contradictions and gaps go to the human and the workshops.
- **Gap honesty**: a missing source produces a named gap line with the filling workshop; check the prose keeps all seven headings present even when a section is a gap (a silently dropped heading breaks the schema; an invented section breaks the transform).
- **Regeneration semantics**: re-run overwrites; hand edits are named and overwritten on acceptance, not merged around; the `generated` date refreshes. The prose must not offer a merge path.
- **Sibling consistency**: gate presentation and refusal shape read consistently with the landed marketing routes (review SKILL's gates, new-cycle's refusals) — surface wording drift that would make the route feel foreign in the set.
- **Terminology discipline**: "conversion hub" for the website's role, "content cluster" for the repurposing pattern, RACE 4-stage vocabulary — the derivation prose must use the framework's terms where it names them.
- **Communication style**: prose-over-lists per `.frameworks/marketing/references/communication-style.md`; the derivation map table is a legitimate structured-data exception.

## Verdict

Per the base template's rules: all phases pass → `pass`; issues found → `iterate` (iterations 1–2) or `fail` (iteration 3). Never summarise error output — paste verbatim. Do not modify the deliverable.

After writing your evaluator result (format: `.context/praxis/templates/handoff/evaluator-result.md`) to the handoff path the orchestrator provides, write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
