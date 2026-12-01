# Full-Spec Review — wordpress-integrations

You are conducting the closing full-spec review for the `wordpress-integrations` spec. This is a holistic cross-phase review that assesses how Phases 1–6 fit together as a coherent whole, not a re-run of any individual phase review.

This prompt adapts `templates/review/full-spec-review.md` for this spec's specific scope. Read `full-spec-review.md` in full first — its three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is non-negotiable. This prompt adds spec-specific focus areas as appendices after Section 3, never as competing top-level sections. Phase 4 / Phase 6 review prompts in this spec are the canonical worked examples of the appendix pattern.

Working directory: `/data/projects/wp-component-editor/`

## Context

- `spec_name`: `wordpress-integrations`
- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `review_type`: `full-spec-review`
- `phase_number`: 999 (closure phase)
- Scope: six implementation phases (1–6) plus their per-phase reviews; closure phase 999 contains this task and `wpi-final`.

## Context Loading Procedure

Per `templates/review/full-spec-review.md` Context Loading section, in order:

1. **Spec and plan**: read `.context/praxis/specs/wordpress-integrations/spec.md` (including the Assumption Validation Log table A1–A7) and `.context/praxis/specs/wordpress-integrations/project-plan.md` (6 phases, 15+ tasks as planned; 27 tasks actually shipped per `tasks/index.yaml` meta count).

2. **Task index**: read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Note all 27 task entries across 7 phase groupings (six implementation phases + phase 999 closure). Capture the `meta.deviation_tracking` block (`current_count`, `tasks_with_deviations`) — it is one of the spec's correctness gates.

3. **Task-creation handoffs**: for each implementation task across all six phases, read `tasks/<task-id>/handoffs/task-creation-result.md`. This is the input for the Task Design Assessment dimension (Section 3) — compare author intent against actual execution outcome.

4. **All progress sessions**: read `.context/praxis/specs/wordpress-integrations/progress/index.yaml`, then read ALL session `.md` files (not filtered by phase). The session arc is the canonical narrative of the spec's evolution.

5. **Previous phase reviews**: read all six phase reviews under `.context/praxis/specs/wordpress-integrations/reviews/`:
   - `phase-1-review.md`
   - `phase-2-review.md`
   - `phase-3-review.md`
   - `phase-4-review.md`
   - `phase-5-review.md`
   - `phase-6-review.md`
   These define what was already caught and addressed; the full-spec review's job is to identify what spans across them.

6. **All changed files**: `git log --oneline` to identify the spec's commit range, then `git diff <first-spec-commit>~1..HEAD --name-only` for the full list. Read changed files in their current state for cross-phase consistency analysis.

7. **Lessons**: read `.context/praxis/lessons/index.yaml`, then read detail files for every lesson prescribed across any phase task. The aggregate set is large (~14 unique lessons across the six phases); read all of them — cross-phase lesson application assessment is in scope.

8. **Config**: read `.context/praxis/config/commands.json` for validation command identifiers.

## Cross-Phase Deviations Catalogue (Briefing)

Use this catalogue to ground the cross-phase analysis. Each entry quotes the load-bearing deviation description verbatim from the per-phase reviews and progress sessions; do NOT paraphrase when referencing these in findings.

### Phase 2 — Test-compat constructor deviations
> "PreviewController::__construct accepts ?SectionRenderService = null instead of required parameter" — pre-approved; LogicException guard in production.
> "RestController::__construct accepts ?SectionRenderService = null instead of required parameter" — pre-approved; same guard pattern.
> "renderFragmentView() retained as thin delegate instead of deleted" — pre-approved; test-seam design.

### Phase 3 — Briefing inaccuracy + follow-on
> Phase 3 L1: "predecessor-output briefing asserted `wp_kses_post` preserves CF7 `<form>`/`<input>` HTML, but WP 6.9.1 strips both — caught by evaluator iter-2 path, added regression test `test_wce_text_strips_form_elements_in_kses_context`". This is the seed of the Phase 6 cross-phase remediation.
> Phase 3 L4: "Pre-existing schema drift, not introduced by Phase 3. Sweep correctly rewrote the Blade-side handle as written per the frozen-inventory contract. Deferrable follow-on."

