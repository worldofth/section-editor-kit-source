# Human Decision — wpi-4-review

**Date**: 2026-05-22
**Decider**: human (Tom)
**Mode**: in-pipeline human-decision step

---

## Decision 1 — Code Findings

Findings reviewed in order. Human decisions captured per finding.

### Process observation — finding-id prefix drift

The human flagged that the review's finding-id prefix scheme used `F-1..F-6` rather than the canonical `M1..Mn` / `L1..Ln` (severity-prefixed) scheme used in prior reviews. This is a **structural drift in the phase-review prompt** — not a blocker for this gate but should be corrected in the phase-review template / prompt before the next phase review fires. Recorded here so the next review-fix or template-pass can address it.

### Per-finding decisions

| ID  | Severity | Description (short) | Decision    | Notes |
|-----|----------|---------------------|-------------|-------|
| F-1 | Medium   | wpi-4-2 handoff omits `src/App.tsx` from Files-changed | **Accept**  | Doc-only inaccuracy, no fix; recorded so it's visible at full-spec close |
| F-2 | Medium   | Vitest `feature detection` describe block doesn't exercise IIFE early-exit; test name mismatches assertion | **Fix**     | Add `vi.isolateModules()` test importing with `window.YoastSEO = undefined`; rename existing test |
| F-3 | Medium   | Assumption A3 (≥5-section page-size criterion) closes Phase 4 Pending | **Fix — option (a)** | Author a 5+ section fixture post on the free site via `wp post create` + `wp post meta update _wce_data`; re-measure keystroke→cachedHtml→refresh latency; record result on A3 |
| F-4 | Medium   | `architecture/overall-architecture.md` not updated despite wpi-4-1 declaring it in `diagrams:` | **Fix — option (a)** | Add a "WordPress Integration Bridge" sub-diagram to `.context/praxis/diagrams/architecture/` showing AssetLoader → bundle enqueue → REST consumption, with the Yoast bridge as the first inhabitant |
| F-5 | Low      | wpi-4-1 validations include `php-test` but no new PHPUnit covers `AssetLoader::enqueueYoastIntegration` | **Fix**     | Add `AssetLoaderTest::testEnqueueYoastIntegrationBailsWhenManifestNull`, `…BailsWhenWPSEOVersionUndefined`, `…EmitsAdminNoticeWhenWPSEOOld`, `…EnqueuesWhenWPSEOCurrent` |
| F-6 | Low      | Sentinel MutationObserver pattern undocumented in `yoast-bridge-architecture.md` | **Fix**     | Append a paragraph to `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md` (Editor-data change boundary section) noting that `YoastSEO:ready` fires before React hydration and that the subscriber must handle the `.cf-section-editor`-not-yet-mounted case via a body-level sentinel MutationObserver |

**Decision 1 aggregate**: 1 finding accepted (no fix), 5 findings approved for review-fix.

---

## Decision 2 — Lesson Recommendations

Section 2 recommended **no new lessons**.

**Human decision**: **Confirm "no new lessons"**.

The five prescribed lessons on wpi-4-2 (`module-store-subscribe-before-publish-effect-ordering`, `wp-apifetch-parse-false-rejects`, `acceptance-criteria`, `test-failures-never-out-of-scope`, `live-user-reproductions-belong-to-agent-browser-not-playwright`) adequately covered the Phase 4 surface. The two candidate patterns (YoastSEO-ready timing race; in-scope predecessor-bug fix as boundary-override) have only one application each — revisit at full-spec close or if a second application surfaces.

**Decision 2 aggregate**: No new lessons to draft.

---

## Decision 3 — Template Catalogue Recommendations

| ID  | Type | Target | Decision |
|-----|------|--------|----------|
| 3.1 | Template modification | `.context/praxis/templates/generator/general.md` + `.context/praxis/templates/generator/react-component.md` (Boundaries section) — add "primary-deliverable-blocking latent bug" pre-approval paragraph | **Approve to apply** |
| 3.2 | Selection-guidance update | `.context/praxis/templates/composition-diagram.md` (or wherever generator-template selection is documented) — note that `react-component.md` is the correct template for non-JSX TS modules consuming apiFetch / Vitest-mocking disciplines | **Approve to apply** |
| 3.3 | Confirmation / no change | `integration-sites.md` four-touchpoint inventory pattern proved load-bearing | **Confirm — no change** |

**Decision 3 aggregate**: Both 3.1 and 3.2 approved to apply; 3.3 confirmed as-is.

---

## Final Verdict

**REQUEST_CHANGES**

Review-fix step should execute against the explicit scope below. The 1 accepted-without-fix finding (F-1) is recorded as accepted and does not enter the review-fix scope.

---

## Review-Fix Scope

