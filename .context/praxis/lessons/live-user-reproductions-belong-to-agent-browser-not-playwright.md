# Live user reproductions belong to agent-browser, not Playwright

**What we learned**: When a task's acceptance criterion is "validate against this named live-site post" — typically a manual-test reproduction the user surfaced, with DO-NOT-REVERT markers on specific posts and a specific section/page fixture (e.g., post 222 / 224 with `header-5.yaml` migrations on the premium docker site) — the browser-gate is `agent-browser`, NOT Playwright. The Playwright regression spec is a separate, downstream task that runs against a synthetic mu-plugin / e2e-fixtures shape, not against the live post. Carve any Playwright regression spec out of the original implementation task; do not author a Playwright spec inside the same task that validates against the live reproduction.

**Origin story**: Phase 7.5 of inactive-fields-and-migrations shipped six tasks closing five manual-test findings (MT-1..MT-5) the user surfaced after Phase 7 review against the live premium docker site. ifm-7.5-1 (the TS edit-time recursive walker for section-scoped migrations) was scoped to include both the implementation AND a Playwright regression spec covering the descent shape. The generator burned three iterations on Playwright fixture mechanics with the implementation code passing every gate (type-check, lint, vitest, build:free, build:premium, make test), because the Playwright path was attempting to reproduce the live shape via a synthetic post-type fixture that didn't match the live `page_tabs → content_tab → content` nesting. The user intervened mid-task to:

1. Drop the Playwright spec from ifm-7.5-1's scope.
2. Raise ifm-7.5-1's iteration tolerance to 10 and let the implementation land.
3. Carve the Playwright spec out to a separate downstream task (`ifm-7.5-e2e-1`) — a Phase 7.5 follow-up.
4. Use agent-browser against the live premium docker site (posts 222/224) as the browser-gate for the implementation task itself.

The intervention is captured in the task's `last_failure_reason` and as a budget-counted deviation. It is also captured as user-feedback in the user memory tree (`feedback_live_repro_use_agent_browser.md`).

The underlying friction: a Playwright spec needs a deterministic synthetic fixture (mu-plugin-registered post type + Vitest-style assertions). A live-site reproduction needs the actual live page-type shape, which lives outside the Playwright fixture surface. Trying to reconstruct the live shape inside Playwright's globalSetup is a parallel implementation of the live shape — each tweak to the live shape (a new tab, a renamed section) requires a parallel tweak to the Playwright fixture, and the two drift silently. Three iterations on fixture mechanics is the canonical signal that the wrong tool is being used.

**When it applies**:
- Task acceptance criterion names a specific live-site post with a DO-NOT-REVERT marker.
- Task brief contains a `live-fixture.md` static-context file enumerating named posts.
- Task targets the user's own manual-test reproduction as the verification surface.
- The validation surface is the live `_wce_data` shape of an existing production post.

**Counter-examples**:
- Tasks whose verification surface is a synthetic fixture (clean post-type registered via mu-plugin, freshly seeded `_wce_data`) — Playwright is the right tool, and the task should compose `generator/playwright-spec.md` or `generator/playwright-spec-multi-layer.md`.
- Tasks whose downstream deliverable IS a Playwright spec (e.g., "author a regression spec covering the descent shape" as a standalone task carved off after the implementation lands) — same as above, Playwright is the right tool because the verification surface is now synthetic by construction.
- Tasks where the user-visible browser check is just a smoke-test ("confirm the page loads") — agent-browser is fine but not load-bearing; either tool works.

**Operational shape (the carve pattern)**: when a phase has a manual-test reproduction:
- The implementation task uses agent-browser as the browser-gate. Static-context briefing includes the named posts + DO-NOT-REVERT markers.
- A separate Playwright regression task is created alongside (or carved out mid-phase if the original task's scope underestimated it). Its name carries `-e2e-` or similar; its fixture is a synthetic mu-plugin shape that mirrors the descent depth of the live reproduction.
- The two tasks share the implementation under test but diverge on verification surface. Iteration burn in either is a signal the wrong surface is being used.

**Validation**: Two demonstrated applications.

1. **Phase 7.5 origin** — ifm-7.5-1 burned three iterations on Playwright fixture mechanics against the live `header-5.yaml` reproduction (posts 222/224); user-process-correction created ifm-7.5-e2e-1 as the carved follow-up and the implementation task landed via agent-browser as the browser-gate.
2. **Phase 7.7 clean re-application** — ifm-7.7-2 (mass-migration content-type preview zero-results) applied the discipline cleanly without re-derivation. Browser gate was agent-browser against the live premium docker site for the `main.yaml` working-tree repro (handle rename + delete migration). No Playwright spec authored inside the task; the working-tree fixture was preserved per the live-user-reproduction-preservation companion pattern. Confirmed in ifm-7.7-review (L-rec-4) as a clean second-time application.

Weight 4 (core) after the second clean application — the discipline now has a phase-spanning track record and the pattern is now well-internalised across task-creation and generator surfaces.
