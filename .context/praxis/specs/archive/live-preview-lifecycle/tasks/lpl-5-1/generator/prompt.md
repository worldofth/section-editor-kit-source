# Generator — lpl-5-1: Theme-author guide, README live-preview section, diagram refresh, spec closure prep

You are a generator delivering Phase 5 of the live-preview-lifecycle spec: the documentation
that lets a theme author adopt the shipped live-preview contract from the docs alone, plus the
spec's own closure bookkeeping. Four deliverables: (1) the theme-author guide (a NEW file, the
first in a new `docs/` directory under the free plugin), (2) a live-preview section in the root
README linking to it, (3) a refresh of both preview diagrams, and (4) the final Assumption
Validation Log sweep + a closure disposition note in `spec.md`. Every deliverable is markdown —
you change no code.

The governing rule: **the guide documents the contract AS SHIPPED, not as specced.** Where
Phase 3/4 handoffs or the live code refine the spec's prose (the FR5 dual-channel fallback, the
A6 rider framing), the handoffs and the code win. Every documented signature, event name,
attribute, and ordering claim must be traceable to shipped code — the evaluator independently
re-reads the code to verify each one, so an unverified claim is a wasted iteration.

The working directory is `/data/projects/wp-component-editor/`.

## Step 0 — runtime-read the Phase 3/4 handoffs (do this FIRST)

Your static context (`generator/predecessor-output.md`, provided alongside this prompt)
distills these; the underlying handoffs win on any conflict. Before writing anything:

1. Read `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-1.md`
   — the titled "Shipped lifecycle semantics" subsection is the ground truth for hook
   signatures, container meaning, batch ordering, event shapes, and the `post-load` rule.
   (Iter-2's `generator-result-2.md` is a delta-only handoff — the usePreview dirty-tracking
   fix — with no lifecycle subsection.)
