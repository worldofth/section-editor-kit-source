# Generator — lpl-3-1: Rewrite preview.ts as set-based mutations with the lifecycle contract

You are a generator rewriting the live-preview client. Today `src/preview/preview.ts` treats each
section as exactly one DOM element: it swaps via `el.outerHTML = html`, parses fragments with
`firstElementChild`, and removes any `[data-section-id]` element whose id is missing from
`allSectionIds`. After this task, a section is the ORDERED SET of elements bearing its id, removal
only ever targets ids the client tracks, and every insertion/removal runs through the public
theme-JS lifecycle contract: `window.sekInit`/`window.sekDestroy`, bubbling `sek:init`/`sek:destroy`
CustomEvents, temporary in-place wrapper containers, batch ordering (all destroys → all inserts →
all inits), and a jQuery `post-load` rider per batch.

This is a refactor in the `refactors-replace` sense: the outerHTML-swap model, the
single-element-per-id assumptions, and the untracked removal step are REMOVED, not kept alongside
the set-based model. No dual code paths, no compatibility branches.

The working directory is `/data/projects/wp-component-editor/`.

## Iteration-2 surface amendment (human-approved 2026-07-16)

Evaluator iteration 1 (`handoffs/evaluator-result-1.md` — read it in full before starting) passed
every mechanical check and every browser checkpoint except live drag-reorder: `__sekLog` gained
2 destroy + 2 init hook calls where the criterion requires zero. The root cause sits OUTSIDE the
original surface: `src/hooks/usePreview.ts` dirty-tracking is index-based, so a reorder-only
change resends both sections' unchanged values, and `preview.ts` correctly treats the incoming
fragments as updates. The human amended the task surface to authorise the sender-side fix:

- `src/hooks/usePreview.ts` is now EDITABLE for exactly one behavioural change: dirty-tracking
  must be keyed by section id (compare each section's values against the previous values held for
  that same id), not by array index. A reorder-only change must produce a `sek:update` message
  carrying the new `allSectionIds` order and NO per-section values entries for sections whose
  values are unchanged — so `preview.ts` issues no fragment fetch and runs its pure-reorder path
  (no lifecycle, no `post-load`). The `sek:update` postMessage SHAPE is unchanged — `types.ts`
  stays zero-diff.
- `src/hooks/usePreview.test.ts` is now EDITABLE: extend/rewrite the affected blocks to cover
  reorder-only (no unchanged values resent), mixed reorder+edit (only the edited section's values
  sent), and unchanged single-section update semantics.

Your iteration-1 work on `preview.ts`, `preview.test.ts`, and the dialog fixtures is already in
the working tree and validated green — do not revert or rework it beyond what the evaluator
feedback requires. All other boundaries stand: `types.ts` and `PreviewPanel.tsx` remain untouched.

## Step 0 — runtime-read the Phase 2 handoffs (do this FIRST)

Phase 2 changed the exact payloads this client consumes. Before reading any source file, read the
predecessors' latest generator-result handoffs (lesson `handoff-runtime-read`, weight 5 — the
handoffs are authoritative over anything quoted in this brief):

1. Glob `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/generator-result-*.md`
   and read the highest-numbered file. It is the ground truth for the fragments payload shape, the
   fallback-wrapper byte shape, the `warnings` entry shape, and the attr contract.
2. Same for `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/handoffs/generator-result-*.md`
   (the template-migration inventory — confirms every in-repo template is single-root today).

Name both predecessor task ids in your process reflection's `predecessor_reads:` field.

## Read these files next (runtime-read list)

Line references verified at task-creation time (2026-07-16); locate by identifier, not line
number, and treat the live file as authoritative.

