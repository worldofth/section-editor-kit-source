# Process Reflection — qfb-2-1 Documentation Step

## What Went Well

- **Clear handoff narrative in generator results**: Both generator iterations provided complete, specific handoff texts that made the deviation documentation mechanical rather than interpretive. The deviation descriptions named exact line numbers, file paths, and the actual cause (e.g., "ElementError when getComputedStyle is called on pseudo-elements in node environment").

- **Two-iteration pass after one iterate cycle**: The evaluator's iter-1 findings were concrete and reproducible (the puppeteer subtree claim, the stale sweep transcript), making the generator's iter-2 fixes verifiable and straightforward to document.

- **Mechanical deviation recording template**: The deviation template's field structure (description, pre_approved, budget_counted, notes, rationale) was precise enough that I could directly map the generator's prose to the YAML entries without ambiguity.

- **AVL partial-evidence disposition**: The spec's own framing of the partial-evidence third disposition (leave Current Status at Pending when evidence is one-variant partial) made it clear that A1 and A4 should record their grounded evidence without overclaiming full Confirmed status.

## Friction Points

- **Puppeteer subtree disclosure chain**: The iter-1 handoff's "verified benign by reading the full diff" claim was flagged by the evaluator as inaccurate, requiring iter-2 to re-derive the actual package-lock.json diff line-by-line. In the documentation step, the finding itself was clear, but the complexity of tracing the cause (optional dependency → postinstall script → Chromium download → 2.5 GB cache) required careful reading of both the evaluator's finding and the generator's iter-2 explanation. Lesson: handoff prose claiming verification without detail (e.g., "verified benign by reading the diff") needs skeptical re-reading at every downstream step; a concise claim cannot substitute for accuracy.

- **Deviation classification under pre_approved / budget_counted**: The distinction between pre-approved planner divergences (`pre_approved: true, budget_counted: false`) and runtime discoveries (`pre_approved: false, budget_counted: true`) required reading back into the task prompt to confirm that deviations 2 and 4 (Element guard, node environment) were genuinely discovered at runtime during test execution (not named in the prompt), while deviation 3 (clean-hero fixture) was an in-scope authoring choice that happened to diverge from the naive expectation but was not actually unpredicted by the plan. The CLAUDE.md reminder about "never use AskUserQuestion — just ask inline" meant I had to make the judgment call directly; in this case, reading the generator's Deviations section carefully made the classification clear, but a more explicit prompt signal (e.g., "these were discovered during test validation, not pre-specified") would reduce ambiguity.

## Suggestions for Improvement

- **Deviation handoff template improvement**: When a generator reports a deviation, adding a line like `deviation_classification: pre_approved | runtime_discovered` would make the YAML entry population mechanical rather than interpretive. The current shape requires the documentation step to infer the classification from context clues.

- **Package-lock.json diff summaries in generator handoffs**: For large lock-file diffs driven by optional dependencies or transitive upgrades, a structured table (Package | Previous | New | Reason) is more auditable than prose. The table should be the literal last step before handoff, capturing the current file state rather than a reconstructed summary.

- **Stale transcript pattern**: When a generator includes a captured command-line transcript (e.g., an rg sweep output), make it explicit that it must be re-run as the literal last action before handoff, not reconstructed from memory. A comment like `# Re-run this sweep fresh before writing the handoff` would prevent the false-positive-on-prose pattern from repeating.

## Load-Bearing Context from Generator Iterations

The two-iteration shape (iter-1 produced the deliverable; iter-1 evaluator found two Phase 3 findings; iter-2 addressed both) was correctly handled as a single-session documentation, not a retry or separate documentation pass. The distinction between a "findings to fix" iterate verdict and a "pass" verdict on iter-2 was clear from the handoff structure, making the session entry shape (deviation session type, both iter-1 and iter-2 findings recorded) straightforward.

## Lessons Observed and Reinforced

- **Audit-trail discipline for deviations**: Recording deviation entries at both task level (appended to `deviations` array) and meta level (incrementing `deviation_tracking.current_count`) requires explicit mechanical verification (the `rg '^\s*deviations: \[\]'` check in the template). Skipping the task-level array population while incrementing meta is a recurring miss; the two-step structure needs both.

- **Partial-evidence disposition is load-bearing**: The third option between "do nothing" and "flip to Confirmed" (leaving `Current Status` at Pending while recording grounded evidence) is the right shape for first-time assumptions under limited-scope validation. A1 and A4 both fit this shape; documenting them as partial prevents overclaiming on single-variant evidence while preserving the evidence itself for downstream phases.

- **Process-reflection pattern**: Reflecting on friction, suggestions, and load-bearing context separately is useful; the friction points section surfaced that the puppeteer disclosure issue was real (iter-1 genuinely omitted the subtree name) and the suggestion to structure package-lock diffs is immediately actionable for future tasks.
