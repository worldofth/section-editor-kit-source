# Generator Result Handoff Format

When you finish implementation, return a clear summary in the following structure. Write it as flowing prose, not as a structured data format.

## What was implemented

A concise description of the changes made, focusing on the what and why rather than listing every line changed. If you made a design decision that wasn't obvious from the task description, explain your reasoning here.

## Files changed

A list of file paths that were created or modified, with a brief description of each change:

- `path/to/file.tsx` — Added the FooBar component with props for X and Y
- `path/to/file.test.tsx` — Tests for FooBar covering rendering, click handling, and edge cases
- `path/to/existing.ts` — Updated import to use the new FooBar component

Use absolute file paths so downstream agents can locate files without ambiguity.

## Sweep Table (optional; required when `fix-all-errors` is prescribed)

When `fix-all-errors` is a prescribed lesson — or when the task bundles multiple findings with a shared root cause (see `generator/coordinated-fix.md`) — include a sweep table documenting every candidate site you evaluated. Columns:

| Candidate site | Decision | Reason |
|---|---|---|
| `ConfigTransformer::buildTypeOptionsForConfig` case `'select'` (lines 364-372) | fix | Reorders options → display → searchable → multiple to match spec |
| `ConfigTransformer::buildTypeOptionsForConfig` case `'radio'` | skip | Already appends in correct order; no drift to fix |
| `ConfigTransformer::buildTypeOptionsForConfig` case `'checkbox'` | already-guarded | Has no `multiple` key; ordering rule does not apply |

The table makes sweep discipline auditable by structure rather than by careful reading of prose. Omit this section when `fix-all-errors` was not prescribed and the task did not bundle multiple findings.

## Deviations

Whether you deviated from the approach described in the task, and if so, a brief explanation of what changed and why. If you followed the task exactly, say "None." Do not omit this section.

The section body is exactly one of two shapes: the single word `None.`, or a list of `D{n}` items in the format below. Never a qualified "None" ("None of substance", "None, but…") followed by an item, and never a `D{n}` for something you do not consider a deviation. The documentation step switches format on the presence of any `D{n}` line, mechanically, so whatever you list as a `D{n}` is recorded as a deviation. An implementation detail of how you met the task (for example, how an assertion strips comments before counting) is not a deviation: put it under an "In-scope fixes" line or an "Implementation notes" line, not as a `D{n}`. Origin: go-live phase-3-review Section 3 Rec 3. gl-3-2's generator wrote "None of substance" and then listed a flagged D1 (an assertion-implementation detail); the documentation step read the hedge as no deviation, and D1 never reached the task index (phase-3-review L3).

For each deviation, carry the two budget flags the documentation step records, so it never has to infer them:

```
- D1: <what changed and why>
  - pre_approved: true | false   (true only when the task prompt or plan sanctioned this path; quote the sanctioning prompt line)
  - budget_counted: true | false (pre_approved: true always means budget_counted: false)
```

A mechanical fix that a validation gate forced inside the task's own scope (a voice-gate wording change, a lint or type fix) is an **in-scope fix**, not a deviation. List it under a separate "In-scope fixes" line if you want it on record, never as a `D{n}`. Origin: marketing-site ms-review-full Section 3 Rec 3. The documentation step had to infer these flags in five tasks, and three generator-reported deviations never reached the task index.

## Coordination notes (optional; required when the task touches a sibling task's deliverable or surfaces a cross-task prerequisite)

When the task's implementation touches a file owned by a sibling task in the same phase, depends on a sibling task's output, or surfaces a cross-task prerequisite that affects later phases, document it here in a structured form a downstream reviewer can audit without re-deriving the constraint from scratch.

Use this section for:

- **Cross-task file edits**: if the task's evaluator forced a fix in a sibling task's deliverable (e.g., a path-parity fix that touches both task A's mu-plugin and task B's setup script), enumerate every site touched as a sweep table — `Site | Owner task | Change | Reason`.
- **Out-of-scope-but-discovered prerequisites**: if while implementing the task you discovered a prerequisite that is genuinely out of scope for this task but blocks a later phase, name it here. Example shape: "Container-side propagation of `WCE_E2E_FIXTURES` requires extending `docker/{free,premium}-site/docker-compose.yml` `php-fpm.environment:` and `docker/{free,premium}-site/php/yz-custom-pool.conf` `env[]` directives. Out of scope for Phase 3 (docker-file modification was forbidden in this task's prompt); routed to a follow-up infrastructure task before Phase 6 begins."
- **Interface assumptions across task boundaries**: if the task's deliverable assumes a sibling task will produce or consume a specific shape (env var name, fixture path, post-type slug), name the assumption and the sibling task it depends on. The cross-source-schema-parity lesson applies — byte-identical identifier matching across the task pair is the discipline this section makes auditable.

