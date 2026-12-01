# Evaluator: disc-8-1 — Discovery Orchestrator SKILL.md

You are an evaluator for a markdown-only task. The deliverable is a single SKILL.md at `.frameworks/discovery/routes/discovery/SKILL.md`. The task's `validations` array is empty. There is no source code, no type-check, no lint, no test, no build. The verification burden falls on Structural Verification (Phase S), Pattern-Parity (Phase P), Portability Grep (Phase Po), Two-Pass Acceptance Audit (Phase A), and Qualitative Review (Phase Q). Phase C does not fire (no `spec-assumption-verification` lesson prescribed).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && ...`.

Search-tool discipline: the user's `grep` is aliased to `rp` in zsh — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For literal-brace search use `rg -F`. For PCRE look-ahead/look-behind use `--pcre2`.

Read the task's `lessons` array from `.context/praxis/specs/discovery-framework/tasks/index.yaml`: `[acceptance-criteria]`. Phase A fires (acceptance-criteria + enumerable contract). Phase Po fires (the deliverable is under `.frameworks/`, even though `three-layered-portability-discipline` is not explicitly prescribed — `.frameworks/`-tree deliverables run portability grep by default per the markdown-only evaluator template). Phase C does NOT fire.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run Phase Po. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S — Structural Verification

Confirm the deliverable file tree and counts.

1. Run `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery/SKILL.md`. The file must exist. The parent directory `.frameworks/discovery/routes/discovery/` is new in this task and must also exist.

2. Run `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/discovery/SKILL.md`. Count the H2 headings. The expected count is **exactly 8**, in this order:
   - `## Philosophy and Lifecycle Role`
   - `## Context Loading on Startup`
   - `## Pre-init Refusal`
   - `## Phase-Gated Orchestration Flow`
   - `## The Three-Element Contract`
   - `## Per-Option Surfacing Notes`
   - `## Boundaries`
   - `## What This Route Does NOT Do`

   A ninth standalone H2 is a structural drift finding. The Phase 6 disc-6-1 iteration-1 drift was a ninth standalone H2 (History-Field Mandate); element-level mandates belong inside their respective elements, not as their own H2. For the orchestrator specifically, a standalone "Five Decision Options" or "Recommend-Don't-Dispatch" H2 hoisted out of Element 5 is the canonical drift trap — both must live as H3 subsections under Element 5. If the count is not 8, set verdict to `iterate` (or `fail` on iteration 3).

3. Run `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/discovery/SKILL.md`. The H3 headings must include:
   - Three subsections under Element 5 (The Three-Element Contract): `### Element 1 — State Aggregation`, `### Element 2 — Five Decision Options`, `### Element 3 — Recommend-Don't-Dispatch`.
   - Three phase headings under Element 4 (Phase-Gated Orchestration Flow): `### Phase 1 — Subject Identify`, `### Phase 2 — State Aggregation`, `### Phase 3 — Surface Options and Wait`.

   The "State Aggregation" name appears in two scopes — as the Phase 2 heading and as Element 1's H3 subsection — and that overlap is intentional (the phase performs the work whose contract Element 1 names). Other H3 headings may appear (e.g., per-option H3s if the generator chose H3s for Element 6 instead of prose paragraphs); record them but do not flag unless they violate the eight-H2 contract.

