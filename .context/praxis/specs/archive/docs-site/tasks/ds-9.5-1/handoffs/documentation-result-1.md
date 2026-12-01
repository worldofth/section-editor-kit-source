# Documentation Result Handoff — ds-9.5-1

## Summary

The documentation step recorded the completion of ds-9.5-1 (CLI packaging + invocation docs) with two pre-approved, budget-uncounted deviations that correct upstream assumptions about the CLI invocation model. Both deviations arise from the task's explicit mission (verify and document the real invocation behaviour, not assume prior framing) and are grounded in live verification against actual CLI source and runtime behaviour. The Assumption Validation Log exists and carries five rows (A1–A5), all closed in earlier phases; no rows advance this phase. No coordination notes require carry-forward. Task marked passed; next_task set to ds-9.5-2.

## Fields

### session_file
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/progress/session-025.md`

### session_number
25

### commit_message
```
[ds-9.5-1]: docs - Rewrite CLI docs to drop global-binary framing, document real invocation model and cwd→.sek.yml resolution

Rewrote both CLI pages (defining-sections/cli.mdx, reference/cli.mdx) to:
- Replace bare `sek` global-binary shell prompts with real invocation forms: `npm run sek -- <command>` (help only, from repo root) and inline `node cli/bin.js <command>` (primary form, from theme directory)
- Remove the "Build and test the CLI itself" block (`npm run build:cli`/`test:cli` dev-tooling leaks)
- Document the upward `.sek.yml` search behaviour (from cli/lib/config.js) and the npm-cwd-pinning limitation (npm run pins cwd to repo root; themes are descendants, not ancestors; requires `cd` into theme for successful scaffold)

Both deviations are pre-approved corrections of upstream assumptions about the invocation model, discovered via end-to-end verification against live CLI source and runtime behaviour. The task was explicitly chartered to verify and document the real model, not assume prior framing.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

### task_status_intent_received
```yaml
status: passed
failure_count: 0
reason: ""
```

### task_status_change
```yaml
from: pending
to: passed
```

### phase_completed
`null` (Phase 9.5 remains in progress; ds-9.5-2 and ds-9.5-3 are pending.)

### deviations_recorded

```yaml
- type: requirement_change
  description: "CLI invocation model: bare-`sek` global-binary framing corrected to `npm run sek -- <command>` (help only, from repo root) and inline `node cli/bin.js <command>` (primary form, from theme directory). Removed `npm run build:cli`/`test:cli` dev-tooling block. Verified against live source: cli/lib/strings.js (cliStrings.usage byte-identical to both pages' help blocks), cli/bin.js, cli/lib/config.js. Pre-approved (task explicitly chartered to correct this upstream assumption); budget-uncounted (not a scope expansion)."

- type: requirement_change
  description: "npm-cwd-pinning limitation on `npm run sek --` invocation: upward `.sek.yml` search from pinned repo root finds no config (themes are descendants, not ancestors). Working form requires `cd` into theme and inline `node cli/bin.js <command>`. Verified end-to-end: `npm run sek -- add-section <handle>` from repo root fails ('Could not find .sek.yml'); `cd site/web/app/themes/starterkit-classic && node ../../../../../cli/bin.js add-section <handle>` succeeds. Both pages document this plainly; `npm run sek --` shown for help only; worked examples use inline `node` form. Pre-approved (truthfulness pin correction); budget-uncounted (not a scope expansion, the task's deliverable)."
```

### diagram_updates
`null` (No diagrams associated with this task.)

### Assumption Log Audit Notes

**Spec under review**: `docs-site` (`.context/praxis/specs/docs-site/spec.md`)

The Assumption Validation Log at line 108 of `spec.md` carries five rows (A1–A5):
- A1 — Astro integration beats a prebuild script (Confirmed, Phase 3, ds-3-1)
- A2 — Docs build consumes committed generated artifacts (Confirmed, Phase 8, ds-8-1)
- A3 — Relative import of tokens.generated.css resolves in Netlify (Refined, Phase 1, ds-1-3)
- A4 — Getting-started reproduces against starterkit-classic (Confirmed, Phase 5, ds-5-1)
- A5 — @astrojs/starlight peer range covers astro@6.4.8 (Refined, Phase 1, ds-1-1)

**Disposition for ds-9.5-1**: This task adds no evidence that closes or advances any of A1–A5. All five assumptions were exercised and settled in earlier phases (A1 and A2 confirmed by working deliverables; A3 and A5 refined by deployment topology choices; A4 confirmed by live end-to-end reproduction). The CLI packaging task is a content-authoring and documentation phase; it does not produce new evidence about the generator integration, the generated-artifacts consumption, the Netlify topology, the getting-started reproducibility, or the Astro version alignment. **No rows are updated this phase.** Rows remain at their earlier-phase status: A1, A2, A4 at Confirmed; A3, A5 at Refined.

### audit_summary
`null` (Non-audit task.)

### coordination_notes_register

No out-of-scope findings were deferred by the generator or evaluator. The task's two deviations are both pre-approved corrections and are recorded in the task's own deviation array; no downstream carry-forward required.

## Mechanical Verification Summary

1. **Deviations array population**: Confirmed `rg '^\s*deviations: \[\]'` does NOT match ds-9.5-1 in tasks/index.yaml. Verified both deviation entries are present in the task array with `description`, `pre_approved: true`, `budget_counted: false`, and `rationale` fields populated.

2. **Deviation count reconciliation**: Generator reported 2 deviations, both budget_counted: false. Task-level array populated with 2 entries. Meta.deviation_tracking.current_count remains 3 (no increment, as both are budget-uncounted). Meta.deviation_tracking.tasks_with_deviations remains [ds-3-1, ds-4-2, ds-6-1] (ds-9.5-1 not added, as all its deviations are budget_counted: false).

3. **Next task computation**: ds-9.5-1 now passed. No retry candidates. ds-9.5-2 is first pending task with no dependencies. Set next_task to ds-9.5-2.

4. **Phase completion check**: Phase 9.5 carries three tasks: ds-9.5-1 (now passed), ds-9.5-2 (pending), ds-9.5-3 (pending). Phase not complete; phase_completed set to `null`.

## No Issues

No contradictions discovered between generator/evaluator handoffs and documentation record. All fields populated as intended. Commit message ready for orchestrator use.
