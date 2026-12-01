# Human Decision Result — lpl-1-review (iteration 1)

Recorded in the main conversation thread by the orchestrator. Review report:
`.context/praxis/specs/live-preview-lifecycle/reviews/phase-1-review.md`

## Decision 1: Code Findings

**Verdict: APPROVE** — "no changes needed" (human's words).

- No Critical, High, or Medium findings existed.
- L1 (byte-identical checkpoint screenshots) and L2 (`main` post-type slug inaccuracy in brief/research)
  are accepted as-is; no code remediation dispatched. L2's root cause is addressed via the approved
  lesson refinement below.
- No task is marked `failed`.

## Decision 2: Lessons

**L-1: Approve** — Refine `config-enablement` (weight unchanged at 1). Add the clause: the cited
enablement coordinate must resolve to the actual runtime handle the verification step will drive
(a registered post-type slug, an existing post id, a reachable URL) — not merely an internal
config-registry key or a config file applied indirectly via fallback. Evidence: lpl-1-1
`evaluator-result-1.md` tool_friction #1 (`post_type=main` 404 detour) + `ConfigLoader.php:80-93`.

## Decision 3: Template Catalogue

**T-1: Approve** — `templates/evaluator/prompt.md` (browser-smoke section): add a pre-authoring
reminder that a browser-smoke step must name a *resolvable* target handle — verify the post-type
slug is registered (`wp post-type list`) or the post id exists before authoring the smoke step,
and pre-state the fallback (config-registry fallback keys are not browsable slugs).

**T-2: Approve** — `templates/evaluator/prompt.md` (iframe-verification idiom): note that a
`src`-attribute check does not fit a `document.open/write/close`-into-`contentDocument` preview
host (`PreviewPanel.tsx:75-109`); prefer a network-log `POST /sek-preview/{id}/full` capture plus
a `contentDocument` readyState/body assertion.

## Routing

- Decision 1 APPROVE → no code remediation in scope.
- Decision 2/3 approvals → review-fix runs, scoped EXCLUSIVELY to: (a) the `config-enablement`
  lesson refinement (L-1), (b) the two `templates/evaluator/prompt.md` edits (T-1, T-2).
  No source, test, or build-profile files may be touched.
- Then documentation records the phase-review outcome.

next_step: review-fix
