# Review — lpl-3-review: Phase 3, Client rewrite + lifecycle

Conduct a single-phase code review of Phase 3 of the `live-preview-lifecycle` spec. Phase 3 is
two tasks: `lpl-3-1` rewrote `src/preview/preview.ts` from the one-element-per-id outerHTML-swap
model to set-based mutations (tracked-id-only removal, multi-root element sets, position-
preserving update, reorder without re-init) and shipped the public theme-JS lifecycle contract
(`window.sekInit`/`window.sekDestroy`, bubbling `sek:init`/`sek:destroy` CustomEvents,
temp-wrapper containers, all-destroys → all-inserts → all-inits batch ordering, jQuery
`post-load` rider, `warnings`-payload consumption), rewriting the affected Vitest blocks and the
mass-migration dialog's popup fixtures; `lpl-3-2` exercised the global-wrapper fragment path (A8)
as a three-outcome diagnostic, producing `a8-global-wrapper-findings.md` and the spec's AVL row
A8 update — record-only, no fix. Produce a structured review report as the handoff artifact.

Phase 4's reference implementation (`app.js` hooks + kitchen-sink widget + road test) is written
directly against the lifecycle semantics this phase ships — your report is the gate that says
those semantics are real and correctly implemented. And if lpl-3-2 recorded Outcome C, the spec's
Review Trigger ("A8 resolves to broken → human scope decision on the global-wrapper fragment
path") reaches the human THROUGH this review's Decision 1.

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

1. `tasks/index.yaml` — the `lpl-3-1` and `lpl-3-2` entries (status, complexity, `deviations` —
   lpl-3-2's `deviations[0]` is the pre-approved outcome decision — and `lessons` arrays: six
   distinct lessons across the two tasks).
2. `progress/index.yaml` — filter for `lpl-3-1`/`lpl-3-2` sessions; read every matching
   `session-*.md` for the narrative (the shipped lifecycle semantics recorded for Phase 4, the
   A8 outcome and its disposition).
3. `tasks/lpl-3-1/handoffs/task-creation-result.md` and
   `tasks/lpl-3-2/handoffs/task-creation-result.md` — the task author's intent, including
   lpl-3-1's three maker-approved pre-pinned decisions (tracked-id seeding + growth, `:scope`
   direct-child addressing, element-only set membership) and lpl-3-2's throwaway-page setup and
   dual-recording contract, plus the named concerns, to assess against actual execution.
4. Both tasks' `handoffs/` directories — generator-results, evaluator-results (latest iterations),
   and every `process-reflection-*.md`. For lpl-3-2, also read the deliverable itself:
   `{spec_path}/a8-global-wrapper-findings.md`.
5. Both tasks' `manifest.yaml` files — template provenance for the Manifest Summary.
6. `spec.md` — FR5–FR8, the Data Models (all three contracts: `$sekAttr`, preview DOM, lifecycle),
   the Architecture Overview (recursive-descent contract note; accepted limitations), the
   Acceptance Criteria (the four-mutation-paths and unknown-anchors criteria are this phase's),
   the Review Triggers, and the Assumption Validation Log (rows A5/A8/A9 carry Phase 3 validation
   methods; A1 is partially Phase 3; A2/A3/A4/A6/A7 are NOT — see the AVL focus area).
7. `project-plan.md` — the Phase 3 task descriptions and the five Phase 3 gotchas (jsdom has no
   layout engine; both fragment shapes; reorder does not re-init; hooks are net-new with no
   reference implementation this phase; widget-state reset is accepted).
8. `.context/praxis/research/live-preview-lifecycle/blast-radius.md` (§CLIENT/§TESTS — the
   rewrite inventory to verify completeness against) and `lifecycle-prior-art.md` (§2–3 — the
   timing rules the implementation must honour).
9. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
10. `lessons/index.yaml` plus the detail files for the six prescribed lessons
    (`refactors-replace`, `section-callsites-must-mirror-reconciliations-recursive-descent`,
    `handoff-runtime-read`, `string-rename-breaks-value-asserting-e2e-specs`,
    `playwright-concurrent-dispatch-shared-docker-race`, `three-outcome-diagnostic-framework`).
11. `config/commands.json` — validation commands, site URLs/credentials, and the
    `sek-preview-payload-capture` snippet.
12. Git: `git log --oneline` to find the phase's commits (from the `lpl-2-review` closeout to
    HEAD); `git diff <phase-start>..HEAD` for the changes. Scope to remediation commits if this
    is a re-review (a prior report exists in `reviews/`).

## How to work

