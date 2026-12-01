# Canonical Sources — audit-3-2

Layer 2 of the cross-source-schema-parity defence. Verbatim quotes from the two canonical sources Phase 0's procedure must mirror: `.context/praxis/config/commands.json` (for validation command names) and `.context/praxis/specs/audit-route/spec.md` § Data Models (for manifest field names).

**Live files win**: if a quoted block disagrees with the live file when you Read it at runtime, the live file is authoritative — note the drift in your handoff.

## commands.json — validation block

The `validation` block in `.context/praxis/config/commands.json` (read the live file at runtime to confirm):

```json
{
  "validation": {
    "type-check": "npm run type-check",
    "lint": "npm run lint",
    "test": "npm run test --",
    "build": "npm run build",
    "php-test": "make test",
    "lint-config": "npm run lint:config",
    "lint-config-field-types": "npm run lint:config:field-types",
    "build:free": "npm run build:free",
    "build:premium": "npm run build:premium"
  }
}
```

Phase 0 procedure quotes three commands verbatim:

- `npm run type-check` (key: `type-check`)
- `npm run lint` (key: `lint`)
- `npm run build` (key: `build` — the premium-by-default build per commands.json § `notes.build-profiles`)

If you reference build profiles explicitly, use the `build:free` and `build:premium` keys' values verbatim.

`test`, `php-test`, `lint-config`, `lint-config-field-types` are NOT part of Phase 0's baseline — Phase 0 captures static-analysis and build state, not test-suite execution. The recon agent and finder agents may invoke targeted checks downstream; Phase 0 captures the wide-baseline state.

## commands.json — notes block (informative)

The relevant `notes` from `commands.json`:

> "build-profiles": "Default 'npm run build' uses premium profile (all fields). Use build:free or build:premium for specific profiles. Free build produces ~3 JS files vs premium's ~21, confirming tree-shaking of disabled field groups."
>
> "test": "Append file path after -- to run specific tests, e.g. 'npm run test -- src/components/fields/CalendarField.test.tsx'"

The build-profiles note explains why `npm run build` defaults to premium. Phase 0 prose can cite this note as the rationale ("`npm run build` captures the premium-build state; the build:free / build:premium variants are available for explicitly profiled runs").

## spec.md § Data Models — manifest shape

From `.context/praxis/specs/audit-route/spec.md`, § Data Models, "Audit manifest" subsection (read the live file at runtime — likely around line 155+):

```yaml
audit_id: 2026-05-10-1
created: 2026-05-10T14:00:00Z
scope:
  source: human-supplied | recon-proposed
  argument: "src/" | null    # null when whole-project
  areas:
    - name: react-editor
      path: src/
      categories: [comments, dead-code, premature-abstraction-and-overengineering, ...]
      cross_cutting: true
      effort_estimate: medium
status: in_progress | complete | aborted
phases:
  - phase: 0
    status: complete
    started: ISO8601
    completed: ISO8601
  # ... through phase 8
agents_dispatched:
  - agent_id: recon
    role: recon
    handoff: handoffs/recon-result.md
    status: complete
  # ...
gates:
  - gate: human-decision-step2
    status: approved | revised | cancelled
    timestamp: ISO8601
    decision_path: gates/step2-decision.md
  # ...
```

Phase 0's manifest-initialisation prose must use these top-level keys verbatim: `audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`. The `scope` sub-keys: `source`, `argument`, `areas`. The `phases` entry shape: `phase`, `status`, `started`, `completed`. The `agents_dispatched` shape: `agent_id`, `role`, `handoff`, `status` (plus area and category fields for finder/verifier agents). The `gates` shape: `gate`, `status`, `timestamp`, `decision_path`.

After Phase 0 completes, the manifest's `phases` array has exactly one entry: `phase: 0`, `status: complete`, with `started` and `completed` timestamps. `agents_dispatched` and `gates` remain empty (Phase 0 dispatches no subagents and runs no gates). The `scope.areas` array also remains empty — it is populated by Phase 2's step2-decision gate.

## audit-pipeline.yaml — baseline step (read live)

From `.context/praxis/templates/base/audit-pipeline.yaml`, the `baseline` step block (read live):

```yaml
  - step: baseline
    type: orchestrator
    optional: false
    handoff: audit/{date}-{n}/baseline/
```

Phase 0 procedure must:

- Cite `step: baseline` verbatim
- Cite `type: orchestrator` verbatim (the no-subagent dispatch marker — parallel to `type: human`)
- Cite the handoff path `audit/{date}-{n}/baseline/` verbatim (it is a directory, not a file — Phase 0 writes multiple files into it)

## File-inventory exclusion-pattern source

From project-plan.md Phase 3 § Gotchas (read for guidance — adapt for prose):

> The `find` command used for file inventory must explicitly exclude `node_modules`, `vendor`, `dist`, and `site/web/wp` — these are vendored or generated paths. Pattern:
>
> ```
> find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \) -not -path '*/node_modules/*' -not -path '*/vendor/*' -not -path '*/dist/*' -not -path '*/site/web/wp/*'
> ```

The exclusion list of four paths is the canonical set for this project. Phase 0 prose names the four exclusions verbatim.

## Wall-clock expectation prose

From project-plan.md Phase 3 § Gotchas:

> Phase 0's baseline commands may take minutes (especially `npm run build`). The SKILL prose names this expectation so the user isn't surprised.

The Phase 0 prose mentions this — "Expect Phase 0 to take several minutes; `npm run build` alone may take 60–120 seconds on this codebase. Phase 0 captures output streams to files and continues even when a command exits non-zero."

## Failure-as-finding discipline

From project-plan.md Phase 3 audit-3-2:

> `npm run build` (validation.build) — captures build output; failure is a finding for Phase 3, not a halt

Phase 0 prose names this: command failures (non-zero exit) are CAPTURED to the output file but do NOT halt the audit run. They become baseline state that Phase 1 (recon) and Phase 3 (finder) can read and decide whether to treat as a finding. The audit's read-only-on-source invariant means the baseline is observational, not corrective.

## Working-directory prefix discipline

The Phase 0 procedure runs from the project root `/data/projects/wp-component-editor/`. All bash blocks in the procedure prefix `cd /data/projects/wp-component-editor/ && ...` per the standard praxis-route discipline.

The audit folder writes are relative to the audit-run path:

```bash
cd /data/projects/wp-component-editor/ && mkdir -p .context/praxis/audit/{date}-{n}/baseline/
cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee .context/praxis/audit/{date}-{n}/baseline/type-check.txt
```

`{date}-{n}` is computed at audit-run start and substituted into each command.

## Pin sentence (already in SKILL — confirm presence)

audit-3-1 added a canonical-source pin sentence near the top of SKILL.md:

> This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.

Your Phase 0 edit does not need to re-author this sentence (audit-3-1 owns it). Confirm it is still present after your edit (Phase Q in the evaluator checks this).