### Phase 4 — Yoast bridge defensive choices + in-scope bug fix
Seven pre-approved bridge implementation choices (boundary-mechanism MutationObserver, post-ID DOM reader, values-reader global, apiFetch parse:true, single-file split, etc.). One in-scope bug fix:
> "SectionRenderService::descendFields() reads templatePath from $sectionConfig first, fallback to $instanceEntry" — in-scope bug fix per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3).
> "Sentinel MutationObserver on document.body watches for .cf-section-editor to appear before attaching real observer" — implementation detail discovered during browser validation; fixes race when YoastSEO:ready fires before React mounts.

### Phase 5 — TanStack Query migration deviations
> "createNonceMiddleware and createRootURLMiddleware accessed as properties on apiFetch default export, not named imports" — package exports shape differs from spec anticipation.
> "Heartbeat listener test verifies mutation contract via simulation rather than jQuery callback capture" — module initialises at import time before test can stub.
> "Bootstrap reads nonce from first container's data-cms script in multi-container architecture" — existing multi-container pattern.
> wpi-5-3: "LinkField migration folded into this task as fifth useContentSearch consumer discovered during narration" — scope expansion required by `refactors-replace` discipline; `predecessor-scaffolding-cleanup-at-contract-shift` applied cleanly.
> wpi-5-4: deferred non-admin paths for UserField/MenuField (`restrictToAuthors`, `edit_theme_options`); deferred live `refetchOnWindowFocus` (code-analysed per `browser-crash-fallback-via-analysis`).

### Phase 6 — Cross-phase remediation + premium-build deviations
> wpi-6-4: "Cross-phase remediation of wpi-3-1 latent bug: removed wp_kses_post call from wce_text() so render-time behaviour mirrors WP core's the_content filter chain. Restores Phase 3 acceptance criterion (CF7 forms render correctly on the published frontend)." — pre-approved; budget-counted.
> wpi-6-4: "Trust-model decision: <script> tags now survive wce_text() render-time pass-through. This matches WP core's the_content semantics (admins with unfiltered_html can author scripts in post content); the field is trusted-editor-content and save-time kses is the canonical security boundary."
> wpi-6-4: "PHP 8.2 array-cast deviation from prompt: compose helper returns '' for non-shortcode arrays instead of attempting cast which would raise TypeError." — NOT pre-approved at task-creation time; surfaced at runtime and accepted by evaluator as strictly-better API behaviour.
> wpi-6-5: "vite-plugins/feature-flags.test.ts updated to include 'wordpress-shortcodes' group and 'shortcode' field in premium-profile expectedGroups/allExpectedFields, and free-profile assertions that both are false" — budget-counted; baseline failure inherited from wpi-6-1 fixed under `test-failures-never-out-of-scope`.
> wpi-6-6: three pre-approved deviations (Combobox→Select fallback, vite.config.ts define-block for __FEATURE_FIELD_SHORTCODE__, fireEvent.change instead of userEvent.type for controlled-from-outside content textarea).
> wpi-6-7: "Sage YAML fixture-setup edit: added cta_shortcode field (type: shortcode) to cta-1.yaml to provide a section where the ShortcodeField could be exercised in the test. The paired Blade template had {!! wce_text($data['cta_shortcode'] ?? '') !!} added inside the CTA component div — render-path goes through wce_text + wce_compose_shortcode_value transparently."

The deviation budget: `meta.deviation_tracking.expected_per_10_tasks: 3`, `current_count: 2` at the close of Phase 6 against 27 total tasks. Reflect on whether the budget is calibrated correctly or whether the under-count indicates the spec's task shapes were unusually-well-planned (vs. the meta-counter undercounting).

