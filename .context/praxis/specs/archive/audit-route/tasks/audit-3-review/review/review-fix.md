# Review Fix: audit-3-review

You are the review-fix subagent for `audit-3-review` (Phase 3 of the audit-route spec). The review step has produced a report at `.context/praxis/specs/audit-route/reviews/phase-3-review.md`. The human-decision step has decided REQUEST_CHANGES (or you would not be running) and recorded scoping decisions in `handoffs/human-decision-result.md`.

This prompt **adapts** `.context/praxis/templates/review/review-fix.md`. The base template's discipline (read review report, present findings, accept scoping decisions, execute remediation, apply lesson and template catalogue updates) applies verbatim. Phase 3's surface (3 SKILL.md sessions + 1 routes.md edit + reality-test artefacts) is similar in size to Phase 2's; remediation is likely inline.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Context Loading

Load context in this order:

1. **Review report**: Read `.context/praxis/specs/audit-route/reviews/phase-3-review.md`. Parse findings by severity (Critical / High / Medium / Low). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations), plus the Phase 3-Specific Analyses appendix (seven dimensions).

2. **Human-decision handoff**: Read `.context/praxis/specs/audit-route/tasks/audit-3-review/handoffs/human-decision-result.md`. This handoff names which findings to address, which lesson changes to apply, and which template changes to apply. **The human-decision handoff's scope decisions are authoritative — follow them rather than re-asking the human.** (The base template was written assuming review-fix handles scoping itself; the praxis pipeline now has human-decision as a separate step. The orchestrator passes the human-decision handoff to review-fix so the scope is already decided.)

3. **Lessons index**: `.context/praxis/lessons/index.yaml` for current state (needed if Decision 2 approved lesson edits).

4. **Task index**: `.context/praxis/specs/audit-route/tasks/index.yaml` for current task state.

5. **Config**: `.context/praxis/config/commands.json` for validation commands.

6. **Phase 3 deliverables under remediation** (read on demand based on which findings are in scope):
   - `.frameworks/praxis/routes/audit/SKILL.md` (the primary surface)
   - `.frameworks/praxis/routes.md`
   - `.context/praxis/specs/audit-route/spec.md` (for A5 row in § Assumption Validation Log, if findings name a drift)
   - `.context/praxis/audit/{YYYY-MM-DD}-1/` reality-test artefacts (typically not remediated; they are observational and persist)
   - Any in-scope-fix target audit-3-3 named in its Deviations section (e.g., audit-recon.md)

## How to Work

Follow the base template's Inline Execution Path or Task Creation Path based on the human-decision handoff's scope.

**Phase 3 expectations**:

- **Inline path is the likely default**. Phase 3's surface is 1 SKILL.md (3 edit sessions) + 1 routes.md + possibly a spec.md A5 row + possibly in-scope-fix targets. Findings are typically narrowly scoped: identifier-parity corrections, prose wording adjustments, manifest-field-name fixes.

