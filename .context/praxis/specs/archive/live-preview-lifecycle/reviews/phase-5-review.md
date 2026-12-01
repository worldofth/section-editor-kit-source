# Phase 5 Review — lpl-5-review: Documentation

Reviewer: opus (phase-boundary review, main-thread dispatch)
Date: 2026-07-17
Phase diff: `6687d64a..HEAD` (single commit `57a8c330` [lpl-5-1])
Prior report in `reviews/`: none for Phase 5 → this is the first report (`phase-5-review.md`).

**No spec Review Trigger names Phase 5.** The two standing triggers (deviation-count and
user-request) did not fire; there is no per-phase trigger to resolve, stated plainly here
rather than carried as a resolution block. This phase ships **no runtime code** — the review's
centre of gravity is documentation truthfulness (the guide ships to every theme author who
adopts it) and spec-record closure-readiness (lpl-review-full and the closure audit walk
spec.md, not the handoffs).

## Summary

Phase 5 (one task, lpl-5-1) shipped the theme-author guide
(`.../section-editor-kit/docs/live-preview-theme-guide.md`, founding a new `docs/` directory),
a README `### Live Preview` section linking to it, a structural + rename-sweep refresh of both
preview diagrams, and the spec's closure preparation (A2 completion note, phases-table
statuses, a new `## Closure Disposition` section). I read the shipped code myself
(`app.js`, `preview.ts`, `PreviewController.php`, both Blade partials, `kitchen-sink.blade.php`,
`SectionRenderer` predicate) and verified every technical claim in the guide and the diagrams
against it independently of the generator handoff, the evaluator's Pass 2, and the task's
`predecessor-output.md` briefing.

The guide is a truthful, adoptable account of the shipped contract. Both Phase 4 obligations
(L1 rider framing, L2 cleanup-registry generalisation) are honoured, the A2 upgrade note is a
visible named subsection, the diagrams are rename-residue-free and structurally current, and
the spec record is closure-ready. The validation gate is fully green and the diff is
markdown-only (no runtime leakage). One Low finding: both refreshed initial-load-diagram
locations that this phase rewrote retained a pre-existing, now-inaccurate claim that
`preview.ts` is loaded via `wp_enqueue_script()` through `wp_footer()` — the shipped mechanism
is a post-render `str_replace('</body>', …)` injection. Internal-artefact only, tangential to
the lifecycle contract, deferrable.

## Changes Overview

| File | Change | Class |
|---|---|---|
| `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` | NEW — 406-line theme-author guide (first file in new `docs/`) | Product docs |
| `README.md` | One new `### Live Preview` heading + guide link on the `PreviewController` bullet + one cross-ref sentence on `### DOM Contract` | Product docs |
| `.context/praxis/diagrams/preview/live-update-cycle.md` | Structural refresh (set-based/lifecycle contract) + wce→sek rename sweep + frontmatter/changelog | Diagram |
| `.context/praxis/diagrams/preview/initial-load-sequence.md` | Structural refresh ($sekAttr threading, warn-only detection) + rename sweep + frontmatter/changelog | Diagram |
| `.context/praxis/specs/live-preview-lifecycle/spec.md` | A2 Outcome completion note; phases-table statuses (1–4 complete, 5 in progress); new `## Closure Disposition` | Spec record |
| `.../progress/session-012.md`, `progress/index.yaml`, `tasks/index.yaml`, `tasks/lpl-5-1/handoffs/*` | Session + bookkeeping + handoff artefacts | Bookkeeping |

Containment: `git diff --stat 6687d64a..HEAD` shows **no** `.ts`/`.tsx`/`.php`/`.blade.php`/JS/
YAML-config entry anywhere. The markdown-only diff is confirmed — no runtime surface leaked, so
builds / `make test` / Playwright were correctly not run.

## Validation Results

Exit codes captured by redirecting to a logfile and reading `$?` directly (no `| tail` pipe).

