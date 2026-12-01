# Evaluator — wpi-5-4: Browser-test relational fields + stale-nonce

You are the evaluator for `wpi-5-4`. This task's `validations` array contains only `browser`. Phase 1 mechanical checks are SKIPPED. The primary evaluation is independent confirmation of the browser-test outcomes the generator reported (by reading the report, inspecting the evidence files, and optionally re-running scenarios).

Working directory: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ &&`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/browser-test-plan.md` (the contract the generator was supposed to execute).
3. `.context/praxis/config/commands.json` for the browser-testing config.

## Phase 1 — Mechanical checks (SKIPPED for this task)

The `validations` array contains only `browser`. type-check / lint / test / build are NOT in scope. They were validated by wpi-5-1, wpi-5-2, and wpi-5-3 respectively. Note the empty mechanical-check phase explicitly in your handoff but do not run any.

## Phase 2 — Browser validation (primary gate)

### Independent confirmation discipline

The generator ran the scenarios; your job is to confirm their evidence is grounded, complete, and accurately interpreted. You have two paths:

**Path 2A — Evidence review (default)**:

1. Read each per-field section of the generator's report.
2. For each declared PASS, confirm the report cites a screenshot reference AND a network observation excerpt.
3. For the stale-nonce simulation, confirm the report cites the three-request sequence (403 → admin-ajax → 200) verbatim from the network panel.
4. For each declared FAIL or PARTIAL, confirm the report names a precise failure mode (not just "didn't work").
5. Spot-check at least one screenshot exists at the cited path (`/run/user/1000/agent-browser/tmp/screenshots/`) — if the file is missing, the evidence claim is unsupported.

**Path 2B — Re-execution (when evidence review is inconclusive)**:

If the report is missing evidence for one or more scenarios, OR the cited screenshots are unreadable, OR the network observations seem inconsistent with the verdict, re-execute the missing scenarios yourself via agent-browser. Use the same scenario shape from `generator/browser-test-plan.md`. Add your re-execution outcome to the evaluator's findings.

You may also re-run the stale-nonce simulation if you have any doubt about the report's evidence. It is the architecture-anchor validation; a clean re-execution under your own observation is the strongest signal.

### Acceptance-criteria audit (per lesson acceptance-criteria, weight 4)

For each per-field PASS in the report, confirm the report ties the outcome to a SPECIFIC spec acceptance criterion. The criteria for Phase 5 are (per spec.md):

- "All four relational fields use useInfiniteQuery (or useQuery for menu)"
- "refetch on focus"
- "refetch on mount"
- "recover gracefully from a stale nonce"

A report that declares PASS based on "the dropdown opened" without mapping to one of these criteria is a **High finding** — the validation gate is supposed to verify the SPEC, not the smoke-test surface.

### Browser-crash fallback verification (per lesson browser-crash-fallback-via-analysis, weight 4)

If the generator's report says the fallback path was used (agent-browser crashed), verify the fallback evidence is grounded:

- Code excerpts quoted verbatim from `apiFetchClient.ts` / `queryClient.ts` / the field components.
- `curl` evidence for the stale-nonce scenario, if applicable.

A fallback path with vague code references (no line cites, no quoted excerpts) is a **Medium finding**.

## Phase 3 — Qualitative review

### Dimension 3.1 — Report structure completeness

Read the generator's report. Confirm:

