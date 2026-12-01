# Review Fix: Phase 4 (content-hierarchy Route)

Reviewer verdict was **APPROVE**; the human-decision step recorded **Decision 1 = APPROVE (zero code findings)**, **Decision 2 = no lessons**, and **Decision 3 = approve both Section 3 template-catalogue recommendations**. This review-fix ran solely to apply the two approved template-catalogue changes inline. No Phase-4 deliverable file was touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| (none) | — | N/A | Decision 1 = APPROVE. Zero code findings at any severity. No edits to `content-hierarchy/SKILL.md` or `routes.md`. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| (none) | — | No code findings existed to defer. The four open coordination notes remain `(open)` for their owning phases (ffr-5-1 ×2, ffr-7-1 ×2) exactly as the review re-carried them — this review-fix resolved none of them and altered no coordination-note token. |

## Lesson Changes Applied

- None. Decision 2 recorded no lesson recommendations. `lessons/index.yaml` untouched.

## Template Catalogue Changes Applied

Both approved Section 3 recommendations were applied at template level. Neither was a change to the Phase-4 deliverable; both codify guidance the base templates did not previously carry (the literal `COORDINATION-NOTE (open):` sub-check and the empty-`context[]` customisation had lived only in ffr-4-1's *task-authored* prompts, not in the base templates — so the faithful application is to codify the corrected phrasing/variant at the template level for future task-authoring to inherit).

**Recommendation 1 — soften the coordination-note / forward-obligation phrasing (two surfaces):**
- `.context/praxis/templates/generator/skill-implementation.md` § Output Format: added item 5, a **forward-obligation (coordination-note) surfacing reminder** — the generator handoff surfaces forward obligations *narratively*, does NOT emit the literal `COORDINATION-NOTE (open):` marker (that is a documentation-step output per `documentation/standard.md`), and does NOT commit to a fixed obligation count; surfacing a well-reasoned additional obligation is not a shortfall.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` § Phase Q "Check for:" list: added a **forward-obligation surfacing** reading-guidance bullet — read any task-authored coordination-note sub-check as "verify narrative surfacing, not literal-marker presence or an exact count"; the literal marker is a documentation-step output; do not treat a hardcoded count ("the two obligations") as the contract. A task-authored sub-check that still hardcodes the marker/count is a process observation, not a deliverable finding.

**Recommendation 2 — promote the empty-`context[]` + live-read house convention to a named variant:**
- `.context/praxis/templates/generator/skill-implementation.md` § context-loading guidance (after "Static Context File Strategy"): added a named subsection **"Empty `context[]` + Live-Read Runtime List (Named Variant for Live-Drifting-Source SKILL Authoring)"** with the selection guidance "use this variant when the SKILL is authored against live-drifting framework sources that would go stale if snapshotted at dispatch time." It cross-references the content-template default (Content-Authoring Adaptation item 1) and `generator/general.md`'s runtime-read-list discipline to avoid duplication, and records the origin (three-instance recurrence: ffr-2-1, ffr-3-1, ffr-4-1; promoted by ffr-4-review Recommendation 2).

**Composition-diagram sync:** `.context/praxis/templates/composition-diagram.md` § `` ### `generator/skill-implementation.md` `` — appended an **ffr-4-review review-fix changelog note** to the subsection's running "As of the X review-fix update…" description, covering both the new named "Empty `context[]` + Live-Read Runtime List" variant (R2) and the forward-obligation surfacing reminder (R1), following that subsection's established changelog convention so the catalogue description stays accurate.
- No new template *file* was created, renamed, or removed, so no new `## Template Reference` entry and no new H3 subsection were added; the two edits are inline additions to existing templates. The `Template Reference` list and the per-category subsections remain in agreement (verified: every subsection still points to an existing file). This is the correct minimal sync per the base template's rules (which mandate composition-diagram updates for file additions/removals/renames or material applicability changes) combined with this subsection's own per-update-changelog convention.

## Validation

- Deliverables are markdown template edits only (`validations: []` class). No `type-check` / `lint` / `test` / `build` gate applies per `config/commands.json`; none was run (nothing to run). No runtime `src/` surface was touched, so the post-closure-audit gate-rerun rule does not apply.
- `git status` (working tree): the only source files modified are the three intended template files —
  `.context/praxis/templates/generator/skill-implementation.md`,
  `.context/praxis/templates/evaluator/prompt-markdown-only.md`,
  `.context/praxis/templates/composition-diagram.md`.
  (The `ffr-4-review/handoffs/index.yaml` modification and the untracked handoff `.md` files are pre-existing pipeline bookkeeping, not this step's edits.)

## Post-Fix Scope Re-Check

- **Phase-4 boundary intact.** The two Phase-4 deliverable files (`.frameworks/frontend/routes/content-hierarchy/SKILL.md` and `.frameworks/frontend/routes.md`) were **not** edited — confirmed absent from `git status`. The text-only + page-only boundary the review verified as cleanly held is unchanged, and no layout activity was introduced. No `routes.md` edit was made, so the "six routes" Status count is untouched (the re-grep instruction was conditional on a routes.md fix, which did not occur).
- **No coordination-note token flipped.** All four open notes remain `(open)` for their owning phases (ffr-5-1 ×2: wireframe catalogue entry + `priority-guide.md` footer; ffr-7-1 ×2: `init` `pages/` altitude scaffold + DRIFT-GUARD infra-mirror parity). None was resolved by this step.
- **No AVL row touched.** Phase 4 closes no Assumption Validation Log row; the AVL was not edited. The documentation step's "no row closes this phase" disposition (A3 Pending/Phase 5, A5 Pending/Phase 8, A1/A2/A4/A6 Confirmed) remains intact.

## Notes for the Documentation Step

- This pipeline carries a dedicated `documentation` step after review-fix; the **progress session** (type `review-fix`) is left for it to record per the project's two-step Write-then-register-in-`index.yaml` pattern — this step did not write a progress session to avoid index double-writes.
- The commit is the orchestrator's to make; no `git` staging/commit was run here.
- ffr-4-1 stays `passed`; Phase 4 remains APPROVED. Phase 5 (`ffr-5-1`) may proceed and owns the two deferred `routes.md` / `priority-guide.md` rewords.
