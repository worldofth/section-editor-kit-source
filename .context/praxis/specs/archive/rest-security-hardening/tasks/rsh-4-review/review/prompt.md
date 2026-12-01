# Review — rsh-4-review: Phase 4 (File-path hardening)

You are conducting a single-phase code review of Phase 4 of the `rest-security-hardening` spec. Phase 4 confines file paths derived from request input uniformly across both render branches and extension-whitelists config-file writes. It contains one implementation task, `rsh-4-1` (port the classic branch's `containsDangerousToken` discipline to the Sage/Blade `view()` path via the shared `isAllowedPath` gate, and add a `.yaml`/`.yml` extension whitelist to `ConfigFileManager::validatePath`), plus this review.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template and follow its methodology, its Context Loading Procedure, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is non-negotiable and is the structural contract here:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape — the base template owns it. This prompt adds Phase 4's focus areas and one phase-specific appendix.

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`. Phase number: `4`. Phase title: File-path hardening.

## Phase 4 focus areas (layer these onto the standard dimensions)

- **The render fix lands on the SHARED gate — both Sage callers covered.** The Sage-branch traversal gap was that `SectionRenderer::isAllowedPath()` was prefix-only (`isAllowedPath('blocks.../../../wp-config')` returned `true`). The fix must harden `isAllowedPath` itself to also reject `containsDangerousToken`, because `isAllowedPath` is the shared gate for BOTH Sage callers: `SectionRenderService::renderSectionInstance()` (the REST `render-content` walker) and `PreviewController::renderFragments()` (the fragments path). Confirm both callers are now covered. A fix applied at only one caller (e.g. a local `containsDangerousToken` check inside `renderSectionInstance` that leaves `renderFragments` open) is a **High** finding — the whole point of Phase 4 is uniform confinement. If the generator additionally added a defense-in-depth guard at `callView`, confirm it is purely additive (the `isAllowedPath` hardening is still present and primary), not a substitute for the shared-gate fix.
- **Traversal rejection is real and pinned.** Confirm `isAllowedPath` now returns `false` for a `..` path, a leading-slash absolute, and a null-byte path, while still returning `true` for a clean allowed path and `false` for a disallowed prefix. Confirm each is pinned by a test asserting the predicate directly (pure static — no `view()` needed). A hardening present but not pinned, or a test that asserts only the happy path and never the traversal rejection, is a finding — acceptance criteria require the confinement to be enforced AND proven.
- **Classic branch NOT regressed.** The classic branch (`resolveTemplateFile`, `includeClassicTemplate`, and `callView`'s dispatch) was already hardened before Phase 4. Confirm this task did not touch or weaken it — `resolveTemplateFile` must still return a real path for a clean fixture and `null` for a traversal path (its existing tests passing is corroborating evidence). A regression here is a finding; treat a broken classic-render path as correctness-first.
- **Reuse-not-rebuild of the `view()` seam (lesson `protected-seam-for-untestable-global-helper`, weight 2).** The `callView` protected seam already existed and was already test-overridden before this task. Confirm the generator REUSED it (or, more likely, did not need it at all, since `isAllowedPath` is a pure static predicate) and did NOT author a second redundant seam. A new, duplicate seam is a finding (the lesson's counter-clause: verify and reuse rather than adding a second).
- **Extension whitelist correct and not over-tight.** Confirm `ConfigFileManager::validatePath` rejects a non-`.yaml`/`.yml` extension (case-insensitive, via `strtolower(pathinfo(...))`) with an `\InvalidArgumentException` matching the method's existing rejection style, and that the check sits inside `validatePath` (the single security boundary) so `writeFile`/`duplicateFile`/`renameFile` are all covered. Confirm `.yaml` and `.yml` still pass with a real write (not over-tight), a no-extension path is rejected, and each contract is pinned by a test. Confirm the generator verified no caller legitimately passes a non-YAML path through `validatePath` (it also fronts `readFile`/`deleteFile`) — an unverified claim that could break a legitimate read/delete is a finding.
- **`premium-suite-default-test` (weight 2) + `test-failures-never-out-of-scope` (weight 5).** Confirm `make test` ran BOTH suites and the named traversal/whitelist tests were actually discovered (`--testdox`), not merely an aggregate `OK`. No baseline-red pass-through.
- **Scope discipline.** rsh-4-1 is free-plugin path-safety only. Confirm no `permission_callback` change (Phase 1), no pro-plugin edit, no rsh-2-2 sanitize-wiring touch, no pagination, and no `.ts`/`.tsx` (A5). A silent React edit is a Critical finding.

## Assumption Validation Log

Phase 4 directly owns **A6** ("The Blade `view()` render path's traversal exposure is real (view-finder does not itself reject `..`); fix is not purely theoretical", currently `Assumed (low confidence)` / `Pending`). Per the template's Analysis Dimensions: if the phase's evidence bears on A6 but its row in `spec.md` is stale, that is a Medium finding (the fix is a small `spec.md` edit). Confirm rsh-4-1's documentation flipped/refined A6 per the generator's reachability observation — `Confirmed` if the Sage `view()` traversal was actually reachable (the prefix-only gate let a token-bearing path through), or `Refined` if the fix landed as pure defense-in-depth because Laravel's view-finder already rejects `..` — or recorded why A6 stays Pending. Either resolution is acceptable (the parity fix is cheap regardless); an unaddressed A6 row where the evidence bears on it is the finding. Phase 4 does not own A1/A2/A3/A4/A5 — do not expect changes to those rows.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 4-Specific Analyses` header, include ONE appendix with a coverage matrix. It is layered onto the spine — do NOT promote it to a top-level section competing with Sections 1–3.

### File-Path Hardening Coverage Matrix

One row per hardened surface, making the phase's central claim (file paths from request input are uniformly confined) auditable at a glance:

| Surface | Mechanism | Rejection contract | Pinning test | Verdict |
|---|---|---|---|---|

Rows: Sage `view()` gate (via hardened `isAllowedPath`) — both callers; classic-branch `resolveTemplateFile` non-regression; `ConfigFileManager` `writeFile` extension whitelist; `duplicateFile` extension whitelist; `renameFile` extension whitelist. For each, cite the mechanism (`containsDangerousToken` delegation / already-hardened / `pathinfo` extension check), the rejection contract (`false` / `null` / `\InvalidArgumentException`), and the exact PHPUnit method that pins it. Any surface with no pinning test, a single-caller render fix, a classic-branch regression, or an over-tight whitelist is a finding recorded here and in Section 1.

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior report exists — this is then a re-review; scope the diff to remediation commits per the template). Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation` decision.
