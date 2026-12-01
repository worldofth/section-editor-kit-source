# Review Result — lpl-2-review: Phase 2, Server anchor contract

## Verdict: APPROVE

Phase 2 (the spec's named Review Trigger — "reality-test the anchor inversion before the client
rewrite builds on it") is approved. The anchor inversion is sound, byte-parity-clean, and
reality-tested end-to-end. Phase 3 may build `preview.ts` against the shipped fragment shapes.

**Full report:** `.context/praxis/specs/live-preview-lifecycle/reviews/phase-2-review.md`
(three-section spine + eight Phase-2 appendices, per the canonical phase-review template).
This is a first review — only `phase-1-review.md` pre-existed, so no re-review.

## Findings summary

- **Critical:** 0
- **High:** 0 (the two High-eligible dimensions — `cross-source-schema-parity` and the
  recursive-descent named exception — are genuinely applied and code-confirmed)
- **Medium:** 0
- **Low:** 1 — **L1**: a lingering *historical* `include_envelope` prose comment in
  `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134` (out-of-scope client code,
  pre-dates this spec via `ifm-7.6-6`, not dead code, not a test reference). Deferrable to Phase 3,
  which rewrites that client surface. No Phase-2 re-open warranted.

No task should be marked `failed`.

## Validation gate (independently reproduced at HEAD 431a4546)

All green: `type-check`, `lint`, `test` (Vitest 2054), `lint:config`, `build:free`, `build:premium`,
`make test` (PHP free 476/1438 + premium 261/1369). The 1 PHP skip and the `AdminPagesTest`
root-user flake are pre-existing on `main` and invisible to the canonical `make test` gate —
`test-failures-never-out-of-scope` is satisfied.

## Reality test (Appendix A) — all 7 acceptance criteria MET

Independent agent-browser pass on the premium site (post 5): iframe has no `src` and loads via
`POST /sek-preview/5/full` (network-log confirmed), `contentDocument` complete + non-empty;
anchors sit directly on template roots (`header.section_header5`, `section.section_cta1`,
`section.section_layout3`) with **zero** wrapper divs; `[data-sek-sections]` present; **zero**
fallback warnings in the iframe console; a Hero-Heading field edit updated the same `<header>`
element in place (same id, `POST /fragments`) with no wrapper and no persisted DB change; live
unauthenticated fetch is byte-clean (`data-section-id` count 0, `SWEEP_DONE exit=1`,
`data-sek-sections` present). The one `sek-preview-error` hit is the pre-existing
`sections.showcase` missing-template fixture issue (identical on `git stash`, out of scope).

## Lesson & template recommendations (detail in report Sections 2 & 3)

- **New lesson (recommended, w2, testing):** `protected-seam-for-untestable-global-helper` — the
  `callView()` pattern for unit-testing a service method that forwards into a framework global
  (`view()`) undefined in the plugin-only PHPUnit bootstrap. The generator flagged this itself.
- **No prescribed-lesson weight changes.** All five prescriptions applied cleanly and effectively.
- **Template recs:** (1) generalise `refactor.md`'s rename sub-variant to cover non-rename
  frozen-inventory total migrations (cite `lpl-2-2`); (2, medium) replace named fixture post IDs
  in the evaluator browser-phase with a discovery instruction (both evaluators lost round-trips to
  the nonexistent 222/224); (3) add a canonical sek-preview payload-capture snippet + network-log
  rolling-buffer note to `commands.json`.

## Process reflection

Written to `handoffs/process-reflection-review.md`.

## Suggested next step

Mark `lpl-2-review` passed and proceed to Phase 3 (`lpl-3-1` client rewrite). The forward-looking
Phase 3 seam is clean: the fragment payload shape (`{ fragments, warnings? }`), the attr contract
(` data-section-id="{escaped-id}"` / `''`), and the `warnings` channel are all real and stable.
Optionally reword the L1 comment during `lpl-3-1` (it already touches the mass-migration client).