| Check | Command | Exit | Result |
|---|---|---|---|
| Lint (task gate) | `npm run lint` | 0 | PASS |
| Type-check (leakage sanity) | `npm run type-check` | 0 | PASS |
| Test (leakage sanity) | `npm run test` | 0 | PASS — 131 files / 2073 tests passed |
| Mermaid parse (Phase 0, re-run) | `mermaid-cli` per diagram | — | Both files parse (evaluator path was mermaid-cli, not the structural fallback) |
| Rename residue (diagrams) | `rg -in 'wce\|getSections' .../preview/; echo exit=$?` | 1 | PASS — zero hits (`SWEEP_DONE exit=1`) |
| Rename residue (guide) | `rg -in 'wce\b\|getSections' <guide>` | 1 | PASS — zero hits |

A markdown-only phase must leave all three gates green; it does. No red gate to convert into a
finding under `test-failures-never-out-of-scope`.

## What's Good

- **The guide is truthful against shipped code, end to end.** Every signature, event, attribute,
  ordering, payload, and route I checked matched: optional `sekInit`/`sekDestroy` hooks;
  unconditional bubbling `sek:init`/`sek:destroy` CustomEvents carrying `detail.container`;
  container-is-always-a-temp-wrapper on both sides; the destroys→inserts→inits→reorder batch
  order; reorder-fires-nothing; `post-load` once per mutated batch behind the feature-detect;
  tracked-id-only removal; the FR5 dual channel (fragments wrap+warn with `warnings[]`, full-page
  warn-only); the `$sekAttr` gate on `isPreviewContext()`; `data-sek-sections`; the
  `partials.sek-section` include; and the two-root `kitchen-sink.blade.php` worked example with
  `.js-sek-widget` as the queried child.
- **Both Phase 4 obligations honoured precisely.** L1 frames the rider as feature-detected legacy
  compatibility, names jQuery-absence as the expected normal case (not a gap), and states the
  *marker* — not the rider firing — is what was empirically validated. L2 generalises the
  teardown registry to timers, `IntersectionObserver`/`ResizeObserver`/`MutationObserver`, and
  document/window-level listeners beyond the resize example.
- **The Closure Disposition is faithful to the human-decision handoffs.** All three summarised
  decision arcs quote or paraphrase their sources accurately (fidelity spot-check below).
- **The two-pass evaluation genuinely held** — Pass 1 enumerated all eleven guide items, L1/L2,
  seven rename rows, all nine AVL rows, and the two spec edits; Pass 2 independently re-read the
  shipped code with per-file line citations.
- **Prose quality is high** — the guide reads as standalone product documentation, defines its
  own terms, needs no praxis artefact to act on, and every code block is either a verbatim quote
  from `app.js`/the partials or a clearly-labelled illustrative snippet.

## Section 1 — Code Findings

Severity-prefixed and numbered. Correctness here means claim-accuracy; maintainability means the
docs stay findable and internally consistent. Security and performance are near-vacuous — the
deliverables execute nothing, so neither surface carries risk (one honest sentence each; nothing
to report).

### 1.1 Guide-claim verification (independent second pass)

No findings. I read `app.js`, `src/preview/preview.ts`, `PreviewController.php`
(`renderFragments` L374–445, `injectDetectionWarnings` L484–509, route constant L7),
`sek-section.blade.php`, `sek-sections.blade.php`, and `kitchen-sink.blade.php` directly and
found no contradiction between guide/diagram text and shipped code. Spot-notes:

- The fragments-fallback warning text the guide quotes (`Section template "…" does not emit its
  data-section-id anchor — add {!! $sekAttr !!}…`) matches `PreviewController.php:417-419`
  verbatim, and the `[SEK Preview]` prefix the guide shows is added client-side at
  `preview.ts:252`. Correct.
- The guide's "container is always a temporary wrapper `<div>`" and the empty-container no-op
  tolerance both match `fireLifecycle`/`beginDestroy`/`insertFragment` and `initWidgets`'
  `if (widgets.length === 0) return;`. Correct.
- No claim appears in the guide that is absent from both the code and a Phase 3/4 handoff — no
  fabrication.

### 1.2 L1/L2 obligation verification

No findings. L1 and L2 are fulfilled as described in What's Good, cross-checked against lpl-4-1's
"Phase 5 guide obligations" handoff section (`generator-result-1.md:303-329`). The A2 upgrade
note ("Upgrade Note: Live Pages No Longer Emit Preview Markup") is a visible named subsection
stating live pages no longer emit `data-section-id`/wrapper divs, with explicit migrate-consumers
framing (CSS sibling-selectors, JS, third-party tooling keyed on the old markup must be updated).

