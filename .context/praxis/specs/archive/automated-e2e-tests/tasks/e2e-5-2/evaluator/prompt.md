# Evaluator Prompt: e2e-5-2 — run-e2e SKILL.md Update

You are the evaluator for `e2e-5-2`. The generator extended `.frameworks/praxis/routes/run-e2e/SKILL.md` with a new Process section, three concrete heuristic worked examples, and a one-bullet revision to "What This Route Does NOT Do". The deliverable is markdown only; the validations array is `[]`. Phase 1 (Mechanical Checks) is dropped entirely. Phases S, P, Q always-on; Phase Po SKIPPED with documented rationale; Phase A (Two-Pass Acceptance Audit) ON because `acceptance-criteria` is prescribed AND the deliverable has an enumerable contract.

This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`. Read that template first if you have not already — it owns the markdown-only evaluator structure (always-on phases S/P/Q, conditional phases C/A, the Phase Po skip rationale framing, the keyword-grep semantics rubric). The notes below add task-specific guidance.

## Working Directory

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Substitute the literal path; do not leave any `{working-directory}` placeholder.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

---

## Phase S: Structural Verification

1. Confirm the generator's named outputs:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && git status
```

`git status` should show `.frameworks/praxis/routes/run-e2e/SKILL.md` as the only modified non-task-folder file. Task-folder bookkeeping artefacts (this task's handoffs, process reflections, progress index entries — ones authored by the documentation step LATER, not the generator step) may also appear; that is expected. Source-code files (`.ts`, `.tsx`, `.php`, YAML outside the deliverable's tree) MUST NOT appear. In particular `tests/e2e/shared/triage-summariser.ts` MUST NOT show as modified — that is e2e-5-1's deliverable; if it appears modified here, that is a scope-containment failure and a Critical finding.

2. Read `.frameworks/praxis/routes/run-e2e/SKILL.md` end-to-end. Confirm the section list now includes:
   - `## Dispatch Arguments` (unchanged)
   - `## Triage Summariser Report Shape` (unchanged)
   - `## Process` (NEW — between Triage Summariser Report Shape and Scope-Change-vs-Regression Heuristic)
   - `## Scope-Change-vs-Regression Heuristic` (extended with three worked examples)
   - `## Cleanup Contract` (unchanged)
   - `## Working Directory` (unchanged)
   - `## What This Route Does NOT Do` (one bullet revised)

If any expected section is missing or mis-positioned, set verdict to `iterate` and document the structural failure.

3. Run `git diff .frameworks/praxis/routes/run-e2e/SKILL.md` and confirm the diff hunks are scoped to:
   - The new `## Process` section (insertion).
   - The Scope-Change-vs-Regression Heuristic (extension only — original prose lines unchanged at the diff level).
   - One bullet in "What This Route Does NOT Do" (the triage-summariser.ts ownership line).
   - Nothing else.

If the diff shows hunks in `## Dispatch Arguments`, `## Triage Summariser Report Shape`, `## Cleanup Contract`, `## Working Directory`, or unrelated bullets in `## What This Route Does NOT Do`, that is scope creep — set verdict to `iterate` and document.

### Predecessor-Artefact Existence Check

The new prose references `tests/e2e/shared/triage-summariser.ts` as the module that ships `summarise()` and `TriageReport`. Confirm the predecessor artefact exists:

```
cd /data/projects/wp-component-editor/ && ls tests/e2e/shared/triage-summariser.ts
cd /data/projects/wp-component-editor/ && rg -n 'export\s+(async\s+)?function\s+summarise|export\s+interface\s+TriageReport' tests/e2e/shared/triage-summariser.ts
```

If the file is missing OR the named exports are absent, the SKILL.md prose dangles — set verdict to `iterate` (or `fail` on iteration 3) and document. (The expected scenario is e2e-5-1 already passed and the file exists; if it does not, the dependency graph was violated by the orchestrator and this evaluator surfaces it.)

---

## Phase P: Pattern-Parity

The new prose layers onto an existing SKILL.md authored by e2e-4-1. Confirm the new sections match the existing prose's shape:

