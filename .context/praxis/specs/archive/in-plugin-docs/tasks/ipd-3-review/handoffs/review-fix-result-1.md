# Review-Fix Result — ipd-3-review (Phase 3: Editor MetaBox help tab)

**Path taken:** Inline Execution (doc-only remediation; 0 plugin-source files touched, well under the 5-file inline threshold).
**Scope source:** `handoffs/human-decision-result-1.md` (settled — not re-asked). Decision 1 "fix all" (single Medium M1), Decision 2 APPROVE lessons no-change, Decision 3 APPROVE Template Recommendation 1.
**Progress session:** `.context/praxis/specs/in-plugin-docs/progress/session-009.md` (`type: review-fix`, registered as session 9 in `progress/index.yaml`).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `spec.md` AVL rows A5 and A3 narrated-but-never-landed | Medium | Fixed | Edited `spec.md` A5 (was `Pending | - | - | -`) and A3 (Phase-2-only) to append Phase 3 (ipd-3-1) partial evidence. Both stay **Pending**; no over-claim past positive-render (live+PHPUnit) + PHPUnit-only absent-branch evidence; A5 Outcome explicitly notes no live editor-feedback on acceptability yet, so not `Confirmed`. Landing verified via `git diff -- spec.md` (both row hunks present). |

## Deferred Findings

None. Phase 3 carried exactly one finding (M1) and the human directed "fix all".

## Lesson Changes Applied

None. Decision 2 was APPROVE with no concrete change (reviewer recommended none). `lessons/index.yaml` untouched; `total_lessons` unchanged. The AVL narrative-vs-file drift stays a candidate-to-note only — the targeted fix is the Decision 3 template change (the failure is template-shaped, not knowledge-shaped).

## Template Catalogue Changes Applied

- **`templates/documentation/deviation.md`** § Step 3a (Assumption Validation Log Audit) — added a mandatory **"Post-audit `git diff -- spec.md` verification"** paragraph: the `spec.md` Edit is part of the step's own file writes; before writing the handoff narrative the agent MUST run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the named row(s), and quote the changed row(s). Added the gate sentence: *"A disposition narrative claiming a row was updated MUST be accompanied by the corresponding `spec.md` diff; do not describe an AVL update you have not written to the file."* This was the real gap M1 exposed — deviation.md previously narrated dispositions with no landing check.
- **`templates/documentation/standard.md`** § Step 3a — this template **already carried** the `git diff` verification (added earlier by ftc-4-review M2). Per the human-decision "mirror … if it carries an equivalent AVL-audit step", strengthened the existing step to require quoting the changed row(s) and to run *before writing the handoff narrative*, and appended the identical gate sentence for exact parity with deviation.md; cross-referenced the ipd-3-review M1 / ipd-1-review M1 recurrences alongside the existing ftc-4-review M2 reference.
- **Composition diagram sync:** `templates/composition-diagram.md` updated — added an "As of the ipd-3-review review-fix update (Recommendation 1)" ledger entry under the Documentation Templates section recording that both templates' Step 3a now carry the mandatory post-audit `git diff` verification and the gate sentence, noting standard.md already had the diff-check (from ftc-4-review) and deviation.md gained the equivalent enforcement. (Material change to an existing template's contents → catalogue updated in the same pass per the base template's checklist.)

## Validation

- **Doc-only remediation** — no plugin source, TypeScript, or bundled asset touched, so the phase's Docker preflight / `make test` / voice-ban / dist gate was not re-run (the review confirmed `make test` green at HEAD; that state is unchanged). Runtime "green at HEAD" is not invalidated (post-closure-audit runtime-source clause does not apply — no `includes/` / `src/` file changed).
- `git diff --stat -- '**/dist'` → empty (exit 0). dist byte-identical.
- `spec.md` AVL edit verified landed via `git diff -- spec.md`: A5 and A3 hunks both present; both rows remain `Pending`.
- YAML parse: `progress/index.yaml` valid. `lessons/index.yaml` untouched.
- No `git commit` run — orchestrator owns commits (`agent-git-discipline`).

## Files Changed

- `.context/praxis/specs/in-plugin-docs/spec.md` (A5 + A3 AVL rows)
- `.context/praxis/templates/documentation/deviation.md` (Step 3a enforcement added)
- `.context/praxis/templates/documentation/standard.md` (Step 3a enforcement strengthened + gate sentence)
- `.context/praxis/templates/composition-diagram.md` (ledger sync)
- `.context/praxis/specs/in-plugin-docs/progress/session-009.md` (new; review-fix session)
- `.context/praxis/specs/in-plugin-docs/progress/index.yaml` (session 9 registered, counters bumped)

## Re-Review Recommendation

Not strictly warranted. The single remediation is a mechanical `spec.md` AVL edit whose landing was verified in-session by `git diff`, plus template/documentation enforcement edits; no runtime code changed and both rows stay `Pending` (no status flip to re-adjudicate). A downstream reviewer wanting to confirm need only re-read the A5/A3 rows in `spec.md`. Phase 3 is clear to close.