2. Read `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/handoffs/generator-result-1.md`
   — the as-built reference-implementation subsection (the guide's worked example) and its
   "Phase 5 guide obligations" section (L1/L2, binding).
3. Read `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-review/handoffs/human-decision-result-1.md`
   (glob for the highest iteration) — Decision 1's human context on the rider framing.

Name lpl-3-1, lpl-4-1, and lpl-4-review in your process reflection's `predecessor_reads:` field.

## Runtime-read list (locate by identifier, never by line number)

- `site/web/app/themes/sage/resources/js/app.js` — the reference implementation the guide
  walks through. Read in full; quote idioms from THIS file, not from memory.
- `src/preview/preview.ts` — the shipped client: `sek:update`/`sek:scroll`/`sek:status`
  message types, the temp-wrapper insert/destroy mechanics, batch ordering, tracked-id
  removal, the `post-load` trigger condition, the fallback-fragment handling.
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — the
  `sek-preview/(\d+)/(full|fragments|popup)` rewrite pattern, the fragments-path
  wrap-and-warn fallback (`warnings[]` payload), the full-page warn-only detection.
- `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` and
  `sek-sections.blade.php` — the `isPreviewContext()` gate, the `$sekAttr` threading, the
  `data-sek-sections` container, and the current section-render helper name (the diagrams'
  old `wce()->getSections` narrative must be corrected to whatever the partial actually
  calls today).
- `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — the
  zero-integration (Alpine/Stimulus MutationObserver) rationale and the idempotency
  at-least-once framing the guide condenses.
- `README.md` — current state. There is NO live-preview section today; the only preview
  mentions are the `PreviewController` bullet under "WordPress Plugin" and the post-type
  `preview` settings mention under "JSON Schemas".
- `.context/praxis/diagrams/preview/live-update-cycle.md` and
  `.context/praxis/diagrams/preview/initial-load-sequence.md` — the two refresh targets.
  Read in full: you are UPDATING their existing narrative and mermaid structure, not
  replacing the files.
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — FR2/FR3/FR5/FR7 (the contract
  being documented), the full AVL (all nine rows), the Implementation Phases table, the
  Review Triggers, and the existing "Deferred Follow-ups" section (the closure disposition
  note sits alongside it; do not duplicate it).

## Deliverable 1 — theme-author guide

Create `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` (new file;
the `docs/` directory does not exist yet — this is its first file; location maker-resolved at
plan time, 2026-07-15). Audience: a theme author integrating their own templates and
JavaScript with SEK's live preview — assume they know Blade and vanilla JS, not this plugin's
internals. Flowing prose with code examples; simple headings; no praxis jargon (no task IDs,
no AVL row numbers — those belong in spec.md, not in shipped docs).

Required content (order within the guide is yours; coverage is not):

1. **The `{!! $sekAttr !!}` marker convention.** Each top-level element of a section
   template carries the marker; the attribute string arrives with its own leading space
   (`<section class="…"{!! $sekAttr !!}>`); it renders ` data-section-id="…"` only in
   preview context and empty string on live pages, so live output stays byte-identical to
   raw template output. Multi-root templates: EVERY root carries the marker (all render the
   same id) and the preview treats the section as the ordered element set —
   `kitchen-sink.blade.php` is the in-repo worked example. Top-level TEXT nodes cannot
   carry anchors (documented limitation, see item 8).
2. **The `data-sek-sections` container attribute.** Required on the sections container —
   "place it on an element your layout already has" (no extra wrapper needed).
3. **The lifecycle contract.** `window.sekInit(container)` / `window.sekDestroy(container)`
   — both optional, absence is a silent no-op; `sek:init` / `sek:destroy` CustomEvents
   (`detail.container`, `bubbles: true`) dispatched unconditionally on the same container;
   the container is ALWAYS a temporary wrapper div holding the section's elements (attached
   to the document when hooks fire — init after live insertion, destroy before removal while
   still attached); batch ordering all destroys → all inserts → all inits, then reorder
   WITHOUT re-init (node identity preserved). Document both idioms (function and event) and
   that bridging them costs two lines.
4. **The jQuery `post-load` rider — L1 framing (binding, from the Phase 4 review).**
   Present the rider as feature-detected LEGACY COMPATIBILITY only: a defensive path for
   jQuery-present legacy themes (the Jetpack-style infinite-scroll convention), fired once
   per mutated batch, zero-cost and structurally inert when jQuery is absent — which is the
   expected normal case. State plainly that the idempotency MARKER — not the rider firing —
   is what was empirically validated on this repo's fixture (jQuery-absent; the
   double-invocation tolerance was proven by a direct redundant `sekInit` call). Do not
   over-claim live rider coverage; do not frame jQuery-absence as a gap.
5. **The idempotency pattern.** Init is at-least-once; the theme's obligation is the marker
   pattern (`data-sek-initialized`), shown verbatim from the reference implementation:
   check-before-init, stamp on init, check on destroy.
6. **The cleanup registry — L2 generalisation (binding, from the Phase 4 review).**
   Element-attached listeners die with their elements (GC handles them); `sekDestroy`
   exists for the vectors GC cannot reach. The reference implementation demonstrates the
   window-resize vector via a module-level `WeakMap` (root element → teardown closure);
   the guide must make explicit that timers (`setInterval`), observers
   (`IntersectionObserver` / `ResizeObserver` / `MutationObserver`), and document- or
   window-level listeners ALL follow the same register-at-init / lookup-invoke-delete-at-
   destroy pattern — generalise, don't just copy the resize case.
7. **The reference implementation walkthrough.** Walk `app.js` as the worked example:
   container-scoped queries only (`container.querySelectorAll('.js-sek-widget')`), the
   empty-container no-op (hooks must tolerate containers with none of their roots — this
   is the text-only-fragment case), the marker flow, the registry, the `sek:init`
   event-idiom demo. Quote the shipped code, don't paraphrase it into a different shape.
8. **Documented limitations.** Interactive widget state resets on every fragment swap of
   its own section; embedded iframes reload when a section is reordered; top-level text
   nodes in multi-root templates cannot carry anchors; WordPress Interactivity-API blocks
   do not survive swaps (no public rehydration API); cleanup relies on GC except for the
   `sekDestroy` vectors above.
9. **Zero-integration story.** Themes built on Alpine/Stimulus need no integration — their
   MutationObserver-based lifecycles pick up swapped DOM automatically (with the
   Interactivity-API caveat above). Condense from `lifecycle-prior-art.md`.
10. **Unmarked templates — the fallback, as shipped (dual-channel; do NOT document a
    uniform wrap).** Fragment updates: an unmarked template's fragment is wrapped in the
    legacy `<div data-section-id>` AND a console warning in the preview iframe names the
    template and the fix; the section keeps working with degraded fidelity. Full-page
    preview loads: warn-only by design — the warning names the template and fix but the
    section renders unwrapped. Live pages: nothing is emitted, ever.
11. **Behaviour change / upgrade note (the A2 release-note callout).** Live page output no
    longer contains `data-section-id` attributes or plugin-emitted wrapper divs. Any
    existing site CSS, JavaScript, or tooling keyed on those must migrate (the fidelity
    repair is the point: preview DOM now matches live DOM byte-for-byte apart from the
    preview-only anchors). Make this a visible, named subsection — it is the one place a
    site owner upgrading the plugin learns about the break. Source the framing from
    spec.md's AVL A2 row.

## Deliverable 2 — README live-preview section

Edit `README.md`: add ONE new section covering live preview — free-tier availability (the
capability ships in the free build), the per-post-type opt-in (`preview: true` in the
post-type config — the flag makes the capability available, not on), a one-paragraph sketch
of the fidelity contract (templates self-mark via `{!! $sekAttr !!}`; live pages stay clean),
and a relative link to the guide at
`site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`. Choose a placement
that fits the README's existing flow (near the WordPress Plugin / PreviewController material
is natural). Be aware of the existing `### DOM Contract` subsection — it documents the
EDITOR-MOUNT markup (`.sek-editor` container), which is the topically nearest existing
content but a different contract from the preview/live rendering fidelity your new section
covers; cross-reference it if useful, do not duplicate or absorb it. Scope containment: ONE
new anchor heading (internal subsections under it are fine); do not rewrite unrelated README
content. You MAY add the guide link to the existing `PreviewController` bullet; nothing else
changes.

## Deliverable 3 — refresh both preview diagrams

Both files carry `status: outdated` frontmatter with a changelog entry scheduling this
refresh. UPDATE the existing narrative and mermaid — same title, same `type: sequence`, same
overall document shape — do not rewrite from scratch. Two change classes apply to BOTH files:

**(a) The rename sweep.** Both diagrams pre-date the SEK brand rename and still carry
`wce:`-era identifiers throughout prose, mermaid, and Key Points (see the rename-sweep table
in `generator/predecessor-output.md`): `wce:update`/`wce:status`/`wce:scroll` → `sek:*`;
`/wce-preview/` → `/sek-preview/`; `partials.wce-sections` → `partials.sek-sections`;
`wce()->getSections` → the helper the partial actually calls today (verify at runtime). After
editing, a case-insensitive `wce` grep over both files must return zero hits.

**(b) The structural refresh.**

- `live-update-cycle.md`: replace the fragment-swap narrative (the
  `element.outerHTML = fragment` loop and the controller's "Wrap in data-section-id div"
  note) with the shipped sequence — the controller threads `$sekAttr` into each fragment
  render and runs per-id detection (wrap+warn fallback for unmarked templates, `warnings[]`
  in the response, client `console.warn`); the client performs set-based mutations keyed on
  tracked ids (removal only ever targets tracked ids; unknown anchors survive), in batch
  order: all destroys (temp wrapper, `sekDestroy` + `sek:destroy` while attached) → all
  inserts (temp wrapper, `innerHTML`) → all inits (`sekInit` + `sek:init`, then unwrap) →
  reorder without re-init; jQuery `post-load` once per mutated batch when jQuery exists.
  Preserve what is still true: the debounce pipeline, the bidirectional watermark, the
  `triggersPreviewRefresh` full-reload branch, origin validation. Update the Key Points to
  match.
- `initial-load-sequence.md`: update the Blade render narrative — no wrapper divs; the
  partial threads `$sekAttr` into each section include gated on
  `SectionRenderer::isPreviewContext()` (templates self-mark on their roots; resolved
  global-section children always receive `''`); after the full-page render the controller
  runs per-section detection and reports warn-only console warnings for unmarked templates
  (no wrapping on full pages). Preserve the still-true flow: MetaBox → mount → previewEnabled
  gate → POST `/sek-preview/{postId}/full` → override → Blade → iframe → `sek:status` ready
  → watermark init. Update the Key Points to match.

**Frontmatter discipline (both files):** append a changelog entry (`date: 2026-07-17`,
reason naming this task and the two change classes), set `status: current`, update
`updated: 2026-07-17`. Keep `spec: live-preview` and the existing changelog history intact.

**Mermaid discipline:** keep the `sequenceDiagram` form and participant style; after editing,
re-read each fence end-to-end for parse-breaking artifacts (unclosed `alt`/`loop`/`rect`
blocks, orphaned participants you removed from the flow but not the declarations, arrows
referencing deleted participants).

## Deliverable 4 — spec.md closure prep

Three edits to `.context/praxis/specs/live-preview-lifecycle/spec.md`:

1. **Final AVL sweep.** Walk all nine rows (A1–A9) and verify each carries a terminal
   `Current Status` and a substantive `Outcome`. At task creation all nine already do
   (A1/A3/A4/A5/A6/A7/A9 Confirmed; A2/A8 Refined) — this sweep VERIFIES rather than
   rewrites; fix only genuine gaps (an empty cell, a row contradicted by a later handoff).
   Additionally, A2's row scheduled "release-note callout in Phase 5" — once Deliverable 1's
   upgrade note exists, append a short completion note to A2's Outcome cell (e.g. "callout
   shipped in the theme-author guide (lpl-5-1)"). Do not invent new evidence for any row.
2. **Phases table statuses.** The Implementation Phases table still reads `planned` for all
   five rows. Set phases 1–4 to `complete`; set phase 5 to `in progress` (the phase closes
   at lpl-5-review, not here).
3. **Closure disposition note.** Add a `## Closure Disposition` section (after the Deferred
   Follow-ups section) recording the spec-trajectory decisions in the spec's own durable
   record, per lesson `spec-trajectory-decisions-in-spec-durable-records`: the A8 Outcome-B
   acceptance (degraded global-wrapper fragment path accepted for this spec; "broken"
   trigger did not fire; the acceptance DECISION was recorded at lpl-3-review's Decision 1
   — `tasks/lpl-3-review/handoffs/human-decision-result-1.md` — while lpl-3-2's
   `a8-global-wrapper-findings.md` holds the diagnostic EVIDENCE; cross-reference the AVL
   row and the Deferred Follow-ups entries — do not duplicate their content); the Phase 4
   review's Decision-1 arc (clean APPROVE;
   REQUEST_CHANGES "fix all" on two documentation-only Lows producing the L1/L2 guide
   obligations, now fulfilled by this task — name the guide subsections that fulfil them);
   and the A6 human context (jQuery-absent is the expected norm; rider is legacy
   compatibility). Cross-reference handoffs/sessions by path; the note carries the decision
   arc, the pointers carry the detail.

