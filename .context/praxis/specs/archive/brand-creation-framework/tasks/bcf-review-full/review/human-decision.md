# Human Decision Prompt — bcf-review-full (Full-spec review)

This step pauses the pipeline for human review of the full-spec review report. The orchestrator presents the review findings across three sequential decision points. Complete all three before the orchestrator proceeds.

Working directory: `/data/projects/wp-component-editor/`. Review report at `.context/praxis/specs/brand-creation-framework/reviews/full-spec-review.md`.

---

## Decision 1: Code Findings

The full-spec review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Phase 999-Specific BLOCK Criteria

The following conditions warrant **BLOCK** rather than REQUEST_CHANGES because they undermine the spec's closure-time contract:

- **A phase review missing from `reviews/`** — Appendix A Dual-Write Retroactive Sweep surfaces a phase review only at `tasks/bcf-{N}-review/handoffs/review-result-1.md` without the canonical `reviews/phase-{N}-review.md`. The dual-write discipline is retroactively broken at closure.
- **Architectural concern requiring v2-scale rework** — a finding under End-to-End Data Flow, Cross-Phase Consistency, or Component Boundary Analysis surfaces a structural mismatch that cannot be fixed without rewriting one of the eight route SKILLs or the brand-framework runner's Element 3 schema. These belong in a follow-up spec per the spec.md Review Triggers section, not in this review-fix.
- **Portability residue in `.frameworks/brand/`** — Appendix D surfaces a `wp-component-editor` identifier or `TODO/FIXME/XXX` marker in the portable framework prose. The cross-subject template-reuse promise (AC13) is invalidated until the residue is scrubbed.
- **An AC re-verified UNMET under Appendix C** — the closure-phase re-affirmation contract is broken if any AC that Phase 7 marked MET is now DRIFTED. The spec's Acceptance Criteria contract requires all 13 ACs to be MET at closure.

### Phase 999-Specific REQUEST_CHANGES Criteria

The following are remediable findings that warrant **REQUEST_CHANGES**:

- **YAML appendix schema drift surfacing in Appendix B.1** — a session artefact missing one of the six required keys, or a key shape inconsistent with the init template / runner Element 3 schema. The cross-source schema parity discipline applies; remediation is a YAML edit on the affected artefact.
- **A bundle file missing under Appendix B.2** — synthesise-system did not produce one of the nine required files. Remediation is to re-run synthesise-system or to surface the gap explicitly in the bundle's index.md.
- **Logic-Treatment carry-through gap (B.3) or visual-artefact embed integrity gap (B.4)** — the propagation from session YAML to rules.json / index.html broke. Remediation is targeted prose / artefact edits.
- **A process-observation pattern that warrants a small template / lesson update** — a recurring friction across 2+ phases that should be captured as a lesson recommendation in Section 2 or a template refinement in Section 3.
- **Cross-phase data flow drift caught in Section 1** — a producer-consumer chain has a name mismatch or shape mismatch that needs a one-side correction.
- **Composition-diagram inaccuracy** — a template entry pointing at a file that no longer exists, or a template categorisation that drifted across phases without the diagram catching up.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code. The spec advances to bcf-final, which moves the spec entry from active.yaml to completed.yaml.

Use when:
- No Critical or High findings exist
- All findings are minor and can be addressed in future work
- The four Phase 999-Specific Appendices return cleanly (Dual-Write Sweep PASS, Brand-Subject Audit PASS, AC Closure Re-Affirmation all MET, Portability Residue zero matches)
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- YAML appendix schema drift, missing bundle files, or carry-through gaps surfaced
- A process observation suggests a small template / lesson refinement before closure

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. bcf-review-full is marked `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- A phase review is missing from `reviews/` (dual-write retroactively broken)
- An architectural concern requires v2-scale rework (escalation rather than inline fix)
- Portability residue invalidates AC13
- An AC re-verified UNMET under Appendix C

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1 and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The full-spec review report may contain lesson recommendations. The Phase 999 default expectation is **zero or one minor recommendation**. The conversational-skill-validation-discipline weight 3 → 4 promotion was already evaluated at bcf-7-review (Phase 7 close):

- If the promotion was approved at Phase 7 close and applied, the full-spec review reports it as already-applied and does NOT re-recommend.
- If the promotion was deferred at Phase 7 close (e.g., to await a fourth application instance), the full-spec review may re-evaluate against the Phase 999 cross-phase aggregate (df2-6-1, bcf-5-2 + bcf-6-1 structural, bcf-7-1).

Other Phase 999 lesson recommendation candidates: cross-phase patterns in process reflections (e.g., a recurring friction shape in skill authoring across 4+ tasks could surface a new lesson), or weight adjustments based on the spec's aggregate application evidence.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The full-spec review report may contain template catalogue recommendations. The Phase 999 default expectation is **zero or one minor recommendation**, typically a refinement of `templates/review/phase-review.md`'s worked-example list (e.g., adding bcf-7-review as the second canonical instance of the four-appendix pattern at 10-AVL-row scale), or a Section 3 sweep noting the brand spec's prompt-design choices map cleanly onto existing catalogue patterns.

Larger structural recommendations (new template files, deprecations) are unlikely — the spec's task design leveraged existing patterns and the cross-phase template usage was consistent.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

---

## Closure-Phase Sidebar: Live-Regression Closure Verification

**The Closure-Phase Sidebar EXPLICITLY DOES NOT APPLY to this review.**

The brand-creation-framework spec has no live-site reproduction work. All behavioural validation was main-thread conversational SKILL exercise (Phase 7's bcf-7-1 three scenarios against the eight brand SKILLs, with no `agent-browser` or Playwright surface). The lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` does NOT apply here.

Decision 1 verdict is not gated on a deferred live verification. Issue the verdict based on the review report's findings and the four Phase 999-Specific Appendix outcomes only.
