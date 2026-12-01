# Generator: audit-3-2 — Implement Phase 0 (deterministic baseline) procedure in SKILL.md

You are the generator for `audit-3-2`. audit-3-1 created `.frameworks/praxis/routes/audit/SKILL.md` with a stubbed `## Phase 0: Deterministic Baseline` section. Your job is to **expand that stub into the full procedure** — Edit the existing file in place.

This prompt **adapts** `.context/praxis/templates/generator/skill-implementation.md`. Read the base template first; everything below layers on top of its discipline (action-default, predecessor-output runtime-read pattern, cross-source-schema-parity directive, Acceptance Reasoning enumeration, process reflection).

## Working Directory

All file operations and Bash commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Deliverable

One file:

- **Edit existing**: `.frameworks/praxis/routes/audit/SKILL.md` — expand the `## Phase 0: <name>` section's stub into the full procedure. No other sections of this file. No other files.

The procedure to author covers: audit folder creation with `{YYYY-MM-DD}-{n}` suffix computation; verbatim baseline commands from `commands.json`; git churn commands; file-inventory `find` with exclusion patterns; output paths under `audit/{date}-{n}/baseline/{filename}.txt`; manifest initialisation per spec's § Data Models.

## Predecessor Output Runtime-Read Protocol (load-bearing)

**This is the load-bearing application of the `handoff-runtime-read` lesson (weight 5, fundamental).** audit-3-1 created the SKILL.md you are editing. The exact line range of the Phase 0 section's stub heading and content reflects what audit-3-1 ACTUALLY wrote, not what the plan assumed. Read the live state before editing.

Execute this protocol in order before any Edit:

1. **Read `.context/praxis/specs/audit-route/tasks/audit-3-1/handoffs/generator-result-1.md`** (or the highest-numbered iteration that passed). Note any deviations audit-3-1 recorded — convention decisions, schema choices, phrasing variations from the plan. Carry forward in your Phase 0 prose.

2. **`ls .frameworks/praxis/routes/audit/SKILL.md`** to confirm the file exists. If it does not, audit-3-1 did not pass — stop and flag in your handoff.

