# Protected Seam for an Untestable Global Framework Helper

**What we learned**: When a task must unit-test that a service method forwards data into a *global* framework helper that is undefined in the plugin-only PHPUnit bootstrap (here Sage's `view()`, because the theme never loads under plugin tests), funnel the call through one thin `protected` seam method so a test subclass can override it and capture the exact argument array — rather than attempting a real-Blade fixture, a global function mock, or a runkit redefinition. The seam is a pure pass-through with zero production-behaviour change; it exists only so the test can observe the forwarded arguments. Confirm the seam's necessity empirically (a throwaway probe test that calls the real path and fails on the undefined global), then delete the probe.

**Origin story**: lpl-2-1 (live-preview-lifecycle Phase 2, 2026-07-16). `SectionRenderService::renderSection($sekAttr='')` had to be unit-tested for its `$sekAttr` threading into `view()`, but `view()` is a Sage/Acorn global that is not callable in the plugin-only PHPUnit bootstrap. The task brief said "follow the file's existing stub/override approach", but `renderSection` had no existing seam. The generator resolved it by routing both view callers through a single `protected function callView(...)` method; a `TestablePreviewController`-style subclass overrides `callView()` to capture the exact argument array, so `SectionRenderServiceTest` asserts the threaded `$sekAttr` without ever invoking real Blade. The generator flagged the pattern for the lessons index in its process reflection; the reviewer confirmed it as a pure pass-through added only for testability (a throwaway probe test proved `view()` was uncallable, then was deleted).

**When it applies**:
- Unit-testing that a PHP service method forwards arguments into a framework global (`view()`, `app()`, container helpers) that the plugin-only test bootstrap does not define
- Any single-call-site forward into an undefined global where you need to assert the *arguments*, not the rendered result
- When the alternative would be a heavyweight real-Blade / real-container fixture or a fragile global-function mock

**Counter-examples**:
- The global helper IS defined in the test bootstrap — call it directly, no seam needed
- You need to assert the *rendered output*, not the forwarded arguments — a real fixture is the right tool
- The forward happens at 3+ call sites with divergent shapes — consider a small collaborator object injected via constructor rather than a `protected` override seam

**Validation**: 1 validation — lpl-2-1 (live-preview-lifecycle Phase 2). `callView()` seam funnels both view callers through one method; test subclass overrides it to capture the argument array. Repo/bootstrap-specific (weight 2). Promote if a second PHP-service test task reaches for the same seam.