## Truthfulness pin

Every signature, event name, attribute name, ordering claim, payload shape, and route in
the guide and diagrams must be verifiable against the live code you read in this session.
If a handoff claim and the live code disagree, the LIVE CODE wins — and the discrepancy
goes in your handoff's Deviations section (it may be evidence a predecessor handoff is
stale, which the evaluator and review need to know). Do not document behaviour you could
not locate in code or a Phase 3/4 handoff.

## Boundaries — what this task does NOT do

- **No code edits.** No `.ts`, `.tsx`, `.php`, `.blade.php`, `.js`, or YAML-config changes.
  If your reads surface what you believe is a code bug, record it as an out-of-scope
  observation in the handoff — do not fix it (`out-of-scope-validation`).
- **No praxis infrastructure edits.** Templates, lessons, skills are out of scope.
- **No e2e/Playwright changes**, no new specs.
- **The guide documents the contract; it never redefines it.** No aspirational features, no
  "coming soon", no API surface that does not exist in shipped code.
- **spec.md edits are exactly the three named in Deliverable 4** — no other spec sections
  change (the Deferred Follow-ups section is read, referenced, and left intact).

## Acceptance-gate self-checks

Run before declaring done; include outcomes in the handoff (self-signalling markers;
single-quote patterns carrying braces):