Review the diff across the standard dimensions (security is near-vacuous here but say so — the
client inserts server-rendered HTML into the preview iframe exactly as before, and the one new
surface is `console.warn` of server-supplied strings; performance deserves a sentence on the
per-update DOM query cost of set addressing). Run the validation gate from `config/commands.json`
and record results in the Validation Results table: `npm run type-check`, `npm run lint`,
`npm run test`, `npm run build:free`, `npm run build:premium`, `make test` (Docker preflight
first: `make up SITE=free`, `make up SITE=premium`, `make isAccessible`). A red gate is a
finding, never a pass, regardless of cause (`test-failures-never-out-of-scope`). Capture exit
codes by redirecting output to a logfile and reading `$?` directly (never via a `| tail` pipe).
Do NOT re-dispatch the Playwright spot-check by default — lpl-3-1's evaluator ran it sequentially
against this tree; audit that evidence instead (focus area 7), and re-dispatch (alone,
sequentially, with `--output test-results/<name>`) only if the tree has changed since or the
recorded evidence is thin.

Perform the lesson-alignment verification for both tasks: what was prescribed (each task's
`lessons` array), what the progress sessions report applying, and what the code evidence shows.
The recursive-descent named exception (client stays at `walkSectionArrays` granularity) and the
three-outcome dual-recording convention are the two where a claimed-but-contradicted application
would be a High finding.

> Search-tool discipline: `grep` is aliased to `rp` on the host — use the Grep tool or `rg`
> directly; single-quote patterns carrying braces/brackets; inside `docker exec` probes use the
> container's own `grep` (no `rg` in the Alpine containers).

### Phase 3 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3
where lesson- or catalogue-flavoured, or rendered under a `## Phase 3-Specific Analyses` appendix
(after Section 3, before the Recommendation) where they are phase-scoped verifications. Do NOT
list them as top-level peers of the three sections.

1. **Client-rewrite reality test (appendix).** Run an INDEPENDENT agent-browser pass; do not
   merely re-read the evaluator's evidence. On the premium site (`wordpress.premium.*` in
   commands.json; login via `wp-login-flow`): resolve the CLI container via `make ps SITE=premium`
   and DISCOVER a section-bearing page — `wp post list --post_type=page --field=ID` plus a
   `wp post meta list <id> --keys=_sek_data` probe; never hardcode a post id (`main` is NOT a
   registered post type; the phase-2 review confirmed the briefed ids 222/224 do not exist).
   Open it in the editor; the iframe has NO `src` — verify the load via the network log
   (`POST /sek-preview/{id}/full`) and `contentDocument`. Instrument the lifecycle from the
   iframe realm BEFORE editing (stub `sekInit`/`sekDestroy` on the iframe's `contentWindow`
   pushing `[phase, attached-state]` entries to a log array; add document-level `sek:init`/
   `sek:destroy` listeners). Then: edit a field (destroy fires attached → init fires attached,
   DOM updates in place, anchors on template roots, zero fallback warnings); if achievable
   non-destructively, add + delete a section and drag-reorder (reorder produces NO lifecycle
   entries and no re-created nodes). Capture the fragments POST via the
   `sek-preview-payload-capture` snippet and confirm the consumed shape is
   `{ fragments, warnings? }`. Restore any content edits. Record the full verdict (MET/UNMET per
   acceptance criterion) in the appendix. agent-browser discipline: `snapshot -i` first, interact
   via `@ref`, scoped snapshots on wp-admin (`snapshot -s '#wpbody-content'`), viewport 1280×900,
   `agent-browser close` before relaunch, screenshots to this task's `handoffs/screenshots/`.
2. **A8 outcome verification (appendix).** Read `a8-global-wrapper-findings.md` end-to-end.
   Verify: the recorded evidence (verbatim payloads, repeat-edit discriminator, screenshots)
   actually supports the chosen outcome's empirical signature per
   `tasks/lpl-3-2/generator/architectural-question.md`; the dual-recording convention held
   (`## Outcome decision:` heading in the generator handoff AND `deviations[0]` with
   `pre_approved: true, budget_counted: false`); the spec's A8 row matches the outcome mapping
   (A → Confirmed, B → Refined, C → Challenged/Invalidated); the throwaway fixture was deleted;
   and NO fix was applied under any outcome (the no-fix discipline). An evidence-outcome mismatch
   is a High finding. State the outcome letter prominently — the human-decision step presents it
   at Decision 1, and Outcome C carries the spec's Review Trigger.
