# Review Fix — ds-4-review: Phase 4 (screenshot manifest + capture)

You remediate the approved findings from the Phase 4 review. Follow
`.context/praxis/templates/review/review-fix.md` in full. This prompt supplies the phase context and the
scoping notes specific to this pipeline.

- Review report: `.context/praxis/specs/docs-site/reviews/phase-4-review.md`.
- Spec name: `docs-site`. Spec path: `.context/praxis/specs/docs-site`. Phase: `4`.
- Config: `.context/praxis/config/commands.json`.

**Scope is already decided — do not re-ask the human.** The human-decision step ran before you and
recorded the scoping (which code findings to fix, which lesson and template recommendations to
Approve/Modify/Skip) in the human-decision handoff the orchestrator passes you alongside the review
handoff. There is a known drift between this template's original assumption (that review-fix scopes with
the human itself) and the actual pipeline (the human-decision step owns scoping). Honour the recorded
decisions; do NOT re-run the "present findings / ask what to fix" dialogue. Present a brief confirmation
of the recorded scope, then execute.

Choose the inline path vs task-creation path per the base template's complexity thresholds. Phase 4's
likely findings are contained (a manifest record missing a `source`/`path` field or a `consumedBy` value;
a draft-set family with no entry; a recipe missing the determinism rule or the absolute-path discipline; a
manifest entry with no PNG and no deferral note; an orphan PNG with no record; a tier-mechanics leak in a
description; a fixture edited to stage a shot; a PNG placed in routed content space), which favours the
inline path — but defer to the template's thresholds if a fix requires a broad re-capture.

Respect the phase's disciplines while fixing:

- **Never fabricate or hand-edit a PNG to "fix" a capture.** If a shot is missing, blank, or wrong-recipe,
  RE-CAPTURE it via `agent-browser` per ds-4-1's recipe (determinism first, absolute path, `--full` before
  the path). Re-capture is a **main-thread agent-browser job** — a dispatched sub-agent auto-denies
  agent-browser (project memory), so if you cannot drive the browser yourself, record the precise
  re-capture steps needed and escalate rather than faking the artefact.
- **Honour fixture isolation on any re-capture.** Seed demo content via the idempotent DB importer; never
  edit a committed showcase-theme fixture to stage a shot, and hand-revert any fixture you must touch
  (lesson `fixture-isolation-for-round-trip-tests`, browser-path clause).
- **Keep ds-4-1's and ds-4-2's file ownership intact** — the manifest schema + recipe are ds-4-1's; the
  PNGs + evidence log are ds-4-2's. A manifest-record fix (a missing field, a recipe reconciliation) edits
  ds-4-1's `manifest.yaml`; a capture fix edits ds-4-2's PNG set. Do not let a fix collapse the two.
- **Reconcile after any manifest or capture change.** If you edit the manifest or re-capture, re-run the
  two-way reconciliation (every manifest entry → a present non-empty PNG or a logged deferral; every PNG →
  a manifest entry) and update the validation-evidence log for any new capture. When a fix touches a
  premium-surface description, re-run the leakage grep from the review prompt's focus area 8.

Apply approved lesson-index edits and template-catalogue edits inline regardless of the capture-fix path
(they are metadata edits). If you add/rename/remove any file under `templates/`, update
`templates/composition-diagram.md` in the same pass.

Do NOT write the progress session yourself. In this pipeline the downstream documentation step
(`documentation/prompt.md`, using `templates/documentation/review.md`) is the single, canonical writer of
the review task's `type: review-fix` progress session and the sole updater of task status and the progress
index. Record what you changed (findings fixed / deferred / skipped, files touched, any re-captures with
their evidence, validation re-run results) in your review-fix handoff instead; the documentation step reads
that handoff to compose the session. Recommend a re-review after fixes land.
