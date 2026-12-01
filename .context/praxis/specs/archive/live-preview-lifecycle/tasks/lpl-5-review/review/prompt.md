# Review — lpl-5-review: Phase 5, Documentation

Conduct a single-phase code review of Phase 5 of the `live-preview-lifecycle` spec. Phase 5 is
one task: `lpl-5-1` shipped the theme-author guide
(`site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` — the first file
in a new `docs/` directory), a live-preview section in the root README linking to it, the
refresh of both preview diagrams (`preview/live-update-cycle.md`,
`preview/initial-load-sequence.md` — structural update to the shipped set-based/lifecycle
contract PLUS a wce→sek rename sweep), and the spec's closure preparation (final AVL sweep,
phases-table statuses, a new `## Closure Disposition` section). Produce a structured review
report as the handoff artifact.

This phase ships no runtime code — the review's centre of gravity is DOCUMENTATION
TRUTHFULNESS. The guide is the contract's public face: a wrong signature, a mis-stated
ordering, or an over-claimed validation ships to every theme author who adopts it, and the
full-spec review (lpl-review-full) and spec closure read the spec.md record this phase wrote.
No spec Review Trigger names Phase 5 (the standing triggers — deviation count, user request —
apply as always); state that plainly rather than carrying a trigger-resolution block.

This prompt adapts the canonical phase-review methodology
(`.context/praxis/templates/review/phase-review.md`). The three-section spine and the
pre-spine headers below are the structural contract — honour them verbatim. The
phase-specific focus areas layer ON TOP of the spine (as Section 1 subsections or the
appendix); they do not replace or flatten it.

## The three-section spine — non-negotiable

The report has three equally prominent sections, in this order, followed by the final
decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` /
   Medium `M{n}` / Low `L{n}`)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary
   rewrites, deprecations, merges — or "no new lessons recommended" with rationale; the
   section still appears)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications,
   or selection-guidance updates)

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under
Section 1, and do not omit a section because it is empty (an empty section keeps its heading
and states the null result). Section 2 must carry its two sub-headers
(`### Prescribed vs Applied Analysis`, `### Suggested Actions`); Section 3 must carry its
four (`### Task Design Assessment`, `### Manifest Summary` with the table,
`### Pattern Observations`, `### Specific Recommendations`).

The pre-spine headers, in order before Section 1, are also mandatory: `## Summary`,
`## Changes Overview` (file table), `## Validation Results` (check table), `## What's Good`.
Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`), never a
continuous `F-1, F-2…` scheme.

## Context loading

1. `tasks/index.yaml` — the `lpl-5-1` entry (status, `deviations`, `lessons`:
   `two-pass-acceptance-audit`, `spec-trajectory-decisions-in-spec-durable-records`).
2. `progress/index.yaml` — filter for `lpl-5-1` sessions; read every matching `session-*.md`
   for the narrative (what shipped, the evaluator's Pass-2 code-verification result, any
   iteration history).
3. `tasks/lpl-5-1/handoffs/task-creation-result.md` — the task author's intent: the
   truthfulness pin, the rename-sweep discovery, the markdown-only-evaluator override, the
   four named concerns (guide readability is explicitly deferred to THIS review's judgement;
   the closure-note fidelity spot-check is explicitly assigned to this review).
4. `tasks/lpl-5-1/handoffs/` — the latest generator-result (its **Acceptance Reasoning**
   section is the two-pass audit's Pass-1 surface), the latest evaluator-result (per-phase
   outcomes including the Pass-2 per-file code-verification results and the mermaid-check
   path taken), and every `process-reflection-*.md`.
5. `tasks/lpl-5-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `tasks/lpl-5-1/generator/predecessor-output.md` — the distilled shipped-contract briefing
   the guide was written from (including the rename-sweep table and the L1/L2 obligation
   text). The review verifies the briefing itself was faithful — see focus area 1's
   ground-truth rule.