If none of the above applies, write "None." Omit the section header only if the task is structurally trivial (single-file edit, no sibling dependencies). For non-trivial tasks, an explicit "None." is more auditable than absence.

The pattern was first observed at value in `automated-e2e-tests` Phase 3 (e2e-3-3 generator-result-1.md) where the generator surfaced the PHP-FPM env-var propagation gap as a known cross-task prerequisite. The Coordination notes section made the gap visible to the e2e-3-review reviewer without re-derivation. Future tasks that touch a phase boundary, mount-and-cleanup contract, or schema-mirroring artefact should adopt the same shape.

## Reality-Test Execution Notes (optional; required when the task has `reality_test: true`)

When the task carries `reality_test: true` in its `tasks/index.yaml` entry (or the task-manifest equivalent), the generator embeds a live exercise of the procedure it authored as part of its deliverable. The reality-test produces on-disk artefacts (typically a manifest YAML + handoff files + gate files) that downstream evaluator Phase R audits. This section codifies the shape these reality-test notes must take so Phase R can audit by structure rather than by careful reading.

The section is the **three-instance-codified shape** from audit-3-3 (single-row spec.md update), audit-4-2 (three-row spec.md update), and audit-5-3 (five-row spec.md update + full-pipeline reality-test). Three consecutive uses with consistent structure warrants codification; the section shape is stable across single-row, three-row, and five-row reality-tests. The audit-route precedent uses `.context/praxis/audit/{date}-{n}/` as the live-artefact directory, but the section shape is route-agnostic.

The section's required subsections (use `### ` H3 headings) are:

### Execution-path choice (Task-tool dual-path)

Name which path you took:

- **Path 1 (Task-tool available)**: dispatched the procedure's subagents via the Task tool. Confirm the wave-based parallel-dispatch discipline (all Task calls for a single wave in one assistant message) was honoured.
- **Path 2 (Task-tool unavailable / in-generator fallback)**: executed the subagents' logic directly inside the generator's conversation. Confirm the discipline being validated (paths-not-content, manifest update, per-area batching, per-procedure verdict shape) was honoured even though the dispatch mechanism was the fallback.

