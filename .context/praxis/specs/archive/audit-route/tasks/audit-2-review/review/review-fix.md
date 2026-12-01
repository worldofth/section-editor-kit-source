# Review Fix: audit-2-review

You are the review-fix subagent for `audit-2-review` (Phase 2 of the audit-route spec). The review step has produced a report at `.context/praxis/specs/audit-route/reviews/phase-2-review.md`. The human-decision step has decided REQUEST_CHANGES (or you would not be running) and recorded their scoping decisions in `handoffs/human-decision-result.md`.

This prompt **adapts** `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, apply lesson and template catalogue updates) applies verbatim. Phase 2's surface area is larger than Phase 1's (4 new template files + 1 multi-section edit + audit-2-1's pipeline YAML and composition-diagram first edit), so coordination across templates may surface during fix application.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ && ...`.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/audit-route/reviews/phase-2-review.md`. Parse all findings by severity (C, H, M, L). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations), plus the Phase 2-Specific Analyses appendix (the eight named dimensions).

2. **Human-decision handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-2-review/handoffs/human-decision-result.md`. This handoff names which findings to address, which lesson changes to apply, and which template changes to apply. **The human-decision handoff's scope decisions are authoritative — follow them rather than re-asking the human.** (The base template was written assuming the review-fix step handles scoping itself; the praxis pipeline now has human-decision as a separate step. The orchestrator passes the human-decision handoff to review-fix so the scope is already decided.)

3. **Lessons index**: Read `.context/praxis/lessons/index.yaml` for current lesson state (needed if Decision 2 approved lesson edits).

4. **Task index**: Read `.context/praxis/specs/audit-route/tasks/index.yaml` for current task state.

5. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

6. **Phase 2 deliverables under remediation** (read on demand based on which findings are in scope):
   - `.context/praxis/templates/base/audit-pipeline.yaml`
   - `.context/praxis/templates/composition-diagram.md`
   - Six audit-* generator templates under `.context/praxis/templates/generator/`
   - `.context/praxis/templates/handoff/audit-finding.md`
   - Two audit-*-decision.md under `.context/praxis/templates/review/`

## How to Work

Follow the base template's Inline Execution Path or Task Creation Path based on the human-decision handoff's scope.

**Phase 2 expectations**:

- **Inline path is the likely default**. Phase 2's surface is 4 new template files + 1 multi-section edit; any findings that need fixing are likely inline (≤10 files affected per finding cluster, no architectural changes, 1–3 findings in scope per cluster).

- **Common likely fix shapes** (for reference; what actually applies depends on what the review report surfaces):

  - **audit-pipeline.yaml step ID drift from spec** — read audit-pipeline.yaml + spec.md § Architecture Overview, align kebab-case step IDs (`baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`) to the canonical phase names. Then re-grep the six audit-* generator templates to confirm their references still match the corrected step IDs; correct any that don't.

  - **Cross-template schema parity drift across audit-* generators** — read each of the six audit-* generator templates, identify the H2 deviation (renamed section, mis-ordered section, H3 promoted to H2), correct against the canonical eight-H2 list (`## Your Task`, `## Inputs You Read`, `## Working Directory`, `## How to Work`, `## The No-Fix Discipline`, `## Output Format`, `## Do NOT`, `## Process Reflection`). The "latest predecessor wins" rule applies — the file whose H2 set matches the majority of siblings is canonical; align the deviating files to it.

  - **audit-overview.md three-section spine drift** — read audit-overview.md's `## Output Format` section + phase-review.md lines 216–303, align the three section headings (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) byte-identically. Then re-grep audit-overview.md to confirm the spine appears (the downstream review-fix parser at `templates/review/review-fix.md:15` reads by exact heading text).

  - **audit-finding.md missing finding-format field** — read spec.md § Data Models + audit-finding.md, add the missing field with a brief description.

  - **audit-*-decision.md decision count drift** — read the file + human-decision.md, add/remove decision sections to match the prescribed structure (3 for step2-decision, 1 for synthesis-review).

  - **composition-diagram.md missing subsection** — read the live composition-diagram.md to find the correct insertion point (line numbers shifted twice in Phase 2), then add the missing subsection in shape parity with siblings. **Apply handoff-runtime-read discipline** before each Edit — the file's section anchors may have shifted again if multiple findings cluster around composition-diagram.md edits.

  - **Template Reference list missing entries** — if the list exists and lacks entries for the 10 new template artefacts, read the list and append in shape parity with existing entries.

  - **"Three pipeline types" not updated to "Four"** — read the Pipeline Types section opening sentence in composition-diagram.md, update the count.

  - **Task-title vs project-plan discrepancy for audit-2-2** — read `.context/praxis/specs/audit-route/tasks/index.yaml`, change audit-2-2's title from "four agent-prompt generator templates" to "five agent-prompt generator templates". This is a tiny inline edit; no cascade.

- **No PHP / TypeScript code changes are expected** in Phase 2 review-fix. Phase 2 authored markdown/YAML template content under `.context/praxis/templates/`. If a finding requests a code change, that suggests the review went outside Phase 2's scope. Verify against the review report and human-decision handoff; if confirmed, defer to a follow-on task.

- **Lesson recommendation application** is inline (metadata edit to `.context/praxis/lessons/index.yaml` and possibly to a lesson `.md` file). Likely applications:
  - Weight bump for `handoff-runtime-read` if its application in audit-2-3 produced a clean composition-diagram.md
  - New lesson candidate for heterogeneous-deliverable tasks (if the human approves)
  - New lesson candidate for forward-dependency-acceptable-when-coordinated-within-phase (if the human approves)

- **Template catalogue recommendation application** is inline (edit to `.context/praxis/templates/composition-diagram.md`). Likely:
  - Promote `audit-pipeline` as a fourth first-class entry in Pipeline Types selection-guidance (Approved as part of audit-2-1's edit; this would be a refinement)
  - Extend `coding/catalogue-entry.md` with a generator-template-family variant (or sub-mode) if Decision 3 approved
  - A new `coding/heterogeneous-deliverable.md` first-class template if Decision 3 approved (this is the heaviest application — a new template file authored from audit-2-3's prompt as the seed)

## Final Validation Pass

After applying all approved fixes, run the validation commands per `.context/praxis/config/commands.json`:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint passes (or is not in scope for markdown/YAML — the templates' lint coverage is partial), proceed. If lint fails, fix in scope before completing.

## Handoff-Runtime-Read Discipline During Remediation

If multiple findings cluster around composition-diagram.md or audit-pipeline.yaml (files touched by both audit-2-1 and audit-2-3 or audit-2-2), re-read the live file before each Edit. The handoff-runtime-read lesson applies here too: previous Edits in this remediation pass may have shifted line numbers and section boundaries; trusting line numbers from the review report or the human-decision handoff after a few Edits in flight is the failure mode.

## Output Format

Write `handoffs/review-fix-result.md` per the base template's Output Format. Name every file modified, every lesson change applied, every template change applied. The downstream documentation step reads this handoff plus the human-decision handoff plus the review report to record the phase-review session.
