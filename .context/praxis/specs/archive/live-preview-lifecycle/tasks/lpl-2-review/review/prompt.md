# Review — lpl-2-review: Phase 2, Server anchor contract

Conduct a single-phase code review of Phase 2 of the `live-preview-lifecycle` spec. Phase 2 is two
implementation tasks: `lpl-2-1` inverted the anchor contract in both render engines (a
`SectionRenderer::isPreviewContext()` predicate, `$sekAttr` threading at four entry points,
wrapper-emission removal from `renderFragments` and `sek-section.blade.php`, per-id detection
with a legacy-wrapper fallback plus warnings, `renderEnvelope`/`include_envelope` dead-code
removal, and the PHPUnit updates including the `TestablePreviewController` stub); `lpl-2-2`
migrated all six theme section blades and both e2e fixture blades to `{!! $sekAttr !!}` and fixed
kitchen-sink's double emission, re-running the four value-asserting e2e specs. Produce a
structured review report as the handoff artifact.

This phase carries the spec's named Review Trigger: **reality-test the anchor inversion before
the client rewrite builds on it**. Phase 3 rewrites `preview.ts` against the exact fragment shapes
this phase ships — your report is the gate that says those shapes are real, parity-clean, and
working.

This prompt adapts the canonical phase-review methodology
(`.context/praxis/templates/review/phase-review.md`). The three-section spine and the pre-spine
headers below are the structural contract — honour them verbatim. The phase-specific focus areas
layer ON TOP of the spine (as Section 1 subsections or the appendix); they do not replace or
flatten it.

## The three-section spine — non-negotiable

The report has three equally prominent sections, in this order, followed by the final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` / Medium
   `M{n}` / Low `L{n}`)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary rewrites,
   deprecations, merges — or "no new lessons recommended" with rationale; the section still
   appears)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or
   selection-guidance updates)

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under
Section 1, and do not omit a section because it is empty (an empty section keeps its heading and
states the null result). Section 2 must carry its two sub-headers
(`### Prescribed vs Applied Analysis`, `### Suggested Actions`); Section 3 must carry its four
(`### Task Design Assessment`, `### Manifest Summary` with the table, `### Pattern Observations`,
`### Specific Recommendations`).

The pre-spine headers, in order before Section 1, are also mandatory: `## Summary`,
`## Changes Overview` (file table), `## Validation Results` (check table), `## What's Good`.
Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), never a continuous
`F-1, F-2…` scheme.

## Context loading

1. `tasks/index.yaml` — the `lpl-2-1` and `lpl-2-2` entries (status, complexity, `deviations`,
   `lessons` arrays: five distinct lessons across the two tasks).
2. `progress/index.yaml` — filter for `lpl-2-1`/`lpl-2-2` sessions; read every matching
   `session-*.md` for the narrative (deviations, retries, lessons-applied, the fragment-shape
   facts recorded for Phase 3).
3. `tasks/lpl-2-1/handoffs/task-creation-result.md` and
   `tasks/lpl-2-2/handoffs/task-creation-result.md` — the task author's intent, including the two
   maker-approved pre-pinned decisions (the fragments `warnings` payload channel; the
   `__global_wrapper__` full-page detection exclusion) and the named concerns, to assess against
   actual execution.
4. Both tasks' `handoffs/` directories — generator-results, evaluator-results (latest iterations),
   and every `process-reflection-*.md`.
5. Both tasks' `manifest.yaml` files — template provenance for the Manifest Summary.
6. `spec.md` — FR2–FR5 and FR8, the Architecture Overview (the recursive-descent contract note),
   the Data Models (`$sekAttr` string contract), the Acceptance Criteria (the live-page
   byte-cleanliness and marker-coverage criteria are this phase's), and the Assumption Validation
   Log (rows A2/A4/A5 carry Phase 2 validation methods; A7/A9 are partially Phase 2; A1/A3/A6/A8
   are NOT — see the AVL focus area below).
7. `project-plan.md` — the Phase 2 task descriptions and the six Phase 2 gotchas (two-engine
   lockstep, undefined-variable fatal, global-children `''` rule, `sek-preview-error` contract,
   the `data-sek-sections-list-row` false positive, the deliberate intermediate state).
8. `.context/praxis/research/live-preview-lifecycle/render-threading-map.md` and
   `blast-radius.md` — the ground-truth inventories the tasks were authored against; use them to
   verify completeness (all four threading points, all eight blades, every listed PHPUnit
   assertion site addressed).
9. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
10. `lessons/index.yaml` plus the detail files for the five prescribed lessons
    (`refactors-replace`, `cross-source-schema-parity`,
    `section-callsites-must-mirror-reconciliations-recursive-descent`,
    `string-rename-breaks-value-asserting-e2e-specs`,
    `playwright-concurrent-dispatch-shared-docker-race`).
11. `config/commands.json` — validation commands and site URLs/credentials.
12. Git: `git log --oneline` to find the phase's commits (from the `lpl-1-review` closeout to
    HEAD); `git diff <phase-start>..HEAD` for the changes. Scope to remediation commits if this
    is a re-review (a prior report exists in `reviews/`).