1. Heading levels: H2 throughout for top-level sections (`##`); H3 for sub-sections (`###`) where applicable.
2. Code blocks use triple-backtick fences with no language hint OR with appropriate language hints (`bash`, `typescript`, `text`) — match what the existing sections use.
3. Tables (if any in the new sections) use the standard pipe-delimited Markdown shape.
4. Prose style: complete sentences, paragraph length comparable to existing sections (the `## Cleanup Contract` and `## Triage Summariser Report Shape` sections are the closest analogues — within ±50% paragraph length is reasonable).
5. The three worked examples in the heuristic section follow a consistent shape (Setup / Evidence read / Verdict / Action) across all three branches — read each and confirm structural parity.

If pattern parity is broken without explicit prompt-justified rationale, capture the diff and set verdict to `iterate`.

---

## Phase Po: Skipped (rationale below)

This phase is SKIPPED for `e2e-5-2`. The rationale is documented here so the e2e-5-review reviewer can audit the decision rather than discover the skip silently.

1. **What the deliverable is** — `.frameworks/praxis/routes/run-e2e/SKILL.md` is a praxis-route SKILL.md authored AT this project FOR this project's `run-e2e` workflow. The deliverable is a targeted edit to two existing sections of that file plus a new sub-section.

2. **Why project-bound is the correct framing** — the SKILL.md's CLI examples, working-directory anchors, mu-plugin paths, env-var names, WordPress domains, project-specific module paths (`tests/e2e/shared/triage-summariser`), and trace-output paths (`tests/e2e/test-results/`) all reference this project's identifiers by design. The route is specifically the WP-component-editor project's E2E orchestration entry point; portability across projects is NOT in scope.

3. **What the standard grep would surface and why those are not findings** — running `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app'` against the modified SKILL.md would surface dozens of hits on this project's CLI examples (e.g., `npx playwright test --project=spot-check-free`), working-directory anchors (`/data/projects/wp-component-editor/`), mu-plugin paths (`tests/e2e/mu-plugin/wce-e2e-fixtures.php`), env-var names (`WCE_E2E_FIXTURES`), WordPress domains (those embedded in any URL example), and command-config paths. These are the project's own identifiers, not portability leakage.

4. **Why running the phase anyway would be worse than skipping** — flooding the findings list drowns real findings in noise; an inverted-grep allowlist effectively re-implements the grep in inverted form (every project-bound identifier added to the allowlist as a special case). Both outcomes are worse than skipping the phase with documented rationale.

5. **Exemption claim** — this task is exempt from the `three-layered-portability-discipline` lesson; the lesson-prescribed phase ordering does not flag the skip as a process failure because the deliverable's project-bound framing is the deliberate scope decision (mirroring the e2e-4-1 precedent that established this rationale for the original SKILL.md authoring).

If the e2e-5-review reviewer disputes the project-bound framing, the alternative path (externalise project-specific identifiers into `.context/praxis/config/commands.json` references) is captured as forward-debt in the `generator/skill-implementation.md` template's "Externalise Project Identifiers via Config Lookup" section. The path can be invoked at review time without re-authoring this task.

---

## Phase A: Two-Pass Acceptance Audit (ON — `acceptance-criteria` prescribed)

The deliverable has an enumerable contract: a new Process section, three worked examples, a one-bullet revision, and five cross-source-parity identifiers. Phase A reads the generator's handoff against this contract.

### Pass 1 — Handoff Substantiveness

Read `handoffs/generator-result-N.md` (latest iteration). Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate.** A summary like "all criteria met" or "all sections added" is boilerplate and a finding regardless of whether the underlying file is correct.
- **Maps each contract element to a verifiable claim.** The contract has these elements:
  1. A new `## Process` section is present and located between Triage Summariser Report Shape and Scope-Change-vs-Regression Heuristic.
  2. The Process section documents the dispatch flow concretely (npx invocation, exit-code branching, trace.zip resolution, summarise() call, report rendering, heuristic application, cleanup-contract back-reference).
  3. Three worked examples are appended under the Scope-Change-vs-Regression Heuristic, one per branch, each with Setup / Evidence read / Verdict / Action.
  4. The "Does not implement triage-summariser.ts" bullet was revised post-Phase-5.
  5. Cross-source schema parity holds for `summarise`, `TriageReport`, the module path, the trace-output path, and the seven section keys.
  6. Sections NOT touched (Dispatch Arguments, Triage Summariser Report Shape, Cleanup Contract, Working Directory, the rest of "What This Route Does NOT Do") are unchanged at the diff level.

