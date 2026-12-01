# Task Creation Result — lpl-5-1

## Task overview

lpl-5-1 is Phase 5's single implementation task in the live-preview-lifecycle spec: the
theme-author guide (a new file founding the free plugin's `docs/` directory, location
maker-resolved at plan time), a live-preview section in the root README linking to it, the
refresh of both preview diagrams, and the spec's own closure preparation (final AVL sweep,
phases-table statuses, a closure disposition note). It exists because the spec's acceptance
criteria require that "theme-author documentation exists and the preview diagrams reflect the
new sequence" — and because two binding obligations landed on it from upstream: the Phase 4
review's L1 (frame the jQuery `post-load` rider as feature-detected legacy compatibility,
with the marker — not the rider firing — as what was validated) and L2 (generalise the
cleanup-registry guidance beyond the resize example), plus the AVL A2 row's scheduled
release-note callout for the live-page behaviour change. A task-creation-time finding shaped
the diagram half: both diagrams still carry pre-rename `wce:`-era identifiers
(`wce:update`, `/wce-preview/`, `partials.wce-sections`, `wce()->getSections`) because their
last content edit predates the SEK brand rename — so the refresh is two change classes (the
structural update the plan scheduled, plus a rename sweep the plan predates), and the prompt
carries a verified stale-form → shipped-form table.

## Template catalogue patterns referenced

The backbone is `generator/general.md` reshaped as a documentation-authoring brief — the
plan's explicit call ("markdown deliverables documenting shipped product behaviour, not
praxis infrastructure, so not `skill-implementation.md`"), following the catalogue's
precedent that content-authoring tasks reshape general.md rather than borrow an ill-fitting
specialist template (the sba-7-2 voice-brief precedent). The coding disciplines that cannot
bite (composer, npm-install, Playwright authoring, schema pipeline) were stripped; a
truthfulness pin substitutes as the load-bearing discipline: every documented signature must
trace to shipped code, live code wins over handoff prose, and discrepancies surface as
deviations. The evaluator adapts `evaluator/prompt-markdown-only.md` rather than the standard
`evaluator/prompt.md`, despite the non-empty `[lint]` validations array — a documented
override: the deliverable is markdown-only, the variant's Phase S/P/A/Q set is the substance,
and the single lint gate composes on top as Phase 0 (adopting the full standard evaluator for
one trivially-green gate would bury the real verification). Phase A (two-pass acceptance
audit) is the evaluation's centrepiece per the prescribed lesson, with Pass 2 extended beyond
the template's file-re-read to an against-shipped-code verification (app.js, preview.ts,
PreviewController.php, blade partials) — the guide's specific failure mode is claims drifting
from code, which a file-only Pass 2 cannot catch. A scoped Phase E variant reconciles the
spec-record edits row-by-row (nine AVL rows, three-section containment) without the full
token-sweep machinery. Documentation adapts `documentation/deviation.md` (authoring latitude;
handoffs-win adjudications may be deviation-shaped) with one structural inversion called out
explicitly: the generator itself performs the spec.md sweep, so the documentation step's
Step 3a becomes a verification variant rather than the usual row-editing audit.

## Validations rationale

The array is `[lint]`, unchanged from the tasks index; `npm run lint` is confirmed in
`.context/praxis/config/commands.json`. The diff is markdown-only (guide, README, two
diagrams, spec.md), so no other gate can produce signal: type-check/test/build have no
markdown surface, `php-test` has no PHP diff, `browser` has no runtime change to observe.
Lint runs as gate hygiene per the plan ("markdown untouched by it, but gate hygiene") — a
red lint on a markdown diff would prove surface leakage, which is exactly what the
containment checks watch for. The real verification is non-mechanical: the two-pass audit
against shipped code, the rename-residue grep, the mermaid parse check (mermaid-cli render
with a documented structural-review fallback, since the CLI's puppeteer download may not be
available offline), and the spec-record reconciliation.

## Prompt design choices