## How to work

Review the diff across the standard dimensions (security is near-vacuous here but say so —
`esc_attr`/`htmlspecialchars` usage on the attr and error paths is the one real surface;
performance likewise — the detection is a per-id `str_contains` in the render hot path, worth a
sentence). Run the validation gate from `config/commands.json` and record results in the
Validation Results table: `npm run type-check`, `npm run lint`, `npm run test`,
`npm run build:free`, `npm run build:premium`, `make test` (Docker preflight first:
`make up SITE=free`, `make up SITE=premium`, `make isAccessible`), `npm run lint:config`. A red
gate is a finding, never a pass, regardless of cause (`test-failures-never-out-of-scope`).
Capture exit codes by redirecting output to a logfile and reading `$?` directly (never via a
`| tail` pipe). Do NOT re-dispatch the four Playwright specs by default — lpl-2-2's evaluator ran
them sequentially against this tree; audit that evidence instead (focus area 8), and re-dispatch
(sequentially, with `--output test-results/<name>` dirs) only if the tree has changed since or
the recorded evidence is thin.

Perform the lesson-alignment verification for both tasks: what was prescribed (each task's
`lessons` array), what the progress sessions report applying, and what the code evidence shows.
Cross-source-schema-parity and the recursive-descent named exception are the two where a
claimed-but-contradicted application would be a High finding.

### Phase 2 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3
where lesson- or catalogue-flavoured, or rendered under a `## Phase 2-Specific Analyses` appendix
(after Section 3, before the Recommendation) where they are phase-scoped verifications. Do NOT
list them as top-level peers of the three sections.

1. **Anchor-inversion reality test (appendix — the spec's Review Trigger).** Run an INDEPENDENT
   agent-browser pass; do not merely re-read the evaluators' evidence. On the premium site
   (`wordpress.premium.*` in commands.json; login via `wp-login-flow`): open a section-bearing
   page in the editor (`main` is NOT a registered post type — it is the ConfigLoader fallback
   key; target `post_type=page` entries; posts 222/224 are known section-bearing pages — do not
   destructively edit), confirm the preview renders and updates in place on a field edit. The
   iframe has NO `src` — verify via the network log (`POST /sek-preview/{id}/full`) and
   `contentDocument` (readyState complete, non-empty body). Inspect the preview DOM: anchors sit
   directly on template roots, exactly one id-bearing element per single-root section, no plugin
   wrapper divs, `[data-sek-sections]` present, ZERO fallback warnings in the iframe console.
   Then fetch the live page unauthenticated:
   `curl -s <live-url> | rg -c 'data-section-id'; echo "SWEEP_DONE exit=$?"` must print
   `SWEEP_DONE exit=1`, with `data-sek-sections` still present and no `sek-preview-error`.
   Record the full verdict (MET/UNMET per acceptance criterion) in the appendix. agent-browser
   discipline: `snapshot -i` first, interact via `@ref`, scoped snapshots on wp-admin
   (`snapshot -s '#wpbody-content'`), `agent-browser close` before relaunch, screenshots to the
   task's `handoffs/screenshots/` directory.
2. **Two-engine parity.** Verify at source level that both engines build the non-empty attr as
   `' data-section-id="' . esc_attr($id) . '"'` (same escaper, same leading space — a Blade
   `{{ }}` interpolation on one side is a finding), and at runtime level that a migrated
   section's fragment markup and full-page markup are byte-identical at the root (lesson
   `cross-source-schema-parity`; lpl-2-2's evaluator ran the strict check — corroborate it during
   the reality test).
3. **Removal completeness.** Re-run the must-be-zero sweeps yourself (double verification is the
   discipline):
   `rg -Fn 'renderEnvelope' site/web/app/plugins/section-editor-kit/; echo "SWEEP_DONE exit=$?"` and
   `rg -Fn 'include_envelope' site/web/app/plugins/section-editor-kit/ src/ tests/; echo "SWEEP_DONE exit=$?"`
   (both must print `SWEEP_DONE exit=1`); confirm no success-path wrapper concat survives in
   `renderFragments` and that `TestablePreviewController`'s stubs mirror the marker-on-root
   production shape rather than pinning the old wrapper.
