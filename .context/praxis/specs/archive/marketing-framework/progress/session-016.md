## Session 016 - 2026-07-21T00:00:00Z

### Task: mf-4-review (documentation) - Close out Phase 4 review arc, write A1 ratification into spec.md
**Status**: passed
**Type**: review

### Summary

The Phase 4 review (`reviews/phase-4-review.md`) recommended APPROVE for both Phase 4 SKILLs — the `marketing` orchestrator (mf-4-1) and the `marketing-framework` shared runner (mf-4-2) — with zero Critical/High/Medium findings and four Low findings (L1-L4, grammar-hardening and refusal-contract polish). The human chose `code: fix all`, escalating remediation to cover every Low finding even though the verdict itself was clean. Review-fix (session-015, commits `bda1f563` and `b1b92b47`) landed all four code fixes plus both approved template-catalogue recommendations (T1, T2). This documentation session closes the task: it writes the human-ratified `A1 → Confirmed` disposition into spec.md's Assumption Validation Log, confirms the standing mf-2-review L1 coordination note stays closed, records Phase 4's non-binding A5 evidence for Phase 8, and advances the spec's phase boundary. Phase 4 is now clean and closed; Phase 5 (Living-document routes) is unblocked.

### Review Findings

**Critical: 0, High: 0, Medium: 0, Low: 4 (all fixed in review-fix, session-015)**

| Finding | Severity | Disposition |
|---|---|---|
| L1 — orchestrator completeness model omitted the numeric-suffix "latest version" sort the runner states | Low | Fixed — `.frameworks/marketing/routes/marketing/SKILL.md` now pins "compared numerically on `{n}`, not lexicographically, so `-v10` correctly outranks `-v9`", mirroring the runner's re-entry Element 1 and stating explicitly that the two SKILLs pin one sort rule, not two. |
| L2 — no instance-id vocabulary constraint stated in either SKILL | Low | Fixed — the runner's argument contract (Context Loading step 7) now states "lowercase kebab-case, contains no embedded `--`, and does not match the `-v{n}` version-suffix shape"; the orchestrator's completeness-model paragraph references the same vocabulary as what "the runner's argument contract pins." |
| L3 — unknown-framework refusal (runner step 6) lacked the "no session artefact was written" closing the six numbered branches carry | Low | Fixed — runner step 6 now ends "then stop; no session artefact was written," with an added sentence noting the stop carries the same refusal contract as the six numbered branches, resolving here because the branch can't be evaluated before the registry entry is read. |
| L4 — runner cited `.context/marketing/frameworks/conversion-hub.md` as "the live" file, absent pre-`init` | Low | Fixed — rephrased to "verified against the `conversion-hub` definition's Consumes section," removing the absolute-path citation. |

No new findings surfaced in this documentation step; findings are carried from `handoffs/review-result-1.md` and their fixed status is spot-verified directly against the current `.frameworks/marketing/routes/marketing/SKILL.md` and `.../marketing-framework/SKILL.md` file contents (all four phrasings above are present verbatim in the landed files).

### Human Decisions

Recorded in `handoffs/human-decision-result-1.md` (live dialogue, 2026-07-21):

- **Decision 1 (code):** `REQUEST_CHANGES — fix all (L1, L2, L3, L4)`. Human verbatim: `code: fix all`. Per the base template's semantics this means every severity including Low; since there were no C/H/M findings, review-fix scope was exactly the four Low findings, with L1+L2 as one shared-grammar wave across both SKILLs.
- **Decision 2 (lessons):** `lessons: approve`. Human verbatim: `lessons: approve`. The review made no lesson recommendations (no new lessons, no weight adjustments, no rewrites/deprecations/merges); nothing routed to review-fix from this decision.
- **Decision 3 (templates):** `templates: approve`. Human verbatim: `templates: approve`. T1 (bracketed, not bare, grammar parity-grep in the evaluator template) and T2 (authoring warning against "switch framework" prose colliding with the zero-branching audit) both applied as written.
- **A1 ratification:** `A1 → Confirmed`. Human verbatim: `confirm`, given in explicit reply to the orchestrator's ratification request quoting Appendix C's disposition recommendation and evidence summary verbatim — an explicit ratification, not an inference from the Decision 1 verdict. No override; no rationale required.
- **Standing-note confirmation:** the human was shown, and did not contest, the review's disposition of the standing mf-2-review L1 coordination note (`conversion-hub` no-hard-gate): **CLOSED** against the runner's per-entry gate-posture prose, not re-carried into Phase 5.

### Remediation Applied

Full remediation detail is recorded in session-015 (type: review-fix) and `handoffs/review-fix-result-1.md`; summarised here for the closing record:

- **Code (commit `bda1f563`):** L1+L2 shared-grammar wave across `.frameworks/marketing/routes/marketing/SKILL.md` and `.../marketing-framework/SKILL.md`; L3+L4 runner-only fixes. All four landed on the two Phase 4 SKILLs only — no edit touched the init SKILL File blocks, the definition files under `templates/frameworks/`, or spec.md's Data Models (the escalation surfaces the Phase 4 remediation notes flagged).
- **Templates (commit `b1b92b47`):** T1 added a durable "Optional-Segment Filename-Grammar Parity Greps (Bracketed, Not Bare)" subsection to `templates/evaluator/prompt-markdown-only.md` and swapped the bare grep in `tasks/mf-4-1/evaluator/prompt.md` and `tasks/mf-4-2/evaluator/prompt.md` to the bracketed form. T2 added a one-line authoring warning to `templates/generator/session-skill.md` and `templates/generator/skill-implementation.md` steering authors to "move/change" vocabulary away from "switch framework" collision text.
- **Lessons:** none applied — no lesson recommendations existed to apply.
- **Verification:** the review's independent grep suite was re-run at wave close (six zero-branching greps, gate-sentence counts, Appendix A parity greps, anti-greps, portability sweep, and the now-passing bracketed-grammar greps) — all passed. Full output is in `handoffs/review-fix-result-1.md`.