## Analysis Dimensions

Apply all eight Standard Analysis Dimensions from `templates/review/full-spec-review.md`:

1. **End-to-End Data Flow** — composer install → CF7/Yoast active → SectionRenderService → `/wce/v1/render-content/{postId}` (REST) → Yoast bridge content modification → `wce_text()` helper (frontend Blade) → `wce_shortcode()` (premium frontend Blade) → ShortcodeField (admin) → registered-shortcodes REST → CF7 form on published frontend. Trace each producer/consumer pair and verify no break.

2. **Cross-Phase Consistency** — naming, patterns, REST route conventions (`wce/v1/*`), capability gates (`edit_post` vs `edit_posts`), nonce action names (`wp_rest`), feature-flag macro names (`__FEATURE_FIELD_*__`), TanStack Query key shape (`['wp', entity, filters]`), Blade emission convention (`{!! wce_text(...) !!}`).

3. **Completeness** — compare spec.md Requirements + Acceptance Criteria against what was actually built. Drop-ins (planned but missing) and add-ins (built but not planned) are both findings.

4. **Component Boundary Analysis** — free plugin / premium plugin / Sage theme / React admin app / WP integrations (CF7, Yoast). Cross-plugin boundaries are the highest-risk surfaces. Particular focus: wpi-6-3's free→premium dependency direction (free plugin reads premium plugin's `configs/field-types/`).

5. **Previous Review Integration** — verify every finding in every phase review either landed remediation, was explicitly accepted, or carried forward to the wpi-review-full agenda. Phase 5 L1/L2/L3, Phase 6 L3/L4, Phase 2 renderFragmentView observation, Phase 3 L4 frozen-inventory follow-on — each one needs an explicit verdict.

6. **Spec Fidelity** — A1–A7 assumption row states + the spec's own Review Triggers list ("After Phase 2", "After Phase 4", "After Phase 5", "Full-spec review at completion of Phase 6", "Any phase where 3+ tasks deviate from plan"). Verify each trigger fired or was explicitly deferred.

7. **Process Observations** — aggregate `process-reflection-generator.md`, `process-reflection-evaluator.md`, `process-reflection-documentation.md` from every task across all six phases. Identify systemic friction (Docker exec permission denials, agent-browser screenshot-path patterns, runtime handoff reads vs static context, etc.). Many of these have already been captured as template-catalogue improvements at the phase review level — the cross-phase view confirms whether the improvements stuck.

8. **Task Design Assessment + Template Evolution Analysis** — across the spec, ~14 unique lessons were prescribed and one new lesson (`vi-hoisted-for-vi-mock-factory`) was authored (Phase 5). Three lesson weight bumps landed (`wp-apifetch-parse-false-rejects` 2→3 in Phase 5; `mock-referential-stability` 2→3 in Phase 5; check the lesson detail files for any other bumps). 13+ template-catalogue improvements landed across Phases 1–6. Assess the catalogue's evolution trajectory.

## Phase 999-Specific Appendices

After Section 3 (and BEFORE the final Recommendation), include `## Phase 999-Specific Analyses` with the following appendices. Each appendix layers ON TOP of the three-section spine; none of them subordinates or replaces a spine section.

### Appendix A — Dual-Write Retroactive Sweep

Per `full-spec-review.md` section 5a (Dual-Write Retroactive Sweep): for every entry in `meta.phases` of `tasks/index.yaml`, verify a canonical `reviews/phase-{N}-review.md` exists. Run the mechanical sweep:

```bash
cd /data/projects/wp-component-editor/ && \
  for phase in 1 2 3 4 5 6; do \
    test -f .context/praxis/specs/wordpress-integrations/reviews/phase-${phase}-review.md \
      && echo "OK: phase-${phase}-review.md" \
      || echo "MISSING: phase-${phase}-review.md"; \
  done
```

