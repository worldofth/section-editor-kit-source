# Generator Result — lpl-5-1: Theme-author guide, README live-preview section, diagram refresh, spec closure prep

## Step 0 — predecessor runtime-reads (done first)

Read in full before any source file, per the prompt's Step 0: `tasks/lpl-3-1/handoffs/generator-result-1.md`
("Shipped lifecycle semantics" subsection — hook signatures, temp-wrapper mechanics, batch
ordering, tracked-id seeding/growth, the empty-container L3 tolerance), `tasks/lpl-4-1/handoffs/generator-result-1.md`
(the as-built reference-implementation subsection plus its binding "Phase 5 guide obligations"
L1/L2 section), and `tasks/lpl-4-review/handoffs/human-decision-result-1.md` (Decision 1's human
context note on the jQuery-absent-is-normal rider framing). All three are named in the process
reflection's `predecessor_reads:` field. Every claim these handoffs make about shipped behaviour
was then re-verified directly against the live code below — no discrepancy surfaced (see
Deviations).

## What was implemented

**1. Theme-author guide** — a new file at
`site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` (first file in a new
`docs/` directory). Flowing prose, no praxis jargon, covering the `{!! $sekAttr !!}` marker
convention (including the multi-root worked example from `kitchen-sink.blade.php` and the
top-level-text-node limitation), the `data-sek-sections` container attribute, the full lifecycle
contract (hooks + events + temp-wrapper container semantics + four-phase batch ordering), the
idempotency marker pattern, the jQuery `post-load` rider framed strictly as legacy compatibility
(L1), the cleanup-registry pattern generalised beyond the one demonstrated vector (L2), a
line-by-line walkthrough of the reference `app.js` implementation, the Alpine/Stimulus
zero-integration story, the dual-channel unmarked-template fallback (fragments wrap+warn vs.
full-page warn-only vs. live-page silent), the five documented limitations, and a named upgrade
note for the A2 live-page-fidelity behaviour change. Every signature, event name, attribute, and
code excerpt is quoted or paraphrased from the actual shipped source read in this session (see
Acceptance Reasoning for the per-item source mapping).

**2. README live-preview section** — one new `### Live Preview` subsection under the existing
`## WordPress Plugin` heading (after `### DOM Contract`, before `## CLI`), covering free-tier
availability, the per-post-type `preview: true` opt-in, a one-paragraph fidelity-contract sketch,
and a relative link to the guide. The existing `PreviewController` bullet also gained a link to
the same guide plus a same-page anchor link to the new section. The pre-existing `### DOM
Contract` subsection (the editor-mount contract) was left untouched except for one added
cross-reference sentence pointing at the new section, per the brief's "do not duplicate or
absorb it" instruction.

**3. Diagram refresh** — both `.context/praxis/diagrams/preview/live-update-cycle.md` and
`initial-load-sequence.md` had their frontmatter, prose, mermaid sequence diagrams, and Key
Points sections updated in place (same title, same `type: sequence`, same overall shape — no
rewrite from scratch). The rename sweep (`wce:` → `sek:` message types, `/wce-preview/` →
`/sek-preview/`, `partials.wce-sections` → `partials.sek-sections`, the stale
`wce()->getSections` accessor narrative → the actual `$sekAttr`/`$_sek_data`/`$section`
variable-threading the partials use today) is complete and independently verified zero-hit (see
self-checks below). The structural refresh replaced the old `element.outerHTML = fragment` swap
loop and "wrap in `data-section-id` div" narrative with the shipped `$sekAttr`-threading +
per-id detection/fallback server side, and the shipped four-phase batch-ordered set mutation +
lifecycle-hook contract + `post-load` rider client side, in `live-update-cycle.md`; and replaced
the old wrapper-div full-page narrative with the shipped no-wrapper `$sekAttr` threading gated on
`isPreviewContext()` plus warn-only full-page detection in `initial-load-sequence.md`. Both files'
frontmatter now carry `status: current`, `updated: 2026-07-17`, and a new changelog entry, with
all prior changelog history intact (two entries reworded to avoid a literal `wce` token while
preserving their historical meaning — see Deviations).

