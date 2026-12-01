# srf-6-review — Handoff (review-fix-result-1)

## Outcome

**All approved remediation applied inline.** The Phase 6 review returned APPROVE with a single
Low finding (L1) and two low-priority catalogue suggestions. The human decision gate scoped the
work to: (1) L1 as a **note-tracking consolidation only**, (2) sharpen the
`schema-generation-invariant` lesson summary, (3) amend the evaluator-template scope-containment
clause. All three are done. No runtime source, test, or `.pot` byte was touched.

## Scope honoured (from human-decision-result-1.md)

- **Decision 1 = REQUEST_CHANGES, L1 only** — consolidate the fragmented srf-2-2 i18n-polish
  coordination note into ONE canonical `(open)` marker. Note-tracking consolidation ONLY: no
  underlying byte-changing i18n remediation, marker stays `(open)` (flipping it would desync the
  `.pot` baseline the `check-pot` guard protects).
- **Decision 2 = Approve** — sharpen `schema-generation-invariant` (w3) summary; no weight change;
  `premium-suite-default-test` unchanged.
- **Decision 3 = Approve** — amend `templates/evaluator/prompt.md` scope-containment clause to name
  a lesson-mandated *factored* artefact as an allowed deliverable.

## Changes made

### L1 — coordination-note consolidation (note-tracking only)

- Wrote `.context/praxis/specs/string-registry-and-php-floor/progress/session-020.md`
  (`type: review-fix`) carrying ONE canonical, line-initial `COORDINATION-NOTE (open):` token
  (session-020.md:108) that restates the **complete** remaining 23-warning inventory in one place:
  (a) 15 free missing-`translators:`-comment, (b) 7 free unordered-placeholder (`%s → %1$s`), and
  (c) 1 pro `versionGuardNotice` missing-`translators:`-comment at
  `section-editor-kit-pro/includes/Strings.php:77`. It explicitly names that it CONSOLIDATES and
  supersedes the two fragmented forms (the original 23-warning form at `session-005.md:70`,
  re-carried at `session-012.md:85`/`session-013.md:99`; and the narrowed pro-only form at
  `session-016.md:40`/`017.md:61`/`018.md:55`/`019.md:56` that had dropped the free-side inventory
  from the latest greppable marker).
- The marker stays **(open)** and explicitly defers the byte-changing source fix (both translators
  comments and positional-placeholder rewrites change `.pot` bytes) to a future dedicated
  i18n-polish task outside this spec. It notes none of the 23 were incidentally resolved (the
  phase-6 review confirmed msgid/msgid_plural SETs are net-zero vs the Phase 2 baseline `94cec64a`)
  and directs the future owner to re-run a diagnostic `wp i18n make-pot` (without `--skip-audit`)
  for current line numbers.
- The prior per-phase session markers are left unchanged as the historical audit trail; the
  authoritative remaining inventory now lives in the latest session, which is what the closure
  sweep and the future i18n-polish task pick up.
- Registered session 20 in `progress/index.yaml` (`total_sessions`/`last_session` → 20; new entry).

### Decision 2 — lesson summary sharpening

- `lessons/index.yaml`: `schema-generation-invariant` (w3) summary now names the shell/Make
  instance (`make-pot`/`check-pot` via `bin/generate-pot.sh` → committed `.pot` under a Makefile
  freshness target) alongside the npm `generate:schema`/`generate:tokens` instances, and records
  srf-6-1 as the toolchain-boundary generalisation. No weight change (3).
- `lessons/schema-generation-invariant.md`: updated the "What we learned" body (toolchain-boundary
  framing + the shared `bin/generate-pot.sh` instance), added a "Fourth successful application —
  srf-6-1" paragraph, and added a "When it applies" bullet for shell/Make-generated `.pot`
  artefacts, so the detail file matches the sharpened summary.
- `premium-suite-default-test` — no change (pure confirmation).

### Decision 3 — evaluator template amendment

- `templates/evaluator/prompt.md` § Scope-Containment Check: added item 4, a factoring-exception
  clause. When a prescribed lesson directs factoring shared logic into a new shared file (e.g.
  `schema-generation-invariant`'s shared shell function / parameterised recipe, realised as
  `bin/generate-pot.sh`), that new factored artefact is an EXPECTED deliverable — the evaluator
  must not flag it as scope creep or write a reconciliation paragraph, and should read the
  "diff touches ONLY …" allow-list as implicitly extended by any lesson-mandated factoring.
  This directly closes the srf-6-1 evaluator's avoidable reconciliation-paragraph friction.

## Template catalogue sync

`templates/composition-diagram.md` — **reviewed, no changes needed.** No template file was added,
renamed, or removed; the only template edit was an in-place clause amendment to the existing
`templates/evaluator/prompt.md`, whose catalogue subsection, purpose, and applicability are
unchanged.

## Validation

- **`git diff -- '*.pot'` is empty** — no `.pot` byte changed; the guarded baseline is intact.
- **Scope containment** — no `Strings.php`, `DocsLinks`, `ArrayRegistry`, registry call site, or
  test file was touched. Changed files: `lessons/index.yaml`,
  `lessons/schema-generation-invariant.md`, `progress/index.yaml`, `templates/evaluator/prompt.md`,
  and the new `progress/session-020.md`.
- **Consolidation greppability** — `rg -n '^COORDINATION-NOTE \(open\)' progress/session-020.md`
  returns exactly one line-initial canonical token (line 108); the three other in-file mentions are
  inline backticked prose references, correctly not canonical tokens.
- **Type-check / Lint / Test / Build** — N/A (spec-local markdown + lesson/template metadata only;
  no TypeScript or PHP source surface, per the review-fix prompt).

## Recommendation

Recommend a re-review to confirm: (1) the consolidated marker greps as a single canonical token
restating all 23 warnings and remains `(open)`, (2) no `.pot` byte or source file changed, and
(3) the lesson-summary/detail and evaluator-template edits landed as described. After
confirmation, documentation records the Phase 6 review as passed and the spec advances to
Phase 999 (full-spec review + closure).
