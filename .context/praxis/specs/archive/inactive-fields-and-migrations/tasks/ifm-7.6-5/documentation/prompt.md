# ifm-7.6-5 — Documentation

Use the **deviation documentation flow** (`.context/praxis/templates/documentation/deviation.md`) — the task is explicitly framed around three possible outcomes (A/B/C) and the deviation template captures the outcome categorisation cleanly.

## Task-specific notes

- **Task ID**: `ifm-7.6-5`
- **Title**: "Orphaned section instance — mass-migration preview enumeration robustness"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 2hr
- **Prescribed lessons**: `wp-cross-plugin-hook-contract`, `playwright-spec-multi-layer-assertion-shape`, `host-vs-container-path-discipline`

## Hard constraint — DO NOT COMMIT

Read-only git. Orchestrator commits.

## Progress session — deviation variant

Use the deviation session template even if outcome was A (no production code changes). The Disposition Shifts section captures the contract-vs-reality verification result, which is load-bearing for the phase reviewer.

If outcome was B or C and a fix landed, the deviation section should:
- Name the symptom (crash with stack trace excerpt, OR malformed PendingChange shape)
- Name the fix (file + function + change shape)
- Confirm byte-symmetry with TS-side intentional-skip pattern
- Note any indirect impact (e.g., did the fix touch a shared helper that other PHPUnit tests cover?)

## Task status update

`tasks/index.yaml`:
- `status: passed` / `failed`
- Append deviation entries
- Advance `next_task` to `ifm-7.6-review` if passed

## Diagram evaluation

If the fix landed in `SectionDescent.php`, evaluate whether `architecture/crud-operations.md` or another architecture diagram should reflect the orphan-skip discipline. Propose the diagram update but defer authoring.

## Commit message

Variant A (no fix):

```
[ifm-7.6-5]: test - Pin orphan-section-instance robustness in mass-migration preview enumeration

<2-3 sentences: verified PHP-side SectionDescent silently skips orphans matching TS-side intentional-skip pattern; tests added at SectionDescentTest + RestEndpointsTest; optional Playwright scenario>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

Variant B/C (with fix):

```
[ifm-7.6-5]: fix - Skip orphan section instances cleanly in mass-migration preview enumeration

<2-3 sentences: outcome categorisation; what was broken; what the fix is; byte-symmetric with TS-side now>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

## Output

`handoffs/documentation-result-{N}.md` per template, then `handoffs/process-reflection-documentation.md`.