**4. spec.md closure prep** — three edits, no others: (a) the full nine-row AVL sweep verified
every row already carries a terminal `Current Status` and substantive `Outcome` (no rewrites
needed for eight rows), plus a completion note appended to A2's Outcome cell naming where the
scheduled release-note callout shipped; (b) the Implementation Phases table's Status column set
to `complete` for phases 1–4 and `in progress` for phase 5; (c) a new `## Closure Disposition`
section added after `## Deferred Follow-ups`, recording the three spec-trajectory human decisions
(the A8 Outcome-B acceptance, the Phase 4 review's Decision-1 arc that produced the L1/L2 guide
obligations this task fulfils, and the A6 jQuery-absent human context) with cross-references to
the handoffs/deliverables carrying the underlying dialogue and evidence, not duplicating their
content.

## Acceptance Reasoning

### Guide's eleven required-content items → guide subsection

| # | Required content | Guide subsection | Source verified against |
|---|---|---|---|
| 1 | `{!! $sekAttr !!}` marker convention, leading-space shape, preview-vs-live resolution, multi-root (kitchen-sink), top-level-text-node limitation | `## The {!! $sekAttr !!} Marker` (+ `### Multi-root templates`) | `sek-section.blade.php` L1-9 ($sekAttr computation); `kitchen-sink.blade.php` L1, L319 (both roots); spec.md FR2/FR3 |
| 2 | `data-sek-sections` container attribute, "place it on an element your layout already has" | `## The data-sek-sections Container` | `sek-sections.blade.php` L1; spec.md FR3 |
| 3 | Lifecycle contract: hooks, events, container-is-temp-wrapper, batch ordering, both-idioms-bridge-costs-two-lines | `## The Lifecycle Contract` (+ `### What container is`, `### Batch ordering`) | `src/preview/preview.ts` `fireLifecycle`, `beginDestroy`, `insertFragment`, `handleUpdate` phases 1-4 (L60-360); `tasks/lpl-3-1/handoffs/generator-result-1.md` "Shipped lifecycle semantics" |
| 4 | jQuery `post-load` rider as L1-framed legacy compatibility only | `## The jQuery post-load Rider — Legacy Compatibility Only` | `src/preview/preview.ts` L352-359; `app.js` L158-174; `tasks/lpl-4-review/handoffs/human-decision-result-1.md` Decision 1 human context note |
| 5 | Idempotency pattern, marker verbatim shape | `## Idempotency: Init Is At-Least-Once` | `app.js` L62-63, L123 |
| 6 | Cleanup registry, L2-generalised beyond resize | `## Cleaning Up: The Teardown Registry` | `app.js` L44, L100-108, L118-133 (resize vector shown; timers/observers/doc-listeners generalised in prose per L2 obligation) |
| 7 | Reference implementation walkthrough, container-scoped queries, empty-container no-op, marker flow, registry, event-idiom demo | `## Reference Implementation Walkthrough` | `app.js` full file, quoted verbatim (initWidgets/destroyWidgets, `sek:init` listener L152-156, jQuery rider L170-174) |
| 8 | Documented limitations (5 items) | `## Documented Limitations` | spec.md "Accepted limitations" paragraph (Architecture Overview) |
| 9 | Zero-integration story (Alpine/Stimulus) | `## Themes With No Integration Needed` | `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` §1 (Stimulus/Alpine rows) + §3 recommendation 5 |
| 10 | Unmarked-template dual-channel fallback (fragments wrap+warn vs. full-page warn-only vs. live nothing) | `## Unmarked Templates: The Fallback` | `PreviewController.php` `renderFragments` L398-424 (fragments channel) and `injectDetectionWarnings` L484-509 (full-page channel); `tasks/lpl-4-1/handoffs/generator-result-1.md` "$sekAttr marker and fallback, as shipped" (dual-channel correction) |
| 11 | A2 behaviour-change/upgrade note, visible named subsection | `## Upgrade Note: Live Pages No Longer Emit Preview Markup` | spec.md AVL row A2 + FR4; `predecessor-output.md` "Phase 4 review documentation obligations" A2 bullet |

