# Review — lpl-4-review: Phase 4, Reference implementation + live validation

Conduct a single-phase code review of Phase 4 of the `live-preview-lifecycle` spec. Phase 4 is
one task: `lpl-4-1` shipped the reference `window.sekInit`/`window.sekDestroy` implementation in
Sage's `app.js` (container-scoped queries, `data-sek-initialized` idempotency marker, per-element
cleanup registry, `sek:init` event-idiom demo, jQuery-guarded `post-load` rescan rider), added an
interactive measuring widget as a SECOND top-level root in `kitchen-sink.blade.php` (making it
the repo's first multi-root section), and ran the agent-browser road test that is the spec's
named reality check for A1 (multi-root sets), A3 (temp-wrapper measurement sanity), A6
(double-invocation idempotency), and A7 (deliberate-unmark fallback, restored byte-identical) —
plus the sequential re-run of the four value-asserting e2e specs. Produce a structured review
report as the handoff artifact.

This review carries a spec Review Trigger: *"A3 or A7 challenged in the Phase 4 road test →
revisit init-container mechanics / fallback decision before Phase 5."* If lpl-4-1's evidence
records a CHALLENGED verdict on either row, that challenge reaches the human THROUGH this
review's Decision 1 — your job is to verify the challenge evidence is real and reproducible, not
to resolve it. Phase 5's theme-author guide (lpl-5-1) documents the reference implementation and
the contract as shipped; your report is the gate that says the worked example is worth
documenting.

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

1. `tasks/index.yaml` — the `lpl-4-1` entry (status, complexity, `deviations`, `lessons`:
   `live-user-reproductions-belong-to-agent-browser-not-playwright`,
   `bundle-rebuild-precondition-for-typescript-regressions`, `config-enablement`).
2. `progress/index.yaml` — filter for `lpl-4-1` sessions; read every matching `session-*.md` for
   the narrative (per-assumption verdicts, the as-built reference implementation, theme-build
   mechanics, restoration proofs).
3. `tasks/lpl-4-1/handoffs/task-creation-result.md` — the task author's intent: the second-root
   multi-root decision, the challenge-vs-defect discipline, the wrap-don't-replace
   instrumentation choice, and the four named concerns, to assess against actual execution.
4. `tasks/lpl-4-1/handoffs/` — the latest generator-result (its `### A1`/`### A3`/`### A6`/
   `### A7` subsections with `Verdict:` lines are the primary evidence surface), the latest
   evaluator-result (independent spot-verification, concurrence statements, the four spec
   results, restoration audits), and every `process-reflection-*.md`.
5. `tasks/lpl-4-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `spec.md` — FR7 (lifecycle contract), the Architecture Overview's accepted-limitations
   paragraph, the Acceptance Criteria (the four-mutation-paths/multi-root, unmarked-template
   fallback, and listeners-survive criteria are this phase's), the Review Triggers, and the
   Assumption Validation Log (rows A1/A3/A6/A7 carry Phase 4 validation methods; A9 was already
   Confirmed; A2/A4/A5/A8 are NOT this phase's — see the AVL focus area).
7. `project-plan.md` — the Phase 4 task description and its four gotchas (Review Trigger on
   A3/A7; deliberate-unmark restore discipline; theme `app.js` builds via the Sage pipeline, not
   the plugin's Vite; agent-browser ref discipline).
8. `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — §3's adopted
   recommendations (the idempotency-marker shape, the container-scoped-query idiom, the
   both-idioms rationale) the reference implementation is supposed to demonstrate.
9. `tasks/lpl-3-1/handoffs/generator-result-1.md` — its "Shipped lifecycle semantics"
   subsection is the lifecycle contract (temp-wrapper container, unconditional events, batch
   ordering, reorder zero-lifecycle, post-load rule); the reference implementation is reviewed
   AGAINST this contract. (Iter-2's `generator-result-2.md` is a delta-only handoff — the
   usePreview dirty-tracking fix — with no lifecycle subsection.) Plus the Phase 3 review's L3
   empty-container obligation.
10. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
11. `lessons/index.yaml` plus the detail files for the three prescribed lessons.
12. `config/commands.json` — validation commands, premium site URLs/credentials, the
    `sek-preview-payload-capture` snippet, and the `docker-db-query` fallbacks.
13. Git: `git log --oneline` to find the phase's commits (from the `lpl-3-review` closeout to
    HEAD); `git diff <phase-start>..HEAD` for the changes. Scope to remediation commits if this
    is a re-review (a prior report exists in `reviews/`).

## How to work

Review the diff across the standard dimensions (security is near-vacuous here and one honest
sentence suffices — the deliverable is theme-side demo JS with no input surface beyond DOM it
already owns; performance deserves a sentence on the post-load document rescan cost).
Run the validation gate from `config/commands.json` and record results in the Validation Results
table: `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`,
`npm run build:premium`, `make test` (Docker preflight first: `make up SITE=free`,
`make up SITE=premium`, `make isAccessible`). A red gate is a finding, never a pass, regardless
of cause (`test-failures-never-out-of-scope`). Capture exit codes by redirecting output to a
logfile and reading `$?` directly (never via a `| tail` pipe). Do NOT re-dispatch the four
Playwright specs by default — lpl-4-1's evaluator ran them sequentially against this tree; audit
that evidence instead (focus area 6), and re-dispatch (one at a time, sequentially, each with its
own `--output test-results/<name>` dir) only if the tree has changed since or the recorded
evidence is thin.