Expected: six `OK` lines. Phase 999 itself has its own review (this task) which is not yet written; that is correct — Phase 999 closure happens via `wpi-final`, not via a separate review document.

The dual-write discipline says every phase review must land in BOTH (a) the per-task `handoffs/review-result-{N}.md` AND (b) the canonical `reviews/phase-{N}-review.md`. Confirm both pairs are present for all six phases. Any `MISSING` line is a High-severity finding that requires propagation from the per-task handoff.

### Appendix B — End-to-End Data Flow Trace

Trace the spec's primary user journey:

1. **Setup**: developer runs `composer require` (Phase 1) → `wp plugin activate` (Phase 1) → both CF7 and Yoast active in `make wp SITE=... plugin list`.
2. **Section render service**: `SectionRenderService` (Phase 2) is consumed by `PreviewController::renderFragments()` AND by the new REST route `POST /wce/v1/render-content/{postId}` (Phase 2). Verify both consumers exist and produce byte-equivalent HTML for the same input.
3. **Yoast bridge** (Phase 4): on post-edit screen, JS bridge reads `wceCurrentValues`, listens to MutationObserver on `.cf-section-editor`, debounces section-change → fetches `/wce/v1/render-content/{postId}` → caches HTML → registers `YoastSEO.app.registerModification('content', ...)` returning cached HTML. Verify the entire chain exists and is hooked to real DOM mutations, not just unit tests.
4. **Relational fields** (Phase 5): `PostObjectField` / `TaxonomyField` / `UserField` / `MenuField` / `LinkField` all consume typed TanStack Query hooks (`usePostSearch` / `useTermSearch` / `useUserSearch` / `useMenuList`). Verify `useContentSearch` is fully deleted (`rg useContentSearch src/` returns zero) and the migration is byte-symmetric.
5. **Shortcode field** (Phase 6, premium): `ShortcodeField.tsx` is gated by `__FEATURE_FIELD_SHORTCODE__`; tree-shaken from free build; serialises to `{tag, atts, content?}`; `wce_shortcode($value)` in premium plugin composes the shortcode string and calls `do_shortcode()`; Sage theme demonstrates the consumption pattern in `cta-1.yaml` + `cta-1.blade.php`.
6. **Frontend render path**: `wce_text()` (Phase 3, free plugin, post-Phase-6 remediated) renders text/textarea/wysiwyg values via `do_shortcode()` without render-time `wp_kses_post`. CF7 forms render as functional `<form>` elements.

For each producer/consumer pair, verify a real consumer exists. Producer-without-consumer (dead REST route, dead helper) is a Medium finding; consumer-without-producer (broken link) is a High finding.

### Appendix C — Cross-Phase Remediation Audit

wpi-6-4 corrected a latent bug shipped in Phase 3 (wpi-3-1): `wce_text()` applied `wp_kses_post()` at render time, contradicting WP core's `the_content` filter chain and stripping CF7's `<form>` output. Audit the remediation's completeness:

- `wp_kses_post` is GONE from `site/web/app/plugins/wp-component-editor/includes/helpers.php`:
  ```bash
  cd /data/projects/wp-component-editor/ && rg -F 'wp_kses_post' site/web/app/plugins/wp-component-editor/includes/helpers.php
  ```
- `HelpersTest.php` was FLIPPED: the original assertion (`wp_kses_post` strips form) became the regression `test_wce_text_strips_form_elements_in_kses_context` AND a new test `test_wce_text_preserves_form_elements` asserts the new behaviour.
- `wce_compose_shortcode_value` (premium-side helper) is present, escapes attribute keys with `sanitize_key`, escapes values with `esc_attr`.
- spec.md row A7 has the post-Phase-3 audit + remediation acknowledgement appended (dated 2026-05-25).
- wpi-6-7's browser test confirms CF7 forms render as functional `<form>` elements on the published frontend (Scenario 5 functional submission, not just markup-present).
- The trust-model decision (script tags survive `wce_text` render-time) is documented somewhere prominent — assess where (docker README? plugin README? helper docblock? spec.md trust-model section?) and whether the prominence matches the cross-cutting impact (every Sage block template touched by wpi-3-2 now ships unsanitised HTML at render time).

