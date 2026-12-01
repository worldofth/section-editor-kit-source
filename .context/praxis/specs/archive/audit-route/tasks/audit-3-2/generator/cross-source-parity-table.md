# Cross-Source Schema Parity Table — audit-3-2

Layer 1 of the three-layer cross-source-schema-parity defence for audit-3-2. The identifier table the generator drafts against and the evaluator confirms with `rg -F`. Layer 2 is `predecessor-briefing.md` + `canonical-sources.md`. Layer 3 is the per-element Acceptance Reasoning enumeration in `handoffs/generator-result-N.md`.

audit-3-2 edits one file: `.frameworks/praxis/routes/audit/SKILL.md` (expands the Phase 0 stub). The cross-source-schema-parity surface spans **three** canonical sources:

1. `.context/praxis/config/commands.json` — validation command names
2. `.context/praxis/specs/audit-route/spec.md` § Data Models — manifest field names
3. `.context/praxis/templates/base/audit-pipeline.yaml` — `baseline` step block (step ID, type, handoff path)

## Parity table

| # | Identifier | Canonical source | Where it appears in Phase 0 prose |
|---|---|---|---|
| 1 | `npm run type-check` | `commands.json` § `validation.type-check` | Phase 0 bash block (verbatim) |
| 2 | `npm run lint` | `commands.json` § `validation.lint` | Phase 0 bash block (verbatim) |
| 3 | `npm run build` | `commands.json` § `validation.build` | Phase 0 bash block (verbatim) |
| 4 | `step: baseline` | `audit-pipeline.yaml:26` | Phase 0 prose, opening paragraph (citing audit-pipeline.yaml's step ID) |
| 5 | `type: orchestrator` | `audit-pipeline.yaml:27` | Phase 0 prose (dispatch-shape statement: "Phase 0 is orchestrator-run, not subagent-dispatched") |
| 6 | `audit/{date}-{n}/baseline/` | `audit-pipeline.yaml:29` | Phase 0 prose (output directory reference) |
| 7 | Manifest field `audit_id` | `spec.md` § Data Models | Phase 0 manifest-initialisation prose |
| 8 | Manifest field `created` | `spec.md` § Data Models | Phase 0 manifest-initialisation prose |
| 9 | Manifest field `scope` (top-level) | `spec.md` § Data Models | Phase 0 manifest-initialisation prose |
| 10 | Manifest field `status` (top-level) | `spec.md` § Data Models | Phase 0 manifest-initialisation prose (with value `in_progress` at run start) |
| 11 | Manifest field `phases` (top-level) | `spec.md` § Data Models | Phase 0 manifest-initialisation prose (with first entry `phase: 0` status `complete`) |
| 12 | Manifest field `agents_dispatched` (top-level) | `spec.md` § Data Models | Phase 0 manifest-initialisation prose (empty array at Phase 0 close) |
| 13 | Manifest field `gates` (top-level) | `spec.md` § Data Models | Phase 0 manifest-initialisation prose (empty array at Phase 0 close) |
| 14 | Exclusion path `node_modules` | `project-plan.md` § Phase 3 Gotchas | Phase 0 find-command prose |
| 15 | Exclusion path `vendor` | `project-plan.md` § Phase 3 Gotchas | Phase 0 find-command prose |
| 16 | Exclusion path `dist` | `project-plan.md` § Phase 3 Gotchas | Phase 0 find-command prose |
| 17 | Exclusion path `site/web/wp` | `project-plan.md` § Phase 3 Gotchas | Phase 0 find-command prose |

## Discipline

After authoring the Phase 0 edit, run a self-check before publishing your handoff:

```bash
cd /data/projects/wp-component-editor/

# Validation commands (3) — must appear verbatim in Phase 0 section
rg -F 'npm run type-check' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'npm run lint' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'npm run build' .frameworks/praxis/routes/audit/SKILL.md

# audit-pipeline.yaml identifiers (3)
rg -F 'step: baseline' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'type: orchestrator' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'audit/{date}-{n}/baseline/' .frameworks/praxis/routes/audit/SKILL.md

# Manifest top-level fields (7)
for f in audit_id created scope status phases agents_dispatched gates; do
  echo "$f: $(rg -Fc "$f" .frameworks/praxis/routes/audit/SKILL.md)"
done

# Exclusion paths (4)
for p in node_modules vendor dist site/web/wp; do
  echo "$p: $(rg -Fc "$p" .frameworks/praxis/routes/audit/SKILL.md)"
done
```

Any zero-count is a finding. Correct before publishing.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section must enumerate per-cluster parity claims:

- **Validation commands (3 claims)**: for each (`npm run type-check`, `npm run lint`, `npm run build`), name where in Phase 0 it appears and confirm it matches `commands.json` § `validation.{key}` byte-for-byte. Run `rg -Fnc '<command>' SKILL.md` and state the count.
- **audit-pipeline.yaml identifiers (3 claims)**: `step: baseline`, `type: orchestrator`, `audit/{date}-{n}/baseline/`. Each should appear at least once in the Phase 0 prose.
- **Manifest top-level fields (7 claims)**: `audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`. Each appears in the manifest-initialisation prose. The values can be parameterised (e.g., `status: in_progress` at run start) but the field names must be verbatim.
- **Exclusion paths (4 claims)**: `node_modules`, `vendor`, `dist`, `site/web/wp` each appear in the find-command bash block.
- **Predecessor-stub replacement (1 claim)**: confirm audit-3-1's Phase 0 stub's forward reference ("Full procedure: see `audit-3-2`" or similar) was REPLACED by the new procedure, not appended. State the line range removed and the line range added.
- **Scope containment (1 claim)**: only the Phase 0 section was edited; the other 8 phase sections, the Orchestrator Discipline section, the Output Files section, the What You Do NOT Do section, the Communication Style section, the routes.md file, and any other files are unchanged. State the verification: `git diff --stat` shows one file changed; `git diff .frameworks/praxis/routes/audit/SKILL.md` shows changes only inside the Phase 0 section's line range.

## Pin sentence (carried forward from audit-3-1)

The pin sentence "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding" is owned by audit-3-1 and should remain in the SKILL after your edit. The evaluator's Phase Q greps for it; confirm presence after your edit:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
```

Expected: ≥1 hit. If your edit accidentally removed the pin sentence, restore it from audit-3-1's output.
