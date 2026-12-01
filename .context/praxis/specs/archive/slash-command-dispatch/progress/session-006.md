## Session 6 - 2026-05-20T17:30:00Z

### Task: scd-2-3 - Rewrite framework routes.md opening paragraphs
**Status**: passed
**Complexity**: 15min

### What was done

The generator completed two parallel targeted edits to `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md`, rewriting the opening paragraph (line 3) of each file to remove cross-references to the routing protocol in `.frameworks/README.md`. The rewritten paragraphs now name the `/praxis` and `/discovery` dispatch skills explicitly as the files' reading surfaces and describe the two invocation triggers: empty-argument invocation and unknown-route invocation.

In `.frameworks/praxis/routes.md`, line 3 was changed from "This file is the praxis route index. Read it when the user has signalled that praxis is the active framework — typically after `.frameworks/README.md` has pointed here. Reading this file surfaces the available routes and their purposes; ..." to "This file is the praxis route index. The `/praxis <route>` dispatch skill reads it when invoked with no argument, or on an unknown-route invocation, to present the route catalogue. ..." The parallel edit to `.frameworks/discovery/routes.md` applies the mechanically-derived substitution, changing "has pointed here" reference to the `/discovery` dispatch skill form.

Both files' individual-route-files clause ("The individual route files under `routes/<name>/SKILL.md` are only read when a specific route matches the user's intent.") and clarifying-question clause ("When user intent is ambiguous under the routes listed here, ask a clarifying question rather than guessing — the cost of asking is low, the cost of running the wrong route is high.") were preserved verbatim in both files.

The evaluator confirmed the cross-source-schema-parity discipline was applied correctly. The two rewritten opening paragraphs differ only at two substitution positions (framework name and dispatch-skill command form), and all other prose is byte-identical between the two files. The line-5 "Route files are lazily loaded" sentence survives unchanged in both files — confirmed by running `rg -n 'Route files are lazily loaded' .frameworks/praxis/routes.md .frameworks/discovery/routes.md` which returned exactly two hits. The rg search for "pointed here" across all `.frameworks/` files returned zero matches, confirming the deprecated cross-reference vocabulary was removed completely.

The git diff confirms that only line 3 changed in each file; no lines were added, removed, or altered in the catalogue body sections (lines 6 onward) of either file.

### Decisions Made

- Applied cross-source-schema-parity lesson (weight 5) as the governing discipline for the parallel edits. The substitution table (praxis ↔ discovery, `/praxis <route>` ↔ `/discovery <route>`) was enumerated in the generator's handoff to provide an explicit contract that the evaluator could verify against.
- Used the draft-praxis-first, then-mechanically-substitute workflow to prevent inadvertent wording divergence between the two files. The workflow is more deterministic than drafting both files in parallel and reconciling.
- Preserved both the individual-route-files clause and the clarifying-question clause from the pre-edit opening paragraph. These clauses are operational guidance that survive the protocol deletion intact and apply equally to both frameworks.

### Validations

- Structural verification (Phase S): Both files' H1 headers survive, line-5 sentence is unchanged, all catalogue content below line 5 is byte-identical to pre-edit state, forbidden vocabulary ("pointed here", "routing protocol") is absent. PASS.
- Cross-source byte-symmetric parity audit (Phase P): The two rewritten opening paragraphs reduce to identical text when the substitution table positions are normalized. All differences between the two files are explained by the two-entry substitution table. PASS.
- Qualitative review (Phase Q): Cross-reference removal is complete, dispatch-skill role is named correctly, surviving clauses are preserved symmetrically, internal coherence is sound, tone parity is high. PASS.

### Lessons Applied

`cross-source-schema-parity` (weight 5) — The generator applied the lesson by explicitly enumerating the substitution table (framework names and dispatch-skill forms) and using the recommended draft-then-substitute workflow. The evaluator's Phase P audit verified that the two rewritten paragraphs differ only at the declared substitution positions, confirming the parity discipline was followed. The lesson's emphasis on deterministic authoring workflows and mechanical verification prevented the common failure mode of inadvertent prose drift between parallel files.

### Next action

The task is complete. The evaluator verdict is `pass` (iteration 1). Both modified files have been written to disk and are tracked in git. The next task in the pipeline is `scd-2-review` (Phase 2 review), which depends on scd-2-1, scd-2-2, and scd-2-3 all passing. This task's passage unblocks that review.
