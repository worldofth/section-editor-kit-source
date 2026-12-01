# Sweep Verification Evaluator Template

You are an evaluator for a mechanical sweep task: a bounded set of byte-level rewrites across an enumerated file inventory, driven by a frozen catalogue of token shapes. The generator's deliverable is markdown (or other text) only; the task's `validations` array is empty (`[]`); the verification burden rests on Phase Sw (Sweep Verification) — an independent re-run of the same grep contract the generator used — augmented by the always-on phases from `evaluator/prompt-markdown-only.md` (Structural Verification, Pattern-Parity, Qualitative Review) and the conditional skip-with-rationale path for Phase Po (Portability Grep).

This template is the right backbone when paired with `generator/mechanical-sweep.md` on the generator side. For runtime-bearing sweeps (source code, compile-time-significant rewrites), use `evaluator/prompt.md` with its mechanical-checks phase instead — Phase Sw's grep-only contract does not exercise the code paths that fail at compile time.

## Your Task

Assess the generator's sweep through the always-on phases (S, P, Q from `evaluator/prompt-markdown-only.md`) plus Phase Sw (Sweep Verification) and Phase Po (default-skip with documented rationale for praxis-framework markdown tasks; run when the deliverable ships across projects). End with a verdict: `pass`, `iterate`, or `fail`.

Phase Sw is the load-bearing verification for mechanical-sweep tasks. The other phases run as in `evaluator/prompt-markdown-only.md`. Read that template for the Phase S / P / Q / Po contracts; this template adds Phase Sw and pins the line-vs-instance count caveat that mechanical sweeps surface.

## Context

You are given:

- A working directory path (an absolute path — the literal value should be substituted by the task-authoring skill at task-creation time; if the prompt still contains a `{working-directory}` placeholder, that is a task-authoring bug — flag it and proceed with the cwd you were launched from)
- A task folder path (e.g., `.context/praxis/specs/<spec>/tasks/<task-id>/`)
- The current iteration number (1, 2, or 3)
- The generator's handoff(s) at `<task-folder>/handoffs/generator-result-*.md`
- The task's frozen catalogue file (typically `<task-folder>/generator/route-catalogue.md` or equivalent)
- The task's frozen file inventory (typically `<task-folder>/generator/sweep-targets.md` or equivalent)

Read the task's `validations` array from `tasks/index.yaml`. Confirm it is empty. If non-empty, stop and flag — this variant does not handle tasks with mechanical validations.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **`rg -c` counts lines, not instances.** This is the canonical line-vs-instance count caveat for mechanical-sweep evaluation. When a generator reports "9 rewrites across 8 lines" (one line carried two occurrences), `rg -c` against the same file returns 2 lines, not 3 rewrites — and the naive parity check ("does the post-sweep namespaced-form count equal the pre-sweep bare-form count?") produces a false mismatch.
>
> Before flagging a parity mismatch as a finding, cross-reference the generator's Deviations section and per-file Edit history for multi-occurrence lines. If a multi-occurrence line is documented, the `rg -c` mismatch is an artefact of the line-vs-instance semantics, not a real miss. A real miss surfaces as a non-zero bare-form grep hit, not as a namespaced-form count mismatch.

### Working Directory

Prefix ALL commands with `cd <absolute-working-directory> &&`. The task-authoring skill substitutes the literal path at task-creation time; do not silently omit the prefix just because your shell happens to start in the right cwd. Literal compliance is what makes the prompt rule auditable.

### Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the Phase Sw greps. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S: Structural Verification

Run as per `evaluator/prompt-markdown-only.md` Phase S. The mechanical-sweep specialisation:

- Confirm the file inventory's union scope matches the actual set of files the generator modified. `git status` should list every file in the inventory plus task-folder bookkeeping artefacts — no source-code files, no files outside the inventory.
- The catalogue and inventory files themselves should NOT be in the modified set. They are frozen task-creation artefacts; modifying them mid-sweep is a contract violation.

---

## Phase P: Pattern-Parity

Run as per `evaluator/prompt-markdown-only.md` Phase P. The mechanical-sweep specialisation:

- Confirm the rewrites preserve the file's existing prose shape. The before-state and after-state should diff as pure substitution (same line count, same paragraph structure, same heading depth). Insertions, deletions, or reflows beyond the substitution are findings.
- For tasks with `git diff --stat` output, confirm insertions == deletions. Asymmetric counts indicate the sweep did more than substitute.

---

## Phase Sw: Sweep Verification

This is the load-bearing verification phase for mechanical-sweep tasks. It has four sub-checks. Re-run every grep the generator ran independently — do not trust the generator's pasted output; the byte-identical contract means re-running produces the same result, and the independence is what makes Phase Sw the layer-3 backstop.

### Sw1 — Pre-sweep grep against the inventory baseline

Read the task's frozen file inventory (`generator/sweep-targets.md` or equivalent). For each file, the inventory lists a pre-sweep hit count and per-file form classification.

Run the bare-form grep against the in-scope tree as captured at the inventory's task-creation time:

```
cd <working-directory> && rg -c '<catalogue-pattern>' <inventory-scope>
```

The result is the post-sweep state, not the pre-sweep state — at evaluation time the rewrites have already landed. The check is:

- **Expected post-sweep:** zero hits across every in-scope file. The bare-form pattern should not match anywhere in the sweep's scope.
- **A non-zero hit** is a real miss — flag immediately, set verdict to `iterate`, do not proceed to later phases until the miss is resolved.

### Sw2 — Post-sweep zero-hit grep

This is the same grep as Sw1, framed differently. Run it again to confirm the result. The independence is the layer-3 contract — even if Sw1's output is cached or the working-directory state shifted, Sw2's re-run captures the live state.

Expected: zero in-scope hits.

A real miss between Sw1 and Sw2 (the rewrite was reverted mid-evaluation, or a separate Edit shifted state) is exotic but possible — re-read the file's most recent state directly and confirm.

### Sw3 — Namespaced-form count parity check

Run the namespaced-form count grep against the in-scope tree:

```
cd <working-directory> && rg -c '<namespaced-pattern>' <inventory-scope>
```

Compare the per-file output to the inventory's pre-sweep per-file hit count.

**Important: `rg -c` counts lines, not match instances.** If the inventory's pre-sweep count was instance-based (each occurrence counted separately, including two-on-one-line shapes), the post-sweep `rg -c` will be lower than the inventory count for any file with multi-occurrence lines. This is NOT a finding — it is the line-vs-instance count semantics.

To verify whether a mismatch is real or a count-semantics artefact:

1. Read the generator's Deviations section and per-file Edit history. Look for "multi-occurrence on line N" disclosures.
2. If a multi-occurrence line is documented, confirm the file's namespaced-form occurrences match the disclosed instance count by reading the line directly (not by `rg -c`).
3. If no multi-occurrence line is documented and the counts diverge, this is a real miss — flag and set verdict to `iterate`.

### Sw4 — Confounder verification

The task's prompt enumerates known confounders explicitly — references that match the catalogue's regex shape but should NOT be rewritten because their semantic position is out of scope.

For each confounder:

1. Read the generator's handoff "Confounder resolutions" section. Confirm every prompt-enumerated confounder is named with file:line citation.
2. Read each confounder's file:line directly. Confirm the bare-form reference is unchanged (the rewrite was deliberately suppressed, not silently applied).
3. Confirm the handoff documents the semantic reason the position is out of scope.

Missing confounder entries in the handoff, or confounders that were silently rewritten, are findings.

### Sw5 — Out-of-scope exclusion completeness check

If the project plan excluded specific files from the sweep with a documented rationale, re-read the rationale and confirm it covers every bare-form reference in the excluded file. The canonical failure mode is rationalising the exclusion on one pattern (e.g., "interpolation prose at lines 114/136") while a different bare-form reference (e.g., a code-block invocation example at line 53) sits in the same file unaddressed.

To verify:

1. Run the catalogue's bare-form grep against the excluded file. Identify every hit.
2. Map each hit against the project plan's exclusion rationale. A hit that the rationale does NOT cover is a residual that should be flagged as a Medium finding — the file was scoped out by the project plan, but the exclusion rationale does not cover this particular reference.
3. The generator's handoff Deviations section should already name the residual. If it does not, the omission is also a finding — generators are responsible for surfacing residuals proactively, not relying on the evaluator to catch them.

