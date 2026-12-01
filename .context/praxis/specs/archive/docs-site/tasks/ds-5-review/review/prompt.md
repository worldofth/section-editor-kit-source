# Review — ds-5-review: Phase 5 (Getting Started + Core Concepts)

You are conducting a single-phase code review of **Phase 5** of the `docs-site` spec:
the Getting Started + Core Concepts content and the live "your first section" walkthrough
validation. Produce a review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template
in full at runtime and follow its methodology, Context Loading Procedure, Analysis
Dimensions, Task Design Assessment, Process Observations, Template Evolution Analysis,
severity scheme, and Output Format. This prompt adds the **Phase-5-specific focus** and the
**one phase-specific appendix** on top of that template — it does not restate the base
template's structure.

## The Three-Section Spine — carry it verbatim

The base template's output scaffold is the contract. Preserve, in order, the four
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`,
`## What's Good`) and the three equally-prominent sections:

1. **Section 1 — Code Findings** (severity C/H/M/L)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Section 2 keeps its two sub-headers; Section 3 keeps its four. Do NOT flatten the spine
into a numbered list, and do NOT subordinate Section 2/3 to Section 1. The Phase-5 focus
areas below are Section 1 subsections/findings, not spine peers.

Note on this prompt's own headings: some `##` headers in THIS prompt (e.g. "Scope of this
phase", "Phase-5-specific focus", "Lesson Alignment", "Open coordination-note sweep") are
prompt-side instructions to you, NOT headers to emit in the report — route their content
into the report per the instructions, do not echo them as peers of the three sections. The
report's top-level headers are exactly those the base template's Output Format scaffold
prescribes: the four pre-spine headers (including `## Validation Results`), the three
Sections, the `## Phase 5-Specific Analyses` appendix header, and `## Recommendation`.
(Where a prompt heading below names a genuine report header — `## Validation Results`,
`## Phase 5-Specific Analyses` — that is the report header to emit, not a prompt-only
instruction; the instruction-only headers are the topical ones listed above.)

## Scope of this phase

Phase 5 has one implementation task (ds-5-1) and this review (ds-5-review). ds-5-1
authored eight MDX pages — `getting-started/{install, your-first-section}.mdx` and six
`core-concepts/*.mdx` — over ds-2-1's stubs, and reproduced the "your first section"
walkthrough live against the free showcase (`starterkit-classic`) via agent-browser,
authoring then hand-reverting a throwaway section.

## Validation Results — reshape to Phase 5's gates

Populate the `## Validation Results` table with Phase-5-relevant rows:

- **docs-build** — run `cd docs-site && npm run build` (redirect to a logfile, read `$?`
  directly). PASS/FAIL. The content pages must build.
- **Browser walkthrough (evidence-verification)** — VERIFY, do not re-run (see Appendix
  A). Record PASS/FAIL based on the recorded evidence + fixture-clean check.
- **Type-check / Lint / Tests / Build** (root suites) — N/A (no source touched this
  phase). **docs-test** — N/A (no generator unit surface added this phase).

## Phase-5-specific focus (layer as Section 1 subsections / findings)

Assess and route each of these into Section 1 (as findings when they fail, or as
confirmations in the analysis prose):

- **Content accuracy vs source**: spot-check Core Concepts prose against `README.md` and
  the worked `starterkit-classic` files (`blocks/hero.yaml`, `blocks/hero.php`,
  `config/post-types/main.yaml`, `.sek.yml`). The section-authoring contract (yaml+php
  pair, `templatePath` → PHP template, the `$data` + `$sekAttr` render contract, handle
  registration in the post-type `sections:` list, `.sek.yml` opt-in) and the
  reconciliation / lost-values / config-as-source-of-truth concepts must match reality.
- **Field-type count**: no page may cite README's stale "32" as a live count; a verified
  snapshot ("43 at the time of writing") or a pointer to the generated catalogue is
  required. A bare stale number is a Medium finding.
- **Premium tier-label discipline** (load-bearing): `core-concepts/global-sections.mdx`
  (and any other premium mention) must badge product tier only — any exposition of build
  flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or the
  licensing layer is a High finding. Confirm the established ds-2-2 Premium component is
  used, not a new one.
- **Getting-started prerequisites**: `your-first-section.mdx` must state the prereqs
  (theme active, `.sek.yml` present, plugin active, post-type configured, docker up +
  `make permalinks`, Fieldwork seeded).
- **Author-in-place discipline**: pages keep ds-2-1's `title`(quoted)+`description`
  frontmatter with no added sidebar/order/template keys, no re-slug, and
  `docs-site/astro.config.mjs` + other parts' stubs are untouched (scope containment —
  check `git diff --name-status` across the phase range).
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block,
  not a live comment.

## Lesson Alignment (Section 2 input)

ds-5-review has no prescribed lessons of its own. Verify ds-5-1's two prescribed lessons
against the git diff + the walkthrough evidence:

- `fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause) — confirm the
  throwaway section was authored then reverted with a `git status` proof; the showcase
  theme must be git-clean.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — confirm
  the walkthrough was an agent-browser job and NO Playwright spec was authored in ds-5-1.

## Open coordination-note sweep

Per the base template's Context Loading step 9, `rg -n 'COORDINATION-NOTE \(open\)'` across
the spec's progress sessions and task handoffs. Disposition each open note to closure
(resolved-in-phase / route as a finding / re-carry explicitly). In particular, check for
any ds-4-2 deferred-shot / recipe-reconciliation notes and any ds-5-1 deferral.

## Phase 5-Specific Analyses (appendix — after Section 3, before Recommendation)

Add exactly one appendix under a `## Phase 5-Specific Analyses` header:

### Appendix A — Getting-Started Live-Validation & Fixture-Isolation Verification

VERIFY the recorded evidence; do NOT re-run the live walkthrough (docker + agent-browser
are not assumed available at review time, and the roadtest VERIFY-not-re-run discipline
carries from the evaluator to the reviewer). Produce a table (Contract | Present? |
Evidence — file/citation | Verdict) covering:

- **Walkthrough reproduced**: `handoffs/validation-evidence.md` (in ds-5-1's task folder)
  records the throwaway section authored, appearing in the add-section picker, and
  rendering on the front end. Cited screenshots exist and are non-empty under
  `handoffs/screenshots/` (`ls -l`). A cited-but-absent/zero-byte screenshot is High; a
  walkthrough that never rendered is Critical.
- **Fixture isolation respected**: independently run
  `git status --porcelain site/web/app/themes/starterkit-classic/` — expected EMPTY. A
  lingering throwaway edit (leftover `blocks/docs-demo.*` or a `docs-demo` handle still in
  `main.yaml`'s `sections:` list) is a **Critical** finding.
- **A4 assumption closed**: read `spec.md`'s Assumption Validation Log (run
  `rg -n 'Assumption Validation Log' spec.md`). Confirm row **A4** ("Getting-started
  reproduces against `starterkit-classic` with no hidden prerequisites") was moved off
  `Pending` by ds-5-1's documentation step with grounded evidence (or honestly recorded as
  challenged/partial if a hidden prerequisite surfaced). A still-`Pending` A4 after a clean
  walkthrough, or an A4 overclaimed without evidence, is a Medium finding — the fix is a
  `spec.md` edit.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the
base template.

## Output

Save the report to `.context/praxis/specs/docs-site/reviews/phase-5-review.md` (or
`phase-5-re-review.md` if a prior report exists — this is then a re-review; scope the diff
to remediation commits per the base template). Write the review-result handoff.