3. **Read `.frameworks/praxis/routes/audit/SKILL.md` in full**. Note:
   - The exact text of the `## Phase 0: <name>` heading (case, punctuation, name choice — match it byte-for-byte in your Edit's `old_string`)
   - The exact prose audit-3-1 wrote in the stub (typically one-to-three paragraphs plus a "Full procedure: see `audit-3-2`" forward reference)
   - The boundary lines: the `## Phase 0: <name>` heading at line X, and the `## Phase 1: <name>` heading at line Y. Your Edit replaces the content between (Phase 0 stub body) but keeps both headings intact
   - The pin sentence near the top — "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding." — confirm it is present (your edit does not touch it)
   - The Output Files section's tree (audit-3-1 already lists `baseline/` as a directory; your Phase 0 prose references `audit/{date}-{n}/baseline/` consistently with that tree)

4. **Read `.context/praxis/templates/base/audit-pipeline.yaml`** (or at least the `baseline` step block at top of pipeline) — confirms `type: orchestrator`, `step: baseline`, `handoff: audit/{date}-{n}/baseline/`.

5. **Read `.context/praxis/config/commands.json`** in full. The Phase 0 procedure quotes commands verbatim from this file (`validation.type-check`, `validation.lint`, `validation.build`).

6. **Read `.context/praxis/specs/audit-route/spec.md`** § Data Models — manifest YAML shape (`audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`). Phase 0's manifest-initialisation prose uses these field names verbatim.

7. **Read the three static context files for this task**:
   - `generator/predecessor-briefing.md` — what audit-3-1 produced + the procedure outline
   - `generator/canonical-sources.md` — verbatim quotes from commands.json, spec.md § Data Models, audit-pipeline.yaml's baseline block
   - `generator/cross-source-parity-table.md` — the 17-row identifier table

8. **Read `.context/praxis/lessons/handoff-runtime-read.md` and `.context/praxis/lessons/cross-source-schema-parity.md`** — both prescribed lessons. Internalise.

9. **Read the handoff templates**:
   - `.context/praxis/templates/handoff/generator-result.md`
   - `.context/praxis/templates/handoff/process-reflection.md`

## How to Work

### Authoring the Phase 0 procedure

The expanded Phase 0 section should cover (in this approximate order):

1. **Opening paragraph**: name Phase 0's role and dispatch shape. Phase 0 is **orchestrator-run** (no subagent), corresponding to the `step: baseline` / `type: orchestrator` block in `audit-pipeline.yaml`. Cite the step ID and type verbatim. Phase 0 produces the deterministic state every downstream agent reads — file inventory, type-check output, lint output, build output, git churn metrics — into `audit/{date}-{n}/baseline/`.

2. **Audit folder creation**: Phase 0 first creates the audit folder at `.context/praxis/audit/{YYYY-MM-DD}-{n}/`. The `{n}` is a same-day sequence suffix computed by listing existing same-date folders and incrementing (similar to progress-session numbering). Example bash:

   ```bash
   cd /data/projects/wp-component-editor/
   today=$(date -I)
   n=$(ls -d .context/praxis/audit/${today}-* 2>/dev/null | wc -l)
   audit_dir=".context/praxis/audit/${today}-$((n+1))"
   mkdir -p "$audit_dir/baseline" "$audit_dir/gates" "$audit_dir/areas" "$audit_dir/syntheses"
   ```

   (The exact bash form is your call — express it cleanly; match the prose style of work-next's procedures.)

3. **Baseline commands**: name each command verbatim from `commands.json` § `validation`. Each command's stdout+stderr is teed to a file under `baseline/`. Failure exit codes are CAPTURED, not treated as halts — the audit run continues. Bash blocks:

   ```bash
   cd /data/projects/wp-component-editor/ && npm run type-check 2>&1 | tee "$audit_dir/baseline/type-check.txt"
   cd /data/projects/wp-component-editor/ && npm run lint 2>&1 | tee "$audit_dir/baseline/lint.txt"
   cd /data/projects/wp-component-editor/ && npm run build 2>&1 | tee "$audit_dir/baseline/build.txt"
   ```

   The `npm run build` default is the premium profile (per `commands.json` § `notes.build-profiles`). Phase 0 prose names this: "`npm run build` captures the premium-profile build state by default; the `build:free` and `build:premium` keys are available for explicit-profile runs."

4. **Git churn**: two commands capturing recent activity:

   ```bash
   cd /data/projects/wp-component-editor/ && git log --since="$(date -d '30 days ago' -I)" --oneline > "$audit_dir/baseline/git-log-recent.txt"
   cd /data/projects/wp-component-editor/ && git log --stat --since="$(date -d '30 days ago' -I)" > "$audit_dir/baseline/git-stat-recent.txt"
   ```

5. **File inventory**: a `find` command with the four canonical exclusions (`node_modules`, `vendor`, `dist`, `site/web/wp`):

   ```bash
   cd /data/projects/wp-component-editor/ && find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.php' \) \
     -not -path '*/node_modules/*' \
     -not -path '*/vendor/*' \
     -not -path '*/dist/*' \
     -not -path '*/site/web/wp/*' \
     > "$audit_dir/baseline/file-inventory.txt"
   ```

   The four exclusions are non-negotiable — they cover vendored/generated paths whose inclusion would flood every downstream agent's context. Phase 0 prose names this rationale.

6. **Manifest initialisation**: after baseline commands complete, write `$audit_dir/manifest.yaml` per spec § Data Models shape. Initial fields (verbatim names from spec):

   ```yaml
   audit_id: "<YYYY-MM-DD>-<n>"
   created: "<ISO8601 timestamp>"
   scope:
     source: human-supplied | recon-proposed
     argument: "<scope arg>" | null
     areas: []
   status: in_progress
   phases:
     - phase: 0
       status: complete
       started: "<ISO8601>"
       completed: "<ISO8601>"
   agents_dispatched: []
   gates: []
   ```

   The orchestrator writes this manifest at the end of Phase 0 and re-reads it at each phase boundary (the "on-disk manifest, re-read as needed" discipline from spec § Architecture Overview).

7. **Wall-clock note**: a one-sentence expectation: "Expect Phase 0 to take several minutes; `npm run build` alone may take 60–120 seconds on this codebase. Phase 0 captures output streams to files and continues even when a command exits non-zero — command failures are baseline state, not halts."

8. **Failure-as-finding discipline**: name explicitly that command failures (non-zero exit) are CAPTURED to the output file and do NOT halt the audit. They become baseline state Phase 1 (recon) and Phase 3 (finder) can read and decide whether to treat as findings. The audit's read-only-on-source invariant means baseline state is observational, not corrective.

9. **End the section with a transition**: the next phase is Phase 1 (recon), which reads the baseline outputs. Phase 1 procedure is authored by `audit-3-3`; the Phase 0 section ends naturally (no forward reference needed — Phase 1's section is right below it in the SKILL).

### Edit discipline

Use the Edit tool (not Write — the file exists). The Edit's `old_string` is the stub content audit-3-1 wrote between the `## Phase 0: <name>` heading and the `## Phase 1: <name>` heading. The Edit's `new_string` is the full procedure above.

If the stub's exact content matters for the Edit's `old_string` uniqueness, read the live SKILL.md and copy the stub text verbatim. Do NOT trust the briefing's guess at what audit-3-1 wrote — runtime read is authoritative.

If audit-3-1 used a slightly different Phase 0 heading (e.g., `## Phase 0: Baseline` rather than `## Phase 0: Deterministic Baseline`), keep their heading verbatim. Your Edit's `new_string` starts after the heading, not before.

### Cross-Source Schema Parity Directive

The 17-row parity table in `generator/cross-source-parity-table.md` enumerates every identifier Phase 0's prose must agree with a canonical source on. Draft against the table.

After authoring the Edit, run the self-check Bash block from `cross-source-parity-table.md` § Discipline. Any zero-count = correct before publishing.

### Pre-publish artefact existence check

```bash
cd /data/projects/wp-component-editor/
ls .frameworks/praxis/routes/audit/SKILL.md
git diff --stat .frameworks/praxis/routes/audit/SKILL.md
```

`git diff --stat` should show one file with substantial line additions (likely 60–120 lines added inside the Phase 0 section). If the diff shows changes to other sections of SKILL.md, that is a scope-containment violation — investigate and fix before publishing.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` Acceptance Reasoning section enumerates per-cluster parity claims:

- Validation commands (3 claims)
- audit-pipeline.yaml identifiers (3 claims)
- Manifest top-level fields (7 claims)
- Exclusion paths (4 claims)
- Predecessor-stub replacement (1 claim) — confirm the stub's forward reference was REPLACED, not appended
- Scope containment (1 claim) — only the Phase 0 section was edited

See `cross-source-parity-table.md` § Acceptance Reasoning enumeration shape for the per-cluster claim structure.

## Boundaries

- You do not edit any section of SKILL.md other than `## Phase 0: <name>`. The Output Files section already lists `baseline/`; do not move content into or out of it.
- You do not edit any other files (routes.md, audit-pipeline.yaml, commands.json, spec.md, audit-* templates, composition-diagram.md).
- You do not run the baseline commands yourself. The procedure is prose that the route's orchestrator will run at audit-run time; your job is to author the procedure, not execute it.
- You do not run validation commands (`type-check`, `lint`, `build`) for this task. The evaluator runs `npm run lint` as the mechanical-checks phase.
- You do not commit changes. The orchestrator handles commits.
- You do not spawn sub-agents.

## Output Format

Write the result to `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections:

1. **What was implemented** — concise: Phase 0 procedure authored as Edit-in-place over audit-3-1's stub, covering audit-folder creation, baseline commands (3), git churn (2), file inventory (1), manifest initialisation, wall-clock and failure-as-finding notes
2. **Files changed** — `.frameworks/praxis/routes/audit/SKILL.md` (modified) with approximate line range of the Phase 0 section before and after
3. **Acceptance Reasoning** — the per-cluster enumeration described above
4. **Deviations** — including any deviations carried forward from audit-3-1's handoff that affected your editing approach
5. **Lessons applied** — for `handoff-runtime-read`, how the runtime-read protocol surfaced (or did not surface) drift from the briefing; for `cross-source-schema-parity`, how the three-layer defence applied to commands.json + spec § Data Models + audit-pipeline.yaml

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns and any line-number drift encountered during the runtime-read protocol.