The handoff must enumerate each of the six elements with a citation pointing to where in the deliverable the claim is verifiable.

- **Covers every element.** A handoff that names half the contract has silently omitted the other half. Cross-reference against the prompt's contract (the Sections to TOUCH / NOT TOUCH directive, the three-example shape, the cross-source-parity table).

### Pass 2 — Independent Verification

Re-read the deliverable file end-to-end and verify each handoff claim structurally:

```
cd /data/projects/wp-component-editor/ && rg -n '^## Process' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## Scope-Change-vs-Regression Heuristic' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## What This Route Does NOT Do' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'summarise' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'TriageReport' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'tests/e2e/shared/triage-summariser' .frameworks/praxis/routes/run-e2e/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F 'tests/e2e/test-results' .frameworks/praxis/routes/run-e2e/SKILL.md
```

Each command should produce non-zero hits (verbatim grep, absence is a finding per the keyword-grep semantics rubric — the contract names these identifiers explicitly).

For each handoff claim that names a specific element, either confirm it holds or capture the contradicting evidence. Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

A handoff that produces plausible-sounding reasoning but omits or misstates what the file actually contains is exactly the failure mode the `two-pass-acceptance-audit` lesson targets.

If Phase A surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

---

## Phase Q: Qualitative Review

This phase runs ONLY if Phases S, P, and A pass.

1. `cd /data/projects/wp-component-editor/ && git diff .frameworks/praxis/routes/run-e2e/SKILL.md` — read the full diff. For iteration 1 the file is already tracked (e2e-4-1 committed it), so `git diff` shows the modifications.
2. Re-read the modified SKILL.md end-to-end — not just the hunks, the whole file. The diff shows what changed; re-reading confirms the result reads coherently end-to-end.
3. Check for:

### Dispatch-flow clarity

A fresh agent reading the new Process section should be able to invoke pwtrace + render the seven-section report without re-deriving the contract. Read it as that fresh agent would. If you find yourself asking "where does the trace.zip path come from?", "what does the call to `summarise` return?", or "how is the Header rendered for a passing run vs the seven sections for a failing run?", those are gaps in the prose. Note them as qualitative findings.

### Heuristic-example discrimination

Read the three worked examples under the Scope-Change-vs-Regression Heuristic. For each, ask: if I had a NEW failure that wasn't this exact scenario but rhymes with it, would the example narrow my reasoning? A boilerplate example that says "the assertion failed and the spec said something different so it's a scope change" teaches nothing; a discriminating example names the spec, the assertion text, the four-document evidence read, and the specific reasoning that picked the branch. Note any example that fails the discrimination test as a finding.

### Cross-source schema parity verification

The verbatim greps in Phase A's Pass 2 are the structural backstop. Beyond those, check that the prose around each identifier is correct:

- `summarise(tracePath: string)` — the prose should describe it as called with the resolved trace.zip path.
- `TriageReport` — the prose should describe the return type as the seven-section JSON object.
- Module import path — the prose should show or describe an import like `import { summarise, type TriageReport } from 'tests/e2e/shared/triage-summariser';` (or equivalent — note that TS imports drop the `.ts` extension).
- Trace-output dir — the prose should reference Playwright's default `tests/e2e/test-results/` and describe one trace.zip per failing test.

### Style adherence

The SKILL.md follows praxis communication-style conventions (terse, complete sentences, no unnecessary formality). The new prose should match. Read `.frameworks/praxis/references/communication-style.md` if uncertain.

### Trigger-phrase completeness

This task does NOT modify the YAML frontmatter (the `description` and trigger phrases already exist). Confirm by `git diff` that the frontmatter block is untouched. If it changed, that is a scope-containment failure.

### Qualitative Feedback Rules

Be specific (file paths + line numbers + quoted prose). Do not flag style nitpicks. Focus on correctness, contract adherence, and convention. If no issues found, omit the feedback section and set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, A, Q) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues remain at iteration = 3 | `fail` |

Phase Po skip with documented rationale is acceptable; an unexplained Po skip is a process failure.

---

## Process Reflection

After writing the evaluator result, write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable itself.
- Do not commit anything.
- Do not interpret findings as ignorable.
- Do not summarise error output.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator (typically `handoffs/evaluator-result-N.md`) per `.context/praxis/templates/handoff/evaluator-result.md`.