### L1/L2 obligations (Phase 4 review, binding) → exact fulfilling subsections

- **L1** (post-load rider framing — legacy compatibility only, marker not rider is what was
  validated, jQuery-absence is not a gap): fulfilled by `## The jQuery post-load Rider — Legacy
  Compatibility Only`, which states the rider is "a feature-detected legacy compatibility path,"
  that "jQuery-absent is the expected, normal case," and that "what was empirically validated ...
  is the idempotency marker, not the rider actually firing."
- **L2** (generalise cleanup registry beyond resize to timers/observers/document-listeners):
  fulfilled by `## Cleaning Up: The Teardown Registry`, whose "Generalise this, don't just copy
  the resize case" paragraph explicitly names `setInterval`/`setTimeout`, `IntersectionObserver`/
  `ResizeObserver`/`MutationObserver`, and other `window`/`document`-level listeners as following
  the same registration/lookup/invoke/delete shape as the demonstrated resize vector.

### Rename-sweep table (predecessor-output.md) → resolution in diagrams

| Stale form | Resolution | File(s) |
|---|---|---|
| `wce:update`/`wce:status`/`wce:scroll` | → `sek:update`/`sek:status`/`sek:scroll` throughout mermaid + prose | both diagrams |
| `wce:` prefix filtering narrative | → `sek:` prefix | both diagrams (message-handler notes) |
| `/wce-preview/{id}/full`/`/fragments` | → `/sek-preview/{id}/full`/`/fragments` | both diagrams (Ctrl participant alias + POST steps) |
| `partials.wce-sections`/`wce-sections.blade.php` | → `partials.sek-sections`, referenced via the Blade participant note | `initial-load-sequence.md` |
| `wce()->getSections(postId)` helper narrative | → replaced with the actual flow: controller `view()->share('_sek_data', $renderer->getData($postId))`, the content partial reading `$_sek_data`/falling back to `sek()->getData()`, extracting `$sections`, and including `sek-sections`/`sek-section` partials — no such helper is called directly, confirmed against `content-page.blade.php` L1-9 and `PreviewController::renderTemplate` L364-372 | `initial-load-sequence.md` (Blade note + Key Points), `live-update-cycle.md` changelog |
| "each section wrapped in div[data-section-id=uuid]" | → wrapper emission removed; templates self-mark via `{!! $sekAttr !!}` gated on `isPreviewContext()` | `initial-load-sequence.md` (Blade note + new Key Point) |
| `element.outerHTML = fragment` swap loop | → set-based tracked-id mutation, four-phase batch ordering (destroys → inserts → inits → reorder), lifecycle hooks/events, `post-load` rider | `live-update-cycle.md` (mermaid else-branch + two new Key Points) |

Independent verification: `rg -in 'wce|getSections' .context/praxis/diagrams/preview/` → zero
hits (`SWEEP_DONE exit=1`), confirmed after all edits, including the `getSections` alternation
the predecessor-output table specifically flagged as carrying no `wce` token.

### AVL sweep — all nine rows (A1–A9)

Per the `two-pass-acceptance-audit` Pass-1 scope clarification, every row is enumerated even
though only A2 required a cell edit:

- **A1** — verified terminal: `Current Status: Confirmed`, Outcome cell substantive (multi-root
  set behaviour across all four mutation paths + road test). No edit.
- **A2** — **edited**: appended a completion note to the Outcome cell naming the guide's Upgrade
  Note subsection and the README's Live Preview section as the shipped release-note callout
  scheduled for this phase.
- **A3** — verified terminal: `Confirmed`, Outcome cell substantive (442/442/442/442 measurement
  parity). No edit.
- **A4** — verified terminal: `Confirmed`, Outcome cell substantive (popup anchor/no-reload-script
  PHPUnit evidence). No edit.
- **A5** — verified terminal: `Confirmed`, Outcome cell substantive (global-child `$sekAttr=''`
  + tracked-id removal scoping evidence). No edit.
- **A6** — verified terminal: `Confirmed`, Outcome cell substantive and already carries the
  human-context note this task's L1 subsection is required to match. No edit (the guide draws
  from this row's language rather than the row needing to draw from the guide).
