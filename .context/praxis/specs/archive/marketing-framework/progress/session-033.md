## Session 33 - 2026-07-23T00:00:00Z

### Task: mf-review-full - marketing-framework: Full-spec review-fix (closure pass, Phase 999)

**Status**: passed
**Type**: review-fix
**Complexity**: < 15 min

### Scope honoured (from human-decision-result-1)

The human-decision handoff recorded a complete, exhaustive two-item edit list. Both applied verbatim; no scope expansion.

- **Decision 1: REQUEST_CHANGES (scope: L1 only)** — one code fix: `init-subject/SKILL.md` frontmatter drift. It was the only argument-taking, user-invocable marketing route missing `argument-hint`, `user-invocable`, and `model` (it patterned on its minimal-frontmatter Phase-1 sibling `init`, which is subject-agnostic and correct-by-donor-convention). Added the three fields. Did NOT add `effort` (reserved for opus/max routes); did NOT touch `name`/`description`.
- **Decision 2: Lessons — APPROVE.** Reconciled the `out-of-scope-validation` detail-file weight drift (detail said `4`, index anchor says `5`). Changed `## Weight: 4 (core)` → `## Weight: 5 (core)` in the detail file. Did NOT touch `lessons/index.yaml` (its `weight: 5` is the canonical anchor, already correct).
- **Decision 3: Template catalogue — APPROVE, no edits.** Both mf-8-review-routed notes dispositioned no-change (already covered by `prompt-markdown-only.md` stat mtime guidance and `documentation/standard.md` git-diff post-audit). The three Section-3 recommendations recorded as future-work suggestions, not blockers. No `templates/` file touched, so no `composition-diagram.md` sync required.

### Closure-time boundaries respected

- **Boundary 1 (Phase 8 behavioural evidence is load-bearing history):** untouched. No AVL row edited, no `validation-evidence.md` change, A3/A4 left Pending by design.
- **Boundary 2 (no manufactured subject deliverables):** none created; both edits are framework/lessons metadata.
- **Boundary 3 (architectural/v2 concerns escalate):** none triggered. The two edits are pure prose/metadata; no finding pressured a deferred surface. A2 content-system-quartet merge and A7 soft-gate structural gap remain named first-cycle watch-items for the closure disposition (mf-final), not fixed here.

### Files changed

- `.frameworks/marketing/routes/init-subject/SKILL.md` — frontmatter: added `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` (lines 4-6).
- `.context/praxis/lessons/out-of-scope-validation.md` — line 3: `## Weight: 4 (core)` → `## Weight: 5 (core)`.

No schema surface, no runner body, no Acceptance Criterion, no template, no lessons index, no AVL row, no other SKILL file was touched.

### Validations

No mechanical gate (`validations: []`, per the mf convention — no runtime source changed). Verification is a re-grep of each corrected surface against its canonical source:

- **init-subject frontmatter parity**: the three added fields now match sibling `new-cycle` (also `<subject-id>`-only, `model: sonnet`, no `effort`). `sed -n '1,6p'` confirms `argument-hint: <subject-id>` / `user-invocable: true` / `model: sonnet` present; `name`/`description` unchanged; `effort` correctly absent. PASS.
- **Lesson weight reconciliation**: `rg 'Weight:' out-of-scope-validation.md` returns `## Weight: 5 (core)`; `lessons/index.yaml` entry `out-of-scope-validation` carries `weight: 5`. Detail and index now agree. PASS.
- **Index anchor untouched**: `lessons/index.yaml:85` still `weight: 5` (not edited). PASS.
- **Scope containment**: only the two named files changed (plus task-folder bookkeeping — handoffs, this progress record, progress index). No schema, runner, AC, template, or index file in the diff. PASS.

### Escalations / follow-on

None. Both edits are pure consistency/metadata reconciliations with nil functional impact. A re-review is recommended only to confirm the two surfaces now match their canonical sources; no BLOCK condition and no deferred-surface pressure arose.

### Lessons Applied

Task `lessons` array carries no review-fix-step prescriptions; none applied. Decision 2's lesson edit (weight reconciliation) is the fix content itself, not a lesson consumed during execution.

### Next action

Route to `mf-final`: advance the spec from `active.yaml` to `completed.yaml`, archive the folder, and write the `## Closure Disposition` section (Appendix E source text — A1/A2/A5/A6/A7 dispositions, A3/A4 deferred-by-design, A2 content-system-quartet + A7 soft-gate as named first-cycle watch-items).

---