3. **Old-model removal completeness.** Re-run the must-be-zero sweeps yourself (double
   verification is the discipline):
   `rg -Fn 'outerHTML' src/preview/; echo "SWEEP_DONE exit=$?"`,
   `rg -Fn 'firstElementChild' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`, and
   `rg -n "querySelectorAll\('\[data-section-id\]'\)" src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
   — all must print `SWEEP_DONE exit=1` (or match a justified, handoff-documented exception you
   verify in the code). Also `rg -Fn 'include_envelope' src/ site/ tests/` stays at zero.
4. **Tracked-id and lifecycle code verification.** Read the shipped `preview.ts` directly:
   the tracked-id set seeds from container DIRECT-CHILD anchors at init and grows from every
   message's `allSectionIds` + fragment keys; removal targets only tracked-and-absent ids; all
   element-set queries are `:scope >`-scoped and `CSS.escape`d (an unscoped descendant sweep
   recreates the removal hazard this spec closes — High finding); hook lookup happens AT FIRE
   TIME (`window.sekInit?.(…)`), not via a reference cached at init (a cached lookup breaks
   late-defining themes — High finding); CustomEvents are `{ detail: { container },
   bubbles: true }` dispatched while attached, unconditionally (with or without hooks defined);
   batch ordering is all destroys → all inserts → all inits with `post-load` once per mutating
   batch behind `typeof jQuery !== 'undefined'` (never imported); reorder runs no lifecycle;
   insert side is wrapper → innerHTML → init → `replaceWith(...childNodes)` unwrap and destroy
   side moves outgoing elements into an ATTACHED wrapper before firing; the
   `sek:update`/`sek:scroll`/`sek:status` postMessage contract and `sek-preview-error` handling
   are unchanged (`types.ts` zero diff).
5. **Vitest-rewrite audit.** The four kept describe-blocks (`initPreview`, `origin validation`,
   `type prefix filtering`, `navigation prevention`) are genuinely unrewritten; the rewritten
   blocks plus new coverage include: multi-root sets across all four mutation paths, lifecycle
   order via attachment-state assertions captured INSIDE hook stubs (any measurement-based
   assertion is a finding — jsdom has no layout), CustomEvent shape, untracked-anchor survival
   in BOTH placements (container child and nested), fallback single-wrapper fragments, `post-load`
   with a stubbed jQuery global, hooks-absent no-op, `warnings` console.warn consumption, and
   reorder node-identity preservation. The dialog fixtures (`POPUP_HTML_HAPPY`, the :227 fixture)
   mirror the marker-on-root popup shape rather than pinning the dead wrapper shape.
6. **AVL audit.** The documentation prompts carry mechanical per-row rules — verify they were
   followed: **A5** should read `Confirmed` (Phase 2 PHPUnit half + Phase 3 tracked-id removal
   scoping) and **A9** should read `Confirmed` (all four specs unedited in lpl-2-2 + the
   spot-check re-run in lpl-3-1; `Refined` instead if the spec needed edits — verify the Outcome
   cell names them). **A8** must match lpl-3-2's recorded outcome. **A1** must still read
   `Pending` WITH a recorded Phase-3-half disposition note in the documentation handoff/session
   (multi-root proven in Vitest; road-test half outstanding) — the missing note, not the
   unchanged status, is the finding there. **A2/A3/A4/A6/A7** must be unchanged by this phase —
   premature advancement is a Medium finding (the inverted check lpl-1-review established; A2/A4
   legitimately carry their Phase 2 statuses). Render the per-row verdict table in the appendix.
7. **E2E dispatch-evidence audit.** From lpl-3-1's evaluator handoff: the changed-value substring
   sweep was RUN (or the explicit empty-input statement recorded — never assumed), exactly one
   spec (`spot-check-live-preview-fragment-update.spec.ts`) was dispatched alone with
   `--project=spot-check-premium` and its own `--output` dir, wall-clock recorded, and the
   edited/unedited disposition captured (it feeds A9). Thin or missing evidence is a finding.

### Task design and template evolution

Compare both `task-creation-result.md` intents against execution: did the refactor.md backbone
fit the client rewrite, and did the audit.md + three-outcome composition fit the diagnostic? Did
lpl-3-1's three pre-pinned decisions hold, or did the generator re-litigate them? Did lpl-3-1's
generator genuinely runtime-read the Phase 2 handoffs, and lpl-3-2's the lpl-3-1 handoff (check
`predecessor_reads:` in the process reflections)? Were the validations arrays right — did
lpl-3-1's preview-chunk bundle-freshness gate and one-spec Playwright scope earn their cost, and
did lpl-3-2's empty array hold (evidence-completeness as the real gate)? Read all
`process-reflection-*.md` files and aggregate friction into Process Observations. Surface
template-catalogue recommendations in Section 3 with template path, proposed change, evidence
(task ID + specific observation), and priority. Populate the Manifest Summary table from both
manifests.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the
set-based model and lifecycle semantics are sound for Phase 4 to build its reference
implementation against (minor issues deferrable). REQUEST_CHANGES if findings should be fixed
before Phase 4 — the forward-looking weight is the lifecycle contract: anything wrong in the hook
timing, container semantics, batch ordering, or tracked-id scoping gets BAKED INTO the theme-side
reference implementation and the theme-author guide if deferred. BLOCK only for a Critical (an
unscoped removal path that can delete foreign DOM, or a broken preview surface, would qualify) —
in which case name the most relevant task to mark `failed`. Note: lpl-3-2's outcome LETTER is
never itself grounds for REQUEST_CHANGES against lpl-3-2 — a cleanly-evidenced Outcome C is that
task succeeding; the C-outcome scope decision belongs to the human at Decision 1.

## Output

Save the report to `{spec_path}/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior
report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
