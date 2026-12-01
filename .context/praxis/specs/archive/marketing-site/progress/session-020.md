## Session 20 - 2026-10-01T12:30:00Z REVIEW SESSION

### Task: ms-5-review - Phase 5 review - legal / policy layer
**Status**: passed
**Review Type**: phase-review
**Phase**: 5

### Summary

Phase 5 review passed with reviewer verdict APPROVE and zero Critical/High/Medium findings. The human elected REQUEST_CHANGES to fix all two Low findings. The review-fix step completed both L1 and L2 corrections, applied Template Recommendation 1 to the template catalogue, and validated the voice gate green (52/52 tests). Phase 5 is now clean and the spec advances to Phase 6.

### Review Findings

The review produced the following findings:

**L1** — AVL A5 `Validated When` cell read "Phase 5 (ms-5-1)" while the row remains intentionally `Pending` (runtime validation deferred to Phase 7). This was a low-severity misreadability risk (partial-evidence marker looked like completion marker). Fixed by reword to `Phase 5 (ms-5-1): intent authored; runtime validation Phase 7`. Row status unchanged (`Pending (follow-up spec)`).

**L2** — The analytics-posture ↔ live-PostHog-config forward dependency was carried as prose + AVL A5 only, not as a greppable `COORDINATION-NOTE (open)` token. This was a low-severity durability risk for Phase 7's `rg` sweep. Fixed by appending a greppable `COORDINATION-NOTE (open)` token to the A5 `Outcome` cell, anchored alongside A5 and naming ms-7-1 explicitly.

**Appendix A verdict**: MET — The Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity + contact, the cookieless statement is present, and the kit download license reads MIT (kept distinct from the GPL plugin). All seven research checklist items present in prose; external-URL zero-sweep clean; em-dash sweep clean; BANNED_TERM_ALLOWLIST unchanged (6 pre-existing Tailwind-utility entries only).

### Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES — fix all. The human elected to remediate both Low findings despite the reviewer's APPROVE verdict. Human legal-review of the five flagged legal items: **accepted-as-adequate at this gate** for voice/presence/scope purposes. Standing pre-publish caveats carried forward:

1. MIT download-license scope — accepted.
2. MIT/GPL distinction — accepted.
3. No-warranty / limitation-of-liability clause wording — accepted.
4. Impressum identity — **placeholder** (`contact@sek.example.invalid`); accepted as a deliberate placeholder. Must be filled with real registered legal name + postal address before the site goes live. Launch-gating coordination note, not a Phase-5 code fix.
5. EU-region analytics posture + retention figures — accepted as authored intent; to be confirmed against live PostHog config in Phase 7 (ms-7-1), tracked by AVL A5 and L2's coordination token.

**Decision 2 — Lessons**: Approved. No new lessons, no weight adjustments, no rewrites/deprecations/merges. Reviewer assessment confirmed.

**Decision 3 — Template Catalogue**: Approved — apply Recommendation 1. Add zsh array-subscript caveat to `templates/review/phase-review.md` § Search-Tool Discipline and `templates/generator/general.md` enumerate-then-reconcile step 4. Caveat: `rg -oi "$stem[a-z-]*"` parses `$stem[a-z-]` as a zsh array subscript (`(eval): bad math expression`) — brace-delimit as `${stem}[a-z-]*`. Sibling to the existing `${=ROOTS}` word-split note.

### Remediation Applied

The review-fix step applied all three decisions:

**L1 fix** (`.context/praxis/specs/marketing-site/spec.md`, line 103): One-cell edit in AVL A5 `Validated When` cell. Previous text "Phase 5 (ms-5-1)" reworded to "Phase 5 (ms-5-1): intent authored; runtime validation Phase 7" — a partial-evidence marker. Row `Current Status` remains `Pending (follow-follow spec)` and no other cell changed.

**L2 fix** (`.context/praxis/specs/marketing-site/spec.md`, line 103): Appended greppable `COORDINATION-NOTE (open)` token to A5 `Outcome` cell, anchored alongside A5 (the designated load-bearing anchor). Verified greppable with `rg "COORDINATION-NOTE \(open\)"`. Phase 7 review's `rg` sweep will independently surface it. Token names ms-7-1 explicitly so the forward dependency is discoverable from either direction.

