## Session 9 - 2026-08-31T18:30:00Z

### Task: skt-2-review - Phase 2 review — runtime Google Maps key
**Status**: passed
**Complexity**: 1hr
**Review Type**: phase-review

### Summary

Phase 2 review closed with an overall verdict of APPROVE. The runtime Google Maps key refactor across skt-2-1 and skt-2-2 is mechanically sound, end-to-end wired, and browser-verified in both the key-set and key-unset states. No key is compiled into the free bundle (verified independently with bundle-content grep). The review-fix step applied four lesson and template sharpening edits with no source code changes required. Phase 2 is complete and ready for Phase 3 initiation.

### Review Findings

**Section 1: Code Findings** — One Low finding (L1): `.env.example` at line 1 still documents the now-dead `VITE_GOOGLE_MAPS_KEY` build-time variable. After this phase, nothing in `src/` reads that variable — the key is sourced exclusively from the runtime `sek_google_maps` WordPress option. The `.env.example` entry is now misleading documentation with no functional or security impact (the local `.env` is git-ignored, so the real-looking key value is not committed). The developer-facing risk is a wasted debugging cycle for someone following the stale `.env.example` pattern. L1 was explicitly left as a routine follow-up per the human decision on code findings; no remediation was applied at this step.

All other severity categories (Critical, High, Medium) returned zero findings. The review verified the full end-to-end channel: `$cmsData` emitters (MetaBox and AdminPages) both carry the fields; `WordPressProvider` populates `contextValue` with the fields present in the dependency array (stale-value trap avoided); all three runtime consumers (`GoogleMapsProvider`, `MapField*Inner`, `LocationField*Inner`) read via `useCms()`. Browser verification confirmed the key-set path renders the map and the key-unset path displays the placeholder pointing at "Config Editor → Google Maps". Bundle rebuild from clean verified zero `VITE_GOOGLE_MAPS` in both profiles' rebuilt outputs and confirmed `googleMapsKey` runtime read present.