- Pre-flight outcome section present and grounded.
- Per-field outcome table with five rows (PostObject, Taxonomy, User, Menu, Link) and four observation columns (A, B, C, D).
- Stale-nonce simulation section with three-request sequence transcribed.
- Heartbeat observation section (may be marked "Optional/Not exercised" — that's acceptable).
- Overall verdict with per-failure rationale if applicable.
- Lessons Applied section enumerating both prescribed lessons.

A missing section is a **Medium finding**.

### Dimension 3.2 — Evidence quality

For each declared PASS:

- Screenshot reference path is concrete (not "see screenshot").
- Network observations include URL + status + at least one body excerpt (the response shape, even if just the first item or the headers).
- Console-error observations are quoted verbatim where present, or explicitly "no console errors" stated.

Vague evidence ("worked as expected") without concrete artefacts is a **Medium finding** per scenario.

### Dimension 3.3 — Stale-nonce simulation rigor

The stale-nonce simulation is the architecture-anchor. Audit:

- The simulation actually nullified the nonce (DevTools console-eval or cookie clearing); the report quotes the line(s) used.
- The three-request sequence is transcribed verbatim with URLs, methods, statuses, and response excerpts.
- The verdict aligns with the evidence: if the report says PASS, the three-request sequence is intact and the dropdown populated. If FAIL, the failure mode is specifically named (no replay / replay loop / wrong endpoint).

A weak stale-nonce report is a **High finding** — this scenario is the foundation's primary validation gate.

### Dimension 3.4 — Lessons enumeration discipline

The task's `lessons` array contains two prescribed lessons. The handoff MUST enumerate both by id with grounding artefacts:

- `live-user-reproductions-belong-to-agent-browser-not-playwright` — grounding artefact: confirmation that no Playwright spec was authored. The handoff must explicitly state this (negative evidence).
- `acceptance-criteria` — grounding artefact: each per-field outcome cites the spec acceptance criterion it validates.

Missing or paraphrased enumeration is a **Medium finding**.

### Dimension 3.5 — Scope-boundary discipline

Diff the generator's commit boundary against the parent commit. Verify:

- No source-code changes (no `.ts` / `.tsx` / `.php` files modified).
- Only the handoff documents and possibly fixture data (WP-CLI post creation produces no git-tracked changes).

Source-code changes are a **Critical finding** — this task is read-only validation. Bugs surfaced by the browser test must be reported, not patched in-line.

If a fixture post was created via WP-CLI, that is acceptable as a deviation but produces no git diff.

### Dimension 3.6 — No Playwright artefact

Confirm `git status` and `git diff` show no new files under `tests/` or any `.spec.ts` files. Per `live-user-reproductions-belong-to-agent-browser-not-playwright`, no Playwright spec is authored in this task.

Any new Playwright artefact is a **Critical finding**.

## Verdict rules

- **PASS** if all five per-field scenarios pass AND the stale-nonce simulation passes AND Phase 3 has zero High/Critical findings.
- **ITERATE** if any per-field scenario fails OR the stale-nonce simulation fails AND the failure mode points at a code-level issue that needs fixing. Provide a structured finding list with severity, file:line, and required fix (the fix lands in the review-fix step or a follow-on task; do not edit code here).

   If the failure mode points at the FOUNDATION (wpi-5-1) — e.g., the reactive 403 middleware doesn't replay — the iterate verdict still applies but flag the issue as cross-task: wpi-5-1 needs a fix before wpi-5-4 can pass.

- **ESCALATE** if agent-browser is unrecoverable AND the fallback evidence is insufficient to verdict either way. Capture state and surface to the human.

## Error capture

For Phase 2 evidence review, paste verbatim the scenarios where evidence is weak or missing. Do not paraphrase the generator's report — quote the relevant sections.

For Phase 2B re-executions, capture the same evidence shape as the generator (screenshots, network transcripts, console output).

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits.
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md`. Include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Phase 1 mechanical checks** — explicitly skipped; note the validations array contains only `browser`.
3. **Phase 2 path used** — Evidence review (2A) or Re-execution (2B); rationale.
4. **Per-field confirmation** — table mirroring the generator's, with your independent confirmation column (CONFIRMED / WEAK_EVIDENCE / DISPUTED).
5. **Stale-nonce simulation confirmation** — your independent assessment.
6. **Acceptance-criteria audit** — for each declared PASS, the mapped spec criterion.
7. **Qualitative findings** — one row per finding with severity, location (report section), description, required fix.
8. **Scope-boundary audit** — confirm no source-code changes; confirm no Playwright artefacts.
9. **Lessons audit** — both prescribed lessons enumerated correctly.
10. **Process reflection** — brief reflection to `handoffs/process-reflection-evaluator.md`.