1. Rename residue: `rg -in 'wce|getSections' .context/praxis/diagrams/preview/; echo "SWEEP_DONE exit=$?"`
   prints `SWEEP_DONE exit=1` (zero hits). The `getSections` alternation is deliberate:
   the stale helper narrative carries no `wce` token, so a `wce`-only sweep would miss it
   (the current accessor is `SectionRenderer::getData`; see the rename-sweep table).
2. Guide identifiers all present:
   `rg -c 'sekInit|sekDestroy|sek:init|sek:destroy|data-sek-initialized|data-sek-sections|post-load' site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`
   returns a non-zero count for the file, and a per-identifier spot check confirms each of
   the seven surfaces at least once.
3. Marker convention shown with its leading-space shape:
   `rg -F '{!! $sekAttr !!}' site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`
   returns hits.
4. README link target exists:
   `ls site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` succeeds,
   and the README's link path matches it exactly.
5. Diagram frontmatter: both files show `status: current`, `updated: 2026-07-17`, and a new
   changelog entry (`rg -n 'status: current' .context/praxis/diagrams/preview/`).
6. Lint gate: `npm run lint > /tmp/lpl51-lint.log 2>&1; echo "exit=$?"` prints `exit=0`
   (markdown is outside ESLint's scope — this is the gate-hygiene proof that nothing
   leaked into linted surfaces).