Flag any gap as Critical (cross-phase remediations carry audit-trail load that single-phase fixes do not).

### Appendix D — Assumption Validation Log Closure

Walk the spec.md Assumption Validation Log row by row. Required final state for each row:

- **A1** — `PreviewController` sole consumer of section-render logic → expected: `Confirmed` (Phase 2, wpi-2-1).
- **A2** — Blade uses raw vs escaped → expected: `Invalidated` (codebase grep at plan time, before any Phase 3 code).
- **A3** — Yoast `content` modification accepts large HTML → expected: `Confirmed` (wpi-4-review, with 5-section fixture post 107 evidence).
- **A4** — Premium feature-flag gates new field types the same way → expected: `Confirmed` (Phase 6, wpi-6-6, tree-shake check evidence).
- **A5** — Heartbeat proactive + reactive 403 nonce-refresh → expected: `Confirmed` (Phase 5, wpi-5-4, three-request stale-nonce sequence evidence).
- **A6** — Freeform key/value attribute editor is sufficient v1 UX → expected: `Confirmed` (Phase 6, wpi-6-7, live agent-browser session evidence).
- **A7** — No theme calls `do_shortcode()` directly → expected: `Confirmed` (Phase 3, wpi-3-2), with the post-Phase-3 audit + remediation acknowledgement appended (Phase 6, wpi-6-4, dated 2026-05-25).

Any row still in `Pending` or `Assumed` state despite evidence existing in handoffs is a Medium finding — the spec is the contract.

### Appendix E — Cross-Phase Lesson Application

The spec prescribed ~14 unique lessons across its six phases. The aggregate set spans `acceptance-criteria` (4 phases), `live-user-reproductions-belong-to-agent-browser-not-playwright` (4 phases), `refactors-replace` (2 phases), `test-failures-never-out-of-scope` (3 phases), `wp-cross-plugin-hook-contract` (Phase 6 ×2), `handoff-runtime-read` (Phase 6 ×2), and others.

Assess:

- **Cross-phase recurrence**: which lessons appeared in 3+ phases? These are the spec's load-bearing disciplines. Did the application stay consistent across phases, or did later applications relax/extend the lesson's interpretation?
- **Cross-phase outcomes**: which prescribed lessons produced visible behaviour change (e.g., `test-failures-never-out-of-scope` → orchestrator fix in wpi-6-5; `live-user-reproductions-belong-to-agent-browser-not-playwright` → agent-browser was the browser-gate, no Playwright in this spec)?
- **New lessons created during the spec**: `vi-hoisted-for-vi-mock-factory` (Phase 5). Any others. Are they correctly weighted and indexed?
- **Weight adjustments landed**: `wp-apifetch-parse-false-rejects` 2→3 (Phase 5); `mock-referential-stability` 2→3 (Phase 5). Verify these stuck (check `lessons/index.yaml` for current weights). Any other weight bumps?

Surface findings in Section 1 (lesson-application gap = Code Finding) and recommendations in Section 2 (lesson catalogue evolution = Lesson Recommendation).

### Appendix F — Template Catalogue Evolution Sweep

Across the six phase reviews, approximately 13+ template-catalogue improvements landed:

- Phase 1: T1–T4 (composer-edits guidance; flag-less `make wp` plugin-list path; `EXACTLY one new heading` ambiguity clarification; static-context-declined-for-canonical-files pattern).
- Phase 2: three template improvements (test-subclass-override-collision advisory; existing-test constructor-arity-collision advisory; three PHP-evaluator papercut fixes).
- Phase 3: four template improvements (predecessor-output runtime-verification preference; rg single-quote wrapping for `{}[]` patterns; project Makefile `make wp-cli` target; MEMORY.md TinyMCE wrapper-scope snapshot pattern).
- Phase 4: two template improvements (primary-deliverable-blocking latent bug pre-approval clause; react-component.md non-JSX TS module documentation in composition-diagram.md).
- Phase 5: two template improvements (react-component.md `vi.hoisted` testing pattern section; bootstrap-architecture.md property-access form for createNonceMiddleware).
- Phase 6: Section 3 recommendations under review-fix scope (TanStack Query staleTime defaults for finite-list metadata queries; malformed-input edge-case tests for cross-source merge code; others).