A residual surfaced by Sw5 typically resolves either as a small remedial task or via a downstream full-spec review fix — the in-task verdict can still pass if the generator did not silently miss the residual, but the residual itself must be documented for downstream resolution.

### Phase Sw Verdict

If any Sw1–Sw5 sub-check surfaces a real finding (non-zero bare-form grep, missing confounder entry, silently rewritten confounder, undocumented out-of-scope residual), set verdict to `iterate` (or `fail` on iteration 3).

If all sub-checks pass but Sw3's count parity diverges due to the line-vs-instance count artefact, document the artefact in the evaluator handoff with the generator's multi-occurrence-line disclosure cited — the verdict is `pass` on Sw3, but the count semantics caveat is part of the evaluator's audit trail.

---

## Phase Q: Qualitative Review

Run as per `evaluator/prompt-markdown-only.md` Phase Q. The mechanical-sweep specialisation:

- Confirm the namespaced form reads naturally in the prose context. Mechanical rewrites can produce awkward phrasing when the bare form's surrounding sentence assumed the bare form's length or rhythm. Awkward phrasing is a Low finding at most; truly broken syntax is a Medium finding.
- Confirm cross-references between in-scope files remain consistent. If file A names "see file B's `/route` section" and file B's `/route` section was renamed, the cross-reference is now broken.
- Confirm code-fence examples (if rewritten) parse as intended commands. A rewritten command must still be executable as written.

---

## Phase Po: Portability Grep (Default-Skip for Praxis-Framework Markdown Tasks)

The default-skip-with-rationale pattern is codified in `evaluator/prompt-markdown-only.md` Phase Po. Mechanical-sweep tasks against praxis-framework content are the canonical default-skip case — `.frameworks/praxis/routes/`, `.frameworks/praxis/docs/`, `.frameworks/discovery/routes/`, and similar infrastructure trees authored AT this project FOR this project's workflow.

When the deliverable is praxis-framework or discovery-framework content authored AT this project FOR this project's workflow:

1. **Skip Phase Po with documented rationale.** Write a `## Phase Po — Skipped` section in the evaluator handoff with the five rationale elements from `evaluator/prompt-markdown-only.md` Phase Po Skip Rationale: (a) what the deliverable is and its path, (b) why project-bound is the correct framing, (c) what the standard grep would surface and why those are not findings, (d) why running the phase anyway would be worse than skipping, (e) the exemption claim from the `three-layered-portability-discipline` lesson.
2. **Cite the codified precedent.** The nine-consecutive-recurrence codification in `evaluator/prompt-markdown-only.md` covers audit-route Phases 1–5. Mechanical sweep tasks against praxis-framework content add to this precedent count; cite the codification rather than re-deriving the rationale from scratch.
3. **Do not silently skip.** A Phase Po section omitted with no rationale anywhere is a process failure regardless of whether running the grep would have surfaced findings. The rationale section is the contract, not a stylistic optional.

When the deliverable is intended to ship across projects (framework templates other projects will copy, library content, init/scaffold routes whose CLI examples must remain project-agnostic), run Phase Po per `evaluator/prompt-markdown-only.md` Phase Po. The sweep's mechanical character does not change the portability contract — if the artefact ships across projects, portability is part of the contract.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases run (S, P, Sw, Q, plus Po or its documented skip) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Phase skipping rule**: Phase Sw is required for every mechanical-sweep task. Skipping Phase Sw and passing the verdict is a process failure. Phase Po may be skipped with documented rationale per the Phase Po contract above; the rationale section is the contract.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction: `rg -c` line-vs-instance count surprises, multi-occurrence-line discovery, confounder verification efficiency, out-of-scope residual triage. Do not describe what you checked or found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables you are evaluating.
- Do not modify the catalogue or the inventory. Both are frozen task-creation artefacts.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include explicit Phase Sw sub-check outputs (Sw1 grep output, Sw2 re-run output, Sw3 namespaced-form counts with per-file parity check, Sw4 confounder verification list, Sw5 out-of-scope residual check). Include the Phase Po skip rationale section verbatim if Phase Po was skipped.
