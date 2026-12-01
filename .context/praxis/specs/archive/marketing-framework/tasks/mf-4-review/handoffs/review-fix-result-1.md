# Review-Fix Result — mf-4-review (Phase 4: Workshop Machinery)

**Report:** `.context/praxis/specs/marketing-framework/reviews/phase-4-review.md`
**Scope source:** `handoffs/human-decision-result-1.md` (honoured verbatim; no re-present, no re-ask)
**Progress session:** `progress/session-015.md` (type: review-fix)

## Scope honoured (quoting the human-decision record)

- **Decision 1 — Code:** `REQUEST_CHANGES — fix all (L1, L2, L3, L4)`. Human verbatim: `code: fix all`. There are no C/H/M findings, so scope is exactly the four Low findings.
- **Decision 2 — Lessons:** `lessons: approve`. The report made no lesson recommendations; nothing routed here.
- **Decision 3 — Templates:** `templates: approve` — **T1 and T2 apply as written**.
- **A1 ratification:** `A1 → Confirmed` (human verbatim: `confirm`). Per the record, this routes to the **DOCUMENTATION step** (spec.md AVL row), **not** to review-fix. Not actioned here.
- **Standing mf-2-review L1 note:** CLOSED, not re-carried into Phase 5 (confirmed by the human, no action required).

## Findings fixed

| Finding | Severity | Status | Surface(s) moved | Evidence |
|---------|----------|--------|------------------|----------|
| L1 — orchestrator completeness model omits numeric-suffix "latest version" sort | Low | Fixed | `.frameworks/marketing/routes/marketing/SKILL.md` (completeness-model paragraph) | Pinned "sorting the matches by the numeric `{n}` suffix … compared numerically on `{n}`, not lexicographically, so `-v10` correctly outranks `-v9`", mirroring the runner's re-entry Element 1; states the two SKILLs pin one sort rule, not two. |
| L2 — no instance-id vocabulary constraint in either SKILL | Low | Fixed | runner `.../marketing-framework/SKILL.md` (Context Loading step 7, id-authoring surface) + orchestrator parse rule (reference) | Runner: "a supplied instance id is lowercase kebab-case, contains no embedded `--`, and does not match the `-v{n}` version-suffix shape …". Orchestrator parse rule references the same vocabulary. Verified no pre-existing constraint in init SKILL / spec.md before authoring (only `kebab-case` in init is for question ids). |
| L3 — unknown-framework refusal lacks "no session artefact was written" closing | Low | Fixed | runner `.../marketing-framework/SKILL.md` (Context Loading step 6) | Appended "then stop; no session artefact was written." plus a sentence noting the stop carries the same refusal contract (reason / recovery / no-write) as the six numbered branches, resolving at step 6 because the branch cannot be evaluated before the registry entry is read. Placement unchanged (already correct). |
| L4 — gate-posture prose cites pre-`init`-absent absolute path | Low | Fixed | runner `.../marketing-framework/SKILL.md` (Gate Posture worked example) | Rephrased to "verified against the `conversion-hub` definition's Consumes section"; the absolute path `.context/marketing/frameworks/conversion-hub.md` removed. |

**Wave shape.** L1+L2 are the shared-grammar wave (both SKILLs move together where the grammar is shared: producer writes what consumer parses). L3+L4 are runner-only. All four committed together as the code wave (`bda1f563`) because they touch only the two Phase 4 SKILLs and cannot be split across a single file without interactive add; the "both SKILLs together" requirement for the grammar findings is satisfied by the combined commit.

## Findings skipped

None. "Fix all" honoured across every severity (all four are Low; none is a no-op — every code path exists in the landed SKILLs).

## Template catalogue changes applied

- **T1 (apply as written).** The base evaluator template `templates/evaluator/prompt-markdown-only.md` carried no literal grammar parity-grep, so a durable subsection — "Optional-Segment Filename-Grammar Parity Greps (Bracketed, Not Bare)" — was added to its Phase P schema-parity section, directing future adaptations to grep the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form (or the form-agnostic substring `-instance-id}-v`) and explaining the guaranteed false-zero the bare form produces. The two spec-local adaptations that carried the bare grep — `tasks/mf-4-1/evaluator/prompt.md` and `tasks/mf-4-2/evaluator/prompt.md` — were swapped to the bracketed form.
- **T2 (apply as written).** A one-line authoring warning was added to `templates/generator/session-skill.md` (after the zero-branching audit block) and `templates/generator/skill-implementation.md` (under How to Work): "switch framework" / "switch to a different framework" routing prose collides with the `switch.*framework` / `switch.*category` zero-branching audit greps; steer to "move/change" vocabulary from the start.
- **Composition-diagram sync:** reviewed, no changes needed. Content-only guidance additions to three already-catalogued templates; no file created/renamed/removed and no purpose/applicability change.

## Lesson catalogue changes applied

None (no lesson recommendations in the report; `lessons: approve`).

## Verification results (verbatim, re-run at wave close)

```
############ ZERO-BRANCHING (runner) — all must be 0 ############
  [if category] = 0
  [category ==] = 0
  [switch.*category] = 0
  [if framework] = 0
  [framework ==] = 0
  [switch.*framework] = 0

############ GATE SENTENCE (runner) — expect >=3 ############
3

############ ORCH must carry NO gate sentence — expect 0 ############
0

############ APPENDIX A parity greps ############
-- A.1 bracketed grammar token (orch / runner) --
1
3
-- A.2 repeatable per-instance grammar (orch / runner) --
1
2
-- A.3 singular glob (orch / runner) --
1
2
-- A.5 pin sentence (runner) --
1
-- A.8 grace-days (orch) --
5

############ ANTI-GREPS (both) — expect 0 ############
-- underscored variants --      0 (both)
-- brand category ids verbal/visual --  0 (both)

############ PORTABILITY (both) — expect 0 ############
0 (both)

############ swapped spec-local bracketed greps now hit (expect >=1 each) ############
1   (mf-4-1 prompt → orchestrator SKILL)
3   (mf-4-2 prompt → runner SKILL)
```

**Validation gates:** all touched files are markdown/prose; no `type-check`/`lint`/`test` in `config/commands.json` applies (Phase 4 convention `validations: []`). No runtime source changed, so no closure-audit gate set lapsed.

## Commits (wave discipline)

- `bda1f563` — code wave: L1–L4 on both Phase 4 SKILLs (both moved together where grammar is shared).
- `b1b92b47` — template catalogue wave: T1 (base evaluator template + two spec-local evaluator prompts) + T2 (two generator templates).
- Bookkeeping commit (progress session-015, this handoff, review pipeline artefacts) follows.

## Escalations

None. Every edit landed on the two Phase 4 SKILLs (consumers) or on praxis template/prompt surfaces. No edit touched the init SKILL File blocks, the definition files under `templates/frameworks/`, or spec.md's Data Models (the canonical schema anchors flagged as escalation surfaces in the Phase 4 remediation notes).

## Follow-on / routing

1. **DOCUMENTATION step (not review-fix):** write `A1 → Confirmed` into spec.md's Assumption Validation Log with phase-4-review Appendix C as the validation event (two-surface grammar walk + four seam tests; the sole recorded awkwardness attributed to the A5 source layer, not the A1 grammar). A5 remains Pending; Phase 4's A5 evidence carries to Phase 8.
2. **Re-review recommended** to verify the remediation before Phase 5 (living-document routes), which will assume the now-pinned grammar and instance-id vocabulary.