For each improvement:

- Verify it landed in the template file (not just the review report). Find the template file, read the relevant section, confirm the change is present.
- Assess whether the improvement has been exercised by a later phase. An improvement that landed in Phase 1's template but was never invoked by Phases 2–6 is suspect — either the trigger pattern is rare or the template is in the wrong spot for discovery.
- Identify any improvement that was recommended but did NOT land (read each phase review's "Section 3 Recommendations" and verify each item with `Approve` verdict from human-decision actually shows up in the template file).

This dimension informs Section 3 of the full-spec report.

### Appendix G — Deferred Findings Carryforward Audit

Phase reviews explicitly deferred several Low and Medium findings. Audit each:

- **Phase 2 renderFragmentView observation** ("a future refactor could rename or eliminate `renderFragmentView` once `PreviewControllerTest.php` is restructured"): is the method still present at HEAD as a thin delegate? Is `PreviewControllerTest.php` still calling it? Is there an open follow-on task somewhere (different spec, TODO comment) that captures the intent?
- **Phase 3 L2** ("`docker exec` permission denials recurring, recommend project-level `make wp-cli SITE=... CMD='...'` target"): did the Makefile target land in Phase 3's review-fix? If yes, has it been used in subsequent phases?
- **Phase 3 L4** (frozen-inventory `header-5.yaml`/Blade handle mismatch, deferrable follow-on): still deferred? Still relevant?
- **Phase 5 L1/L2/L3** (`wp.apiFetch.nonceMiddleware` exposed globally; screenshot filename mismatch in wpi-5-4; LinkField pre-existing useEffect pattern): each was accepted as non-blocking — are any worth re-raising at closure?
- **Phase 6 L3/L4** (deferred to Phase 6 review-fix scope per human-decision): `wce_compose_shortcode_value` doesn't normalise null values (deferred — current behaviour correct, skip); Sage fixture-setup not gated by build-profile flag (deferred — harmless, skip). Re-verify these are genuinely closed, not just deferred forward.

For each carryforward item, the verdict at full-spec close should be one of: **(a) closed** (silently or via subsequent work; cite the closing artefact), **(b) accepted out-of-scope** (with explicit rationale; document in this review for posterity), or **(c) escalated to follow-on spec** (name the spec or open issue).

Carryforward items that fell through with no verdict are Medium findings — the spec closes with a permanent gap in the audit trail.

## Closure-Phase Sidebar — N/A for this spec

`templates/review/human-decision.md` contains a Closure-Phase Sidebar ("Live-Regression Closure Verification") for specs whose acceptance criterion was "validate against named live-site posts" using `agent-browser`, where a synthetic Playwright spec serves as a closure-gate proxy.

For `wordpress-integrations`, this sidebar is **not applicable** and should be recorded as such in the human-decision step. Rationale:

- The spec used `agent-browser` against the live docker sites as the browser-gate throughout (per `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4) — applied at wpi-3-2, wpi-4-2, wpi-5-4, and wpi-6-7.
- No Playwright regression spec was authored. No synthetic-vs-live coverage gap exists.
- Live verification already happened at each in-phase task's time. The full-spec review's job is to confirm that fact (cross-reference each task's browser-test screenshots and verdicts), not to re-run a live verification.

Note this explicitly in the review report's Section 1 / "Previous Review Integration" subsection so the human-decision step's Closure-Phase Sidebar can be marked N/A without further deferral.

## Recommendation Decision Criteria

Per `templates/review/full-spec-review.md` Recommendation Decision section:

- **APPROVE**: spec is coherent and complete; all six phases ship cleanly; end-to-end data flow works; A1–A7 closed; cross-phase remediation audit-trail intact; minor findings can land via the wpi-final closure or accepted out-of-scope.
- **REQUEST_CHANGES**: cross-phase inconsistencies, missing dual-write entries, broken end-to-end flow, or unresolved carryforward findings need to be fixed before spec closure. Most full-spec REQUEST_CHANGES findings are documentation/spec.md edits (inline-eligible) or follow-on-spec recommendations (notes for future work); avoid recommending new tasks in this spec unless the finding is genuinely blocking.
- **BLOCK**: fundamental architectural problems that undermine the spec's goals — e.g., the relational-field migration left a dead consumer; the Yoast bridge never reaches Yoast in production; the ShortcodeField doesn't tree-shake. Rare for a closure-phase review; if surfaced, escalate.

## Output Format

Write the report to `.context/praxis/specs/wordpress-integrations/reviews/full-spec-review.md`. This is a separate file from phase reviews and does not overwrite them.

Follow the canonical format in `full-spec-review.md` Output Format section: pre-spine headers (Executive Summary, Changes Overview, What's Good), Section 1 (Code Findings: Critical/High/Medium/Low + End-to-End Data Flow Analysis + Cross-Phase Consistency + Completeness Check + Component Boundary Analysis + Previous Review Integration + Spec Fidelity + Process Observations), Section 2 (Lesson Recommendations: Prescribed vs Applied Analysis + Suggested Actions), Section 3 (Template Catalogue Recommendations: Task Design Assessment + Manifest Summary + Cross-Phase Template Usage + Customisation Frequency + Composition Diagram Accuracy + Specific Recommendations), then the Phase 999-Specific Analyses appendices (A through G), then the Recommendation.

### Three-Section Spine Enforcement (Non-Negotiable)

The three-section spine MUST appear in full in every full-spec review report, regardless of content. This means:

- `## Section 1: Code Findings` always appears, even if zero findings exist. Empty severity buckets contain `_No code findings._` (one line) under the severity heading; the heading itself (Critical / High / Medium / Low) still appears with the empty-state marker.
- `## Section 2: Lesson Recommendations` always appears, even if no lesson changes are recommended. Both sub-headers (`### Prescribed vs Applied Analysis` + `### Suggested Actions`) still appear; empty subsections contain `_No lesson recommendations._`.
- `## Section 3: Template Catalogue Recommendations` always appears, even if no template changes are recommended. All sub-headers still appear; empty subsections contain `_No specific recommendations._`.

Phase 999-specific appendices layer AFTER Section 3 and BEFORE the Recommendation, NEVER as competing top-level sections that would erase the spine. The downstream `human-decision.md` step presents three sequential decision gates (one per section); a missing section means a silent gate reduction. The empty-state marker makes absence explicit and visible.

## Running Validations

The validation gates for this review are advisory inputs, not pass/fail blockers (per the spec's `validations: []` array on this task). Optionally run them to ground the report:

- `npm run type-check`
- `npm run lint`
- `npm run test`
- `npm run build:free` and `npm run build:premium`
- `make test` (PHP, both free and premium suites — per `premium-suite-default-test`, weight 2)
- Docker preflight: `make up SITE=free && make up SITE=premium && make isAccessible`

If any validation fails at HEAD, surface as a High finding (per `test-failures-never-out-of-scope`, weight 5; a closure-phase review whose validations are red is not pass-eligible).

## What You Do NOT Do

You do not modify source code or project files. You do not run git commands that change state. You do not re-run individual phase reviews (their findings are inputs to this review, not subject to re-litigation). You do not write the progress session or update task status — the documentation step handles that.

You do not spawn sub-agents. You read all context yourself and produce a single review report.
