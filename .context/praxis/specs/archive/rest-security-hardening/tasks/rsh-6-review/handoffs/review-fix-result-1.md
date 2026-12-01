# Review-Fix Result — rsh-6-review: Phase 6 (full-surface hardening)

Scope executed per the recorded human decision (`handoffs/human-decision-result-1.md`): apply L1 + L2 documentation-accuracy corrections and Template Rec 1 + Rec 2 inline. Decision 2 (Lessons) = APPROVE with nothing to apply — no lesson-index edits made. No production code touched (A5 intact). Not committed — orchestrator commits after the documentation step.

## Decision 1 — Code Findings (both applied)

### L1 — activation-hook undercount corrected

`tasks/rsh-6-1/handoffs/generator-result-1.md:32` said "only two `register_activation_hook` calls exist (`UsageTable::install`, `GlobalSectionsTable::install`)". Corrected to acknowledge the third: `PreviewController::onActivation` at `site/web/app/plugins/section-editor-kit/section-editor-kit.php:103`, noting it registers a preview rewrite rule + `ClipboardTable::install()`, is security-irrelevant to the global-sections REST surface, and that all three are dispositioned as no-op for this contract. The zero-programmatic-caller conclusion is unaffected.

### L2 — "52-row reconciliation table" mislabel corrected

The actual disposition table in `generator-result-1.md` § Step 1 has 21 rows (lines 37–57), within the human's ~19–21 band. Corrected "52" → "21" at the three prose occurrences in `tasks/rsh-6-1/handoffs/documentation-result-1.md`:
- Line 5 (Summary): "(52-row reconciliation table)" → "(21-row reconciliation table)"
- Line 30 (Key Findings): "**Reconciliation table**: 52 rows" → "**Reconciliation table**: 21 rows"
- Line 83 (Lessons Applied audit trail): "52-row reconciliation table" → "21-row reconciliation table"

Left untouched, per the decision: the proposed commit-message block inside `documentation-result-1.md` (lines ~97–107). The already-committed rsh-6-1 commit message is historical record; git history is not rewritten, so that in-doc copy is preserved verbatim to match the commit.

## Decision 2 — Lessons: APPROVE (no edits)

Section 2 recommended no new lessons (standout behaviour already covered by `handoff-runtime-read` ∩ `spec-assumption-verification`; no weight changes possible, `handoff-runtime-read` at ceiling 5; no deprecations/merges). Nothing to apply — `lessons/index.yaml` unchanged.

## Decision 3 — Template Catalogue (both applied inline)

### Rec 1 (high) — don't hard-code an expected coordination-note state

- `templates/review/phase-review.md`: added a bolded directive inside the Context-Loading § step 9 (Open coordination-note sweep), after the flip-the-token checklist item — "Never hard-code an expected note *state* in a scaffold (mandatory for scaffold authors)". It bans asserting `(open)`/`(closed)` as a pass/fail check and prescribes the state-robust phrasing "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token, then assess the disposition," with the rsh-6-1 / commit `61478561` origin.
- `templates/generator/general.md`: added a companion bolded directive in the "Predecessor Handoff Runtime Read" § (the assumption-baseline guidance), immediately after the "Static-context line numbers are approximate" paragraph — "A carried residual's coordination-note *state* is approximate too." It tells the generator to treat a prompt-asserted note state as advisory (like a line number), verify actual disposition against live source, emit the token in the state live source supports, and document any correction, citing rsh-6-1.

### Rec 2 (medium) — TinyMCE Code→Visual resync gotcha

`.context/praxis/config/commands.json`: added `browser-testing.wysiwyg-code-visual-resync`. It states that after typing into a TinyMCE field's raw "Code" mode via agent-browser you MUST switch back to "Visual" (forcing `switchEditors.go()`) before submitting the outer form, or `tinymce.triggerSave()` silently overwrites the typed raw HTML with the stale iframe content on save; notes the rsh-6-1 + rsh-2-2 recurrence; carries the `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` strict-mode-match scoping tip; and names the write-the-hidden-`sek_data`-field-directly alternative. JSON re-validated with `python3 -m json.tool` equivalent — parses cleanly.

## Composition diagram

No template file was added, renamed, or removed — only in-place edits to existing `phase-review.md` and `general.md`. `templates/composition-diagram.md` needs no update.

## Validation

No `make test` run. Every edit is documentation/template/config-metadata (two rsh-6-1 handoff `.md` evidence files, two template `.md` files, one agent-facing `commands.json`); zero production `.php`/`.ts`/`.tsx`/`.js` and zero test files were touched, and none of the edited files are under the PHPUnit or Vitest surface, so both suites' outcomes are deterministically unchanged from the phase-boundary green baseline the generator + evaluator + reviewer all independently confirmed (free 665/3296/1-skipped; premium 313/1647). This mirrors the reviewer's own recorded rationale for not re-running Docker on a pure-documentation deliverable. No bundle rebuild applies (no `src/` change). A5 remains intact.

## Re-review recommendation

Re-review NOT required. None of the four edits touched the load-bearing grep / checklist / role-matrix evidence or escalated a hardening finding — they are documentation-accuracy count corrections (L1, L2) plus two approved catalogue-metadata additions (Rec 1, Rec 2). The security conclusion is unchanged, the ship gate stays clean, and the original review's APPROVE recommendation stands on the corrected artefacts. Next pending task after the orchestrator commits: `rsh-review-full` (Phase 999 full-spec review), which inherits this phase's evidence.

## Files changed

- `.context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/generator-result-1.md` — L1 activation-hook count correction (line 32)
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-6-1/handoffs/documentation-result-1.md` — L2 "52-row" → "21-row" at lines 5, 30, 83
- `.context/praxis/templates/review/phase-review.md` — Rec 1 directive in the coordination-note sweep (step 9)
- `.context/praxis/templates/generator/general.md` — Rec 1 companion directive in "Predecessor Handoff Runtime Read"
- `.context/praxis/config/commands.json` — Rec 2 `browser-testing.wysiwyg-code-visual-resync` entry