### 1.3 README scope and accuracy

No findings. Exactly one new anchor heading (`### Live Preview`); the `#live-preview` anchor
resolves from both the `PreviewController`-bullet link and the DOM-Contract cross-ref sentence.
Free-tier availability and the per-post-type `preview: true` opt-in are stated correctly (the
flag makes preview *available* for that post type, not on globally — matches
`const previewEnabled = !!config.preview`). The guide link target exists (`ls` succeeds). No
drive-by rewrites: the only touch to an existing section is a link addition to the
`PreviewController` bullet and one cross-ref sentence appended to `### DOM Contract`, both
in-scope.

### 1.4 Diagram accuracy

**L1 — `initial-load-sequence.md` retains an inaccurate `preview.ts`-loading mechanism this
phase's refresh rewrote around.**

Two locations state the preview script reaches the page via WordPress enqueue:

- Key Point (`initial-load-sequence.md:126`): *"The controller enqueues the preview script via
  `wp_enqueue_script()` so it appears in `wp_footer()`."*
- Blade-render mermaid Note (`:76`, tail): *"wp_footer() → preview.ts enqueued"*.

The shipped mechanism is neither. `PreviewController::injectPreviewScripts` (L297-324) builds a
literal `<script type="module" src="…">` tag and injects it via
`str_replace('</body>', … , $html)` **after** `renderTemplate()` already emitted the full Blade
page including `wp_footer()`. There is no `wp_enqueue_script()` for the preview script anywhere in
the plugin (`rg 'wp_enqueue_script' … | rg -i preview` → no hits), and the tag does not appear in
`wp_footer()` output — it is spliced in post-render, immediately before `</body>`.

This is the sole finding, and it is Low, not Medium, because: (a) it lives in an internal praxis
diagram, not the theme-author guide, so it never reaches an adopter; (b) it is tangential to the
lifecycle contract, which is the diagram's reason for the refresh and is fully accurate; (c) it
predates this phase (original 2026-03-09 authoring). It is nonetheless a genuine finding because
this phase **rewrote both lines** (the Note was restructured wholesale; the Key Point gained the
tracked-id-Set sentence) and re-stamped the diagram `status: current` / `updated: 2026-07-17`,
so a currency refresh touching these exact lines should have corrected the mechanism. Failure
scenario: a praxis maintainer reading the "current" diagram to find where `preview.ts` is loaded
searches for a `wp_enqueue_script` call that does not exist, or assumes the script flows through
the theme's `wp_footer()` hook (and could be dequeued/reordered by it) when it is actually an
opaque string splice the theme cannot intercept.

Fix (review-fix scope, GUIDE/diagram side — no code bug here): reword both locations to describe
the `injectPreviewScripts` `str_replace('</body>', …)` post-render injection of a
`<script type="module">` tag. Deferrable; does not block closure.

