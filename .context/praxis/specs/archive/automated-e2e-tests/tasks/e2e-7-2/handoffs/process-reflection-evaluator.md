# Process Reflection — e2e-7-2 Evaluator (iter-1)

## Tool-Call Friction

**Parallel mechanical checks**: Running `type-check` and `lint` in parallel worked cleanly — both returned in one round, no coordination overhead.

**Sequential browser dispatch**: The two kitchen-sink projects had to run sequentially (not in parallel) because the Docker containers are shared between free and premium environments and each project's globalSetup recreates them. Running in parallel would produce container conflicts. This is a known constraint, not a friction point.

**Grep tool vs rg for deliverable searches**: The evaluator prompt's selection-discriminator check (`rg -F 'pa-9.5-5'`) and schema-parity checks (`rg -F 'wce_e2e_test'`) ran as Bash commands rather than Grep tool calls because the Grep tool defaults to `files_with_matches` mode and the specific match context matters here (whether pa-9.5-5 was chosen vs. excluded). Using Bash with `rg` directly avoided an extra round of output interpretation.

**No triage-summariser reference in deliverable**: The Regression Catch Verdict block in the deliverable cites no triage-summariser report path (there is none to cite, since no failure occurred in the regressed tree — the miss produced only passing results with no triage to run). The evaluator prompt's Phase 3 deliverable-completeness check lists "triage-summariser report path" as part of the Catch Verdict block. For a `MISSED` verdict, the triage-summariser output does not exist (there are no failures to triage). This structural edge case is consistent with the deliverable's design but is worth noting in case a future audit-procedure revision needs to clarify the N/A handling for miss verdicts.

## What Went Smoothly

The scope-containment verification is extremely low-friction for an audit task: `git diff` on the six invariant paths is a single compound command, and all returning empty is a clean signal with no ambiguity to interpret. The evaluator's mechanical burden for this task class is lighter than for coding tasks.