Perform the lesson-alignment verification: what was prescribed (the three-lesson array), what the
progress session reports applying, and what the evidence shows. The agent-browser-as-browser-gate
lesson is the one where a violation would be structural (any NEW Playwright spec authored inside
this task is a High finding); the bundle-rebuild lesson's theme-build application (the `app-*.js`
hash transition) is the one where a claimed-but-unevidenced application would undermine every
browser observation.

> Search-tool discipline: `grep` is aliased to `rp` on the host — use the Grep tool or `rg`
> directly; single-quote patterns carrying braces/brackets; inside `docker exec` probes use the
> container's own `grep` (no `rg` in the Alpine containers).

### Phase 4 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3
where lesson- or catalogue-flavoured, or rendered under a `## Phase 4-Specific Analyses` appendix
(after Section 3, before the Recommendation) where they are phase-scoped verifications. Do NOT
list them as top-level peers of the three sections.

1. **Reference-implementation contract fidelity (Section 1 material).** Read the shipped
   `app.js` directly against the lpl-3-1 lifecycle contract and the prior-art recommendations:
   `sekInit`/`sekDestroy` take the container and query CONTAINER-scoped
   (`container.querySelectorAll('.js-sek-widget')` — the post-load rescan is the one legitimate
   document-scoped path); the **L3 empty-container tolerance** holds (zero-widget containers
   return cleanly — its absence is a High finding: the Phase 3 review created this obligation
   precisely because the client fires init on text-only wrappers); the idempotency marker is
   checked before init and `sekDestroy` no-ops on never-initialised elements; the cleanup
   registry is exact per-element (WeakMap or equivalent) and actually removes the window-level
   vectors; the `sek:init` event listener demonstrates the event idiom without duplicating the
   init path; the post-load registration is guarded by `typeof jQuery !== 'undefined'`; no
   import was added and the `import.meta.glob` asset lines survive. This file is the worked
   example lpl-5-1 documents — pattern-quality findings here compound into the guide.
2. **Widget and multi-root markup (Section 1 material).** `kitchen-sink.blade.php`: the second
   root is a genuine TOP-LEVEL sibling carrying `{!! $sekAttr !!}` (leading-space convention);
   the original root and its field content are otherwise untouched; the widget markup carries
   `.js-sek-widget`, the measurement readout, and the interactive controls; `kitchen-sink.yaml`
   is untouched (or a change carries the documented deviation + fixture-topology preflight).
3. **Road-test reality test (appendix).** Run an INDEPENDENT agent-browser pass; do not merely
   re-read the generator's and evaluator's evidence. On the premium site (`wordpress.premium.*`;
   login via `wp-login-flow`): resolve the CLI container via `make ps SITE=premium`, DISCOVER a
   section-bearing page by property (`wp post list --post_type=page --field=ID` +
   `wp post meta list <id> --keys=_sek_data`; never hardcode an id), open it in the editor, and
   verify the iframe load via the network log (`POST /sek-preview/{id}/full`) + `contentDocument`.
   FIRST verify the theme bundle is current (`stat` `public/build/assets/app-*.js` vs
   `resources/js/app.js`; the hash must match what the handoffs recorded). Instrument by
   WRAPPING the real hooks (capture-and-delegate — the hooks are theme functions now; replacing
   them would destroy the thing under review):
   `const _i = w.sekInit; w.sekInit = (c) => { w.__sekLog.push([...]); _i(c); }` and mirror for
   destroy, plus document-level `sek:init`/`sek:destroy` listeners. The fixture page does NOT
   persistently carry the kitchen-sink section (the road test ran under a no-save discipline —
   `_sek_data` was never modified): after instrumenting, ADD the kitchen-sink section yourself
   via the editor's "Add a section" picker, CLIENT-ONLY — never click Save/Update/Publish on
   the fixture page; leaving the editor without saving discards everything. Then verify at
   minimum: the add itself logs exactly one `init` (no destroy); the section's BOTH roots
   render with the same id and the widget initialises (readout populated, marker present); a
   real-value field edit produces destroy-attached → init-attached with listeners working
   after the swap; a dnd-kit drag reorder (manual mouse sequence per
   `.claude/skills/agent-browser/SKILL.md`'s dnd-kit subsection — native `drag` fails)
   produces ZERO log entries with both roots moving together and widget state surviving; and
   the A3 readout is sane against the settled width. Leave the editor without saving. Record
   MET/UNMET per acceptance criterion in the appendix. You must NOT unmark a template — A7 is
   verified through evidence audit (focus area 4), not re-execution. agent-browser discipline:
   `snapshot -i` first, `@ref` interaction, scoped snapshots on wp-admin
   (`snapshot -s '#wpbody-content'`), viewport 1280×900, `agent-browser close` before relaunch,
   screenshots to this task's `handoffs/screenshots/`.
4. **A1/A3/A6/A7 evidence audit + Review-Trigger disposition (appendix).** For each of the four
   rows: does the generator handoff's titled subsection (`### A1` … `### A7`) carry a
   `Verdict:` line and evidence that actually supports it (numbers for A3, log excerpts for
   A1/A6, the verbatim console warning naming `cta-1` and the `{!! $sekAttr !!}` fix for A7)?
   Did the evaluator's independent observation concur? Render a per-row verdict table
   (row | handoff verdict | evidence quality | review concurrence). An evidence-verdict
   mismatch is a High finding. State prominently whether the Review Trigger FIRED (any
   CHALLENGED on A3 or A7) — the human-decision step presents it at Decision 1. A cleanly
   evidenced challenge is NEVER itself a finding against lpl-4-1 (the task's job was to learn
   the truth; punishing honest challenge evidence pressures shading — the A8/Outcome-B
   discipline). An engineered-around challenge (a deferral hack, a re-measure workaround, a
   suspiciously convenient pass) IS a High finding.
5. **Restore-discipline verification (appendix).** Independently confirm:
   `git diff site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` is empty at HEAD
   review scope; the marker count sweep prints 8
   (`rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/ | wc -l`);
   the current preview shows zero fallback warnings (from your reality-test pass); and the
   fixture page's `_sek_data` matches the recorded pre-test capture (re-read via the
   `docker-db-query` fallbacks — `wp db query` fails with a TLS error on this stack). A dirty
   fixture or an unrestored template is a High finding (audit restore discipline).
