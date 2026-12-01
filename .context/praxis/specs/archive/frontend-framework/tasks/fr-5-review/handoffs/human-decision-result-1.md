# Human Decision — fr-5-review (Phase 5, wireframe route)

Recorded by the orchestrator from the main-thread decision gate. The human was presented the Phase 5 review report's findings across the three gates and responded verbatim:

```
code: fix all
lessons: approve
templates: approve
```

## Decision 1 — Code Findings (incl. Phase-5 sidebar): REQUEST_CHANGES — fix all

The human directed that **all** code findings be fixed. Both findings are Low; both route to review-fix:

- **L1** — Scenario 1's throwaway-fixture `sitemap.md` purpose/CTA excerpt is not independently re-verifiable post-cleanup, because the throwaway fixture was removed at validation close and its literal `sitemap.md` content was not inlined into `generator/validation-evidence.md`. **Fix**: inline the throwaway fixture's `sitemap.md` content (the `## Starter-kit try page` block with its `page: "fr5-page"` / `purpose` / `intent` / `primary-cta` / `user-flow`) into the Scenario 1 "Fixture setup" section of `generator/validation-evidence.md`, so the quoted purpose/CTA excerpt is verifiable against the inlined record even though the on-disk fixture is gone. Do NOT recreate the on-disk fixture; inline the content only.
- **L2** — the generator handoff (`handoffs/generator-result-1.md`, Coordination notes) misattributes the Element 4 template-parity re-audit to Phase 7: spec.md's only Phase-7 `cross-source-schema-parity` audit is scoped to the **pin** schema, not the wireframe's `priority-guide.md` / `page-scaffold.md` templates. **Fix**: correct the Coordination-notes prose in `generator-result-1.md` to state that the wireframe Element 4 template parity was verified at authoring time (this task) and is not the subject of the Phase-7 pin-schema parity audit.

### Phase-5 sidebar resolutions (accepted — none routes to fix)

Accepted as confirmed by the review report's Appendix A/B, independently re-run by the reviewer:
- **Conversational-archetype conformance + two-stage gate** — accepted: phase-gated main-thread workshop, verbatim gate sentence once per phase (4 hits), gate-collapse-forbidding preamble present, single-voice / no-sub-agent statement present, and the content-before-layout gate closes the taste-free content stage before the layout stage opens.
- **Taste-free content-first discipline** — accepted: Element 3 carries the explicit rule, and the recorded content-stage response carries no colour/type/layout/component decisions.
- **Behavioural-evidence integrity** (`conversational-skill-validation-discipline`) — accepted: main-thread run, verbatim excerpts confirmed against live sibling sources, genuine wait at the content gate (no auto-dispatch), throwaway fixture cleaned up.
- **Portability** — accepted: zero subject/project identifiers baked in; `website` appears only as the illustrative `e.g.` form.
- **wireframe schema-parity (two templates)** — accepted: Element 4 byte-matches both fr-1-3 templates + spec Data Models (11/11 keys), `page` equals `sitemap-ref` and is named the downstream cross-reference key, runtime-re-read embedding present.

## Decision 2 — Lessons: APPROVE

Accept the reviewer's disposition: both prescribed lessons (`conversational-skill-validation-discipline` w4, `spec-assumption-verification` w3) genuinely applied and effective; no weight change and no new lesson. Nothing to apply in the lessons catalogue.

## Decision 3 — Template Catalogue: APPROVE (apply all three recommendations)

Apply all three forward-looking template-catalogue recommendations from the review's Section 3:
1. (medium) Add guidance that a behavioural-validation generator should **inline the throwaway fixture's content into the evidence record before cleanup**, so quoted excerpts stay verifiable after the fixture is removed (closes the Behavioural-S verifiability tension L1 surfaced). Apply to the conversational-validation guidance in the appropriate praxis generator template.
2. (low) Change the portability project-tooling sweep guidance to a **word-boundary invocation pattern** (e.g. `npm run|docker |vite |node scripts/`) rather than the bare `make ` substring, which false-positives on the English verb "make" in facilitator prose.
3. (low) Name the **partial-AVL "edit the evidence cells, leave Current Status at Pending" disposition** explicitly as a third option in the AVL-audit guidance, so a first-partial-evidence phase records grounded evidence without flipping the row to Confirmed/Refined.

## Routing

REQUEST_CHANGES → review-fix (scoped to L1 + L2 + the three template-catalogue updates; no lesson changes) → documentation.
