# Cross-Source Schema Parity Table — audit-3-1

Layer 1 of the three-layer cross-source-schema-parity defence: the identifier table the generator drafts against and the evaluator confirms with `rg -F`. Layer 2 is `predecessor-briefing.md` and `canonical-sources.md` (quoting canonical text verbatim). Layer 3 is the per-element Acceptance Reasoning enumeration in `handoffs/generator-result-N.md`.

The lesson behind this discipline is `cross-source-schema-parity` (weight 5, fundamental). Read `.context/praxis/lessons/cross-source-schema-parity.md` if you have not already.

## Identifier surface for audit-3-1

audit-3-1 produces one new file (`.frameworks/praxis/routes/audit/SKILL.md`) and edits one existing file (`.frameworks/praxis/routes.md`). The cross-source-schema-parity surface spans **five** canonical sources:

1. `.context/praxis/templates/base/audit-pipeline.yaml` — nine step IDs and nine handoff path patterns
2. `.context/praxis/templates/generator/audit-recon.md` / `audit-finder.md` / `audit-verifier.md` / `audit-synthesis-vertical.md` / `audit-synthesis-horizontal.md` / `audit-overview.md` — six template paths
3. `.context/praxis/templates/review/audit-step2-decision.md` / `audit-synthesis-review-decision.md` — two template paths
4. `.frameworks/praxis/routes/work-next/SKILL.md` — three line citations (`:101–102`, `:287–296`, `:583–592`)
5. `project-plan.md` / `spec.md` — the trigger-phrase set

## Parity table

The SKILL.md prose AND the routes.md entry must agree with each canonical source on every identifier below. The evaluator's Phase Q runs `rg -F <identifier>` against both the deliverable and the canonical source; missing or drifted identifiers are findings.

| # | Identifier | Canonical source | Where it appears in the deliverable |
|---|---|---|---|
| 1 | `baseline` (step ID) | `templates/base/audit-pipeline.yaml:26` | `SKILL.md` Phase 0 stub heading and prose |
| 2 | `recon` (step ID) | `templates/base/audit-pipeline.yaml:31` | `SKILL.md` Phase 1 stub heading and prose |
| 3 | `step2-decision` (step ID) | `templates/base/audit-pipeline.yaml:41` | `SKILL.md` Phase 2 stub heading and prose |
| 4 | `finder` (step ID) | `templates/base/audit-pipeline.yaml:47` | `SKILL.md` Phase 3 stub heading and prose |
| 5 | `verifier` (step ID) | `templates/base/audit-pipeline.yaml:57` | `SKILL.md` Phase 4 stub heading and prose |
| 6 | `vertical-synthesis` (step ID) | `templates/base/audit-pipeline.yaml:66` | `SKILL.md` Phase 5 stub heading and prose |
| 7 | `horizontal-synthesis` (step ID) | `templates/base/audit-pipeline.yaml:75` | `SKILL.md` Phase 6 stub heading and prose |
| 8 | `synthesis-review` (step ID) | `templates/base/audit-pipeline.yaml:84` | `SKILL.md` Phase 7 stub heading and prose |
| 9 | `overview` (step ID) | `templates/base/audit-pipeline.yaml:90` | `SKILL.md` Phase 8 stub heading and prose |
| 10 | `audit/{date}-{n}/baseline/` (handoff path) | `templates/base/audit-pipeline.yaml:29` | `SKILL.md` Phase 0 prose AND Output Files section |
| 11 | `audit/{date}-{n}/recon-plan.yaml` (handoff path) | `templates/base/audit-pipeline.yaml:39` | `SKILL.md` Phase 1 prose AND Output Files section |
| 12 | `audit/{date}-{n}/gates/step2-decision.md` | `templates/base/audit-pipeline.yaml:45` | `SKILL.md` Phase 2 prose AND Output Files section |
| 13 | `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` | `templates/base/audit-pipeline.yaml:55` | `SKILL.md` Phase 3 prose AND Output Files section |
| 14 | `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md` | `templates/base/audit-pipeline.yaml:64` | `SKILL.md` Phase 4 prose AND Output Files section |
| 15 | `audit/{date}-{n}/syntheses/vertical/{area}.md` | `templates/base/audit-pipeline.yaml:73` | `SKILL.md` Phase 5 prose AND Output Files section |
| 16 | `audit/{date}-{n}/syntheses/horizontal/{category}.md` | `templates/base/audit-pipeline.yaml:82` | `SKILL.md` Phase 6 prose AND Output Files section |
| 17 | `audit/{date}-{n}/gates/synthesis-review.md` | `templates/base/audit-pipeline.yaml:88` | `SKILL.md` Phase 7 prose AND Output Files section |
| 18 | `audit/{date}-{n}/overview.md` | `templates/base/audit-pipeline.yaml:97` | `SKILL.md` Phase 8 prose AND Output Files section |
| 19 | `generator/audit-recon.md` (template path) | `templates/base/audit-pipeline.yaml:34` | `SKILL.md` Phase 1 prose |
| 20 | `generator/audit-finder.md` (template path) | `templates/base/audit-pipeline.yaml:50` | `SKILL.md` Phase 3 prose |
| 21 | `generator/audit-verifier.md` (template path) | `templates/base/audit-pipeline.yaml:60` | `SKILL.md` Phase 4 prose |
| 22 | `generator/audit-synthesis-vertical.md` | `templates/base/audit-pipeline.yaml:69` | `SKILL.md` Phase 5 prose |
| 23 | `generator/audit-synthesis-horizontal.md` | `templates/base/audit-pipeline.yaml:78` | `SKILL.md` Phase 6 prose |
| 24 | `generator/audit-overview.md` (template path) | `templates/base/audit-pipeline.yaml:93` | `SKILL.md` Phase 8 prose |
| 25 | `review/audit-step2-decision.md` (template path) | `templates/base/audit-pipeline.yaml:44` | `SKILL.md` Phase 2 prose |
| 26 | `review/audit-synthesis-review-decision.md` | `templates/base/audit-pipeline.yaml:87` | `SKILL.md` Phase 7 prose |
| 27 | `type: orchestrator` (baseline marker) | `templates/base/audit-pipeline.yaml:27` | `SKILL.md` Phase 0 prose (subagent-free dispatch shape) |
| 28 | `type: human` (decision-gate marker) | `templates/base/audit-pipeline.yaml:42, 85` | `SKILL.md` Phase 2 + Phase 7 prose (main-thread dispatch shape) |
| 29 | `work-next/SKILL.md:101–102` (orchestrator-passes-paths) | `.frameworks/praxis/routes/work-next/SKILL.md` | `SKILL.md` Orchestrator Discipline subsection |
| 30 | `work-next/SKILL.md:287–296` (wave-based dispatch) | `.frameworks/praxis/routes/work-next/SKILL.md` | `SKILL.md` Phase 3 stub OR Orchestrator Discipline subsection |
| 31 | `work-next/SKILL.md:583–592` (what-you-do-NOT-do) | `.frameworks/praxis/routes/work-next/SKILL.md` | `SKILL.md` Orchestrator Discipline subsection AND What You Do NOT Do section |
| 32 | Trigger phrase: `run an audit` | `project-plan.md` § Phase 3 + `spec.md` § Requirements | `SKILL.md` frontmatter `description` AND `routes.md` audit entry |
| 33 | Trigger phrase: `audit the codebase` | (same) | (same) |
| 34 | Trigger phrase: ``audit `src/` `` | (same) | (same) |
| 35 | Trigger phrase: `deep audit` | (same) | (same) |
| 36 | Trigger phrase: `code audit` | (same) | (same) |