- **Common likely fix shapes** (depending on what the review report surfaces):

  - **SKILL.md frontmatter drift** — read SKILL.md head; align frontmatter field set to work-next/SKILL.md conventions (name, description with trigger phrases, user-invocable, argument-hint, model: opus, effort: max). Targeted Edit on the frontmatter block.

  - **Trigger phrase parity drift between SKILL.md and routes.md** — read both files; ensure both list all five trigger phrases verbatim ("run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit"). Edit whichever file is missing phrases.

  - **Pin sentence missing or drifted** — read SKILL.md head; restore the verbatim pin sentence "This route's step IDs, handoff paths, and template references mirror `.context/praxis/templates/base/audit-pipeline.yaml`; any drift is a finding." Targeted Edit near the top of SKILL.md.

  - **Baseline command drift from commands.json** — read commands.json + SKILL.md Phase 0 section; align each baseline command (`npm run type-check` / `npm run lint` / `npm run build`) verbatim to commands.json § validation. Targeted Edit in Phase 0 section.

  - **Exclusion path missing in Phase 0 find command** — read Phase 0 find-command block; add any of the four canonical exclusions (`node_modules`, `vendor`, `dist`, `site/web/wp`) that are missing. Targeted Edit.

  - **Manifest field name drift in Phase 0 or Phase 1/2 manifest-update prose** — read spec § Data Models + the relevant SKILL section; align field names (`audit_id`, `created`, `scope`, `status`, `phases`, `agents_dispatched`, `gates`) verbatim. Targeted Edit per affected section.

  - **audit-recon.md or audit-step2-decision.md path drift in Phase 1/2 prose** — verify the templates exist at the named paths; correct the SKILL prose to use the exact paths `templates/generator/audit-recon.md` and `templates/review/audit-step2-decision.md` (or whatever the actual paths are when stripped of the leading `.context/praxis/` prefix — confirm by reading the live audit-pipeline.yaml's prompt field for each step).

  - **Step ID drift from audit-pipeline.yaml** — read audit-pipeline.yaml + SKILL.md; align step IDs (`baseline`, `recon`, `step2-decision`, `finder`, `verifier`, `vertical-synthesis`, `horizontal-synthesis`, `synthesis-review`, `overview`) verbatim. Targeted Edit per affected phase section.

  - **Handoff path drift** — read audit-pipeline.yaml's `handoff:` values; align SKILL prose's path references (`audit/{date}-{n}/baseline/`, `audit/{date}-{n}/recon-plan.yaml`, `audit/{date}-{n}/recon-plan.md`, `audit/{date}-{n}/gates/step2-decision.md`, `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md`, etc.) to the canonical paths.

  - **`type: orchestrator` or `type: human` marker missing** — read SKILL Phase 0 / Phase 2 / Phase 7; ensure the dispatch-shape markers are present. Phase 0 prose names `type: orchestrator`. Phase 2 and Phase 7 prose name `type: human`. Targeted Edit per affected phase.

  - **Three decision names not clearly enumerated in Phase 2 prose** — read Phase 2; ensure Decision 1 (Areas), Decision 2 (Categories), Decision 3 (Effort estimates) are each named. Targeted Edit.

  - **Cancellation path documentation thin in Phase 2** — add a brief paragraph naming `manifest.status: aborted` as the cancellation endpoint. Targeted Edit.

  - **routes.md description-paragraph wording drift** — read routes.md audit entry; mirror the shape of the run-e2e entry (4–6 sentences naming purpose, flow, output, trigger phrases). Targeted Edit.

  - **A5 row in spec.md still Pending despite documentation step ran** — read spec.md § Assumption Validation Log; locate row A5; update Current Status from Pending to the verdict the audit-3-3 generator handoff named (Confirmed / Refined / Invalidated) + Outcome column. Targeted Edit. (This is a documentation-step slip; review-fix corrects.)

  - **In-scope fix in audit-3-3 unjustified or refactor-creep** — the human at the decision gate may have ruled an in-scope fix out of scope. Revert it (`git revert` the specific fix line, or reapply with the original code) + name the revert in the review-fix handoff.

- **No PHP / TypeScript code changes are expected** in Phase 3 review-fix. Phase 3 authored markdown/YAML praxis-framework content. If a finding requests a code change, the review went outside Phase 3's scope. Verify against the report and human-decision handoff; defer to a follow-on task if confirmed.

- **Lesson recommendation application** is inline (metadata Edit to `.context/praxis/lessons/index.yaml` and possibly to a lesson `.md` file). Phase 3 lesson recommendations are likely:
  - No new lesson promotions (the three prescribed lessons covered the surface cleanly)
  - Possibly: weight adjustment to `handoff-runtime-read` if a new application surfaced an additional convention (after Phase 2 already promoted it to weight 5, further increase would only be merited by unprecedented evidence)
  - Possibly: new lesson candidates `reality-test-as-acceptance-criterion` or `four-static-context-file-pattern` — DEFER promotion if Decision 2 approved them as "observe; codify after Phases 4 and 5 confirm recurrence"

- **Template catalogue recommendation application** is inline (Edit to `.context/praxis/templates/composition-diagram.md`). Phase 3 template recommendations are likely:
  - Promote `praxis-route-update.md` as a first-class new-route-creation template, OR add a new sibling `praxis-new-route.md`
  - Add a Phase R conditional phase to `prompt-markdown-only.md` OR author `prompt-markdown-only-with-reality-test.md` as a variant
  - Codify the four-static-context-file authoring pattern if approved
  - Codify the `## Reality-Test Execution Notes` handoff section if approved

  Decisions on the larger applications (new template files; new evaluator variants) DEFER if the recurrence is unconfirmed.

## Final Validation Pass

After applying all approved fixes, run:

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

If lint passes (or is not in scope for markdown/YAML — the templates' lint coverage is partial), proceed. If lint fails, fix in scope before completing per `test-failures-never-out-of-scope`.

Also re-run the cross-source-schema-parity self-check across SKILL.md if any finding involved identifier drift:

```bash
cd /data/projects/wp-component-editor/
# Sample of key identifiers
rg -F 'templates/base/audit-pipeline.yaml`; any drift is a finding' .frameworks/praxis/routes/audit/SKILL.md
for cmd in 'npm run type-check' 'npm run lint' 'npm run build'; do
  echo "$cmd: $(rg -Fc "$cmd" .frameworks/praxis/routes/audit/SKILL.md)"
done
for step in 'step: baseline' 'step: recon' 'step: step2-decision'; do
  echo "$step: $(rg -Fc "$step" .frameworks/praxis/routes/audit/SKILL.md)"
done
```

Confirm the corrections held.

## Output Format

Write `handoffs/review-fix-result.md` per the base template's format. Sections:

1. **Findings addressed** — per Section 1 finding, which fix was applied (file path + line range + one-line description) or marked deferred
2. **Lessons updated** — per Section 2 recommendation, which lesson was updated (file path + change summary) or marked deferred
3. **Templates updated** — per Section 3 recommendation, which template was updated or marked deferred
4. **Validation pass** — lint pass/fail + cross-source-parity sample
5. **Boundary observations** — any findings ruled out-of-scope at the human-decision stage; any complexity-routing decisions (inline vs task-creation)

## Boundaries

You do not author new lessons or new templates from scratch — Section 2 and Section 3 recommendations are typically metadata Edits to existing files (lessons/index.yaml + a lesson detail file; composition-diagram.md + possibly a new template file). If a recommendation requires authoring a substantial new template file from scratch, that crosses the inline-vs-task-creation threshold — route to task-creation per the base template's complexity-assessment.

You do not modify deliverable files beyond what the human-decision handoff authorises.

You do not re-run the review subagent or the human-decision step. Your output is the remediation handoff; the documentation step is next.
