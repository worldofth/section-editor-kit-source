## Session 18 - 2026-09-22T14:00:00Z

### Task: ipd-final - Spec completion — remove from active, add to completed
**Status**: passed
**Complexity**: 15min

### What was done

The in-plugin-docs spec closed on 2026-09-22 following `ipd-review-full`'s APPROVE verdict. The final task, `ipd-final`, executed three mechanical spec-bookkeeping edits that moved the spec from active to completed and recorded the closure disposition durably.

Three files changed:

1. `.context/praxis/specs/completed.yaml` — Appended a new entry for `in-plugin-docs` to the file's collection. The entry follows the same key structure as existing completed specs (`name`, `path`, `status`, `completed`, `summary`). The `path` value is `.context/praxis/specs/in-plugin-docs` (in-place, not archived). The `completed` date is `2026-09-22`, matching the APPROVE date recorded in `progress/session-017.md`. The summary captures the spec's shape: a PHP-only substrate (base-URL constant, `sek_docs_url()` helper, `DocsLinks` registry) consumed by five orientation surfaces (free admin help tabs, inline links, editor MetaBox tips, premium admin help tabs, and the Help & Resources hub); all nine Acceptance Criteria met; Assumption Validation Log all rows Pending-by-design; quantitative deliverables (13 tasks, 17 sessions, 1 budget-counted deviation).

2. `.context/praxis/specs/active.yaml` — Removed the entire `in-plugin-docs` entry from the `specs` collection. The `rest-security-hardening` entry remains active and intact, as does the file structure (`specs` key and top-level comment block). No other changes to the active specs index.

3. `.context/praxis/specs/in-plugin-docs/spec.md` — Appended a new `## Closure Disposition` section as the file's final section, positioned immediately after the `## Review Triggers` section. This section is prose narrative, not a table edit — the Assumption Validation Log table itself was not touched. The disposition records: the closure date and APPROVE verdict; all nine Acceptance Criteria re-affirmed MET; per-row Assumption Validation Log disposition (A1-A5 all Pending-by-design, each awaiting a lived event that would exercise the assumption rather than merely prove the mechanism works); and the single open pre-publish review trigger (swapping `SEK_DOCS_BASE_URL` from the local `http://localhost:4321/` placeholder to the real purchased domain).

### Validations

All three edits were verified by the evaluator:

- completed.yaml: `in-plugin-docs` entry present with correct keys and status, yielding 3 hits on ripgrep (name and path lines plus 1 mention inside another entry). YAML syntax valid.
- active.yaml: `in-plugin-docs` entry fully removed (0 hits on ripgrep), `rest-security-hardening` entry intact (1 hit), file structure preserved. YAML syntax valid.
- spec.md: `## Closure Disposition` section present (1 hit on ripgrep), positioned as final section, 16 lines appended. No table-row edits within the Assumption Validation Log (git diff shows single additive hunk outside the AVL table). No AVL cell moved from Pending to Confirmed or any other state.

### Assumption Log audit

The spec has an Assumption Validation Log with five rows (A1-A5). The `ipd-final` task did NOT move any AVL row — no cell status was changed, no validation method was recorded at task scope. The generator correctly appended only a prose-narrative `## Closure Disposition` section that *references* the existing rows by their IDs and disposition (all Pending-by-design), rather than editing the table itself.

The closure disposition, now durable in `spec.md`, states the honest closure record:

- **A1** (registry centralisation absorbs renames) — Pending-by-design. The `DocsLinks` single-file mechanism is proven: five surfaces consume it identically (free admin tabs, inline links, editor MetaBox tips, premium admin tabs, hub). The rename-absorption scenario remains untested — no post-rewrite slug rename has yet exercised the one-place-to-fix path.

- **A2** (docs-voice rewrite reorganises voice, not page set; IA stable) — Pending-by-design. Untouched by implementation; no docs-site page-set reorganisation event has occurred, so this row carries no partial evidence.

- **A3** (help prose describing behaviours, not exact labels, won't drift) — Pending-by-design. The drift-resistant prose convention holds across four admin tabs, five editor tips, and the hub, all verified rendered. No React-UI-drift event has tested whether prose survives a UI change.

- **A4** (version bump suffices; no new premium guard needed) — Pending-by-design. The version-gate mechanism is proven for matched-version happy path (premium tabs render live, substrate links resolve). No live self-deactivation exercise of new-premium-against-pre-helper-free has occurred.

- **A5** (MetaBox tips tab is acceptable editor-facing discoverability) — Pending-by-design. Two discovery surfaces (MetaBox tab + hub) surface the same five curated tips via one shared source. No real editor-user feedback on acceptability has been gathered.

**Open pre-publish review trigger.** `SEK_DOCS_BASE_URL` is still the local `http://localhost:4321/` placeholder (section-editor-kit.php:29), not the real purchased domain. This is a deliberate, explicit, load-bearing carry-forward: the domain literal is correct-by-design as the one-place-to-change value, but it must be swapped to the real domain before the plugin ships.

### Lessons Applied

**`spec-trajectory-decisions-in-spec-durable-records`** (weight 3) — The prescribed lesson was applied directly by the entire step's rationale. The closure disposition — the AVL's A1-A5 Pending-by-design dispositions, the open pre-publish base-URL review trigger, and the re-affirmation of all nine Acceptance Criteria — was written durably into `spec.md`'s new `## Closure Disposition` section, cross-referencing `reviews/full-spec-review.md` Appendix A by name, rather than being left to survive only in the review handoff or the progress session. The lesson's failure mode — "closure record reads clean while a decision trail is untraced" — was avoided by transcribing Appendix A's grounded verdicts verbatim rather than inventing or softening any disposition. A future reader of `spec.md` alone now sees the honest closure state: every AC is MET, but the AVL never fully closed to Confirmed, and one review trigger (the base-URL swap) is still open.

### Decisions Made

- **Why mechanical-only edits as the final task:** With all content phases complete and the full-spec review passed, the remaining work is pure spec-bookkeeping: moving entries between index files and recording the closure disposition for the record. No implementation code, no tests, no evaluator gates beyond structural verification.

- **Why in-place path, not archive path:** The spec directory was not relocated; it remains discoverable at `.context/praxis/specs/in-plugin-docs/`. The `path` field in `completed.yaml` preserves this location so future readers can navigate to the archived spec and its entire task/progress history without searching.

- **Why prose narrative closure disposition, not AVL table edits:** The AVL rows were set by phase documentation steps as evidence accumulated. The final step's scope is to record the *closure narrative* — the honest state of each row (mechanisms proven, lived events awaited) — not to move rows mechanically. The prose section references the existing rows so reviewers can cross-check the disposition against the table if needed.

### Next action

The in-plugin-docs spec is now complete. All 13 tasks have `status: passed` or `status: superseded`; the `next_task` field in `tasks/index.yaml` is set to `null` to signal spec completion. The orchestrator will commit this session and the index updates, marking the spec's closure in the git audit trail.

Future readers should consult `reviews/full-spec-review.md` Appendix A for the full closure context; this session records the spec-bookkeeping actions and notes the deliberate carry-forwards (AVL Pending-by-design, pre-publish base-URL swap).
