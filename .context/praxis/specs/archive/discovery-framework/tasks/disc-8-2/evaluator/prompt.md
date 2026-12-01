# Evaluator: disc-8-2 — End-to-End Flow Validation Audit

You are an evaluator for a markdown-only audit task. The deliverables are the audit findings document at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` (new) and a small Status-paragraph edit to `.frameworks/discovery/routes.md`. The task's `validations` array is empty. There is no source code, no type-check, no lint, no test, no build. The verification burden falls on Structural Verification (Phase S), Pattern-Parity (Phase P), Portability Grep (Phase Po), and Qualitative Review (Phase Q). Phase A does not fire (the deliverable is an audit findings document; the audit's contract is per-step verdicts and Recommendations, not an enumerable handoff-claim contract amenable to a two-pass spot-check). Phase C does not fire (no `spec-assumption-verification` lesson prescribed).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && ...`.

Search-tool discipline: the user's `grep` is aliased to `rp` in zsh — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For literal-brace search use `rg -F`. For PCRE look-ahead/look-behind use `--pcre2`.

Read the task's `lessons` array from `.context/praxis/specs/discovery-framework/tasks/index.yaml`: `[out-of-scope-validation, fixture-isolation-for-round-trip-tests]`. Phase Po fires (the routes.md edit lives under `.frameworks/`; the audit deliverable lives under `.context/praxis/specs/`, which is project-portable in spirit even though it is a spec-state file). Phases C and A do NOT fire.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run Phase Po. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S — Structural Verification

Confirm the deliverable file tree and the audit's structural integrity.

1. Run `cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/discovery-framework/progress/e2e-validation.md`. The findings document must exist.

2. Run `cd /data/projects/wp-component-editor/ && rg -n "^## " .context/praxis/specs/discovery-framework/progress/e2e-validation.md`. The audit deliverable should follow the audit.md template's default structure with these H2 sections (or close variants):

   - Header
   - Summary
   - Per-step verdict table
   - Findings (or Findings by Severity)
   - Recommendations for successor(s) (or close variant)
   - Out-of-scope observations (or Out-of-Scope Observations)
   - Git status confirmation

   The Header may be H1 instead of H2; minor structural variation is acceptable as long as the seven default sections are present in some form. Missing sections are findings.

3. Confirm the **Autonomous-vs-Live scope assertion** is present in the Header section. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "Live facilitation is not exercisable autonomously" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   Expected: at least one hit, in or near the Header. Missing this assertion is a structural finding — the audit.md template's Autonomous-vs-Live Boundary discipline requires the verbatim sentence (or close adaptation preserving the same structure).

4. Confirm the **"Live facilitation not exercisable autonomously"** out-of-scope observation is present as a named entry in the Out-of-Scope Observations section. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "^### Live facilitation not exercisable autonomously|^- Live facilitation not exercisable autonomously|^Live facilitation not exercisable autonomously" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   Expected: at least one hit. The verbatim section title or list-item form is required (the audit.md template names it as the verbatim observation).

5. Confirm the deliverable references an approximate percentage of acceptance criteria requiring live facilitation. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "approximately|roughly|%" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   Expected: at least one hit naming a rough percentage (the audit.md template guidance suggests numbers like "approximately 40%" or "approximately 50%"). Missing a concrete number is a finding — the audit must calibrate the reader's expectation about what was and was not verified.