- **A7** — verified terminal: `Confirmed`, Outcome cell substantive (both fallback channels
  road-tested and matched against shipped `PreviewController.php`). No edit.
- **A8** — verified terminal: `Refined`, Outcome cell substantive (Outcome B degradation
  evidence). No cell edit; the acceptance DECISION (as opposed to the row's own evidence) is
  additionally recorded in the new Closure Disposition section per Deliverable 4.3, cross-
  referencing this row rather than duplicating it.
- **A9** — verified terminal: `Confirmed`, Outcome cell substantive (all four value-asserting
  e2e specs passed unedited across two phases). No edit.

### Phases-table edit and closure disposition → locations

- Phases-table edit: `.context/praxis/specs/live-preview-lifecycle/spec.md`, `## Implementation
  Phases` table, Status column — phases 1–4 set to `complete`, phase 5 set to `in progress`.
- Closure disposition: `.context/praxis/specs/live-preview-lifecycle/spec.md`, new `## Closure
  Disposition` section immediately after `## Deferred Follow-ups (post-spec backlog)`, containing
  three numbered entries (A8 Outcome-B acceptance; Phase 4 review Decision-1 arc → L1/L2
  obligations → this task's fulfilling subsections; A6 human context), each cross-referencing its
  source handoff by path rather than restating its content.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`
  (NEW) — the theme-author guide; also the first file in the new `docs/` directory.
- `/data/projects/wp-component-editor/README.md` — added the guide link to the existing
  `PreviewController` bullet; added a new `### Live Preview` subsection under `## WordPress
  Plugin` (after `### DOM Contract`, before `## CLI`); added one cross-reference sentence at the
  end of the existing `### DOM Contract` subsection pointing at the new section.
- `/data/projects/wp-component-editor/.context/praxis/diagrams/preview/live-update-cycle.md` —
  frontmatter (`status: current`, `updated: 2026-07-17`, new changelog entry, one pre-existing
  changelog entry reworded to drop a literal `wce` token), intro paragraph, mermaid diagram
  (participant alias, full-reload branch status-message rename, fragment-update branch fully
  restructured to the shipped detection/fallback + four-phase batch-ordered lifecycle contract),
  and Key Points (two Key Points replaced, others renamed/updated in place).
- `/data/projects/wp-component-editor/.context/praxis/diagrams/preview/initial-load-sequence.md`
  — frontmatter (`status: current`, `updated: 2026-07-17`, new changelog entry), intro paragraph,
  mermaid diagram (participant aliases, POST path rename, `SectionRenderer::setOverride`/`getData`
  note, `view()->share('_sek_data', ...)` step added, Blade render note rewritten to the
  `$sekAttr`-threading/no-wrapper-div narrative, `injectDetectionWarnings` step added, message
  handler and status-message renames), and Key Points (two new Key Points added, others renamed).
- `/data/projects/wp-component-editor/.context/praxis/specs/live-preview-lifecycle/spec.md` —
  AVL row A2 Outcome cell completion note; Implementation Phases table Status column (phases 1-4
  → `complete`, phase 5 → `in progress`); new `## Closure Disposition` section after `##
  Deferred Follow-ups`.

## Deviations

None from the brief's required deliverables or boundaries. Two points worth naming explicitly,
both resolved without needing to depart from the brief:

1. **Rename-sweep self-check vs. "keep changelog history intact."** The zero-hit `wce` residue
   grep (self-check 1) applies across the whole diagram file, including pre-existing changelog
   array entries. One pre-existing entry (`live-update-cycle.md`, 2026-05-07) named
   `wce-sections.blade.php` literally, and my own newly-authored 2026-07-17 changelog reasons
   initially described the rename sweep by spelling out the old tokens for clarity. Both were
   reworded to refer to the pre-rename identifiers descriptively (e.g. "every pre-SEK-brand
   message-type prefix... updated to its current sek: form") rather than by literal token,
   preserving each entry's historical meaning while satisfying the residue grep. No content was
   deleted from the changelog array — every entry, including the reworded ones, is still present
   with its original date and event.
2. **Truthfulness-pin cross-check found no discrepancies.** Every claim in `predecessor-output.md`
   and the two runtime-read predecessor handoffs was independently re-verified against the live
   code read in this session (`preview.ts`, `app.js`, `PreviewController.php`,
   `SectionRenderer.php`, `SectionRenderService.php`, both Blade partials, `kitchen-sink.blade.php`)
   — including the specifically-flagged "doubly stale" `getSections` narrative, which was
   confirmed exactly as the predecessor-output table described (no such helper is called by the
   partials; sections arrive via the `$section`/`$_sek_data` variable threading documented in the
   diagram refresh). No handoff-vs-code conflict was found, so nothing in this deliverable
   diverges from a predecessor claim.

## Coordination notes

None. This task touches no sibling task's deliverable, depends on no in-flight sibling output
(lpl-3-1, lpl-3-2, lpl-4-1, and lpl-4-review are all already-landed and already-reviewed), and
surfaces no cross-task prerequisite for a later phase — Phase 5 is this spec's last implementation
phase (lpl-5-review closes it).

## Acceptance-gate self-checks (all pass)

1. Rename residue: `rg -in 'wce|getSections' .context/praxis/diagrams/preview/; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1` (zero hits).
2. Guide identifiers: `rg -c 'sekInit|sekDestroy|sek:init|sek:destroy|data-sek-initialized|data-sek-sections|post-load' site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` → `45`; per-identifier spot check: `sekInit` 22, `sekDestroy` 11, `sek:init` 5, `sek:destroy` 3, `data-sek-initialized` 1, `data-sek-sections` 5, `post-load` 7 — all seven present at least once.
3. Marker convention: `rg -F '{!! $sekAttr !!}' site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` → 11 hits, including the leading-space example.
4. README link target: `ls site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` succeeds; both README occurrences of the link path match exactly.
5. Diagram frontmatter: `rg -n 'status: current' .context/praxis/diagrams/preview/` → both files listed, each also carrying `updated: 2026-07-17` and a new changelog entry with prior history intact.
6. Lint gate: `npm run lint > /tmp/lpl51-lint.log 2>&1; echo "exit=$?"` → `exit=0`.
7. Surface containment: `git status --porcelain` shows exactly `M .context/praxis/diagrams/preview/initial-load-sequence.md`, `M .context/praxis/diagrams/preview/live-update-cycle.md`, `M .context/praxis/specs/live-preview-lifecycle/spec.md`, `M README.md`, `?? site/web/app/plugins/section-editor-kit/docs/` (the new guide), plus this task's own `handoffs/` bookkeeping artefacts (not shown by `git status` under the untracked-docs entry above, but present on disk). No `.ts`, `.tsx`, `.php`, `.blade.php`, `.js`, or YAML-config entry appears anywhere in the diff.

## Lessons applied

- **`two-pass-acceptance-audit`** (weight 3): the Acceptance Reasoning section above is Pass 1 —
  every one of the guide's eleven required-content items is mapped to its exact subsection and
  source citation; the L1/L2 obligations are mapped to their exact fulfilling subsections; the
  rename-sweep table's seven rows are each mapped to their resolution; all nine AVL rows are
  individually enumerated (eight "verified terminal, no edit" one-liners plus A2's edit), per the
  lesson's Pass-1 scope clarification that every named predecessor scope gets an entry even when
  its verification isn't a cell-flip; the phases-table edit and closure-disposition location are
  named precisely. This structure is designed so the evaluator's Pass 2 (independently re-reading
  the guide, the diagrams, and the live code) can confirm each claim without re-deriving where to
  look.
- **`spec-trajectory-decisions-in-spec-durable-records`** (weight 3): Deliverable 4.3's new
  `## Closure Disposition` section is this lesson's direct application — the A8 Outcome-B
  acceptance and the Phase 4 review's L1/L2 obligation arc are now written into spec.md's own
  durable record in this session, each cross-referencing (via explicit file paths) the handoffs
  and deliverables where the underlying dialogue and evidence actually live, rather than being
  left to be re-discovered only in a task handoff or a progress session at some future spec-audit
  time.