6. **E2E dispatch-evidence audit.** From lpl-4-1's evaluator handoff: all FOUR value-asserting
   specs dispatched sequentially, one at a time, each with its own `--output` dir
   (free/premium kitchen-sink, mass-migration-admin, spot-check-live-preview); project names
   verified against `playwright.config.ts`; wall-clocks recorded; the changed-value substring
   sweep run (or the explicit empty-input statement recorded); post-run cleanup verification
   run (mu-plugins clean, themes diff empty); and the edited/unedited disposition captured per
   spec (feeds A9's standing Confirmed — an edited spec must have surfaced as a Refined
   disposition). Precision check on what the dispatches prove: the four specs render their own
   COMMITTED single-root e2e fixture sections, untouched by this task — they are leakage
   detection against the final contract, NOT a load test of the two-root theme fragment (that
   evidence is agent-browser-only). Flag any handoff or session prose claiming Playwright
   exercised the multi-root shape as an evidence-mischaracterisation finding. Thin or missing
   evidence is a finding.
7. **Theme-build freshness evidence.** Both handoffs must carry the `app-*.js` before/after hash
   transition (pre-task `app-l0sNRNKZ.js` → the new hash) and `manifest.json` agreement; the
   generator additionally proved the preview iframe actually executes the theme hooks (the
   wrap-instrumentation found real functions). Missing or asserted-not-evidenced freshness
   undermines every browser observation — High finding.

### Task design and template evolution

Compare the `task-creation-result.md` intent against execution: did `general.md` fit the
vanilla-JS + Blade shape, or did the road-test half strain it (is a road-test/reality-test
generator variant worth proposing — note the task-creation-result's argument that the
three-outcome template was deliberately NOT composed and assess whether the lightweight per-row
`Verdict:` convention held up)? Did the second-root multi-root decision earn its cost (A1
evidence quality vs the e2e risk it took)? Did the generator genuinely runtime-read the lpl-3-1
handoffs and the Phase 3 review (check `predecessor_reads:` in the process reflections)? Were
the validations right — did the theme-bundle freshness discipline and the four-spec re-run scope
earn their cost? Read all `process-reflection-*.md` files and aggregate friction into Process
Observations. Surface template-catalogue recommendations in Section 3 with template path,
proposed change, evidence (task ID + specific observation), and priority. Populate the Manifest
Summary table from the manifest.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if
the reference implementation is a faithful, documentable worked example of the contract and the
road-test evidence is complete (minor issues deferrable) — note that APPROVE is compatible with
a FIRED Review Trigger: the A3/A7 resolution is the human's Decision-1 call, not a precondition
for approving the phase's work. REQUEST_CHANGES if findings should be fixed before Phase 5 — the
forward-looking weight is the worked example: anything wrong in the reference implementation's
idioms (scoping, marker, cleanup, L3 tolerance) gets DOCUMENTED VERBATIM into the theme-author
guide if deferred. BLOCK only for a Critical (an unrestored shipped template, a corrupted
fixture in history, or a broken preview surface would qualify) — name the task to mark `failed`.
A cleanly-evidenced A3/A7 challenge is never itself grounds for REQUEST_CHANGES against lpl-4-1.

## Output

Save the report to `{spec_path}/reviews/phase-4-review.md` (or `phase-4-re-review.md` if a prior
report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