The review-fix subagent should address the following items. Items are grouped by deliverable type.

### Code / test fixes

- **F-2 fix**: in `src/integrations/yoast/index.test.ts`, add a new test block using `vi.isolateModules()` (or a separate test file) that imports `src/integrations/yoast/index.ts` with `window.YoastSEO = undefined` set BEFORE the module is imported, asserting:
  - The IIFE's feature-detect early-exit branch executes (`if (!window.YoastSEO?.app?.registerPlugin) return`)
  - No MutationObserver is attached to `document.body`
  - No `apiFetch` is called
  Additionally, rename the existing `feature detection` describe-block test from "does not throw and does not call apiFetch when called with undefined YoastSEO" to a name that accurately reflects what it asserts (e.g. "triggerFetch tolerates undefined YoastSEO.app.refresh").

- **F-3 fix**: author a ≥5-section fixture post on the free site via `make wp SITE=free -- post create ...` (or `wp post create` + `wp post meta update _wce_data` chain). Re-measure keystroke→cachedHtml→refresh latency using `agent-browser` instrumentation. Record the measured latency on the A3 row of `.context/praxis/specs/wordpress-integrations/spec.md` along with the fixture post ID and section count, and mark A3 status as `Passed` (or `Refined-pending` if the measurement reveals a real regression). Update the related sections of progress documentation if needed.

- **F-5 fix**: add the following PHPUnit tests to `site/web/app/plugins/wp-component-editor/tests/AssetLoaderTest.php` (or wherever the existing AssetLoader test sits):
  - `testEnqueueYoastIntegrationBailsWhenManifestNull`
  - `testEnqueueYoastIntegrationBailsWhenWPSEOVersionUndefined`
  - `testEnqueueYoastIntegrationEmitsAdminNoticeWhenWPSEOOld` (version < 24.6)
  - `testEnqueueYoastIntegrationEnqueuesWhenWPSEOCurrent` (version ≥ 24.6)
  Each test should target the version-gate direction so a future edit flipping `'<'` to `'>'` would fail. Run `make test` and confirm all pass.

### Documentation fixes

- **F-4 fix**: create a new diagram at `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` (or similar canonical path under `architecture/`) showing the AssetLoader → bundle enqueue → REST consumption flow, with the Yoast bridge as the first inhabitant. The diagram should be coarse-grained enough to admit future WordPress-plugin integrations (e.g., Phase 6's premium shortcode field bridge) without restructure. Update `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` so the `diagrams:` entry for wpi-4-1 points at this new diagram (or leave the existing `overall-architecture.md` reference and add the new diagram alongside — whichever is closer to convention in the repo).

- **F-6 fix**: append a short paragraph to `.context/praxis/specs/wordpress-integrations/tasks/wpi-4-2/generator/yoast-bridge-architecture.md` under the "Editor-data change boundary" section (or the closest equivalent heading) noting:
  > `YoastSEO:ready` fires on jQuery body-listener resolution and can fire BEFORE the React tree mounts `.cf-section-editor` on the post-edit screen. The subscriber must handle the `.cf-section-editor`-not-yet-mounted case — the canonical pattern is a body-level sentinel MutationObserver that watches for the editor mount, disconnects, and then attaches the real debounced subscriber. See `src/integrations/yoast/index.ts:184-211` for the reference implementation.

### Template fixes

- **3.1 fix**: add the "In-scope override for primary-deliverable-blocking latent bugs" paragraph (verbatim from Section 3.1 of the review) to the Boundaries section of:
  - `.context/praxis/templates/generator/general.md`
  - `.context/praxis/templates/generator/react-component.md`

- **3.2 fix**: add the `react-component.md` selection-criterion note to the canonical generator-template selection guidance document. The reviewer suggested `.context/praxis/templates/composition-diagram.md` as the likely location — verify the actual location and add the note where generator templates are documented as selectable.

### Phase-review prompt improvement (process observation, not in scope for review-fix this round)

The human flagged that the phase-4 review used `F-1..F-6` instead of the canonical `M1..Mn` / `L1..Ln` severity-prefixed finding-id scheme. The review-fix subagent should NOT address this in the current round (it's a meta-process gap, not a code/doc finding). Track for the next phase-review-prompt refinement pass — likely a one-line correction in `.context/praxis/templates/review/phase-review.md` (or wherever the phase-review prompt's finding-id scheme is documented).

---

## Task Status Intent

```yaml
task_status_intent:
  status: passed                      # contingent on successful review-fix execution
  failure_count: 0
  reason: ""
```

If review-fix runs cleanly against the scope above, the documentation step should record `status: passed`. If review-fix reports any partial or failed application, the documentation step should record `status: failed` with `reason: "review-fix did not fully apply"` and surface to the human.