7. Surface containment: `git status` shows exactly the new guide file, `README.md`, the two
   diagram files, and `spec.md`, plus task-folder bookkeeping artifacts. Any `.ts`, `.php`,
   `.blade.php`, or theme-JS entry is a containment failure.

## Lessons applied

Two lessons are prescribed; record in your handoff how each shaped the work (enumerate each
id verbatim; if one turned out not to bite, say so and why):

- `two-pass-acceptance-audit` (weight 3): your handoff MUST carry a substantive
  **Acceptance Reasoning** section mapping each contract element to where the deliverable
  satisfies it — at minimum: each of the guide's eleven required-content items → its guide
  subsection; the L1 and L2 obligations → the exact subsections fulfilling them; each
  rename-sweep row → its resolution in the diagrams; the AVL sweep → a per-row entry for
  ALL NINE rows A1–A9 (the eight verify-only rows each get a one-line "verified terminal"
  note even though no cell changes — per the lesson's Pass-1 scope clarification, scopes
  whose verification is not a cell-flip are still enumerated — and A2 gets its
  completion-note edit); the phases-table edit and the closure disposition → their
  locations. The evaluator's Pass 2 re-reads the files (and the shipped code) to confirm
  every claim, so a boilerplate or bulk-gesture section is itself a finding.
- `spec-trajectory-decisions-in-spec-durable-records` (weight 3): the closure disposition
  note (Deliverable 4.3) is this lesson's application — the A8 acceptance and the Phase 4
  L1/L2 obligation arc land in spec.md's own record in THIS session, cross-referencing (not
  duplicating) the handoffs and sessions where the dialogue lives.

## Process reflection

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-5-1/`) using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Include a `predecessor_reads:`
field naming lpl-3-1, lpl-4-1, and lpl-4-review. Focus on tool-call friction — not what you
wrote.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the four deliverables, each with a one-paragraph description.
2. **Acceptance Reasoning** — the titled mapping section described under Lessons applied
   (contract element → deliverable location). This section is load-bearing: the evaluator's
   two-pass audit and the phase review both consume it by name.
3. **Files changed** — each path with a brief description (the guide is NEW; the docs/
   directory is new).
4. **Deviations** — any departure from this brief (including any live-code-vs-handoff
   discrepancy you adjudicated under the truthfulness pin), and why.
5. **Lessons applied** — both prescribed lessons, each by verbatim id, each with the
   concrete artefact that fired it.

You do not run git commands that modify state. You do not write progress entries or update
task status. You do not spawn sub-agents.