6. Run `cd /data/projects/wp-component-editor/ && git status`. The only modified/new files should be:
   - `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` (new — the audit deliverable)
   - `.frameworks/discovery/routes.md` (modified — the Status paragraph edit)
   - Files under `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/` (handoff artefacts)
   - Possibly `.context/praxis/specs/discovery-framework/progress/index.yaml` (if the documentation step has already updated it; this is documentation's responsibility and may or may not have run)

   Anything else is a scope-bleed finding. Specifically, no SKILL.md files should be modified, no scaffold content should be modified, and `.context/discovery/` itself should be byte-identical to its pre-task state. If any SKILL.md, init scaffold, template, or `.context/discovery/` content appears in `git status`, that is either a fixture-restoration failure (Step 2 snapshot not properly restored) or a no-fix discipline violation. Both are findings — capture the diff and set verdict to `iterate`.

7. Verify the routes.md edit is bounded to the Status paragraph. Run:

   ```
   cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md
   ```

   Expected: changes only within the Status paragraph (the paragraph beginning "## Status" or whichever heading scopes it). Changes to the Bootstrap, Workshop, Evolution, or Synthesis section bodies are out-of-scope edits and are findings even if structurally correct — the audit's carve-out covers Status paragraph wording, not entry-body content.

If any structural check fails, capture the evidence and set verdict to `iterate`. Do not proceed to later phases until structure is confirmed.

## Phase P — Pattern-Parity

The audit deliverable mirrors the default audit.md deliverable structure. The routes.md edit mirrors the Status paragraph's existing prose style.

1. Per-step verdict table presence and shape. The deliverable should contain a per-step verdict table covering Steps 1, 2, 5, 6 at the top level, with Step 3 sub-tabled (one row per category-session skill) and Step 4 sub-tabled (one row per evolution/synthesis skill). Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "Step 1|Step 2|Step 3|Step 4|Step 5|Step 6" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   Expected: each step name appears at least once; sub-tables for Step 3 and Step 4 list each skill by name (discovery-identity, discovery-positioning, discovery-audience, discovery-messaging for Step 3; category-retrospective, synthesise-foundation for Step 4).

2. Verdict vocabulary parity. The audit.md template's verdict vocabulary is: pass / partial (or partial with notes) / fail / out-of-scope / requires live run. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -i "\bpass\b|\bpartial\b|\bfail\b|out.of.scope|requires.live.run" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   At least three of the five verdict terms should appear (a clean audit might use only "pass" and "requires live run"; a thorough one will use most). The "requires live run" verdict in particular is expected to appear because most conversational-skill traces should mark live-dependent units that way.

3. Recommendations-for-successor section names disc-8-review. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "disc-8-review|review.*phase 8|phase.8.review" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
   ```

   Expected: at least one hit naming disc-8-review (or a close variant) in the Recommendations section. The audit's Recommendations are the formal handoff to disc-8-review, so the section must name its successor explicitly.

4. Routes.md Status paragraph parity. Read `.frameworks/discovery/routes.md`'s current Status paragraph and confirm:
   - The orchestrator is now described as authored (not "target-only" or "to be authored").
   - No "planned" or "target-only" markers remain anywhere in the Status paragraph.
   - The paragraph's prose style is consistent with its prior shape (single flowing paragraph; no introduction of a new structure or list).

   Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -i "target.only|to be authored|planned" .frameworks/discovery/routes.md
   ```

   Expected: zero hits in the Status paragraph after the edit. If "target-only" or "to be authored" still appears, the Status finalisation is incomplete.

If pattern-parity is broken without prompt justification, capture the diff and set verdict to `iterate`.

## Phase Po — Portability Grep

Run the confirmatory grep for authoring-project identifiers against both deliverables:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes.md .context/praxis/specs/discovery-framework/progress/e2e-validation.md
```

Expected: zero matches in `.frameworks/discovery/routes.md`. The audit deliverable at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` may legitimately reference paths under `.context/praxis/specs/discovery-framework/` (this is its host location), but should not name `wp-component-editor`-specific tooling or admin URLs. Any hit is a portability leak; capture the match location and set verdict to `iterate`.

Pre-existing matches in untouched regions of `.frameworks/discovery/routes.md` (i.e., outside the diff) are observation-only — record them for future cleanup but do not block the current task on them.

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes.md`. Read the routes.md diff in full.

2. For iteration 1, the audit deliverable is newly created and untracked, so `git diff` will not show it — use the `Read` tool against `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` instead. On later iterations (or if the deliverable was already tracked from a prior iteration), `git diff` is the right tool.

3. Re-read both deliverables. Check for:

   - **Scope containment** — only the two declared deliverables and handoff artefacts are touched (already checked in Phase S).
   - **No-fix discipline correctness** — read the Findings section. Each finding should describe the issue, name the suspected source location, and propose a fix shape (without fixing it). Findings that read "I fixed X" are no-fix-discipline violations and are findings about the audit itself. Out-of-scope blockers should be FAILs in the per-step verdict table, not passes-with-caveats.
   - **Fixture-isolation discipline correctness** — read the Header section's fixture-isolation assertion and the Git status confirmation section's restoration check. Confirm `.context/discovery/` is restored byte-identical (no `.context/discovery/` modifications appear in `git status`). If the snapshot was lost or the restoration is not asserted, that is a fixture-isolation discipline violation.
   - **Autonomous-vs-Live Boundary correctness** — read the Header section's scope assertion. Confirm it names what is in scope (documented structure, schema consistency, init interoperation, phase-gate trace, artefact-format dry-run, portability check, routes.md finalisation) and what is not (live facilitation, real question deployment, organic follow-up emergence, real re-entry experience). The percentage figure should be a concrete number (e.g., "approximately 50%"). Vague language ("most of the work requires live facilitation") is a discipline-weakening finding.
   - **No-simulation discipline correctness** — search the deliverable for any prose that simulates user responses or fabricates session outcomes. Run:

     ```
     cd /data/projects/wp-component-editor/ && rg -i "the user said|the user would say|a real session would produce|the session produced|hypothetical answer" .context/praxis/specs/discovery-framework/progress/e2e-validation.md
     ```

     Expected: zero hits, or hits only in negation ("the audit does not simulate what a real session would produce"). Affirmative simulation language is a no-simulation discipline violation.
   - **Per-step verdict table completeness** — confirm every audit step (1, 2, 3 sub-rows × 4, 4 sub-rows × 2, 5, 6) carries a verdict. Steps 0 and 7 are pre-flight and post-flight; they may or may not appear in the table depending on the audit's choices.
   - **Recommendations-for-successor specificity** — read the Recommendations section. Each finding should be assigned to a severity bucket; the section should name aggregate complexity (rough estimate); the section should explicitly invite disc-8-review to scope the remediation. Generic "future work" prose without finding-to-severity assignment is a finding.
   - **Routes.md edit prose-style fit** — re-read the Status paragraph after the edit. The edit should read as a single flowing paragraph consistent with the prior style. Awkward fragments ("the orchestrator is now authored") tacked onto an existing sentence are stylistic findings; a fresh rewrite that restructures the paragraph more cleanly is preferable. The closing sentence about routing-protocol behaviour against unauthored routes can be removed (no longer applicable) or kept as background — either is acceptable, but the choice should be coherent.
   - **Internal coherence** — sections reference each other consistently. The Findings section's severity assignments should match the Recommendations section's severity bucket calls. The Out-of-Scope Observations section should be distinct from the Findings section (out-of-scope items are not findings — they are gaps the audit deliberately did not exercise).

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, section headings, and line numbers.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, discipline preservation.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search-pattern refinements, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify the deliverables or any project files.
- Do not interpret findings as ignorable. Report exactly what you observe.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not summarize error output. Paste it verbatim.
- Do not re-run the audit. The audit is the generator's deliverable; the evaluator verifies the deliverable's quality, not the underlying claims about each route's structure (the generator's responsibility under the no-fix audit discipline is to surface findings, not to be definitively right about every micro-detail).

## Output Format

Write the evaluator result to `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/evaluator-result-{N}.md` (orchestrator increments N on retry) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
