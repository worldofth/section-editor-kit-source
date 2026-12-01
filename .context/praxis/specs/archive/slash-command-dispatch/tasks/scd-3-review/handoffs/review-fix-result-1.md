# Review Fix: Phase 3

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M-1: Stale bare-form `/init discovery` invocation example at `.frameworks/discovery/routes/discovery/SKILL.md:53` | Medium | Fixed | Rewrote `/init discovery` → `/discovery init` in the Pre-init Refusal fenced code block. Confirmed no other `/init discovery` references remain anywhere under `.frameworks/`. Verified `.frameworks/discovery/routes/init/SKILL.md` carries no comparable stale invocation. |
| L-1: Code-fence CLI examples in praxis docs retain bare form | Low | Fixed | Swept five fenced `/route` code blocks in `getting-started.md` (lines 23–25, 31–33, 39–41, 47–49, 55–57) and the two "Workflow Summary" fenced blocks in `skills-reference.md` (lines 273–283 and 287–294) to namespaced `/praxis <route>` form. Also rewrote the mermaid node label `"Session Start: /work-next"` → `"Session Start: /praxis work-next"` in `orchestrator-control-flow.md:28` for cross-surface consistency (the user-facing slash-command reference inside a mermaid label is the same surface category as the docs' fenced blocks). |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L-2: scd-3-1 and scd-3-2 generator handoffs imprecisely state "no lessons prescribed" when lessons were prescribed | Low | Human chose to skip — post-hoc paperwork that does not affect code or behaviour; not worth correcting after the fact. The underlying wording precision issue is addressed forward via R-Sec3-4 template edits (see Template Catalogue Changes Applied) so the recurrence is prevented in future tasks. |

## Sweep Verification Outcomes (post-fix)

| Sweep target | Expected | Actual | Pass/Fail |
|--------------|----------|--------|-----------|
| `.frameworks/praxis/docs/` + `diagrams/` backtick-anchored bare-form | 0 | 0 | PASS |
| `.frameworks/praxis/routes/` backtick-anchored bare-form | 0 | 0 | PASS |
| `.frameworks/discovery/routes/` bare-form (discriminator-aware) | 0 | 0 | PASS |

Additional fix-targeted verifications:

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| `rg -n '/init discovery' .frameworks/` | 0 | 0 | PASS |
| `rg -n '^\s*/(<route-catalogue>)\b' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/` (code-fence form) | 0 | 0 | PASS |
| `rg -n 'Session Start' .frameworks/praxis/diagrams/` | matches show `/praxis work-next` only | 1 line in orchestrator-control-flow.md:28 with `/praxis work-next`; no `/work-next` bare form | PASS |

## Lesson Authoring Verification Outcomes (post-fix)

| Check | Expected | Actual | Pass/Fail |
|-------|----------|--------|-----------|
| lesson detail file exists | yes | yes (`.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`) | PASS |
| index entry present (`rg -n 'id: deterministic-dispatch-vs-dynamic-execution'`) | 1 match | 1 match at line 354 | PASS |
| `total_lessons: 58` | 1 match | 1 match at line 1 | PASS |

No lesson body or index modifications were made in this review-fix (Decision 2: no lesson changes).

## Lesson Changes Applied

None. The human-decision handoff confirmed no lesson recommendations to apply (Decision 2: APPROVE no-change).

## Template Catalogue Changes Applied

All four R-Sec3-* recommendations were approved (Decision 3) and applied inline:

- **R-Sec3-1 (Author `.context/praxis/templates/generator/mechanical-sweep.md`)** — New file authored (~180 lines). Sections: Selection Guidance (vs `refactor.md`/`coordinated-fix.md`); the three-part contract (frozen catalogue + frozen inventory, per-file grep verification after each edit, full-tree post-sweep grep); Static Context Contract requiring multi-occurrence-on-one-line annotation in the inventory (closes R-1 from the review's Process Observations); five-phase workflow (Phase 1 static-context reads → Phase 2 per-file edit+verify with `replace_all=true` friction-reducer note from R-5 → Phase 3 full-tree post-sweep grep → Phase 4 confounder handling with handoff disclosure not silent rewrite → Phase 5 out-of-scope exclusion completeness check); Predecessor Handoff Runtime Read; explicit Lessons Applied Enumeration Discipline subsection requiring enumeration of each prescribed lesson by id (closes L-2 wording precision at template layer).
- **R-Sec3-2 (Author `.context/praxis/templates/evaluator/sweep-verification.md`)** — New file authored (~160 lines). Sections: Phase Sw with five sub-checks (Sw1 pre-sweep grep against inventory baseline, Sw2 post-sweep zero-hit grep, Sw3 namespaced-form count parity check with explicit line-vs-instance count caveat, Sw4 confounder verification, Sw5 out-of-scope exclusion completeness check); explicit `rg -c` line-vs-instance count caveat under Search-Tool Discipline (the canonical caveat that nearly produced the scd-3-2 false parity mismatch — closes R-3); cross-references to `evaluator/prompt-markdown-only.md` Phase Po for the default-skip-with-rationale contract (rationale section's five required elements shared byte-for-byte); always-on Phase S/P/Q inherited from `prompt-markdown-only.md`.
- **R-Sec3-3 (Codify Phase Po skip-with-rationale)** — Applied inline as an addition to the existing `evaluator/prompt-markdown-only.md` Phase Po Skip Rationale subsection. Added a cross-reference paragraph at the end of the Phase Po Skip Rationale section noting that mechanical-sweep tasks (using `evaluator/sweep-verification.md`) follow the same default-skip-with-rationale contract documented in `prompt-markdown-only.md`, and that the rationale's five required elements hold byte-for-byte across both templates (avoiding duplication while making the cross-template contract explicit). The existing Phase Po section's nine-consecutive-recurrence codification (audit-2-3 through audit-5-3) remains intact — the R-Sec3-3 addition is the cross-template anchoring, not a re-derivation.
- **R-Sec3-4 (Require enumeration of prescribed lessons by id in generator templates)** — Applied inline to three existing generator templates (`generator/general.md`, `generator/skill-implementation.md`, `generator/refactor.md`) and to the new `generator/mechanical-sweep.md`. Each template's Output Format section's "Lessons applied" bullet now carries an Enumeration Discipline subsection requiring: (a) enumerate each prescribed lesson by id quoted verbatim from the `tasks/index.yaml` `lessons` array; (b) describe how each lesson was applied with reference to concrete artefacts; (c) if a prescribed lesson was not relevant, say so and explain why; (d) do NOT open with "No lessons were prescribed" when the array is non-empty; (e) if the array is empty, state that explicitly. The decision named `tdd.md` as well, but `tdd.md` does not exist in this codebase — confirmed via `ls .context/praxis/templates/generator/` (no tdd.md present). The three templates that exist plus the new mechanical-sweep.md are the complete set of generator templates carrying a "Lessons applied" enumerable output-format bullet.

### Composition diagram sync

`.context/praxis/templates/composition-diagram.md` was updated to register the two new templates:

- New H3 `### \`generator/mechanical-sweep.md\`` inserted before `generator/general.md` in the Generator Templates section (line 657).
- New H3 `### \`evaluator/sweep-verification.md\`` inserted before `evaluator/playwright-failure-taxonomy.md` in the Evaluator Templates section (line 777).
- Template Reference: added two new entries — `generator/mechanical-sweep.md` (under Generator Templates, line 977) and `evaluator/sweep-verification.md` (under Evaluator Templates, line 1019). Existing entries for `generator/general.md` (Lessons-applied enumeration discipline note) and `evaluator/prompt-markdown-only.md` (Phase Po cross-reference) updated to cite the `scd-3-review` review-fix as the source of the changes.

Verification checklist:

- Every file under `templates/` that is tracked has either a subsection in `composition-diagram.md` or is a sub-component — confirmed for both new files (each has a dedicated H3).
- Every subsection in `composition-diagram.md` points to a file that exists — confirmed via `ls .context/praxis/templates/generator/mechanical-sweep.md` and `ls .context/praxis/templates/evaluator/sweep-verification.md`.
- The Template Reference list agrees with the per-category subsections — both new templates appear in both locations.

## Recommendations

- **Re-review: recommended.** A phase re-review should verify the M-1 and L-1 remediation by re-running the three sweep verification greps (expected: still zero in-scope hits) and confirming the new template files render cleanly with no broken cross-references. The R-Sec3-1/2/3/4 template additions are forward-looking (they affect future task authoring) rather than retrospective, so the re-review's verdict on them is essentially a documentation-quality check rather than a behavioural verification.
- **Follow-on tasks:**
  - None directly required from this review-fix. The L-2 deferred finding's underlying wording-precision risk is closed forward at the template layer (R-Sec3-4); no remedial task on the prior scd-3-1 / scd-3-2 handoffs is needed.
  - If `tdd.md` is authored in a future spec (e.g., a TDD-flavoured generator template), the R-Sec3-4 enumeration discipline should be applied there at authoring time. This is a forward-looking note, not a follow-on task.

## Files Touched

- **M-1 fix**: `.frameworks/discovery/routes/discovery/SKILL.md` (one Edit at line 53)
- **L-1 fix**: `.frameworks/praxis/docs/getting-started.md` (five Edits at fenced `/route` blocks), `.frameworks/praxis/docs/skills-reference.md` (two Edits at fenced Workflow Summary blocks), `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (one Edit at the mermaid START node label)
- **R-Sec3-1**: `.context/praxis/templates/generator/mechanical-sweep.md` (new file)
- **R-Sec3-2**: `.context/praxis/templates/evaluator/sweep-verification.md` (new file)
- **R-Sec3-3**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (one Edit at the end of the Phase Po Skip Rationale subsection adding the cross-template anchoring paragraph)
- **R-Sec3-4**: `.context/praxis/templates/generator/general.md`, `.context/praxis/templates/generator/skill-implementation.md`, `.context/praxis/templates/generator/refactor.md` (one Edit each, replacing the "Lessons applied" output-format bullet with the bullet + Enumeration Discipline subsection)
- **Composition diagram sync**: `.context/praxis/templates/composition-diagram.md` (four Edits — two new H3 subsections, two Template Reference entries plus two cross-reference updates to existing entries)
