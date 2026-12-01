# Review Fix Result — mf-review-full (Full-spec closure pass, Phase 999)

**Path**: inline execution. Two edits, exactly the human-decision scope, nil functional impact. No task creation, no sub-phase, no escalation.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — `init-subject` frontmatter drift | Low | Fixed | Added `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet` to `.frameworks/marketing/routes/init-subject/SKILL.md` frontmatter. `effort` deliberately NOT added (reserved for opus/max routes); `name`/`description` untouched. Now matches sibling `new-cycle` (also `<subject-id>`-only, sonnet, no effort). |

## Deferred Findings

None. The human-decision record accepted all closure verdicts (Appendices A–E) as-is; A3/A4 are Pending-by-design first-cycle reality tests, explicitly not a gap and not a REQUEST_CHANGES trigger — so nothing was deferred, skipped, or left open.

## Lesson Changes Applied

- `.context/praxis/lessons/out-of-scope-validation.md` — weight reconciliation `## Weight: 4 (core)` → `## Weight: 5 (core)`, matching the canonical `lessons/index.yaml` anchor (`weight: 5`, unchanged). Detail file and index now agree. No new lessons, no merges, no deprecations, no summary rewrites.

## Template Catalogue Changes Applied

- None. Decision 3 = APPROVE with no template edits. Both mf-8-review-routed notes (`ls`→`eza` mtime; "Read spec.md before first AVL Edit") are dispositioned no-change — already covered by `prompt-markdown-only.md` (`stat --format='%y %n'`) and `documentation/standard.md` (`git diff -- spec.md` post-audit) respectively. The three Section-3 recommendations are recorded as future-work suggestions, not blockers.
- Composition diagram sync: reviewed, no changes needed — no template file was added, renamed, removed, or materially changed, so `templates/composition-diagram.md` is untouched.

## Closure-Time Boundaries (Phase 999)

- **Boundary 1** — Phase 8 behavioural evidence untouched. No AVL row edited, no `validation-evidence.md` change; A3/A4 remain Pending by design.
- **Boundary 2** — No subject deliverable manufactured. Both edits are framework/lessons metadata.
- **Boundary 3** — No architectural/v2 concern triggered; nothing escalated. A2 content-system-quartet merge and A7 soft-gate structural gap remain named first-cycle watch-items for the closure disposition (mf-final's job), not fixed here.

## Validation

No mechanical gate (`validations: []` — no runtime source changed). Verification = re-grep of each corrected surface against its canonical source:

- init-subject frontmatter: three fields present, parity with `new-cycle`, `effort` correctly absent, `name`/`description` unchanged — PASS.
- Lesson weight: detail file now `## Weight: 5 (core)`, index entry `weight: 5` — detail and index agree — PASS.
- Index anchor untouched (`lessons/index.yaml:85` still `weight: 5`) — PASS.
- Scope containment: only the two named files changed (plus task-folder bookkeeping) — no schema, runner, AC, template, or index edit — PASS.

## Files Changed

- `.frameworks/marketing/routes/init-subject/SKILL.md` (frontmatter, lines 4-6)
- `.context/praxis/lessons/out-of-scope-validation.md` (line 3)
- `.context/praxis/specs/marketing-framework/progress/session-033.md` (new progress record)
- `.context/praxis/specs/marketing-framework/progress/index.yaml` (registered session 33; `total_sessions`/`last_session` → 33)

## Recommendation

Recommend a re-review to confirm remediation (both surfaces now match their canonical sources). No commit run here — the orchestrator commits after the documentation step. Next task: `mf-final` (advance spec to `completed.yaml`, archive folder, write `## Closure Disposition`).