*No other diagram claim contradicts shipped code* — see the per-diagram currency table in the
appendix. (One non-finding noted for the record: `:84` "Set iframe src or srcdoc" vs
`live-update-cycle.md`'s full-reload `contentDocument.write(html)` is a PreviewPanel/React-level
detail outside this review's shipped-contract checklist and outside the guide; not adjudicated.)

## Section 2 — Lesson Recommendations

### Prescribed vs Applied Analysis

Two lessons were prescribed for lpl-5-1; both were applied and both held at their current weight.

| Lesson | Weight | Prescribed | Applied | Evidence |
|---|---|---|---|---|
| `two-pass-acceptance-audit` | 3 | Yes | Yes — genuinely | Generator's Acceptance Reasoning (`generator-result-1.md:69-152`) maps all 11 guide items + L1/L2 + 7 rename rows + all 9 AVL rows (8 verify-only + A2 edit) + phases-table/closure locations individually (Pass-1 scope-clarification satisfied). Evaluator's Pass 2 (`evaluator-result-1.md:201-259`) independently re-read `app.js`/`preview.ts`/`PreviewController.php`/partials with per-file line citations. Structure genuinely separated — not a collapsed or file-only Pass 2. |
| `spec-trajectory-decisions-in-spec-durable-records` | 3 | Yes | Yes | The `## Closure Disposition` section landed in **spec.md itself** (not a handoff), same session, with each of the three entries cross-referencing its source handoff by path rather than duplicating it. This IS the lesson's application, correctly placed. |

Neither lesson misfired; neither is over- or under-weighted on this evidence. No summary rewrite,
deprecation, or merge indicated.

### Suggested Actions

**No new lessons recommended, and no weight adjustments.** The one process gap this phase
surfaced — the acceptance-gate self-checks omitted a mermaid-cli parse invocation, so iteration 1
shipped four lexer-breaking Note/message strings (HTML-entity angle brackets + literal
semicolons) that passed every text-level check — is mechanical, not a judgment lesson: it is best
fixed as a standing self-check in the diagram-authoring brief (routed to Section 3 below) rather
than encoded as a weighted lesson. Recording it as a lesson would duplicate what a one-line
acceptance-gate check enforces deterministically.

## Section 3 — Template Catalogue Recommendations

### Task Design Assessment

The `task-creation-result.md` intent matched execution well. The reshaped `generator/general.md`
documentation-authoring brief fit the product-docs deliverable: the truthfulness pin (every
signature traced to shipped code, live code wins over handoff prose) was the load-bearing
discipline and it held — the generator's own cross-check found no handoff-vs-code drift, and my
independent code read confirmed none. The `predecessor-output.md` briefing plus the two-pass
audit produced a guide that verified clean on an independent second pass. The one design gap —
the missing mermaid self-check — cost exactly one iteration and was caught by the evaluator's
Phase 0, so the safety net worked; the recommendation below moves the catch upstream.

### Manifest Summary

Provenance from `tasks/lpl-5-1/manifest.yaml`:

| Step | Template | Customisation |
|---|---|---|
| base | `templates/base/standard-pipeline.yaml` | Generator-led, three-failure loop guardrail |
| generator | `generator/general.md` | Reshaped as a documentation-authoring brief; coding disciplines (composer, npm-install, Playwright authoring, schema pipeline) stripped; truthfulness pin substituted as the load-bearing discipline |
| evaluator | `evaluator/prompt-markdown-only.md` | Chosen despite non-empty `[lint]`: markdown-only deliverable; single lint gate composes on top as Phase 0 (documented override of the variant's empty-validations precondition); Phase A Pass 2 extended to against-shipped-code verification |
| documentation | `documentation/deviation.md` | Authoring latitude; handoffs-win adjudications may be deviation-shaped; Step 3a inverted to a verification variant (generator did the spec sweep); non-empty diagrams array drives the diagram-disposition step |

### Pattern Observations

- **First product-docs task in the repo; second "general.md reshaped as a prose-authoring
  brief."** The catalogue already carries a `voice-rewrite-over-stores` note citing sba-7-2 as
  the first "general.md reshaped as a copywriting brief" and setting a three-instance
  codification threshold. lpl-5-1 is a *different sub-shape* — product documentation authored
  against shipped code (truthfulness pin) rather than voice-rewriting centralised copy (byte-frozen
  store) — but it is the second instance of the parent reshape pattern. Not yet a template; worth
  a catalogue note so a third instance can be recognised.
- **The markdown-only-evaluator override held up.** Adopting `prompt-markdown-only.md` with the
  single `[lint]` gate composed as Phase 0 kept the real verification (two-pass audit, rename
  grep, mermaid parse, spec reconciliation) as the substance instead of burying it under a
  vacuous standard suite. The override was manifest-documented rather than supported by the
  variant's own selection guidance — a codification gap.
- **`predecessor-output.md` earned its cost as a write-from surface, not as a read-eliminator.**
  The generator still runtime-read all three predecessor handoffs in iteration 1
  (`generator-result-1.md:3-13`, Step 0) despite the distilled briefing existing — because the
  truthfulness pin required re-verifying every claim against live code regardless. The briefing's
  value was the verbatim API surface the guide was written *from* (and the verified rename-sweep
  table), not saving the handoff reads. Defensible, but worth noting the briefing did not reduce
  the read set.
- **The rename-sweep table was complete.** The review's independent residue grep
  (`SWEEP_DONE exit=1`) caught nothing the table missed, including the doubly-stale `getSections`
  helper narrative the `wce|getSections` alternation exists to catch.

### Specific Recommendations

1. **Add a mandatory mermaid-cli parse self-check to any diagram-authoring/-refresh brief.**
   - Template: `templates/generator/general.md` (diagram-refresh reshape guidance) and/or the
     diagram-disposition step of `templates/documentation/deviation.md`.
   - Change: require an acceptance-gate self-check of the form
     `npx --yes @mermaid-js/mermaid-cli -i <file> -o /tmp/<name>.svg` per touched diagram, run by
     the **generator** before handoff — not only relied on at the evaluator's Phase 0.
   - Evidence: lpl-5-1 iteration 1 shipped four lexer-breaking strings (two HTML-entity
     `&lt;…&gt;` in `live-update-cycle.md`, two literal `;` in `initial-load-sequence.md`) that
     read as valid prose and passed every text-level check; both the generator and evaluator
     process reflections flag the missing self-check as a two-time-observed defect shape.
   - Priority: **High** (cost a full iteration; deterministic to prevent).

2. **Codify a "single trivial gate composes as Phase 0" clause in the markdown-only evaluator
   variant's selection guidance.**
   - Template: `templates/evaluator/prompt-markdown-only.md`.
   - Change: state that a non-empty but trivially-green `validations` array (e.g. `[lint]`) may be
     adopted with the variant by composing the gate as a Phase 0 mechanical check on top of the
     S/P/A/Q substance, rather than forcing the full standard evaluator whose suite would be
     vacuous on a markdown diff.
   - Evidence: lpl-5-1 navigated this via a manifest-documented override
     (`manifest.yaml` customisation 2) because the variant's own precondition assumes an empty
     array.
   - Priority: **Medium**.

3. **Add a catalogue note recognising "product-documentation brief" as a general.md reshape
   sub-shape.**
   - Template: `templates/composition-diagram.md` (near the existing `voice-rewrite-over-stores`
     note).
   - Change: note lpl-5-1 as the first product-docs instance (guide authored against shipped code
     under a truthfulness pin), distinct from the voice-rewrite sub-shape; below the codification
     threshold, cite as reference for a future third instance.
   - Priority: **Low**.

## Phase 5-Specific Analyses

### Diagram currency audit

Path taken for mermaid: mermaid-cli render (the evaluator's Phase 0 ran `mermaid-cli`
successfully, not the structural fallback; both files parse post-fix). Rename-residue grep re-run
at review level: `SWEEP_DONE exit=1` (zero hits), including the `getSections` alternation.

| Diagram | Narrative/mermaid/Key-Points ↔ shipped code | Rename residue | Frontmatter | Verdict |
|---|---|---|---|---|
| `live-update-cycle.md` | Set-based mutation sequence (destroys→inserts→inits→reorder), detection/fallback, `warnings[]`, tracked-id-only removal, `post-load` feature-detect, watermark/debounce preserved — all match `preview.ts`/`PreviewController.php` | Clean | `status: current`, `updated: 2026-07-17`, new changelog entry, history intact | **CURRENT** |
| `initial-load-sequence.md` | `$sekAttr` threading gated on `isPreviewContext()`, no-wrapper, resolved-global-child `''`, warn-only full-page detection — all match partials/`injectDetectionWarnings`. **Exception: the `preview.ts`-loading mechanism (L76, L126) — see finding L1.** | Clean | `status: current`, `updated: 2026-07-17`, new changelog entry, history intact | **CURRENT with L1** |

### Spec closure-readiness

- **(a) AVL:** all nine rows carry a terminal `Current Status` (Confirmed ×7, Refined ×2) and a
  substantive `Outcome`. A2's Outcome carries the new completion note pointing at the guide's
  Upgrade Note subsection and the README Live Preview section. PASS.
- **(b) Phases table:** rows 1–4 `complete`, row 5 `in progress`. PASS (the `in progress` choice
  for phase 5 — closing at lpl-5-review — is the plan's deliberate convention; acceptable).
- **(c) Closure Disposition:** present, after `## Deferred Follow-ups`; three numbered entries
  naming the A8 Outcome-B acceptance, the Phase 4 L1/L2 obligation arc, and the A6 human context,
  each with fulfilment pointers and cross-references (not duplication).
- **Fidelity spot-check (assigned to this review):** I read the Closure Disposition against the
  actual human-decision handoffs. All three arcs are faithful:
  - Entry 1's quote *"A8 scope decision: not applicable — Outcome B, Review Trigger did not fire."*
    matches `lpl-3-review/handoffs/human-decision-result-1.md:28` verbatim; the routing of the
    editor-crash observation into Deferred Follow-ups via the "fix all"/M1 verdict is accurate;
    the evidence-vs-decision split (diagnostic evidence in lpl-3-2's `a8-global-wrapper-findings.md`,
    acceptance decision in the lpl-3-review handoff) is stated correctly.
  - Entry 2's "clean APPROVE" matches `reviews/phase-4-review.md:300`; the human escalation to
    REQUEST_CHANGES "fix all" matches `lpl-4-review/handoffs/human-decision-result-1.md:7`; the two
    reviewer phrases quoted — "not grounds for any change" and "adequate for a reference" — are
    genuine (`phase-4-review.md:105` and `:114`); the L1/L2 → guide-subsection fulfilment mapping
    is correct.
  - Entry 3's jQuery-absent framing matches the lpl-4-review handoff's "Human context note"
    (lines 19-21).
- **(d) spec.md diff containment:** exactly three hunks — A2 Outcome cell, phases-table Status
  column, new Closure Disposition section. No other spec.md content changed. PASS.

**Closure-readiness verdict: READY.** (No gaps. lpl-review-full may consume the spec record as
written; finding L1 is diagram-only and does not touch spec.md.)

### Two-pass evaluation audit

The two-pass structure genuinely held. Pass 1 (`evaluator-result-1.md:182-199`) enumerated every
contract element — all eleven guide items, L1, L2, seven rename rows, all nine AVL rows including
the eight verify-only scopes with no cell-flip, the phases-table edit, and the closure-disposition
location — before opening source files. Pass 2 (`:201-259`) read the shipped code directly
(`app.js`, `preview.ts`, `PreviewController.php`, both partials, `content-page.blade.php`,
`SectionRenderer`) and cited specific line ranges per file. The evaluator additionally
re-verified the Closure Disposition's cross-references against the source handoffs in Phase E
(`:285-296`) — an independent fidelity check that corroborates mine. Neither pass was thin or
collapsed. Iteration 2 was correctly delta-only (four mermaid-punctuation fixes; guide/README/
spec.md byte-untouched), and its Pass 1 mapped each of the four defects to its fix individually.

### Guide-truthfulness verdict

**TRUTHFUL.** The guide is an adoptable, code-accurate account of the shipped live-preview
contract. No fabricated claims, no over-stated validation, no signature/ordering/payload drift.
Readability (this review's explicit call, deferred here from upstream) is high — flowing prose,
self-defining, htmx-analogy scaffolding, verbatim reference-`app.js` walkthrough, honest
limitations section. Adoptable from the docs alone.

## Recommendation: APPROVE

The guide is a truthful, adoptable account of the shipped contract; both Phase 4 obligations are
honoured; the diagrams are current and rename-residue-free; the spec record is closure-ready
(fidelity spot-check clean on all three decision arcs); the diff is markdown-only with all three
gates green. The single Low finding (L1 — the `preview.ts`-loading mechanism mis-stated in the
initial-load diagram) is internal-artefact-only, tangential to the lifecycle contract, does not
touch the theme-author guide or spec.md, and is deferrable.

APPROVE rather than REQUEST_CHANGES because the forward-looking double-weight the phase carries —
the guide ships to theme authors, and spec.md is what lpl-review-full and the closure audit walk
— is unaffected by L1: the guide and spec record are clean, and L1 is a diagram accuracy nit.
The human may fold L1 into a review-fix pass alongside the Section 3 template recommendations, or
defer it; either is acceptable. No task is marked `failed` (BLOCK reserved for a Critical, of
which there are none).