The prompt is optimised for three things. First, truthfulness to the shipped contract: the
Step-0 runtime reads target the two authoritative handoff subsections by name (lpl-3-1's
"Shipped lifecycle semantics", lpl-4-1's as-built implementation + "Phase 5 guide
obligations"), the static context `generator/predecessor-output.md` distills the full shipped
API surface verbatim (hook signatures, unconditional CustomEvents, temp-wrapper container
semantics, four-phase batch ordering, rider condition, marker attribute, FR5 dual-channel
fallback, L3 empty-container tolerance, the as-built app.js shape) so the generator writes
from a verified brief rather than re-mining four long handoffs — with the handoffs and live
code explicitly winning on conflict. The FR5 dual-channel framing is pinned prominently
because lpl-4-1's deviation 2 corrected exactly that misreading (full-page is warn-only by
design; fragments wrap+warn) and the guide must document the split, not a uniform wrap.
Second, the obligations are not losable: L1's framing requirements are spelled out in the
guide's required-content list AND checked by name in the evaluator's Pass 2, L2 likewise, and
the A2 upgrade note is required to be a visible named subsection sourced from the AVL row
(Phase 4 handoffs recorded no A2 text — the briefing says so explicitly to prevent a wrong
source). The briefing also keeps the multi-root worked example's root-vs-widget distinction
explicit (the marked second root is `<aside class="ks-widget-root">`; `.js-sek-widget` is
the child element `app.js` queries), the README instructions name the existing
`### DOM Contract` subsection as the topically-nearest neighbour to cross-reference rather
than duplicate, the closure-disposition instructions point the A8 acceptance at
lpl-3-review's Decision 1 handoff (lpl-3-2 holds the diagnostic evidence, not the
acceptance), and the Acceptance Reasoning contract requires a per-row entry for all nine
AVL rows — the eight verify-only rows included — per the two-pass lesson's Pass-1 scope
clarification (enumerate scopes even when verification is not a cell-flip), with the
evaluator's Pass 1 checking the same enumeration. Third, the diagram refresh is made mechanical where it can be: the rename-sweep
table enumerates every verified stale→shipped identifier pair (verified against
`preview.ts`, `PreviewController.php`, `SectionRenderer.php`, and the partials at task
creation — including the doubly-stale helper narrative, pinned to the current
`SectionRenderer::getData(int $postId)` accessor with the note that the partials receive
sections via the `$section` include variable), the residue grep alternates
`wce|getSections` because the stale helper's method name carries no `wce` token and a
`wce`-only sweep would miss it, the structural changes are itemised per diagram with
what-stays-true named (debounce, watermark, `triggersPreviewRefresh` branch), and
frontmatter/changelog discipline is spelled out. Context files: one static file (`generator/predecessor-output.md`) carrying
genuine signal that would otherwise cost four handoff reads; everything else is an annotated
runtime-read list (live code, current diagrams, README, spec.md) per the
canonical-files-are-read-at-runtime default.

## Concerns and risks

Four worth naming. First, the guide's quality ceiling is qualitative: the evaluator can
verify every claim against code, but "adoptable from the docs alone" is a judgement — the
phase review's independent read is the real gate for prose quality, and the human should
weigh the guide's readability at that gate rather than trusting green checks. Second, the
mermaid parse check has a soft fallback: if mermaid-cli cannot install in the sandbox, the
structural review catches gross breakage but not every parse subtlety; the diagrams render
next in someone's editor, so a slipped subtlety is low-cost but nonzero. Third, the closure
disposition note asks the generator to summarise human-decision arcs (A8 acceptance, Phase 4
L1/L2) — the prompt pins cross-reference-don't-duplicate, but a paraphrase that subtly
misstates a decision would propagate into the full-spec review's reading; the evaluator's
Phase E checks presence and cross-references, not the arc's fidelity, so lpl-5-review should
spot-check the note against the human-decision handoffs. Fourth, the phases-table edit sets
phase 5 to `in progress` while this task is the phase's only implementation task — a
reviewer could argue for `complete`; the prompt's choice (the phase closes at lpl-5-review)
is deliberate and stated, but it is a convention call a human may want to override.
