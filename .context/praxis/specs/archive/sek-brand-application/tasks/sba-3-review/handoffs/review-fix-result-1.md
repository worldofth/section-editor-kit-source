# Review Fix Result — sba-3-review (Phase 3: Strings extraction), iteration 1

Remediation of the Phase 3 review under the recorded human-decision scope. Inline execution path (2 code findings + 1 documentation note, ≤5 files; well within inline thresholds). Lesson and template-catalogue changes applied inline per Decisions 2 and 3.

## Approved scope (restated from human-decision-result-1.md)

- **Decision 1 — Code findings: REQUEST_CHANGES, "fix all" (all severities).** H1 (High), M1 (Medium), L1 (Low) all in scope. Nothing skipped.
- **Decision 2 — Lessons: approve all as written.** Bump `cross-category-schema-parity-via-predecessor-read` weight 3 → 4; plus the review's Section-2 "consider a one-line addition to `refactors-replace`'s detail file" (extraction-form bare-literal sweep) applied, as it is part of the approved lesson recommendations.
- **Decision 3 — Template catalogue: approve all as written.** New `generator/strings-extraction.md` template (Rec 1) + `cli-test` key in `commands.json` (Rec 2), plus composition-diagram sync.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1: two inline `wp_die()` literals in `ConfigFormHandler.php:27,32` not extracted (duplicate existing store entries) | High | Fixed | Routed both through the store: `wp_die(esc_html(Strings::securityCheckFailed()))` (line 27) and `wp_die(esc_html(Strings::insufficientPermissionsBare()))` (line 32), matching the established `AdminPages.php:830/835/962` pattern. Verified byte-identity: both `Strings` methods return the exact original literals (`__('Security check failed.'…)` / `__('Insufficient permissions.'…)`). Free-plugin residual-inline-`wp_die` sweep now returns zero. |
| M1: `menuLocationsSuffix` added a leading space vs the bare-JSX original | Medium | Fixed | `src/strings/fields.ts:126` changed from `` ` — ${locations}` `` to `` `— ${locations}` ``. Restores byte-identity to the pre-phase original (`git show f3adc853:src/components/fields/MenuField.tsx` bare JSX text `— {menu.locations.join(', ')}` compiles to `"— "`, no leading space). Byte restoration, not a rewording — copy work remains sba-7-1's scope. |
| L1: free-plugin text-domain consolidation drops WP-core `'default'` fallback on localised installs | Low | Fixed (doc note) | No code change (byte-identical in English, spec-sanctioned). Recorded the durable note in the free plugin's `Strings.php` class docblock (where `self::DOMAIN` is defined) so the future `.pot` author sees that common admin strings (`Add New`, `Edit`, `Delete`, `Category`, `Actions`, `Handle`, `Label`, …) now need their own entries and no longer inherit core translations. |

## Deferred Findings

None. All three findings in the "fix all" scope were addressed.

## Lesson Changes Applied

- **`cross-category-schema-parity-via-predecessor-read`**: weight `3 → 4` in `lessons/index.yaml` (two clean load-bearing applications this phase — sba-3-2 and sba-3-3 both runtime-read the immediate predecessor's handoff + one deliverable file and produced provably parallel schemas).
- **`refactors-replace`** (weight unchanged at 4): added a one-paragraph **"Extraction-form removal sweep must cover bare-literal forms"** subsection to `lessons/refactors-replace.md`, codifying that the removal sweep must include bare-literal forms (`wp_die('…')`, `echo '…'`, bare JSX text), not only the dominant gettext-call / attribute forms — a survivor in the dominant form's blind spot is still a surviving dual-copy. Origin cited as sba-3-review H1. No weight change (the miss argues for sharper application, not more weight).
- No new lessons (the byte-identity-extraction discipline was carried as a template pattern instead, per Section 2's recommendation). No deprecations or merges.

## Template Catalogue Changes Applied

- **New template `templates/generator/strings-extraction.md`** (Rec 1): codifies the extraction-form variant all three Phase-3 tasks hand-rolled from `generator/refactor.md`. Closes both blind spots that produced this phase's only two code findings — (a) the completeness sweep now explicitly covers bare-literal forms across the whole in-scope surface including already-modified files (H1); (b) a Byte-Identity Contract names the throwaway esbuild `loader:'jsx'` transform as the standard verification for any bare multi-line / adjacent-to-expression JSX text (M1). Also carries the store-shape conventions (flat meaning-based keys, escaping-at-call-site, gettext-literal-inside-method, no barrels, predecessor-read schema parity), phase-boundary deferred-rename discipline, and the mandatory bare-literal sweep-table-in-handoff requirement.
- **`commands.json` `cli-test` key** (Rec 2): added `"cli-test": "cd cli && npm test"` under `validation`, mirroring the existing key style, so CLI-touching tasks (e.g. sba-7-1) reference the canonical gate instead of re-hardcoding the invocation.
- **Composition diagram sync**: `templates/composition-diagram.md` updated in the same pass — added a full H3 subsection `` ### `generator/strings-extraction.md` `` under Generator Templates (what-it-contains / Suited-for / Examples / Selection-guidance contrasting it against the parent `refactor.md`), and a one-line entry in the `## Template Reference` list. Verified: the template file exists, the H3 anchor resolves (backtick-aware grep), and the Reference list agrees with the per-category subsections. Generator Templates was already plural, so no heading rewrite was needed.

## Validation

All checks relevant to what was touched, GREEN:

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test -- --run` (Vitest) | PASS — 130 files / 2048 tests, 0 failures |
| `php -l` on both changed free-plugin files | PASS — no syntax errors |
| `make test` — free suite | PASS — 462 tests / 1401 assertions / 1 skipped (matches sba-2-2 baseline) |
| `make test` — premium suite | PASS — 255 tests / 1358 assertions (matches baseline) |
| `commands.json` JSON parse / `lessons/index.yaml` YAML parse | PASS (both valid) |

Docker preflight green before `make test` (free + premium up; `make isAccessible` HTTP 200).

**Playwright not re-run**: the review's Appendix 4 recorded no Playwright failure (all gates green; H1/M1 were latent on unexercised / whitespace-insensitive surfaces). The M1 fix only removes a leading space that `getByText` already normalises and that renders under CSS `ml-2`, so the byte-identity tripwire stays green; the H1 fix touches an unexercised nonce/capability `wp_die` path. No Appendix-4 red row exists for a fix to re-verify, so no re-dispatch was warranted.

## Recommendation

Remediation was mechanical and fully validated; the two byte-identity/coverage breaches are closed and the Phase-3 store baseline is now honestly byte-identical for the Phase-7 voice pass to build on. A full re-review is not strictly required, but a lightweight re-review (or a direct "mark Phase 3 passed") is appropriate to close the gate. All git operations (staging/commit) are left to the orchestrator; the progress-session write is left to the documentation step that follows.
