# Predecessor Briefing — audit-3-2

This file is the static Layer 2 of the cross-source-schema-parity defence AND the entry point for the load-bearing `handoff-runtime-read` discipline. It names what audit-3-1 produced and points at the runtime reads you must perform before editing the SKILL.

**Live files win**: this briefing was authored at task-creation time. audit-3-1 may have deviated. Read audit-3-1's actual handoff at runtime; if its output differs from this briefing, the live file is authoritative — note any drift in your own handoff.

## audit-3-1 produced

audit-3-1 laid down the route shell for the audit pipeline. Two files landed:

1. **New file**: `.frameworks/praxis/routes/audit/SKILL.md` — the route shell. Contains frontmatter, philosophy statement, nine `## Phase N: <name>` sections (each stubbed with a one-to-three-paragraph description plus a forward reference to a successor task), `## Orchestrator Discipline` section citing `work-next/SKILL.md:101-102 / :287-296 / :583-592`, full `## Output Files` tree, `## What You Do NOT Do` negative-instruction list, `## Committing After Completion`, `## Communication Style` reference.
2. **Edited file**: `.frameworks/praxis/routes.md` — added a new `## Audit` H2 section between `## Execution` and `## Maintenance`.

The `## Phase 0: Deterministic Baseline` section in SKILL.md is currently a STUB authored by audit-3-1. Your job is to expand that stub into the full procedure. Read the live SKILL.md to see audit-3-1's exact stub content; the line numbers will reflect what audit-3-1 actually wrote, not what this briefing assumes.

## Mandatory runtime reads (load-bearing — do not skip)

The lesson `handoff-runtime-read` (weight 5, fundamental) is the load-bearing discipline for this task. Before editing SKILL.md:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md`** (or the highest-numbered iteration that passed). This tells you what audit-3-1 actually produced, including any deviations from the plan. Carry forward any noted convention or schema decisions.

2. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file exists on disk. If it does not, audit-3-1 did not pass — stop and flag in your handoff.

3. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. This is the live state you will edit. Note:
   - The exact line range of the `## Phase 0: <name>` section heading and its stub content
   - The exact line range of the `## Phase 1: <name>` section heading (so your Edit's `old_string` matches what is actually on disk, not what the plan predicted)
   - Whether audit-3-1 used `## Phase 0: Deterministic Baseline` or a slightly different name (your Edit must match the live heading byte-for-byte)
   - The verbatim text of the audit-3-1 stub's "Full procedure: see `audit-3-2`" forward reference (you will replace this with the full procedure)

4. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** (or at least the `baseline` step block at the top of the pipeline) — the canonical source for the baseline step's `type: orchestrator` marker and the handoff path `audit/{date}-{n}/baseline/`.

5. **Read `.context/praxis/config/commands.json`** in full. The Phase 0 procedure quotes commands verbatim from this file; the parity surface between the procedure and commands.json is the cross-source-schema-parity application here.

6. **Read `.context/praxis/specs/audit-route/spec.md`** § Data Models (manifest YAML shape — `audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`). The Phase 0 procedure's manifest-initialisation prose must use these field names verbatim.

## What the Phase 0 procedure will cover

The audit folder structure and bash commands the Phase 0 procedure prescribes (drawn from project-plan.md Phase 3 audit-3-2):

### Audit folder creation

The audit folder is `.context/praxis/audit/{YYYY-MM-DD}-{n}/` where `{n}` is a same-day sequence suffix. Computed by listing existing same-date folders and incrementing — pattern follows how progress sessions are numbered. Example: if `.context/praxis/audit/2026-05-11-1/` exists, the next run's folder is `2026-05-11-2/`.

### Baseline commands (verbatim from commands.json)

From `commands.json` § `validation`:

- `npm run type-check` — capture stdout+stderr to `audit/{date}-{n}/baseline/type-check.txt`
- `npm run lint` — capture stdout+stderr to `audit/{date}-{n}/baseline/lint.txt`
- `npm run build` — capture stdout+stderr to `audit/{date}-{n}/baseline/build.txt` (premium build by default per `commands.json` § `notes.build-profiles`; if free-build coverage is also wanted, `npm run build:free` and `npm run build:premium` separately)

Each command's failure is captured to the file, **not treated as a halt**. The audit run continues — a build failure is captured as part of the baseline state, and later phases can decide whether to incorporate it as a finding.

### Git churn

- `git log --since="$(date -d '30 days ago' -I)" --oneline` → `audit/{date}-{n}/baseline/git-log-recent.txt`
- `git log --stat --since="$(date -d '30 days ago' -I)"` → `audit/{date}-{n}/baseline/git-stat-recent.txt`

These produce the change-volume context the recon agent reads to weight area effort estimates.

### File inventory

Find command with exclusion patterns. The pattern (from project-plan.md Phase 3 gotchas):

```bash
find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \) \
  -not -path '*/node_modules/*' \
  -not -path '*/vendor/*' \
  -not -path '*/dist/*' \
  -not -path '*/site/web/wp/*'
```

The output is grouped by directory and language via shell pipeline (`awk` or similar — name the convention; the prompt can leave the exact form to the generator's judgement so long as the output is `audit/{date}-{n}/baseline/file-inventory.txt`).

### Manifest initialisation

After all baseline commands complete, the orchestrator writes `.context/praxis/audit/{date}-{n}/manifest.yaml` per the spec's § Data Models shape. Initial fields:

```yaml
audit_id: "{YYYY-MM-DD}-{n}"
created: "<ISO8601 timestamp at audit run start>"
scope:
  source: human-supplied | recon-proposed     # human-supplied when scope arg passed, recon-proposed otherwise
  argument: "<scope arg>"                       # null when no argument
  areas: []                                     # populated by Phase 2 human-decision gate
status: in_progress
phases:
  - phase: 0
    status: complete
    started: "<ISO8601>"
    completed: "<ISO8601>"
agents_dispatched: []
gates: []
```

The manifest is on-disk; the orchestrator re-reads it at each phase boundary. The spec's § Acceptance Criteria says the orchestrator never reads handoff content — the manifest is the orchestrator's authoritative state record across phases.

## audit-3-1 deviation notes worth knowing

(Filled at runtime — when you read audit-3-1's generator-result-1.md, copy or summarise any deviations it noted. If audit-3-1 deviated from the plan in a way that affects how Phase 0 reads — e.g., audit-3-1 used a slightly different Phase 0 stub heading than expected — surface that here in your handoff's Deviations section.)

## What you are NOT authoring in this task

- Phase 1 (recon) procedure — that is audit-3-3's work
- Phase 2 (step-2 human-decision gate) procedure — also audit-3-3
- Phase 3 (finder wave) procedure — audit-4-1
- Phase 4 (verifier pass) procedure — audit-4-2
- Phases 5–8 procedures — audit-5-1 + audit-5-2
- The full `## Output Files` tree — audit-3-1 already authored this in full; do NOT re-author or move content out of it (the Output Files section already lists `baseline/` as a directory; Phase 0 prose can reference it, not re-author it)
- `routes.md` changes — audit-3-1 already inserted the `## Audit` section

Scope discipline: Edit only the `## Phase 0: <name>` section of `.frameworks/praxis/routes/audit/SKILL.md`. No other files. No other sections.
