# Review Fix — Phase 8 (ffr-8-review)

Remediate the approved findings from the Phase 8 review. This adapts
`.context/praxis/templates/review/review-fix.md` — follow that template's flow. One adaptation
applies to this phase, per the known review-fix scoping-drift compensation:

**Scope is already decided — do NOT re-ask the human.** The template's Step 1/Step 2 (present
findings, get scoping) assume this step owns scoping. For this pipeline the `human-decision` step
already recorded the scope. Read the human-decision handoff (`handoffs/human-decision-result.md`)
passed to you at dispatch and treat its recorded verdicts as the work scope: which Section 1
findings to fix (and at which severities — "fix all" includes Low), which Section 2 lesson
recommendations to apply, which Section 3 template recommendations to apply. Then proceed directly
to the template's complexity assessment (Step 3) and execution (Step 4).

Read the review report at
`.context/praxis/specs/frontend-flow-restructure/reviews/phase-8-review.md` for the finding
detail (IDs, severities, affected files, Appendix A verdicts).

## Phase-8-specific remediation notes

- **Read-path parity fixes are a likely core.** If Appendix A surfaced a mismatch between
  library's read glob and design's altitude write path, the fix is to correct the read glob in
  `library/SKILL.md` so it mirrors design's write path (`pages|sections|elements
  /{instance}/design/{pin-id}/`) — the pins `design` writes must be discoverable by `library`.
  Repoint the glob; do not add a second read path alongside the flat one.
- **Schema-block preservation fixes.** If Appendix A found a diff hunk landed on Element 3's
  eight-key block (a parity-source drift), restore the drifted key definition(s) to byte-match the
  canonical `pin-meta.yaml` / `design/SKILL.md` Element 4 / specs' Data Models — the block must
  stay byte-symmetric across all six sources. Only the read-LOCATION sentence is a permitted
  Element 3 edit; anything else in Element 3 is reverted to its pre-ffr-8-1 form.
- **Markdown-only, no-frontmatter envelope.** Both Phase 8 deliverables are markdown SKILL edits
  with no frontmatter override. Any fix must stay within that envelope — do not change frontmatter,
  do not touch source code or scripts, and do not fold the out-of-scope `routes.md` init-entry fix
  into this phase (it stays a Phase-9 coordination note). If a finding genuinely requires editing
  `routes.md` or a sibling route, that is a scope escalation — flag it for a human decision (task
  creation) rather than absorbing it inline.
- **Coordination-note / AVL fixes.** If a closure was paraphrased or mis-tagged (the `[ffr-6-1]`
  closure), restore the origin description and origin tag faithfully (Carry-Forward Integrity
  Check), and confirm `rg` of the named file surfaces the described state. If AVL A5 was
  overclaimed or left un-dispositioned, correct the row to grounded evidence.
- **Validation after fixes.** Fixes here are markdown-only, so the closure gate is a re-run of the
  Appendix A sub-audits the fix touched (read-path parity grep, schema-block `git diff`, the
  sitemap keying / stale-ref greps, the coordination-note Carry-Forward Integrity Check). There is
  no source suite to re-run — no fix in this phase should touch real code; if one did (it should
  not — escalate instead), re-run the fuller gate set per the template's post-closure-audit clause
  and record which gates ran.

Apply approved lesson-index and template-catalogue changes inline regardless of the code-fix
decision (metadata edits). If a new lesson was approved (e.g., the parity-source-preservation-
during-a-non-migration-edit shape), write its detail file and append the index entry with an
incremented `total_lessons`. If a `praxis-route-update.md` selection-guidance update was approved
(the no-frontmatter-override branch), apply it.

Do NOT run `git commit` — the orchestrator owns commits. Record what was fixed, deferred, and
applied per the template's Output Format, and recommend a re-review if remediation was non-trivial.