7. `spec.md` — FR2/FR3/FR5/FR7 (the documented contract), the full AVL, the phases table,
   the Deferred Follow-ups, and the new Closure Disposition section (this phase's edit).
8. `project-plan.md` — the Phase 5 task description and its gotchas (the guide documents the
   contract AS SHIPPED — handoffs win over spec prose; the `docs/` location decision note).
9. Ground truth handoffs: `tasks/lpl-3-1/handoffs/generator-result-1.md` ("Shipped lifecycle
   semantics" — iter-2 is delta-only), `tasks/lpl-4-1/handoffs/generator-result-1.md`
   (as-built reference implementation + "Phase 5 guide obligations"),
   `tasks/lpl-4-review/handoffs/human-decision-result-1.md` (the L1/L2 decision arc the
   closure note summarises), and `tasks/lpl-3-review/handoffs/human-decision-result-1.md`
   (where the A8 acceptance decision was recorded — the closure note's other arc).
10. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template
    usage.
11. `lessons/index.yaml` plus the detail files for lpl-5-1's two prescribed lessons.
12. `config/commands.json` — validation commands.
13. Git: `git log --oneline` to find the phase's commits (from the `lpl-4-review` closeout
    to HEAD); `git diff <phase-start>..HEAD` for the changes. Scope to remediation commits
    if this is a re-review (a prior report exists in `reviews/`).

## How to work

Review the diff across the standard dimensions, scaled honestly to a markdown-only phase:
security and performance are near-vacuous here and one honest sentence each suffices (the
deliverables execute nothing); correctness means claim-accuracy, and maintainability means
the docs stay findable and internally consistent. Run the validation gate and record results
in the Validation Results table: `npm run lint` (the task's gate), plus `npm run type-check`
and `npm run test` as leakage sanity — a markdown-only phase must leave them green, and a red
gate is a finding, never a pass, regardless of cause (`test-failures-never-out-of-scope`).
Capture exit codes by redirecting output to a logfile and reading `$?` directly (never via a
`| tail` pipe). Run builds, `make test`, or Playwright ONLY if the phase diff shows
non-markdown files (it must not — that would itself be a containment finding).

Perform the lesson-alignment verification: what was prescribed (the two-lesson array), what
the handoffs report applying, and what the evidence shows. For `two-pass-acceptance-audit`,
audit the STRUCTURE: the generator's Acceptance Reasoning must map contract elements
individually (eleven guide items, L1, L2, rename rows, three spec edits), and the
evaluator's handoff must show Pass 1 and Pass 2 as separate passes with Pass 2 citing the
shipped-code files it read — a collapsed or file-only Pass 2 is a finding against the
evaluation, distinct from any finding against the deliverable. For
`spec-trajectory-decisions-in-spec-durable-records`, the Closure Disposition section IS the
application — verify it landed in spec.md itself, same-session, with cross-references.

> Search-tool discipline: `grep` is aliased to `rp` on the host — use the Grep tool or `rg`
> directly; single-quote patterns carrying braces/brackets (`rg -F` for `{!! $sekAttr !!}`).

### Phase 5 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to
Section 2/3 where lesson- or catalogue-flavoured, or rendered under a
`## Phase 5-Specific Analyses` appendix (after Section 3, before the Recommendation) where
they are phase-scoped verifications. Do NOT list them as top-level peers of the three
sections.

1. **Guide-claim verification (Section 1 material — the review-level second pass).** Read
   the shipped code YOURSELF and verify every technical claim in the guide against it —
   independently of what the generator's handoff or the evaluator's Pass 2 recorded, and
   independently of the task's own briefing file (if the briefing mis-distilled a handoff,
   the guide inherits the error and only a code read catches it). The checklist:
   `site/web/app/themes/sage/resources/js/app.js` (walkthrough idioms: container-scoped
   query, empty-container no-op, `data-sek-initialized` flow, WeakMap registry, `sek:init`
   listener demo, jQuery guard); `src/preview/preview.ts` (hook signatures + optionality,
   `sek:init`/`sek:destroy` events with `detail.container` + `bubbles: true` dispatched
   unconditionally, container-is-temp-wrapper both sides, destroys → inserts → inits →
   reorder batch ordering, reorder-fires-nothing, `post-load` once per mutated batch behind
   the feature-detect, tracked-id-only removal);
   `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` (dual-channel
   fallback: fragments wrap+warn with `warnings[]`, full-page warn-only; the
   `sek-preview/{id}/...` route); the blade partials (`$sekAttr` threading gated on
   `isPreviewContext()`, `data-sek-sections`, the current render-helper name). Every
   contradiction between guide/diagram text and shipped code is a finding — quote both
   sides. A claim that appears in neither the code nor a Phase 3/4 handoff is a fabrication
   finding (High minimum).
2. **L1/L2 obligation verification (Section 1 material).** L1: the guide frames the
   `post-load` rider as feature-detected legacy compatibility, names jQuery-absence as the
   expected normal case, and states the MARKER — not the rider firing — is what was
   empirically validated. Any over-claim of live rider coverage, or any framing of
   jQuery-absence as a deficiency, is a High finding (it contradicts a recorded human
   decision). L2: the cleanup-registry guidance explicitly generalises to timers, observers,
   and document/window-level listeners beyond the resize example. Cross-check both against
   the obligation text in lpl-4-1's "Phase 5 guide obligations" handoff section. Also
   verify the A2 upgrade note: a visible named subsection stating live pages no longer emit
   `data-section-id`/wrapper divs, with the migrate-consumers framing.
3. **Diagram currency audit (appendix).** For each diagram: (a) the refreshed narrative,
   mermaid, and Key Points agree with the shipped code you read in focus area 1 (set-based
   mutation sequence, detection/fallback, `isPreviewContext()` gate, watermark/debounce
   still-true parts preserved); (b) zero rename residue —
   `rg -in 'wce|getSections' .context/praxis/diagrams/preview/; echo "SWEEP_DONE exit=$?"`
   must print `SWEEP_DONE exit=1` (any hit is a stale identifier; the `getSections`
   alternation catches the old helper narrative whose method name carries no `wce` token —
   the current accessor is `SectionRenderer::getData` — and prose-level references survive
   code-level sweeps silently, per `cross-source-schema-parity`); (c) frontmatter:
   `status: current`, updated date, new changelog entry with history preserved; (d) mermaid
   parses — verify via mermaid-cli render if available, else a structural fence review, and
   record which path you took. Render a per-diagram verdict table.
4. **README scope and accuracy (Section 1 material).** Exactly one new anchor heading;
   free-tier availability + per-post-type `preview: true` opt-in stated correctly (the flag
   makes the capability available, not on); the guide link resolves (`ls` the target); no
   drive-by rewrites of unrelated sections.
5. **Spec closure-readiness (appendix — feeds lpl-review-full).** (a) AVL: all nine rows
   carry terminal `Current Status` + substantive `Outcome`; A2's Outcome notes the shipped
   callout. (b) Phases table: 1–4 `complete`, 5 `in progress`. (c) Closure Disposition:
   present, names the A8 Outcome-B acceptance and the Phase 4 L1/L2 obligation arc with
   fulfilment pointers, cross-references rather than duplicates. **Fidelity spot-check
   (assigned to this review by the task-creation-result):** read the closure note against
   the actual human-decision handoffs it summarises — lpl-4-review's Decision 1
   (`tasks/lpl-4-review/handoffs/human-decision-result-1.md`, the L1/L2 arc) and
   lpl-3-review's Decision 1
   (`tasks/lpl-3-review/handoffs/human-decision-result-1.md`, where the A8 acceptance
   DECISION was recorded; lpl-3-2's `a8-global-wrapper-findings.md` holds the diagnostic
   EVIDENCE, not the acceptance) — a paraphrase that misstates a human decision is a High
   finding, because the full-spec review reads spec.md, not the handoffs. (d) spec.md diff containment: hunks
   only in the AVL, phases table, and the new section. Render a closure-readiness verdict
   (READY / GAPS with list) — lpl-review-full consumes it.
6. **Two-pass evaluation audit.** From the handoffs (per the lesson-alignment paragraph
   above): the two-pass structure genuinely held — Pass 1 enumerated every contract element
   including any scope with no deliverable cell, Pass 2 read the shipped code. Thin or
   collapsed passes are findings against the evaluation quality even when the deliverable
   is correct.

### Task design and template evolution

Compare the `task-creation-result.md` intent against execution: did the reshaped
`general.md` documentation brief fit, or does a recurring documentation-brief shape deserve
a catalogue pattern (this is the repo's first product-docs task; note the sba-7-2 voice-brief
precedent — a second instance may justify promotion)? Did the markdown-only-evaluator
override (base variant despite `[lint]`) hold up — should the variant's selection guidance
codify a "single trivial gate composes as Phase 0" clause? Did the `predecessor-output.md`
briefing earn its cost (check `predecessor_reads:` in the process reflections — did the
generator still runtime-read the handoffs)? Was the rename-sweep table complete, or did the
review's residue grep catch forms it missed? Read all `process-reflection-*.md` files and
aggregate friction into Pattern Observations. Surface template-catalogue recommendations in
Section 3 with template path, proposed change, evidence (task ID + specific observation),
and priority. Populate the Manifest Summary table from the manifest.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE
if the guide is a truthful, adoptable account of the shipped contract, both obligations are
honoured, the diagrams are current and residue-free, and the spec record is closure-ready
(minor issues deferrable). REQUEST_CHANGES if findings should be fixed before the spec's
closure phase — the forward-looking weight is double: the guide ships to theme authors, and
the spec.md record is what lpl-review-full and the closure audit walk; a wrong claim or a
misstated decision arc propagates into both. BLOCK only for a Critical (a fabricated
contract claim shipped in the guide, a corrupted spec record, or evidence the phase's diff
leaked into runtime code) — name the task to mark `failed`. Guide-readability judgement is
explicitly this review's call (the checks upstream verified claims, not prose quality) —
weigh it at Decision 1 rather than assuming green checks settled it.

## Output

Save the report to `{spec_path}/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a
prior report exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
