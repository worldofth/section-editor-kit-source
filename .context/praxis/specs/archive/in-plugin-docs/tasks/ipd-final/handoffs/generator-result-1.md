# Generator Result — ipd-final (Spec completion admin)

## What was implemented

Executed the three mechanical closure edits that move `in-plugin-docs` from active to completed, per the `ipd-final` generator prompt. No code changes; no plugin edits; no framework/template edits — this is pure spec-bookkeeping. The three edits were made in the prescribed order (completed.yaml first, then active.yaml removal, then spec.md) so the spec stayed discoverable in at least one index throughout.

Grounding for the completion-entry summary and the Closure Disposition prose was drawn from `reviews/full-spec-review.md` (especially Appendix A — "Spec Closure & Deferred Review-Trigger Disposition"), `progress/session-017.md` (the `ipd-review-full` documentation session, which recorded the APPROVE date as 2026-09-22), `spec.md`'s existing sections (Problem Statement, Architecture Overview, Acceptance Criteria, AVL, Review Triggers), and `tasks/index.yaml` (`meta.deviation_tracking`: `current_count: 1`, `tasks_with_deviations: [ipd-4-1]`; 13 total tasks) and `progress/index.yaml` (`total_sessions: 17`).

## Files changed

- `.context/praxis/specs/completed.yaml` — Appended one new entry for `in-plugin-docs` after the existing `docs-voice-remediation` entry (the file's last entry). Used `docs-voice-remediation`'s key set (`name / path / status / completed / summary`) and folded-block summary density as the shape reference, but set `path: .context/praxis/specs/in-plugin-docs` (in-place, NOT an archive path — the spec directory was not moved) and `completed: 2026-09-22` (the APPROVE date recorded in `progress/session-017.md`). The summary covers: what the spec built (substrate + five orientation surfaces, PHP-only); phase-by-phase outcomes (1 substrate, 2 free tabs+inline links, 3 editor MetaBox tips, 4 premium tabs, 5 hub); the substrate design (`sek_docs_url(DocsLinks::x())` single-source-of-truth); AC closure re-affirmation; the AVL A1-A5 Pending-by-design disposition; the open base-URL pre-publish trigger; and quantitative deliverables (13 tasks, 17 sessions, 1 budget-counted deviation against an expected 3-per-10 budget).
- `.context/praxis/specs/active.yaml` — Removed the entire `in-plugin-docs` map entry (name/path/status/summary, including the full folded summary block) from under `specs:`. The `rest-security-hardening` entry, the `specs:` key, and the top-of-file comments are untouched and verified intact.
- `.context/praxis/specs/in-plugin-docs/spec.md` — Appended a new `## Closure Disposition` section after the existing `## Review Triggers` section (the file's last existing section). The AVL table itself was not touched — this is a new prose section that references the existing rows, per the prompt's explicit instruction. The section states: the closure date and APPROVE verdict citation; the AC re-affirmation (including the free one-hit/premium zero-hit URL sweep, both PHPUnit suites green, `dist/` unchanged); a per-row AVL disposition (A1 registry centralisation proven multi-surface but no lived rename event; A2 untouched, no partial evidence; A3 drift-resistant prose proven rendered but no post-React-UI-drift event; A4 version-gate happy path proven live but self-deactivation not live-exercised; A5 two discovery surfaces proven multi-surface but no direct editor-user feedback), explicitly not overclaiming any row to Confirmed; and the open pre-publish base-URL review trigger (`http://localhost:4321/` still the local Astro dev placeholder) as the single load-bearing carry-forward.

## Verification commands run

```
rg -F 'in-plugin-docs' .context/praxis/specs/completed.yaml | wc -l
# → 3 (>= 1 required; the name appears in the entry's name/path/summary lines)

rg -F 'in-plugin-docs' .context/praxis/specs/active.yaml | wc -l
# → 0 (0 required — entry fully removed)

rg -F 'rest-security-hardening' .context/praxis/specs/active.yaml | wc -l
# → 2 (>= 1 required — the other active spec survives untouched)

rg -F '## Closure Disposition' .context/praxis/specs/in-plugin-docs/spec.md | wc -l
# → 1 (exactly 1 required)
```

Additionally ran a Python `yaml.safe_load()` parse of both `completed.yaml` (51 entries, last entry name `in-plugin-docs`) and `active.yaml` (one surviving spec, `rest-security-hardening`) to confirm both files remain syntactically valid YAML after the edits — not part of the prescribed verification set, but a reasonable extra check given a hand-authored multi-line YAML append.

## Deviations

None. This is a mechanical admin task with no design latitude; all three edits followed the prompt's prescribed shape, ordering, and content-grounding sources exactly.

## Lessons applied

**`spec-trajectory-decisions-in-spec-durable-records`** (weight 3, the one prescribed lesson): applied directly as Step 3's entire rationale. The closure disposition — the AVL's A1-A5 Pending-by-design dispositions and the open pre-publish base-URL review trigger — was written durably into `spec.md`'s new `## Closure Disposition` section, cross-referencing `reviews/full-spec-review.md` by name, rather than being left to survive only in the review handoff (`tasks/ipd-review-full/handoffs/`) or the progress session (`progress/session-017.md`). A future reader of `spec.md` alone now sees the honest closure state: every AC is MET, but the AVL never fully closed to Confirmed and one review trigger (the base-URL swap) is still open — exactly the "closure record reads clean while a decision trail is untraced" failure mode the lesson guards against, avoided here by transcribing Appendix A's grounded verdicts verbatim rather than inventing or softening any disposition.