**L2 anchor decision**: The human decision allowed anchoring "alongside AVL A5 and/or in the ms-7-1 task context." ms-7-1 has no scaffolded folder yet (`tasks/index.yaml` entry has `folder:` empty), so no ms-7-1 context file to anchor into. The A5 anchor is both the designated load-bearing anchor and the greppable surface Phase 7 will sweep — sufficient on its own.

**Template Recommendation 1 applied**:
- `.context/praxis/templates/review/phase-review.md` § Search-Tool Discipline: New bullet inserted directly after the `${=ROOTS}` word-split bullet (line 74), with a marketing-site Phase 5 (ms-5-1) reference.
- `.context/praxis/templates/generator/general.md`: Appended to the enumerate-then-reconcile step 4 ("Sweep the changed values by stable substring…", line 279). No literal `rg -oi` code block existed in that section, so the caveat was woven into the existing sweep prose with the brace-delimited correction and a cross-reference to the `${=ROOTS}` note.
- Composition diagram sync: Reviewed, no changes needed. No template file was added, renamed, removed, or had its purpose/applicability changed — only an in-place caveat bullet was added to two existing templates. `composition-diagram.md` catalogues template existence/selection, which is unaffected.

### Validation

Voice gate (`marketing-test` = `cd marketing-site && npm run test`): PASS — 2 test files, 52/52 tests, exit 0. All edits touched only `.md` files under `.context/praxis/` (`spec.md` + two template files); nothing under `marketing-site/src`, no interaction surface changed. No browser re-test needed (no interaction surface introduced).

### Lessons Applied

- `enumerate-then-reconcile-for-completeness-contracts` (w3): Prescribed and self-reported by the reviewer. The ms-5-1 generator reproduced the per-stem sweep and re-ran all gates; the zsh array-subscript caveat is now documented in templates for future use.
- `test-failures-never-out-of-scope` (w5): Prescribed and self-reported by the reviewer. Both gates (smoke + voice) run without incident as part of every task's validation; nothing was left outstanding.
- `handoff-runtime-read` (w5): Applied implicitly; corroborated by the byte-preserved Footer top row (AVL-verified static-subset contract).

### Coordination Notes

**Closed carries**:
- ms-4-1 carry-forward note (kit does NOT auto-pull the plugin as a theme dependency; manual wp.org download): Phase 5 legal copy kept distinct (MIT download vs separately-distributed GPL plugin). No contradiction with ms-4-1 carry-forward; primarily owned by Phase 6 (kit READMEs).

**New open carries**:
- **Impressum identity placeholder** (OPEN): The `/terms` page carries a UK-based descriptor and placeholder contact email (`contact@sek.example.invalid`) in place of the maker's registered name + postal address required by UK Electronic Commerce Regulations 2002. Human legal review accepted this as a deliberate placeholder with the standing caveat: **must be filled with real registered legal name + postal address before the site goes live**. This is a launch-gating coordination note, not a Phase-5 code fix. Record for pre-launch checklist.
- **PostHog cookieless config runtime validation** (OPEN): The Privacy Notice describes the intended cookieless posture, but Phase 5 did not wire or validate the runtime PostHog config (that is Phase 7 / ms-7-1). Tracked by AVL A5 (`Pending (follow-up spec)`) and L2's greppable `COORDINATION-NOTE (open)` token. Phase 7 review will sweep for the token and confirm validation occurs.

### Assumption Validation Log (AVL) Notes

The spec's AVL was not closed or reworded during Phase 5's review cycle. The review's L1 finding flagged a minor `Validated When` cell wording issue (not closure-level). The human legal review accepted the five flagged items as adequate for voice/presence/scope; the impressum identity placeholder and PostHog runtime validation are carried forward as open coordination notes (see above), not as closed assumptions.

**A5 status unchanged**: `Pending (follow-up spec)`. The Phase 5 Privacy Notice describes the intended cookieless posture but does not validate the runtime PostHog config (Phase 7 target). The L1 wording fix clarifies that the intent was authored in Phase 5; runtime validation remains Phase 7's responsibility.

### Next Action

Phase 5 is complete. The spec advances to Phase 6. The first eligible Phase-6 task is **ms-6-1** (depends on ms-3-2, which is passed). Two open coordination notes are recorded and ready for Phase 6 (kit README / download button context) and Phase 7 (PostHog runtime validation) to consume.