**Section 2: Lessons** — The review recommended sharpening one existing lesson with no new lessons or deprecations. `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) required clarification for the case where Vite's content hashing is deterministic and the source was already rebuilt upstream: in this scenario, the before/after content hash will be *identical* (byte-perfect deterministic build), not transitioning as the lesson's current framing implies. The correct freshness signal becomes a **bundle-content grep** for the new runtime symbol present (`googleMapsKey`) and the removed build-time symbol absent (`VITE_GOOGLE_MAPS`) — not a hash transition. skt-2-2's evaluator derived this correctly on its own; codifying it in the lesson prevents a future evaluator from either forcing a spurious edit to manufacture a hash change or misreading an identical hash as stale.

**Section 3: Templates** — Three recommendations routed to the template catalogue and applied by review-fix: (1) fix stale repo-root `dist/assets/main-*.js` path in evaluator bundle-rebuild sub-phase to the actual per-profile outDirs (`site/web/app/plugins/section-editor-kit/dist/assets/` for free, `site/web/app/plugins/section-editor-kit-pro/dist/assets/` for premium), adding a note that the bare repo-root `dist/` is pre-no-dev-harness cruft; (2) add a caution about `render(`↔`rerender(` substring-collision risk when bulk-editing test files, recommending an anchored `\brender\(` match or a post-hoc `rerender(` grep; (3) add a step to the react-component generator for extending widely-consumed interfaces with required fields: after interface extension, `rg` for all object-literal construction sites beyond the runtime-read list and fix in-scope with defaults matching the shared test factory.

### Phase-Specific Acceptance Verification (All PASS, Verified Independently)

1. **Settings API integration** — `SEK\Settings` class registers `sek_google_maps` array option via WordPress Settings API with defensive sanitize callback; static `getGoogleMapsConfig()` getter coerces missing/non-array sub-keys to empty strings; submenu gates on `manage_options` capability; `renderSettingsPage` uses standard `settings_fields()`/`options.php` envelope with `settings_errors()` call and full `esc_html`/`esc_attr` escaping.
2. **Dual-emitter wiring** — Both `$cmsData` emitters carry the two new fields: `MetaBox.php::buildEditorConfig()` threads `googleMapsKey`/`googleMapsMapId` into the payload for post-editor context; `AdminPages.php::renderSettingsPage()` emits for the config-editor page. No single-emitter gap.
3. **Runtime context population** — `WordPressProvider` parses the full `data-cms` payload into `CmsData` with no field whitelist; the two new fields flow straight through to `contextValue` memo; both fields are listed in the dependency array (stale-value trap prevented).
4. **Three-consumer read pattern** — All three build-time reads are converted: `GoogleMapsProvider` reads the key via `useCms()` (top-level body); `MapField*Inner` and `LocationField*Inner` read the map-id via `useCms()` (correct scope). No read was missed; no read remains build-time.
5. **Bundle content freshness** — Clean rebuild from deleted `dist/` directories in both profiles; deterministic content hashing; a grep of the free bundle confirms `googleMapsKey` runtime read present and zero `VITE_GOOGLE_MAPS` matches in any profile.
6. **Degrade-when-unset behaviour** — `GoogleMapsProvider`'s placeholder `if (!apiKey)` branch is preserved and points at "Config Editor → Google Maps" instead of `.env`; `mapId = googleMapsMapId || 'DEMO_MAP_ID'` fallback active; browser screenshots captured in both states.

### Human Decisions (Recorded 2026-08-31T16:22:01Z)

**Decision 1 (Code Findings):** APPROVE — L1 (.env.example stale entry) left as a routine follow-up, not remediated this phase. No code changes required; phase merges as-is.

**Decision 2 (Lessons):** Approved. Apply the `bundle-rebuild-precondition-for-typescript-regressions` sharpening (no weight change) adding the deterministic-hash / identical-hash sub-case where bundle-content grep (not hash transition) is the freshness signal.

**Decision 3 (Template Catalogue):** Approved all three recommendations. (1) Fix stale `dist/assets/` path in evaluator template to per-profile outDirs with note on bare repo-root cruft; (2) add `render(`↔`rerender(` substring-collision caution to react-component generator; (3) add interface-extension grep step to react-component generator.

### Remediation Applied (Review-Fix Step, Session-008)

**Code changes:** None. Review Section 1 returned APPROVE with one Low finding explicitly left as a routine follow-up; no source code modifications were applied.

**Lesson updates:** `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` — added a "Deterministic-hash / identical-hash case" paragraph explaining that when Vite's content hash is deterministic and the source was already rebuilt upstream, the byte-identical chunk results in no hash transition (expected, not stale); the fallback freshness signal is a bundle-content grep for the new runtime symbol present (`googleMapsKey`) and removed build-time symbol absent (`VITE_GOOGLE_MAPS`); advised not to manufacture a spurious edit to force a hash change. `.context/praxis/lessons/index.yaml` — summary extended with deterministic-hash sub-case clause; weight 5 and `total_lessons: 74` unchanged.

**Template catalogue updates:**
- `.context/praxis/templates/evaluator/prompt.md` — corrected pre-rename `site/web/app/plugins/wp-component-editor{,-pro}/dist/assets/main-*.js` references to `site/web/app/plugins/section-editor-kit/dist/assets/` (free) and `site/web/app/plugins/section-editor-kit-pro/dist/assets/` (premium) in the bundle-freshness sub-phase; added note that bare repo-root `dist/` is stale pre-no-dev-harness cruft; added bolded callout that when the build is deterministic with an already-rebuilt upstream source, the freshness signal is a content grep (new symbol present, old symbol absent), not a hash transition.
- `.context/praxis/templates/generator/react-component.md` — added bolded caution on `render(`↔`rerender(` substring collision when bulk-editing test files, recommending an anchored `\brender\(` match or a post-hoc `rerender(` grep; RTL's `rerender` takes no options argument, so naive `sed` corrupts the calls.
- `.context/praxis/templates/generator/react-component.md` — added bolded step for extending a widely-consumed interface with a REQUIRED field: `rg` every object-literal construction site beyond the task's runtime-read list and fix in-scope with defaults matching the shared test factory, including an example `rg` invocation.

**Validation:** No code-validation gates applicable — all edits are Markdown plus one YAML index-summary string. `.context/praxis/lessons/index.yaml` re-parsed clean (74 entries, `total_lessons: 74`). No runtime source, build-profile source, field-types YAML, or PHP was touched; the phase review's "green at HEAD" gate results remain valid.

### Coordination Notes

The skt-2-1 → skt-2-2 open COORDINATION-NOTE tracking the `data-cms` key contract ("Contract for skt-2-2: `googleMapsKey`, `googleMapsMapId`") was consumed by skt-2-2 during its runtime read and is now closed. skt-2-2's generator handoff confirms the contract matched exactly with no shape churn. The coordination token has been flipped to `(closed: phase-2-review)` in session-008.md.

### Assumption Validation Log Audit

The spec's Assumption Validation Log (spec.md rows A1–A9) was reviewed for closure opportunity at this phase boundary:

- **A7** ("The Maps key can be moved to a runtime global fed by an editable setting") moves to **Confirmed** (Validated When: Phase 2; Method: browser check on the free site with key-set and key-unset states, plus independent bundle-content verification). The full channel is intact and verified: editable WordPress setting → emit to `$cmsData` → parse in React context → read via `useCms()` → browser render with key or fallback placeholder.
- **A1–A6, A8, A9** remain at their current status (Pending or Confirmed per prior phases). Phase 2 does not exercise the theme-side rendering, preview hardening, or parity-maintenance infrastructure those assumptions govern.

### Out-of-Scope Residue (Noted, Not Actioned)

One Low finding left as a routine follow-up (L1: stale `VITE_GOOGLE_MAPS_KEY` in `.env.example`) — will be addressed in a follow-up task outside this phase.

The review-fix step noted a broader `wp-component-editor` → `section-editor-kit` path staleness in `templates/evaluator/prompt.md` outside the bundle-rebuild sub-phase (§113–114 for PHPUnit `docker exec` and §121–142 for Build Invariants `grep` snippets) — these still carry the pre-rename path and will silently no-op. This is a candidate for a project-wide WCE→SEK path-hygiene sweep in a future cleanup task.

### Lessons Applied

`bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — Sharpened at this review step with the deterministic-hash sub-case. Lesson reinforcement recorded in session-008 by review-fix; application to future phases (Phases 5, 6) deferred.

### Next Action

Phase 2 is complete. Advance `current_phase` to 2 and `next_task` to skt-3-1 (first pending Phase 3 task with satisfied dependencies). Phase 3 introduces the theme-agnostic live preview via a render-mode filter, a classic templatePath→PHP resolver, and traversal hardening — laying groundwork for the Sage and classic PHP starter kits to follow.