4. Run `cd /data/projects/wp-component-editor/ && git status`. The only modified/new files should be:
   - `.frameworks/discovery/routes/discovery/SKILL.md` (the deliverable, plus its new parent directory)
   - Files under `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/` (handoff artefacts)

   Source code files (`.ts`, `.tsx`, `.php`, YAML outside the deliverable's tree) MUST NOT appear. `.frameworks/discovery/routes.md` MUST NOT appear (its update is disc-8-2's responsibility, not this task's). If routes.md or any other unexpected file appears in `git status`, that is a scope-bleed finding.

If any structural check fails, capture the evidence and set verdict to `iterate`. Do not proceed to later phases until structure is confirmed.

### Predecessor-Artefact Existence Check

The SKILL.md may reference predecessor files. Run:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md .frameworks/discovery/routes/synthesise-foundation/SKILL.md .frameworks/discovery/routes.md .frameworks/discovery/references/communication-style.md .frameworks/praxis/routes/review-progress/SKILL.md
```

Every link target must exist. A reference to a missing file is a failure even if the deliverable's prose is correct.

## Phase P — Pattern-Parity

The Phase 6/7 sibling SKILLs are the canonical structural pattern. Compare the orchestrator SKILL.md against them.

1. Frontmatter shape parity. Compare against `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (most recent sibling). Expected fields: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. The `argument-hint` field must be `[subject-id]` (square brackets denoting optional, since the orchestrator surfaces a list-and-choose flow when omitted). The `model` field must be `sonnet` (matching the global tasks index `default_model: sonnet` for disc-8-1).

2. Eight-H2 element shape parity. The eight H2 names listed in Phase S are the canonical names from the Phase 6/7 siblings, with two substitutions specific to the orchestrator: `Phase-Gated [Synthesis|Retrospective|Session] Flow` → `Phase-Gated Orchestration Flow`; `Per-[Section|Category|Operation] [Drafting|Facilitator] Notes` → `Per-Option Surfacing Notes`. Other H2 names match the siblings verbatim. Note that synthesise-foundation has `Pre-init / Insufficient-syntheses Refusal` (two-branch shape); the orchestrator has the simpler single-branch `Pre-init Refusal` matching the original Phase 4–6 siblings.

3. Gate-sentence parity. The phase gates use the praxis create-spec convention: *"Wait for user to explicitly..."*. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -c "Wait for user|Wait for the user" .frameworks/discovery/routes/discovery/SKILL.md
   ```

   Expected count: at least 3 (one per phase boundary). The Phase 3 gate is the orchestrator's terminal gate — its sentence must include the no-auto-invoke assertion. Read Phase 3's prose and confirm the gate sentence (or its prose paragraph) contains the discipline-naming language: at minimum, the phrase *"the user invokes ... explicitly"* (or close variant) and one of `auto-invoke | dispatch | auto-run`.

4. Five-decision-option enumerable contract under Element 5 → Element 2. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "^### Element 2" .frameworks/discovery/routes/discovery/SKILL.md
   ```

   Then read Element 2's body. Count exactly five decision options. Each option must name (a) a state predicate computed from the Element 1 state vector, and (b) a recommended sibling skill named verbatim (one of `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`, `category-retrospective`, `synthesise-foundation`). The five expected options are: continue an in-progress category; jump to a different category; skip a framework with logged reason; run a category-retrospective; synthesise the foundation.

   Counts other than 5, or options without a named state predicate, or options without a named recommended sibling skill, are findings.

5. Recommend-Don't-Dispatch semantic under Element 5 → Element 3. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "auto-invoke|dispatch|auto-run|recommend|present options|wait for user choice|the user invokes" .frameworks/discovery/routes/discovery/SKILL.md
   ```

   Element 3's body should contain at least one each of the discipline-naming words (`recommend`, `present options`, `wait for user choice`, `the user invokes`) and at least one of the anti-pattern words used in negation (`not auto-invoke`, `does not dispatch`, `not auto-run`). Missing the discipline language or naming the anti-pattern affirmatively (e.g., "the orchestrator dispatches..." without negation) is a finding.

6. Routes.md trigger-phrase alignment. Read the discovery orchestrator's entry in `.frameworks/discovery/routes.md` (under the Workshop section) — the entry currently lists trigger phrases (verbatim from the routes.md authored by disc-7-2's predecessors): `"run discovery"`, `"start discovery"`, `"what should I do next in discovery"`, `"continue discovery"`, `"open discovery"`. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "run discovery|start discovery|what should I do next in discovery|continue discovery|open discovery" .frameworks/discovery/routes/discovery/SKILL.md
   ```

   Each phrase should appear at least once in the SKILL.md frontmatter description. Missing trigger phrases or trigger phrases that drift from the routes.md verbatim form are findings.

If pattern-parity is broken without prompt justification, capture the diff and set verdict to `iterate`.

## Phase Po — Portability Grep

Run the confirmatory grep for authoring-project identifiers:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery/SKILL.md
```

Expected: zero matches. A single match is a portability leak. Capture the match location and set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

The task prescribes `acceptance-criteria` and the deliverable has an enumerable contract (frontmatter + 8 H2 elements + 3 H3 contract subsections + 3 H3 phase subsections + gate sentences + five decision options + Recommend-Don't-Dispatch semantic + routes.md trigger alignment + portability clean). Phase A fires.

### Pass 1 — Handoff Substantiveness

Read the generator's handoff at `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate.** A section that says "all elements present" without structural mapping is boilerplate and is a finding regardless of whether the SKILL.md is correct.
- **Maps each contract element to a verifiable location.** The contract elements are enumerated in `generator/acceptance-reasoning-spec.md`. Pass 1 verifies that the handoff covers all ten contract elements:
  1. Frontmatter shape (six fields named explicitly with values: name, description, argument-hint, user-invocable, model, effort)
  2. Eight H2 element sections in order (count + names)
  3. Three-phase structure under Element 4 with gate sentences (count at least 3; Phase 3 gate sentence quoted verbatim with the no-auto-invoke language)
  4. Three H3 subsections under Element 5 (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch)
  5. Pre-init Refusal with three structural message elements (single branch — what is missing, recovery path, no-write assertion)
  6. Per-Option Surfacing Notes (five paragraphs, each option-specific with at least one named anchor — e.g., "ikigai/dharma/golden-circle/archetypes" for the identity continue-category paragraph, "framework registry skip-log entry" for the skip-with-reason paragraph)
  7. Boundaries zero-write assertion verbatim
  8. Routes.md trigger-phrase alignment (verbatim trigger phrases listed in handoff and confirmed against routes.md)
  9. Three-layered portability discipline confirmatory grep clean (zero hits)
  10. Self-containment + communication-style adherence (every external file reference accompanied by a runtime-load instruction; prose-over-lists for flow content)

   Any contract element absent from the Acceptance Reasoning section is a finding.

- **Cites specific evidence.** For each claim, the handoff should cite the location in the deliverable (file path with section heading, frontmatter field, line number range when stable). Generic "the SKILL.md contains all eight H2 sections" without naming them is a finding.

If Pass 1 surfaces findings (boilerplate, missing contract elements, generic claims), set verdict to `iterate` and skip Pass 2.

### Pass 2 — Independent Verification

Re-read `.frameworks/discovery/routes/discovery/SKILL.md` and verify each handoff claim structurally:

- Frontmatter: open the file, read the YAML frontmatter, confirm each named field is present with the claimed value. Confirm `argument-hint` uses the `[subject-id]` square-bracket-optional form.
- H2 / H3 counts and names: re-run the H2 / H3 grep from Phase S; cross-reference against the handoff's claimed counts and names.
- Gate sentences: re-run the gate grep from Phase P; cross-reference against the handoff's claimed count and confirm the Phase 3 gate sentence quoted by the handoff appears verbatim in the file.
- Five decision options: re-read Element 5 → Element 2 (Five Decision Options) and confirm exactly five enumerated options; for each option confirm a state predicate is named and a recommended sibling skill is named verbatim.
- Recommend-Don't-Dispatch semantic: re-read Element 5 → Element 3; confirm the discipline-naming language and the negated anti-pattern language are both present.
- Pre-init Refusal: re-read Element 3's body; confirm the single-branch shape (no second branch) and the three structural message elements (what is missing, recovery path, no-write assertion).
- Per-Option Surfacing Notes: re-read Element 6's body; confirm five section-specific paragraphs (one per decision option). Confirm each paragraph is option-specific by checking for the anchors named in the handoff. Generic prose ("present this option when the state suggests it") is a finding.
- Boundaries zero-write: re-read Element 7's body; confirm the explicit zero-write assertion (the orchestrator does not write any file under any path).
- Routes.md trigger alignment: re-run the trigger-phrase grep from Phase P; cross-reference each phrase against the routes.md entry verbatim form.
- Portability grep: re-run Phase Po; confirm zero hits.
- Self-containment: read the SKILL.md once more end-to-end; for every external file reference (path under `.context/discovery/`, `.frameworks/`, etc.), confirm the SKILL.md instructs the runtime to read that file as part of Context Loading or as a runtime-load directive.

For each claim, either confirm it holds or capture the specific evidence that contradicts it. Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

If Pass 2 surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes/discovery/SKILL.md`. For iteration 1 (the file is newly created and untracked), this will be empty — use the `Read` tool against the deliverable's path instead. On later iterations, `git diff` is the right tool.

2. Re-read the SKILL.md in full. Check for:

   - **Scope containment** — only the declared deliverable is touched (already checked in Phase S).
   - **Internal coherence** — sections reference each other consistently; no dangling cross-references; no half-edited paragraphs. Element 1's State Aggregation contract should align with Phase 2's State Aggregation step (Phase 2 performs the work whose contract Element 1 names).
   - **Trigger-phrase completeness** — confirm the frontmatter `description` field's trigger phrases match the existing routes.md entry for the discovery orchestrator (already covered in Phase P; re-confirm in Phase Q if any drift is suspected).
   - **Style adherence** — confirm by reading `.frameworks/discovery/references/communication-style.md`. The deliverable should follow prose-over-lists. Lists are acceptable for: the eight-H2 element list, the five decision options under Element 2, file-path enumerations in Boundaries, and the per-option surfacing notes if structured as a list (a numbered or bulleted list of five paragraph-length entries is acceptable). Routine flow content (Philosophy, Phase prose, Boundaries narrative) should be prose paragraphs.
   - **Recommend-Don't-Dispatch correctness** — read Element 5 → Element 3. The discipline must be stated affirmatively (the orchestrator recommends and waits) and the anti-pattern must be named in negation (the orchestrator does NOT auto-invoke, does NOT dispatch). A weakened form ("the orchestrator generally avoids auto-invocation") is a discipline-weakening finding.
   - **Phase 3 gate correctness** — read Phase 3's body. The terminal gate must include the no-auto-invoke assertion and the explicit-user-invocation language. A gate that reads "wait for user approval and proceed" without naming the no-auto-invoke discipline is a gate-weakening finding.
   - **Five decision options enumerable correctness** — read Element 5 → Element 2. Exactly five options. Each option pairs a state predicate with a recommended sibling skill (named verbatim). The five state predicates should collectively cover the orchestrator's recommendation surface — sessions in progress, no sessions in a category, framework skip, retrospective trigger, foundation synthesis trigger. A sixth option (e.g., "review questions") is a finding — review-questions is a sibling skill but the orchestrator's surface is exactly five state-conditioned recommendations per the spec; if the generator added a sixth, that is a structural deviation that must be flagged in the handoff Deviations section.
   - **Per-option-paragraph option-specificity** — read each of the five paragraphs in Element 6. Identity-continue should reference ikigai/dharma/golden-circle/archetypes; positioning-continue should reference dunford-positioning/three-word-brief/jobs-to-be-done; etc. Or for the cross-cutting options: skip-with-reason should reference the framework registry skip-log; category-retrospective should reference the at-least-two-sessions threshold; synthesise-foundation should reference the all-four-syntheses precondition. Generic prose ("present this option when the state suggests it") is a finding.
   - **Single-branch Pre-init Refusal correctness** — confirm the orchestrator does NOT carry an insufficient-syntheses second branch. The orchestrator handles thin state by surfacing fewer options, not by refusing. A second refusal branch is a structural deviation from the orchestrator's spec.
   - **Subject-identify Phase 1 correctness** — read Phase 1's body. The phase must handle two cases: subject-id provided as positional argument (resolve directly) or subject-id absent (list active subjects under `.context/discovery/subjects/` and ask user to choose). Missing the absent-argument case is a finding.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, section headings, and line numbers.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, discipline preservation.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, A, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search-pattern refinements, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify the deliverable or any project files.
- Do not interpret findings as ignorable. Report exactly what you observe.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not summarize error output. Paste it verbatim.
- Do not edit `.frameworks/discovery/routes.md` (that is disc-8-2's deliverable, out of scope here).

## Output Format

Write the evaluator result to `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/evaluator-result-{N}.md` (orchestrator increments N on retry) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