### A1 Ratification (Phase 4's Named Review Trigger)

**Row A1 edit in spec.md's Assumption Validation Log:**

| Field | Value |
|---|---|
| Current Status | **Confirmed** |
| Validated When | Phase 4 review (mf-4-review), 2026-07-21 |
| Validation Method | Two-surface grammar walk (orchestrator completeness model vs. runner argument contract/globs/filename) plus four seam tests (hyphen-carrying instance ids, singular/repeatable glob isolation, version-suffix ordering, case/separator), Appendix C |
| Outcome | The `--` grammar parses byte-identically across both surfaces and all four seam tests resolve cleanly; the one recorded awkwardness (the completeness display's unsupplied "pending" roster) is attributed to A5's pull-based source layer, not A1's grammar, and the L1/L2 shared-grammar hardening landed in review-fix is confirmation-hardening, not a counterexample |

**Ratification status:** A1 → **Confirmed**, ratified by explicit human reply (`confirm`) to the orchestrator's ratification request, quoting Appendix C's recommendation and evidence verbatim. Verified via `git diff -- .context/praxis/specs/marketing-framework/spec.md` showing the row edit (non-empty diff).

### A5 Evidence (Non-Closing — Carries to Phase 8)

Phase 4 recorded non-binding evidence for A5 ("pull-based temporal awareness suffices until v2"): the orchestrator's completeness model confirms pull-based awareness cannot enumerate undeclared forward intentions — it reports artefacted instances via glob and presents each repeatable framework as "open for further instances," rather than surfacing a "pending" roster the spec's illustrative display presumed. This is the same evidence the mf-4-1 deviation record captured (session-013 / tasks/index.yaml mf-4-1 deviation entry). No A5 disposition is recommended or written here — **A5 remains Pending**, and its sufficiency is Phase 8's behavioural-validation call, not Phase 4's.

### Standing mf-2-review L1 Coordination Note — Closure Confirmed

The standing mf-2-review L1 note (`conversion-hub.md` declares no hard-gate Consumes entry, carried through Phase 3 per the coordination-note register) is **CLOSED** as of this Phase 4 review, verified against the runner's per-entry gate-posture prose (the worked example at `.../marketing-framework/SKILL.md` line 51 distinguishing `conversion-hub`'s both-soft posture from `channel-plan`'s hard-gated `foundation-section: Audience`). The human confirmed this disposition and did not contest it. **Not re-carried into Phase 5.**

### Coordination Notes

Zero open `COORDINATION-NOTE (open)` markers were swept by the Phase 4 review (all sweep hits were template/prompt/mechanism-description prose, not live open notes; the mf-3-1 measurement.md note was already closed as M1 in Phase 3). There is nothing to re-carry into Phase 5's log/review route authors beyond the closed L1 disposition recorded above.

### Deferrals

- **A5** stays Pending; its Phase 4 evidence (glob-derived enumeration cannot surface undeclared forward intentions) carries forward as non-binding context for Phase 8 behavioural validation.
- **Section 3 template recommendations** (Rec 1: fix the evaluator template's grammar parity-grep to use the bracketed form — already applied as T1 above; Rec 2: warn generators about "switch framework" prose colliding with the zero-branching audit — already applied as T2 above) are fully resolved, not deferred.

### Follow-On Tasks Suggested

None beyond the routine phase advance. `mf-5-1` (log route SKILL) is next; Phase 5's living-document routes inherit the now-pinned `--` grammar and instance-id vocabulary (L1/L2), and the closed L1 coordination-note disposition.

### Lessons Applied

None. The review-fix step applied no lessons (`lessons_applied: []` in progress/index.yaml session-015 entry); the human's `lessons: approve` decision found no recommendations to apply.

### Validation

This is a markdown/YAML-only phase with no product runtime surface (`validations: []` for mf-4-review). The review-fix wave's independent grep suite (Appendix A schema-parity greps, zero-branching greps, gate-sentence counts, anti-greps, portability sweep) all passed at wave close, per `handoffs/review-fix-result-1.md`. This documentation step performed no new mechanical validation beyond the spot-verification quoted in Review Findings above (the four L1-L4 phrasings confirmed present verbatim in the landed SKILL files) and confirming the spec.md AVL edit produced a non-empty `git diff`.

No re-review is recommended: the review-fix wave's own re-run grep suite already re-verified the remediation before this documentation step ran, and all four findings were Low severity with narrow, single-surface-pair fixes.

---

**Session Complete.** Phase 4 review closed with APPROVE verdict, all four Low findings remediated, A1 ratified as Confirmed in spec.md, and the standing mf-2-review L1 note confirmed closed. Phase 5 (Living-document routes) is unblocked. Next task: mf-5-1.