Briefly state the rationale (Task-tool was/wasn't available; how the determination was made).

### Audit folder / live-artefact directory

State which directory the reality-test populated (reuse of an existing folder vs creation of a fresh one), and the rationale. Cite the directory path (e.g., `.context/praxis/audit/2026-05-12-1/`).

### Scope chosen for the test

If the task allows scoping (single area + N categories rather than full pipeline), name the chosen scope and the rationale (why this area, why these categories). The choice must include enough variety to exercise the assumptions the test validates.

### Subagents dispatched (or in-generator equivalents executed)

For each dispatched (or in-generator-executed) subagent, name:

- Role (recon / finder / verifier / synthesis / overview)
- Area + category (when applicable)
- Input handoff path (when the subagent reads a predecessor's output)
- Output handoff path
- Brief execution observation (clean run / friction / fallback used)

### Per-phase execution summary (with timing)

A short bullet per phase the reality-test exercised, naming start/end timestamps (or duration), agent count dispatched in the phase, and any per-phase deviation. The per-phase timing record feeds the wall-clock assumption (A6 in audit-route, or the equivalent in other specs) and surfaces phase-level friction visible only when timing is recorded:

- Phase 0: <duration>; baseline outputs: <N files>
- Phase 1: <duration>; recon plan: <N areas> × avg <M categories>; total recon dispatches: 1
- Phase 2: <duration>; human verdict: <APPROVE|REQUEST_CHANGES|CANCEL>
- ... (one bullet per phase exercised)

Total wall-clock: <total>.

### Per-assumption verdict + grounded evidence

For each assumption row this reality-test validates (named explicitly by ID — A1, A5, etc.), state:

- The verdict (`Confirmed` / `Refined` / `Invalidated`)
- The rationale, grounded in **named** file paths, line numbers, and quantified observations from the live artefacts — not boilerplate ("looks fine", "all checks pass")
- Any limitation the test did not exercise — surface caveats here so spec.md Outcome columns inherit them rather than eliding (e.g., "contradiction mechanism not exercised; richer test requires a codebase with stale evidence")

Boilerplate verdicts are a Phase R finding. Enumerate explicitly with quoted evidence.

### In-scope fixes applied (or "None" with rationale)

Per `test-failures-never-out-of-scope` (weight 5), if the reality-test surfaces a bug in the procedure prose, a template, or a catalogue entry, fix it in scope and document here with file path + line range + one-line description. If no fixes were needed, write "None — the reality-test did not surface any bugs in <named-targets>" so the absence is auditable rather than silent.

### Emerging assumptions / observations

Patterns surfaced during the run that are not bugs (no in-scope fix is warranted) and not scope expansions (no successor task is needed), but are observations worth recording for the next phase review, documentation pass, or post-v1 compact-lessons run. Per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson's "log as emerging assumption" third route, this is the structured surface for routine observations that would otherwise be silently absorbed or escalated as critical. Enumerate each as `Emerging Assumption #N`, naming the pattern, the evidence that surfaced it, and the candidate disposition (template refinement / new A-row / lesson refinement / no action). If no observations surfaced, write "None — no patterns emerged that the existing assumption rows or templates did not already name." Each emerging-assumption entry must be specific enough that a downstream reader can resolve it without re-deriving the observation.

### Optional carry-forward refinements

If the reality-test produces richer evidence than a predecessor reality-test (e.g., contradiction mechanism exercised at scale, pre-filter pattern exercised on a non-empty candidate subset), the optional A-row refinement applies. Document the candidate refinement here with the affected A-row, the new evidence, and the proposed Outcome amendment — the documentation step may apply the Edit alongside the row updates this task explicitly validates. If the new evidence is NOT substantively stronger than the predecessor's, write "Not applicable — predecessor's evidence remains the authoritative observation; no Outcome refinement warranted." Decline-to-refine with rationale is defensible; the carry-forward entry exists so the decision is enumerable rather than silent.

### Cleanup invariant verification

Run `git status` at the end of the reality-test and confirm the only modifications are the declared deliverable, the live-artefact folder, and task-folder bookkeeping. Source code MUST NOT be modified by the reality-test (the test exercises the procedure; it does not refactor the codebase the procedure inspects). If any source-code file appears in `git status`, surface as a Critical Deviation.

## Resume Instructions (required when the task PAUSES at a `type: human` gate)

When a generator pauses at a `type: human` gate (e.g., Phase 2 step-2 decision, Phase 7 synthesis-review decision, or any equivalent human-decision step in another route), the PAUSED handoff must enumerate the minimum re-read set the **resuming session** needs to reconstruct context. A resuming session is a new agent run started after the human records the gate decision; it has lost all in-memory state from the prior session and has only on-disk artefacts as the resume substrate. Without an explicit Resume Instructions section, each resuming session re-discovers what to read by scanning the manifest, the predecessor handoffs, and the audit folder — a cost that ranges from ~10 to ~15 file reads at typical scale and recurs for every paused audit. Codifying the minimum re-read set closes the audit trail and reduces the reconstruction cost to a checklist-driven sequence.

The section's required fields are:

- **Phase to resume at**: the phase number (or step name) the resuming session must begin from (e.g., "Resume at Phase 7 — read the human's gate decision and record it; then advance to Phase 8").
- **Files to re-read for context reconstruction**: an enumerated list of paths the resuming session must read in order:
  - (a) This PAUSED handoff (the one you are authoring now).
  - (b) The manifest's last-saved state (path + the manifest's `status:` value at pause time + the latest `agents_dispatched` count).
  - (c) Any phase outputs produced in the prior session (recon plan, finder/verifier handoffs, synthesis files, gate decision files) — enumerate by path with one-line role hints (e.g., `"syntheses/vertical/{area}.md` — area's vertical synthesis output for Phase 8 overview input").
  - (d) Any prescribed lesson detail files the resuming session needs to apply at the resume phase.
- **Manifest's last-saved state at pause time**: a one-paragraph snapshot of where the manifest sits — which phases are marked complete, which gates are recorded, the current top-level `status:` (typically `in_progress`), and the next manifest update the resuming session must apply (e.g., "the resuming session must record the human's Phase 7 decision at `gates/synthesis-review.md`, update the manifest's `gates[]` array with a `synthesis-review` entry, then dispatch Phase 8").
- **Any open decisions or deferred items**: anything the prior session noted as deferred to a successor session (e.g., "the prior session deferred the A4 verdict to post-Phase-8 because Phase 7 outcome is the load-bearing observation").

This section is the second-codified shape for multi-session execution (audit-route Phase 5 audit-5-3 was the first-instance application; the reconstruction cost was ~15 file reads). Codification at template level reduces future resumption friction to a checklist sequence the resuming session can execute mechanically.

## Lessons applied

For each lesson prescribed in the task, note whether you applied it and briefly describe how it influenced your implementation decisions. If a prescribed lesson was not relevant to the actual changes you made, say so and explain why. Be specific: "applied refactors-replace by removing the legacy path entirely instead of adding a fallback" is useful; "followed the lesson" is not.

## Multi-Iteration Handoff Format (codified canonical shape)

For tasks that consume multiple iterations (iter-2, iter-3 retries after evaluator findings), the iter-N handoff (where N > 1) follows a stable structural shape that organically emerged across two ifm-7 tasks (ifm-7-1 and ifm-7-2 both consumed three iterations with consistent format). Codifying the shape removes friction for future multi-iteration tasks; the format below is the canonical template.

**File naming**: `generator-result-{N}.md` where `{N}` is the iteration number. iter-1 is `generator-result-1.md`; iter-2 is `generator-result-2.md`; etc. The handoff index entry's `iteration` field carries the corresponding integer (1, 2, 3, ...).

**Index entry shape**: each iteration's index entry has its own row in `handoffs/index.yaml` with `step: generator`, distinct `file:` and `iteration:` values, and its own `status`/`verdict`/`timestamp`. The orchestrator's `dynamic.handoffs` resolution reads the latest entry for a given step.

**Iter-N content shape** (N > 1), in order:

1. **Iteration Context section** — name the prior iteration's verdict (`iterate`) and explicitly cite the prior generator-result file (`generator-result-{N-1}.md`) plus the evaluator handoff that surfaced the findings being addressed (`evaluator-result-{N-1}.md`). One paragraph; do not re-summarise the predecessor handoff's content.

2. **What Was Fixed section** — keyed by finding ID from the evaluator's prior result. Each entry names the finding (verbatim ID + one-line description), the file(s) touched, and the specific change. This section makes the iter-2 / iter-3 review mechanical for the evaluator: each finding gets a one-paragraph response.

3. **Files Changed in This Iteration table** — delta-only. The table columns mirror iter-1's "Files changed" section but include only the files touched in iter-N. Use absolute paths.

4. **No Changes to Other Files section** — explicit citation that the rest of the prior iteration's deliverable is unchanged. Use the line-pointer pattern from the next section ("see `generator-result-{N-1}.md` lines X–Y") rather than copy-pasting unchanged content. This makes the diff between iter-N and iter-{N-1} legible at handoff-review time.

5. **Reality-test / acceptance / lesson sections** — carry forward unchanged sections from iter-{N-1} via line-pointers (per the Iter-N+1 Handoffs: Use Line-Pointers section below); only re-author sections whose content materially changed in iter-N.

The shape's evidence: ifm-7-1 iters 2 and 3 plus ifm-7-2 iters 2 and 3 spontaneously adopted this pattern. ifm-7-review Section 3 Recommendation 4 codified the observation; the format above is the template version.

Worked example structure (iter-2 handoff body):

```markdown
## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict
`iterate` with two findings (F1, F2). iter-1 deliverable preserved at
`generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — Description from evaluator-result-1.md
Fixed by editing `src/admin/.../File.tsx` lines X–Y to do Z instead of W.

### F2 — Description from evaluator-result-1.md
Fixed by ...

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `src/admin/.../File.tsx` | F1 + F2 fixes |
| `src/admin/.../File.test.tsx` | Test for F1 |

## No Changes to Other Files

The remaining files in `generator-result-1.md` lines 18–35 are unchanged; the iter-2 deliverable is additive against the iter-1 baseline.

## Lessons Applied

Carry-forward unchanged from `generator-result-1.md` lines 71–84.
```

## Iter-N+1 Handoffs: Use Line-Pointers When Re-Passing Unchanged Content

When this is iter-N+1 (a retry after a previous iteration's evaluator surfaced issues), do NOT collapse a previously-authored section into a flat "PASS (unchanged from iter 1)" or "Acceptance reasoning unchanged." Auditability suffers because a reader of the iter-2 handoff cannot tell at a glance which iter-1 content the assertion refers to.

Instead, render a **line-pointer** that names the prior handoff and the line range whose content carries forward unchanged. Examples:

- "Acceptance reasoning unchanged — see `generator-result-1.md` lines 42–67."
- "Files changed (delta from iter-1): `src/components/Foo.tsx` only. Other files in `generator-result-1.md` lines 18–31 are unchanged."
- "Lessons applied: `handoff-runtime-read` carry-forward unchanged — see `generator-result-1.md` lines 71–78. `acceptance-criteria` newly applied this iteration (see below)."

The line-pointer keeps the iter-2 handoff short while preserving an exact citation a reviewer can resolve without re-reading the entire iter-1 handoff. If the iter-1 file was renamed or removed, copy the carried-forward content verbatim into iter-2 instead of writing a stale pointer.