4. **Marker-migration completeness.**
   `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/`
   (single-quoted — the double-quoted form silently zero-matches) must list exactly the 8
   inventory files; `rg -Fn 'data-section-id' <same two dirs>; echo "SWEEP_DONE exit=$?"` must
   print `SWEEP_DONE exit=1` (double emission gone); no `$sekAttr ??` defensive guards in any
   template (the undefined-variable fatal is a designed audit property); kitchen-sink lines 8–11
   (the `sectionId` FIELD display) untouched.
5. **Detection/fallback/warning quality.** Fragments: `str_contains` per-id check whose needle
   is built with the SAME `esc_attr($id)` form as the attr construction (a raw-`$id` or
   `htmlspecialchars` needle mismatches escaped-character ids and fires spurious fallbacks — a
   finding), legacy-shape fallback wrapper, the `warnings` payload key emitted only when
   non-empty with entries naming template and fix. Full-page: warnings injected as `console.warn` script tags before `</body>`
   via the `injectPreviewScripts` idiom; the detection helper mirrors `walkSectionArrays`'
   stop-at-section-array granularity with NO hardcoded paths
   (`rg -n 'content_tab|page_tabs' site/web/app/plugins/section-editor-kit/includes/` must be
   empty) and carries the maker-approved `__global_wrapper__` exclusion with an inline rationale;
   nothing scans or emits on live pages. Resolved global children receive `''` even in preview
   (A5's structural fix — threading a real id into the recursion is a High finding).
6. **A2 consumer-grep verification.** Re-run or audit lpl-2-1's evaluator's categorised in-repo
   consumer grep for `data-section-id`; any live-page consumer (theme CSS/JS keyed on the
   attribute outside the preview/client/test surface) is a finding. `data-sek-sections-list-row`
   is a known false positive — different attribute.
7. **AVL audit.** The documentation prompts carry mechanical per-row rules — verify they were
   followed: **A4** should read `Confirmed` (Phase 2 PHPUnit popup + truth-table evidence) and
   **A2** should read `Refined` (in-repo consumer grep clean; out-of-repo unknowable, release-note
   in Phase 5) — an unchanged `Pending` on either, given clean evidence, is a Medium finding, as
   is boilerplate Outcome text. **A5, A7, A9** correctly REMAIN `Pending` (their methods span
   Phases 3–4) but each must have a recorded partial disposition in the documentation handoffs /
   sessions — a missing disposition note is the finding there, not the unchanged status. **A1,
   A3, A6, A8** must still read `Pending` — premature advancement is a Medium finding (the
   inverted check lpl-1-review established). Render the per-row verdict table in the appendix.
8. **E2E dispatch-evidence audit.** From lpl-2-2's evaluator handoff: all four value-asserting
   specs dispatched SEQUENTIALLY with per-spec `--output test-results/<name>` dirs, per-spec
   wall-clocks recorded, the changed-value sweep table present, post-run cleanup verification
   (mu-plugins residue, theme drift, leftover check) recorded clean, and any spec edit tied to a
   recorded deviation with the failing assertion quoted. Thin or missing evidence is a finding.

### Task design and template evolution

Compare both `task-creation-result.md` intents against execution: did the refactor.md backbone
fit both shapes (contract inversion vs frozen-inventory sweep)? Did the two pre-pinned decisions
hold, or did the generators re-litigate them? Did lpl-2-2's generator genuinely runtime-read
lpl-2-1's handoff (check its process reflection and handoff for evidence)? Were the validations
arrays right — in particular, did lpl-2-1's full-TS-gate-despite-no-TS-diff choice earn its cost,
and did lpl-2-2's Playwright dispatch surface anything the cheaper gates missed? Read all
`process-reflection-*.md` files and aggregate friction into Process Observations. Surface
template-catalogue recommendations in Section 3 with template path, proposed change, evidence
(task ID + specific observation), and priority. Populate the Manifest Summary table from both
manifests.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the
inversion is sound and Phase 3 can build on the shipped fragment shapes (minor issues
deferrable); REQUEST_CHANGES if findings should be fixed before the client rewrite consumes this
contract — the Phase 3 seam is the forward-looking weight: anything wrong in the fragment shape,
the attr parity, or the warnings channel gets BAKED INTO the client rewrite if deferred; BLOCK
only for a Critical (a live-page consumer breakage or a broken preview would qualify) — in which
case name the most relevant task to mark `failed`.

## Output

Save the report to `{spec_path}/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior
report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
