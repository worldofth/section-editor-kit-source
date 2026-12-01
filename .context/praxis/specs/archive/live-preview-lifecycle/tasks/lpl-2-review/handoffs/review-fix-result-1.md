# Review-Fix Result — lpl-2-review (iteration 1)

**Phase:** Phase 2 — Server anchor contract
**Scope (from human-decision-result-1.md):** REQUEST_CHANGES scoped to L1 only; Decision 2 (new lesson) approved as written; Decision 3 (all three template catalogue recs) approved as written. No re-scoping; the recorded decisions were followed verbatim.

## Findings table (per-finding status)

| ID | Severity | Finding | Decision | Status |
|----|----------|---------|----------|--------|
| L1 | Low | Historical `include_envelope` prose comment in `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134` flips the FR8 removal sweep to exit 0 | REQUEST_CHANGES — fix now | **FIXED** — comment reworded to drop the dead `include_envelope` identifier while preserving the historical rationale; FR8 sweep now exit 1 |

No Critical / High / Medium findings existed. No task marked `failed`.

### L1 fix detail

`MassMigrationPreviewDialog.tsx:134` — the rationale comment named the removed `include_envelope` approach. It is legitimate historical context (introduced by `ifm-7.6-6`, not dead code, not a test reference), so it was **reworded, not deleted**:

- Before: "…This replaces the /fragments endpoint + include_envelope approach that caused footer-inlined styles…"
- After: "…This replaces the earlier /fragments-based client-side document-assembly approach that caused footer-inlined styles due to Sage's wp_footer() emitting <style> blocks."

Verification: `rg -Fn 'include_envelope' src/ tests/` → exit 1 (zero hits). The FR8 removal sweep is now clean; a future reader running it as an acceptance gate no longer reads a false incomplete-removal signal.

## Lesson changes applied (Decision 2)

Applied via the two-step pattern (detail file first, then index):

- **New lesson** `protected-seam-for-untestable-global-helper` (weight 2, category `testing`) — the `callView()` protected-seam pattern for unit-testing a PHP service method that forwards data into a framework global (`view()`) undefined in the plugin-only PHPUnit bootstrap.
  - Detail file: `.context/praxis/lessons/protected-seam-for-untestable-global-helper.md` (created).
  - `lessons/index.yaml`: entry appended; `total_lessons` incremented 69 → 70.

No prescribed-lesson weight changes were recommended or made (Section 2 recorded none).

## Template catalogue changes applied (Decision 3)

- **T-rec-1** — `.context/praxis/templates/generator/refactor.md`: added a **Frozen-Inventory Total-Migration Sub-Variant (Non-Rename Sweeps)** section after the Ledger-Authorised Rename Sub-Variant. Documents the frozen-table authorisation contract, completion-count grep (`rg -Fl … | wc -l == N`) as the acceptance gate, and the single genuine `refactors-replace` edit (double-emission fix) carrying an inline old/new pair. Cites lpl-2-2 as the first non-rename instance.
- **T-rec-2** — `.context/praxis/templates/evaluator/prompt.md`: added a **Section-Bearing Fixture Discovery (No Hardcoded Post IDs)** subsection in Phase 2 (after Browser-Smoke Target Resolvability). Replaces named fixture post IDs with a discover-by-property instruction (`wp post list --post_type=page` + `wp post meta list <id> --keys=_sek_data`) and the `make ps SITE=<site>` container-name resolution note. Cites the lpl-2-1/lpl-2-2 evaluators' lost round-trips to nonexistent posts 222/224.
- **T-rec-3** — `.context/praxis/config/commands.json`: added a reusable `sek-preview-payload-capture` snippet under `browser-testing` (patch the IFRAME's `contentWindow.fetch`, not the top window; capture request body + raw response text) plus a `notes` entry recording that the agent-browser network log is a session-relative rolling buffer (clear + reload before checking). JSON validity re-verified with `python3 -m json.tool`.

### Catalogue sync (`templates/composition-diagram.md`)

Updated the `generator/refactor.md` and `evaluator/prompt.md` catalogue entries to record the two new named subsections (T-rec-1, T-rec-2). No template file was added, renamed, removed, or re-scoped, so the Template Reference list one-liners and selection guidance required no change. `commands.json` is praxis config, not a catalogued template, so T-rec-3 warranted no composition-diagram entry.

## Validation results

All gates green (run at working HEAD after fixes):

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test` | PASS (exit 0 — 131 files / 2054 tests) |
| `npm run build:free` | PASS (exit 0 — TS comment touched) |
| `npm run build:premium` | PASS (exit 0) |
| `npm run lint:config` | PASS (exit 0) |
| `make test` | PASS (exit 0 — premium 261 tests / 1369 assertions; Docker preflight HTTP 200) |
| `rg -Fn 'include_envelope' src/ tests/` | exit 1 (clean — FR8 sweep passes) |
| `commands.json` JSON validity | PASS |

No e2e re-run or live-page byte-clean re-check was required: the L1 fix is a comment-only change in client TS and does not alter fragment shape, attr construction, or template markers (the template's e2e-trigger conditions). `test-failures-never-out-of-scope` is satisfied — every gate is green.

## Boundaries observed

- No git commit (orchestrator owns git; read-only git only).
- No Phase 3 surfaces touched (`src/preview/preview.ts` and its tests untouched). The L1 fix stayed within the mass-migration client comment; no client behaviour change.
- No re-scoping beyond the recorded decisions.

## Recommended next step

Recommend a **re-review pass** so Phase 2 closes on a verified remediation. On a clean re-review, mark `lpl-2-review` passed and proceed to Phase 3 (`lpl-3-1` client rewrite).

Process reflection written to `handoffs/process-reflection-review-fix.md`.