- `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — §CLIENT is the per-line
  rewrite inventory for `preview.ts`; §TESTS is the per-test inventory for `preview.test.ts` and
  the dialog test. Read in full (123 lines).
- `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — §2 (timing facts:
  synchronous post-insert init; container-scoped queries per htmx's `onLoad(content)` model) and
  §3 (the adopted recommendations). Read in full (50 lines).
- `src/preview/preview.ts` — the rewrite target (~250 lines; read in full). Key sites:
  `executeScroll` (:24–31, single-element query), config/init scaffolding (:8–82 — KEEP),
  `handleUpdate` (:84–192; response parse at :108, container lookup at :110 — the
  `[data-sek-sections]` lookup STAYS), Step-1 removal (:113–122), Step-2 insert/update (:124–155;
  the `outerHTML` swap at :128, the `firstElementChild` parse at :131–134), Step-3 reorder
  (:157–175), scroll queue/message plumbing (:194–248 — KEEP).
- `src/preview/preview.test.ts` (~1020 lines; read in full before editing). Rewrite targets:
  `sek:update handling` (:210) and `section topology management` (:409); rework `sek:scroll
  handling` (:690, 6 tests) onto the new insertion model; KEEP `initPreview` (:50), `origin
  validation` (:124), `type prefix filtering` (:163), `navigation prevention` (:930) as-is. The
  `createSectionElement` helper (:19–25) may evolve to build element sets.
- `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — popup fixtures
  `POPUP_HTML_HAPPY` (:63) and `POPUP_HTML_ERROR` (:64), the delete-change fixture (:227), the
  srcdoc assertion (:202).
- `src/hooks/usePreview.ts` — EDITABLE per the iteration-2 surface amendment above: the payload
  producer. `walkSectionArrays`-driven message construction (:143–176) — `allSectionIds` and the
  fragment keys are your tracked-id universe. The only authorised change is the id-keyed
  dirty-tracking fix.
- `src/preview/types.ts` — READ-ONLY: the `sek:update`/`sek:scroll`/`sek:status` postMessage
  shapes are UNCHANGED by this task. The fragments RESPONSE type is inline in `preview.ts` (:108),
  which is where the `warnings` extension lands. Expect zero diff in `types.ts`.
- `src/lib/valuesRecord.ts` — READ-ONLY: `walkSectionArrays` (:29–46) defines the top-level-only
  granularity the client rides. No client code may address sections more deeply.
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — FR5 (fallback + warnings), FR6
  (set-based mutations), FR7 (lifecycle contract), FR8 (scope), the Data Models section (all three
  contracts verbatim), and the Architecture Overview's "Recursive descent contract note".

## Predecessor output — the server contract you are consuming

Verified against the lpl-2-1/lpl-2-2 handoffs and the phase-2 review at task-creation time; your
Step-0 read re-confirms it:

- **Fragments payload**: `{ fragments: Record<sectionId, html>, warnings?: Array<{ sectionId,
  templatePath, message }> }`. The `warnings` key is present only when non-empty.
- **Normal fragment html**: raw template output with ` data-section-id="{esc_attr(id)}"` (leading
  space) on the template's own root element(s). All eight in-repo templates are single-root today;
  multi-root is contract-legal (spec A1) and MUST be handled — the author puts the marker on each
  root, all carrying the same id.
- **Fallback fragment html** (unmarked template, FR5): the server wraps that fragment in the
  legacy shape `<div data-section-id="{htmlspecialchars(id)}">{raw html}</div>` and appends a
  `warnings` entry whose `message` already names the template and the fix. From the client's
  perspective both shapes parse identically — the parsed fragment's top-level element(s) carry the
  id either way; no client-side shape discrimination is needed beyond treating the element set
  generically. State this disposition explicitly in your handoff.
- **Error fragments**: a `<div class="sek-preview-error" data-section-id="…">` — anchor directly
  on the error div. It flows through insertion like any fragment; `sek-preview-error` is a stable
  cross-layer contract (consumed by `MassMigrationPreviewDialog.tsx` and e2e specs) — never
  rename, never special-case it away.
- **Popup output** (dialog fixtures' concern): popup renders are preview context — anchors sit on
  the template's own root, not on a wrapper div; popup error divs carry the anchor directly.
- **Already resolved, keep it so**: the phase-2 review's L1 finding (a historical
  `include_envelope` prose comment in `MassMigrationPreviewDialog.tsx`) was verified resolved at
  task-creation time — the tree-wide sweep is at zero hits. Do not reintroduce the identifier
  anywhere.

## Deliverable 1 — set-based mutation model in `preview.ts`

**Pre-pinned semantics (maker-approved 2026-07-16; do not re-derive):**

- **Element-set addressing**: a section's element set is the ordered list of the container's
  DIRECT CHILDREN carrying its id — query with
  `container.querySelectorAll(':scope > [data-section-id="' + CSS.escape(id) + '"]')`. Direct-child
  scoping makes nested anchors (a theme hand-writing `data-section-id` inside its markup)
  structurally unreachable by every mutation path.
- **Tracked-id set**: a `Set<string>` in the `initPreview` closure. Seed it at init from the
  container's direct-child anchors (post-Phase-2, those are exactly the server-rendered top-level
  sections — this covers "user's first action is deleting a section"). Grow it on every
  `sek:update` with all ids from `msg.allSectionIds` and `Object.keys(data.fragments)`. Never
  remove ids from the set within a page lifetime.
- **Set membership is element nodes only**: when parsing fragment html, the section's tracked set
  is the parsed ELEMENT children. Insert whatever the fragment contains, but top-level text nodes
  cannot carry anchors and are not tracked for later removal — the spec's accepted limitation;
  record the disposition in your handoff rather than engineering around it.

The four mutation paths (FR6), all operating on element sets:

- **Remove** (replaces Step 1, :113–122): remove exactly the sections whose id is IN the tracked
  set AND NOT in the current `msg.allSectionIds`. Untracked anchors are NEVER removed — no
  unconditional `querySelectorAll('[data-section-id]')` sweep survives this rewrite. Each removal
  runs the destroy lifecycle first (Deliverable 2).
- **Update** (existing set, fragment arrived): capture position (e.g. the group's first element's
  `nextElementSibling` after the group, or its index among container children) → destroy lifecycle
  on the outgoing set → remove all its elements → insert the new set at the captured position via
  the insert-side temp wrapper → init lifecycle.
- **Insert** (no existing set): position from `allSectionIds` ordering as today — find the next
  sibling id that exists in the DOM and insert the set before its FIRST element; append when none
  exists. Init lifecycle after insertion.
- **Reorder** (replaces Step 3, :157–175): when the DOM order of tracked sections diverges from
  `allSectionIds`, move element GROUPS preserving intra-section order. Reorder does NOT run
  destroy/init — no re-init on reorder (FR6; embedded iframes reloading on reorder is an accepted,
  documented limitation, not a bug to engineer around).

`executeScroll` (:24–31) targets the group's FIRST element, container-scoped. The scroll
queue/pending mechanics (:56–82, :194–204) are behaviour to preserve, not rewrite.

**Warnings consumption (FR5's fragments channel goes live here)**: after parsing the response,
`console.warn` each `warnings` entry (prefix with `[SEK Preview]`; the server message already
names the template and the fix). This key has been emitted since lpl-2-1 and ignored by the old
client — your rewrite is its consumer.

The `sek:update`/`sek:scroll`/`sek:status` postMessage contract, the origin validation, the abort
/ rendering-state machinery, the click-interception, and the `__sekPreviewCleanup` idempotent
re-entry are all UNCHANGED — this rewrite is scoped to the mutation paths and their lifecycle.

## Deliverable 2 — the lifecycle contract (FR7)

Mechanics, per the spec's Data Models and the prior-art timing rules (synchronous, post-insertion,
attached-node teardown):

- **Insert side**: create a temp wrapper (`div`) → insert it into the container at the target
  position → `wrapper.innerHTML = html` → fire init on the wrapper → unwrap via
  `wrapper.replaceWith(...wrapper.childNodes)`. Event listeners survive the node moves
  (`replaceWith` relocates without re-serialisation).
- **Destroy side (symmetric)**: create a temp wrapper → insert it before the outgoing group's
  first element → MOVE the outgoing elements into it (still attached to the document) → fire
  destroy on the wrapper → remove the wrapper (taking the outgoing DOM with it).
- **Firing a hook**: `window.sekInit?.(container)` if defined, AND unconditionally dispatch
  `new CustomEvent('sek:init', { detail: { container }, bubbles: true })` on the container while
  it is attached (bubbling must reach `document`). Mirror for `sekDestroy`/`sek:destroy`. Both
  hooks are optional; absence is a silent no-op — no logging, no error.
- **Batch ordering**: one `sek:update` message = one batch. Run ALL destroys (updates' outgoing
  sets + removals) → ALL removals/insertions → ALL inits. Then, when jQuery is present
  (`typeof jQuery !== 'undefined'` feature-detection — never import it), fire
  `jQuery(document.body).trigger('post-load')` once per batch that performed at least one
  insert/remove/update. Reorder-only batches fire no lifecycle and no `post-load`.
- Do NOT add a reference `sekInit`/`sekDestroy` implementation anywhere — `window.sekInit` /
  `window.sekDestroy` remain net-new, undefined-in-repo hooks; the reference implementation is
  lpl-4-1's deliverable in the theme. Do not touch `site/web/app/themes/sage/resources/js/app.js`.

## Deliverable 3 — Vitest rewrite (`preview.test.ts`)

jsdom has no layout engine: lifecycle-order tests assert CALL SEQUENCING and ATTACHMENT STATE
(`document.contains(el)` captured inside the hook stub at fire time), never measurements —
measurement reality (A3) is Phase 4's road test.

- Rewrite `sek:update handling` and `section topology management` to the set-based model; rework
  the 6 `sek:scroll handling` tests onto the new insertion model. Keep the four
  wrapper-independent describe-blocks untouched.
- New coverage (each is a named acceptance point):
  - **Multi-root per id across all four mutation paths** — a fragment whose html has 2–3 root
    elements sharing one id: update replaces the whole set at position, remove removes the whole
    set, reorder moves the group preserving intra-set order, scroll targets the first element.
  - **Lifecycle invocation order** — destroy fires while the outgoing DOM is still attached; init
    fires after the new DOM is attached; batch ordering (destroys before inserts before inits)
    across a mixed update (one section updated + one removed + one inserted in a single message).
  - **CustomEvent dispatch** — `sek:init`/`sek:destroy` with `detail.container` referencing the
    temp wrapper, `bubbles: true`, observable via a `document`-level listener.
  - **Tracked-id removal scoping** — an untracked anchor (an element with a `data-section-id`
    never seen in any message, placed both as a container child and nested inside a section's
    markup) survives every mutation path.
  - **Fallback-fragment handling** — a legacy single-wrapper-shaped fragment inserts and later
    updates/removes cleanly as a one-element set.
  - **`post-load` rider** — with a stubbed `jQuery` global (`vi.stubGlobal`), `trigger('post-load')`
    fires once per mutating batch; without the stub, no error (feature-detection).
  - **Hooks absent → silent no-op** — no `window.sekInit`/`sekDestroy` defined: mutations complete,
    CustomEvents still fire, nothing throws.
  - **`warnings` consumption** — a response with a `warnings` array produces one `console.warn`
    per entry (spy); a response without the key warns nothing.
  - **Reorder does not re-init** — reorder-only message: no destroy, no init, no `post-load`; the
    moved elements are the SAME nodes (identity assertion), not re-created.
- Interactive-widget state resetting on a section's own update is the accepted contract — do not
  write a test that treats node-identity loss on UPDATE as a defect (identity preservation is
  asserted only for reorder).

## Deliverable 4 — mass-migration dialog fixtures (`MassMigrationPreviewDialog.test.tsx`)

The popup fixtures pin the OLD wrapper shape and must mirror the real post-inversion popup output
(stubs mirror production, never pin the dead shape):

- `POPUP_HTML_HAPPY` (:63): the anchor moves onto the template's own root element (e.g.
  `<section class="…" data-section-id="section-abc"><h2>My Title</h2></section>` inside the layout
  scaffolding) — no plugin wrapper div.
- `POPUP_HTML_ERROR` (:64): already anchor-on-error-div with `sek-preview-error` — verify against
  the lpl-2-1 handoff's error shape and keep.
- The delete-change fixture (:227): same root-anchor treatment.
- The srcdoc assertion (:202) asserts `data-section-id="section-abc"` is present — it should hold
  unchanged; adjust only if a fixture edit genuinely shifts it.

No production-code change in the dialog: `MassMigrationPreviewDialog.tsx` gates on
`sek-preview-error`, which survives Phase 2 unchanged.

## Boundaries — what this task does NOT do

- **No server/PHP/Blade edits.** The Phase 2 contract is committed and review-approved; if you
  believe a server change is needed, STOP and surface it as a blocker (lesson
  `out-of-scope-validation` shape) rather than absorbing it.
- **No reference lifecycle implementation** — `app.js` and the kitchen-sink widget are lpl-4-1.
- **`types.ts`, `PreviewPanel.tsx` untouched** — the message SHAPE does not change.
  (`usePreview.ts`/`usePreview.test.ts` were untouchable in iteration 1; the iteration-2 surface
  amendment authorises the id-keyed dirty-tracking fix and its tests, nothing else.)
- **No addressing below top-level sections** (lesson
  `section-callsites-must-mirror-reconciliations-recursive-descent`, the named exception): the
  client rides `walkSectionArrays` granularity — tracked ids are top-level section ids, the
  lifecycle is per-top-level-section, and nothing walks into a section's nested values. No
  MutationObserver — the contract is explicit calls + events (observer auto-init is a documented
  zero-integration path for Alpine/Stimulus themes, not client machinery).
- **No new dependencies** — jQuery is feature-detected, never imported.

## Acceptance-gate self-checks

Run these before declaring done and include the outcomes in your handoff (self-signalling markers;
single-quote any pattern carrying braces/brackets):

1. Old-model removal sweeps (must print `SWEEP_DONE exit=1`):
   `rg -Fn 'outerHTML' src/preview/; echo "SWEEP_DONE exit=$?"`
   `rg -Fn 'firstElementChild' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
   (If the new code has a genuine, justified use of either identifier, document it in the handoff
   as a deviation from the sweep expectation instead of silently accepting a hit.)
2. Untracked-sweep removal: `rg -n 'querySelectorAll\(.\[data-section-id\].\)' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
   must print `SWEEP_DONE exit=1` — every remaining query is id-specific and `:scope`-scoped.
   (The `.` on each side of the selector matches any quote character — single, double, or
   backtick — so no quoting variant of the bare-selector sweep survives.)
3. Hook-site audit: `rg -n 'sekInit|sekDestroy|sek:init|sek:destroy|post-load' src/preview/preview.ts`
   — all five identifiers present in the mutation paths.
4. Contract stability: `rg -Fn 'include_envelope' src/ site/ tests/; echo "SWEEP_DONE exit=$?"` must
   print `SWEEP_DONE exit=1` (closed in Phase 2 — keep it closed), and
   `rg -n 'sek-preview-error' src/` still lists the dialog consumer untouched.
5. Targeted validation: `npm run type-check`, `npm run lint`,
   `npm run test -- src/preview/preview.test.ts src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`.
   All green. The full Vitest suite, both builds, `make test`, the browser phase, and the
   Playwright re-run belong to the evaluator — do not run them here.
6. Surface containment: `git status` must show exactly `src/preview/preview.ts`,
   `src/preview/preview.test.ts`, `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`,
   `src/hooks/usePreview.ts`, and `src/hooks/usePreview.test.ts` (the latter two per the
   iteration-2 amendment), plus task-bookkeeping artifacts. Any PHP, Blade, theme, `types.ts`,
   or `PreviewPanel.tsx` entry is a containment failure.

## Lessons applied

Five lessons are prescribed; record in your handoff how each shaped the work (enumerate each id
verbatim; if one turned out not to bite, say so and why):

- `refactors-replace` (weight 4): the outerHTML-swap model, `firstElementChild` parse, and
  untracked removal are deleted in this same diff.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5): the client stays
  at `walkSectionArrays` granularity — the named intentional exception; no deeper addressing, no
  path enumeration.
- `handoff-runtime-read` (weight 5): Step 0 is a first-class step; the Phase 2 handoffs are the
  fragment-shape ground truth, not this brief's quotes.
- `string-rename-breaks-value-asserting-e2e-specs` (weight 3): this task changes no user-facing
  string values by design. If any DOM-reaching string DOES change in your implementation, say so
  explicitly in the handoff so the evaluator's substring sweep has a real input — the sweep runs
  either way; never pre-empt it with "no strings changed" silence.
- `playwright-concurrent-dispatch-shared-docker-race` (weight 2): you dispatch no Playwright
  yourself; the evaluator runs the one-spec re-run sequentially. Never launch a Playwright process
  from this task.

## Process reflection

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/`) using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Include a `predecessor_reads:` field
naming lpl-2-1 and lpl-2-2. Focus on tool-call friction — failed Edit matches in the 1020-line
test file, drift between this brief and the live files — not on what you implemented.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise, what and why. State EXPLICITLY, as a titled subsection,
   the shipped lifecycle semantics: hook signatures, what the container argument is (the temp
   wrapper) on each side, the batch ordering, the tracked-id seeding rule, the both-shapes
   disposition, and the `post-load` firing rule — lpl-4-1's reference implementation is written
   against THIS handoff via runtime read (lesson `handoff-runtime-read`), and lpl-5-1's guide
   documents the contract as shipped.
2. **Files changed** — each path with a brief description.
3. **Deviations** — any departure from this brief (including line-reference drift and any
   justified sweep-expectation exception), and why.
4. **Lessons applied** — the five prescribed lessons, each by verbatim id, each with the concrete
   artefact that fired it.

You do not run git commands that modify state (no staging, no commits) — the orchestrator owns
git. You do not write progress entries or update task status. You do not spawn sub-agents.