## Discipline

After authoring `SKILL.md` and editing `routes.md`, run a self-check before publishing your handoff:

```bash
cd /data/projects/wp-component-editor/

# For each step ID and handoff path (1-26), confirm at least one verbatim occurrence in SKILL.md
rg -Fc 'baseline' .frameworks/praxis/routes/audit/SKILL.md
rg -Fc 'audit/{date}-{n}/baseline/' .frameworks/praxis/routes/audit/SKILL.md
# ... and so on for the rest

# Trigger phrases — confirm both SKILL.md frontmatter AND routes.md entry list the same set
rg -F 'run an audit' .frameworks/praxis/routes/audit/SKILL.md
rg -F 'run an audit' .frameworks/praxis/routes.md
```

The evaluator's Phase Q runs the symmetric grep. A pre-publish self-check is layer-1 redundancy; if you miss one, the evaluator catches it and you iterate. Pre-catching saves an evaluator round.

## Pin sentence

Add this sentence near the top of `SKILL.md` (typically in the philosophy statement or first Context Loading paragraph):

> This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding.

This is the canonical-source pin sentence from `cross-source-schema-parity` lesson Phase 6 / 7 / Phase 5 of automated-e2e-tests applications. It anchors the SKILL against one authoritative source and tells future maintainers (and the evaluator) where to cross-check.

## Acceptance Reasoning enumeration shape

Your `handoffs/generator-result-1.md` Acceptance Reasoning section must enumerate parity claims per identifier cluster. A workable shape:

- **Step IDs (9 identifiers, rows 1-9 above)**: state for each that the SKILL prose contains the verbatim step ID at the named phase heading/prose, citing the SKILL line number for each occurrence. Run `rg -Fnc '<id>' .frameworks/praxis/routes/audit/SKILL.md` and state the count.
- **Handoff paths (9 identifiers, rows 10-18 above)**: state for each that the SKILL Output Files section contains the verbatim path. Quote the SKILL Output Files section's path entries verbatim in the claim.
- **Template paths (8 identifiers, rows 19-26)**: state for each that the SKILL prose references the template path at the appropriate phase prose. Run `rg -Fnc '<path>' .frameworks/praxis/routes/audit/SKILL.md`.
- **Step-type markers (rows 27-28)**: state that Phase 0 prose names `type: orchestrator`; Phase 2 + Phase 7 prose name `type: human`.
- **work-next citations (rows 29-31)**: state for each that the SKILL Orchestrator Discipline subsection cites the line range verbatim.
- **Trigger phrases (rows 32-36)**: state that both the SKILL frontmatter description and the routes.md audit entry's description list all five trigger phrases. Run `rg -F` for each phrase against both files.

This enumeration is what the evaluator's Phase A (two-pass acceptance audit) reads in Pass 1 and verifies in Pass 2.
