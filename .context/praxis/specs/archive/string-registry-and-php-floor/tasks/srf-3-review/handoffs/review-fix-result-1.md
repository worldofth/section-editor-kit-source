# Review-Fix Result: srf-3-review — Phase 3 (DocsLinks → keyed array)

## Scope honoured

Applied exactly the scope recorded in `handoffs/human-decision-result-1.md` ("approve all"), no more:

- **Decision 1 (Code Findings)** — APPROVE, zero findings. No plugin source or test file was modified. Code-fix path skipped entirely.
- **Decision 2 (Lessons)** — no recommendations. No `lessons/index.yaml` edits.
- **Decision 3 (Template Catalogue)** — both Section 3 recommendations approved. Applied as guidance notes only; no new `refactor.md` sub-variant/file created (reviewer's promotion caveat honoured).

No re-scoping dialogue was run — human-decision owned scoping.

## Changes applied

### Recommendation 1 — pro-suite test path + PHPUnit multi-file positional-arg gotcha

Two files, matching each template's existing structure and voice:

1. `.context/praxis/templates/evaluator/prompt.md`
   - Section: **Docker Preflight (PHP-Validated Tasks)** (the PHP-test-gate guidance that sequences `make up` and the test invocation).
   - Added a **"Pro-suite test path — cross-plugin invocation"** paragraph immediately after the preflight-failure paragraph: pro plugin `tests/` bind-mounted only into `sek_premium_php_cli` (not `sek_free_php_cli`); run the pro suite from inside `sek_premium_php_cli` using the *free* plugin's `vendor/bin/phpunit`, mirroring the Makefile's `WP_TESTS_LOAD_SEK_PRO=1` cross-plugin shape; PHPUnit does not merge multiple file-path positional args into one suite (pass a directory / `--testsuite` name, or invoke files individually). Cross-references the two existing `--testdox` PHPUnit subsections below it so the general gate and the named-test subroutines stay consistent rather than duplicated.

2. `.context/praxis/templates/generator/refactor.md`
   - Section: **How to Work** verification/test-run guidance, after the "Verify removal is complete." paragraph.
   - Added an **"If you sanity-run a PHP test suite"** note carrying the same two container/CLI facts, framed for the generator's optional spot-check and explicitly deferring the authoritative gate to the evaluator (per the template's Boundaries section), so the note does not contradict the "you do not run tests" boundary.

### Recommendation 2 — container-swap-retains-identifiers docblock-sweep note

One file:

3. `.context/praxis/templates/generator/refactor.md`
   - Section: the **introduce-new / update-call-sites / delete-old / verify-removal sequence** (How to Work, after "Verify removal is complete.").
   - Added a **"Container-swap refactors that retain identifiers"** note: when identifiers are retained (method names → array keys verbatim, no rename ledger, ledger machinery disabled), step 4's completeness sweep must additionally cover non-executable references that match the sweep regex (docblocks, comments), rewritten in the greppable artefact itself. Cites srf-3-1's 11 `Strings.php` docblocks as the worked example and links the discipline to `enumerate-then-reconcile-for-completeness-contracts`.
   - **Guidance note only** — no new full `refactor.md` sub-variant/file was created; promotion is deferred to the Phase 4 review per the reviewer's caveat.

## Verification of the edits

- Both template files existed at the specified paths before editing; located the target sections by structural marker (Docker Preflight section; the introduce/verify-removal sequence in How to Work).
- Edits are surgical prose additions that match each template's existing note density, "Reference: <task>" citation style, and bolded-lead paragraph shape. No template was restructured.
- `composition-diagram.md` sync: **reviewed, no changes needed** — no template file was added, renamed, or removed; only prose was appended to two existing files.

## Validation

- **Runtime surface**: none. All three additions are markdown prose inside two template files.
- **PHP tests / completeness sweep / `.pot` byte-identity**: N/A for this review-fix — no `DocsLinks.php`, call-site, or test file was touched (Decision 1 APPROVE, zero code fixes). The review already independently re-derived these clean against the committed srf-3-1 tree (sweep 70 → 0 incl. 11 `Strings.php` docblocks; 15/15 slug parity; `.pot` byte-identical).
- **Type-check / Lint / Build / Browser**: N/A — no TypeScript or user-facing surface.

## Progress record

Wrote `progress/session-009.md` (type: review-fix) and registered it in `progress/index.yaml` (total_sessions 8 → 9, last_session 8 → 9; entry number 9, task_id srf-3-review, status passed).

## Coordination notes

Open marker at `progress/session-005.md:70` (srf-2-2 → Phase 4/5/6, 23 make-pot audit warnings) correctly re-carried open — Phase 3 is non-i18n and does not own it. No new coordination notes introduced.

## Recommendation

Re-review to confirm the three template additions landed as described and match each template's structure/voice. All approved scope is applied; no code, test, or lesson changes were required. Phase 3 is complete and unblocks Phase 4.
