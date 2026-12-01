## Session 5 - 2026-07-16T18:00:00Z

### Task: lpl-2-review - Phase 2 review-fix: server anchor contract

**Status**: passed
**Complexity**: 0.5hr
**Type**: review-fix

### Remediation outcome

Phase 2 review returned APPROVE with one Low finding. The human decision (human-decision-result-1.md) scoped a REQUEST_CHANGES to **L1 only** (fix now rather than defer to Phase 3), approved the new lesson `protected-seam-for-untestable-global-helper` as written (Decision 2), and approved all three template catalogue recommendations as written (Decision 3). This review-fix applied exactly that scope — no re-scoping, no re-asking.

### What was done

**L1 — historical `include_envelope` prose comment (code fix):**
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx:134` — reworded the rationale comment to drop the dead `include_envelope` identifier while preserving the historical rationale (the popup path replaced an earlier /fragments-based client-side document-assembly approach that footer-inlined styles via Sage's `wp_footer()`). The comment is legitimate historical context (introduced by `ifm-7.6-6`), so it was reworded, not deleted.
- Verified the FR8 removal sweep is now clean: `rg -Fn 'include_envelope' src/ tests/` → exit 1 (zero hits).

**Decision 2 — new lesson (two-step pattern):**
- Wrote `lessons/protected-seam-for-untestable-global-helper.md` (weight 2, category testing) — the `callView()` protected-seam pattern for unit-testing a PHP service method that forwards into a framework global (`view()`) undefined in the plugin-only PHPUnit bootstrap.
- Registered it in `lessons/index.yaml` (appended entry, `total_lessons` 69 → 70).

**Decision 3 — template catalogue (three recommendations):**
- T-rec-1: added a **Frozen-Inventory Total-Migration Sub-Variant (Non-Rename Sweeps)** section to `templates/generator/refactor.md`, generalising the Ledger-Authorised Rename Sub-Variant to non-rename total migrations (frozen-table authorisation, completion-count grep as acceptance gate, single genuine replacement carrying an inline old/new pair). Cites lpl-2-2.
- T-rec-2: added a **Section-Bearing Fixture Discovery (No Hardcoded Post IDs)** subsection to `templates/evaluator/prompt.md`, replacing named fixture post IDs with a discover-by-property instruction (`wp post list` + `wp post meta list` for non-empty `_sek_data`), plus the `make ps SITE=<site>` container-name resolution note. Cites the lpl-2-1/lpl-2-2 evaluators' lost round-trips to nonexistent posts 222/224.
- T-rec-3: added a reusable `sek-preview-payload-capture` snippet to `.context/praxis/config/commands.json` (patch the IFRAME's `contentWindow.fetch`, not the top window) plus a note that the agent-browser network log is a session-relative rolling buffer (clear + reload before checking).
- Catalogue sync: updated `templates/composition-diagram.md` entries for `generator/refactor.md` and `evaluator/prompt.md` to record the two new named subsections. No template file was added/renamed/removed, so the Template Reference list one-liners and selection guidance needed no change; `commands.json` is praxis config, not a catalogued template.

### Validations

- `npm run type-check` — 0 (clean)
- `npm run lint` — 0 (clean)
- `npm run test` — 0 (131 files, 2054 tests passed)
- `npm run build:free` — 0 (TS comment touched)
- `npm run build:premium` — 0
- `npm run lint:config` — 0
- `make test` — 0 (premium 261 tests, 1369 assertions; Docker preflight HTTP 200)
- `rg -Fn 'include_envelope' src/ tests/` — exit 1 (clean, FR8 sweep now passes)
- `python3 -m json.tool commands.json` — valid JSON

No e2e re-run or live-page byte-clean re-check was required: the L1 fix is a comment-only change in client TS; it does not alter fragment shape, attr construction, or template markers (the template's e2e-trigger conditions).

### Issues encountered and fixed

- One Edit call against `lessons/index.yaml` failed on a `$`-escaping mismatch in the old_string anchor; re-anchored on a shorter unique line and it applied cleanly. No functional impact.

### Learnings

- Comment-only removal-sweep debt is real: a historical prose comment naming a removed identifier flips an FR8 acceptance grep from exit-1 to exit-0 even though nothing is broken. Rewording (keep rationale, drop dead identifier) resolves the grep without losing the "why this path exists" context.

### Next action

- Recommend a re-review pass so Phase 2 closes on a verified remediation.
- Then mark lpl-2-review passed and proceed to Phase 3 (lpl-3-1 client rewrite).
