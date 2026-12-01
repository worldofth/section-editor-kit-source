## Session 12 - 2026-08-06T12:10:00Z DEVIATION SESSION

### Task: fr-5-1 - Author `.frameworks/frontend/routes/wireframe/SKILL.md` — Priority-Guide B&W content stage + layout-variant stage

**Status**: passed
**Complexity**: 2hr -> actual: in line with estimate

### What was done

- Authored `.frameworks/frontend/routes/wireframe/SKILL.md` (new file, new `routes/wireframe/`
  directory) — the second conversational route in the `frontend` tree and the twin of the completed
  fr-4-1 `sitemap` route. The route walks a human through wireframing a single page for one build
  target in two taste-free stages: a Priority-Guide content stage that derives the page's messaging
  from sibling context and sorts grounded copy and elements by hierarchy top to bottom with no
  colour/type/layout/component decisions, then a layout/grouping-variant stage that groups those
  content blocks into structural page sections. It reads sibling `.context/{brand,marketing,discovery}/`
  context plus the target's `sitemap.md`, and writes exactly one artefact per page:
  `.context/frontend/subjects/{subject}/targets/{target}/wireframes/{page}.md`. Realised via a
  four-phase `## Phase-Gated Session Flow` (Page load and re-entry check -> Priority-Guide content
  stage -> Layout/grouping-variant stage -> Artefact close), each phase closing on the verbatim
  canonical gate sentence (`rg -c "Wait for user to explicitly approve moving forward"` returns 4), and
  a task-appropriate named four-element contract (Re-entry Detection / Sibling-Context Ingestion,
  Derived Messaging, and Runtime Re-read / Taste-Free Content-First Discipline / Wireframe-Artefact
  Format).
- Produced `generator/validation-evidence.md`, the behavioural-validation record required by
  `conversational-skill-validation-discipline`. The generator ran main-thread as the SKILL's own
  runtime and exercised two scenarios, recording each verbatim with source citations: Scenario 1 (a
  fresh page on a throwaway fixture target, reaching the first content-stage gate, with four live
  sibling excerpts — brand voice, derived-messaging pillar, marketing conversion-hub page role,
  discovery foundation intent — surfaced and re-verified byte-verbatim, plus two simulated acceptance
  turns `"yes"`) and Scenario 2 (the paired-negative Pre-init Refusal path, target state tree absent,
  all three required refusal elements present, nothing written). The throwaway fixture target tree
  (`fr5-fixture/`) was built only to reach the fresh-page path and removed at close, confirmed via the
  evidence's Cleanup section and independently re-verified by the evaluator's Behavioural-S5 check.
- `git status` and `git diff --stat` confirm the deliverable footprint: `.frameworks/frontend/routes/
  wireframe/` untracked (the new SKILL.md), `.context/praxis/specs/frontend-framework/tasks/fr-5-1/
  generator/validation-evidence.md` untracked, plus the expected task-folder handoff/process-reflection
  bookkeeping files (`handoffs/evaluator-result-1.md`, `handoffs/generator-result-1.md`, `handoffs/
  process-reflection-evaluator.md`, `handoffs/process-reflection-generator.md`, and a modified
  `handoffs/index.yaml`). No `.ts`/`.tsx`/`.php` files changed; the Phase 1–4 deliverables and Phase 2
  playground infra are untouched (`git diff --stat` against `init/SKILL.md`, `sitemap/SKILL.md`,
  `routes.md`, `templates/`, `references/` returned empty).
- Evaluator ran the markdown-only deliverable variant (Phase S, Phase P, Phase Q, the load-bearing
  Phase Behavioural-S across all five sub-checks S1–S5, Phase Po portability grep, and a
  Runtime-Re-verification-Embedding check in place of Phase C) and returned **verdict: pass** with two
  Low findings (see Qualitative Feedback below) and zero Critical/High/Medium findings.

### Deviations from Plan

**Expected approach:**
The session-skill advisory template (`generator/session-skill.md`) sketches a generic conversational
route shape — phase-gated flow, a named four-element contract, re-entry handling — but leaves the
concrete phase decomposition, the exact shape of the four elements, the artefact composition shape,
and the self-commit question as generator-resolved latitude, per the task prompt's explicit delegation
(mirroring the same delegation fr-4-1 resolved for `sitemap`).

**Reality required:**
Four concrete resolutions had to be made and recorded, because this route's domain (per-page,
two-stage, taste-free-then-layout wireframing) has no natural mapping onto the generic template's
default four-element shape or onto a single-schema artefact:

1. **Two-stage phase decomposition** resolved to four phases: Phase 1 Page load and re-entry check;
   Phase 2 Priority-Guide content stage (taste-free); Phase 3 Layout/grouping-variant stage; Phase 4
   Artefact close. The chosen shape maps the content-before-layout gate onto the Phase 2 -> Phase 3
   boundary — the route's defining discipline — and mirrors the sitemap sibling's four-phase rhythm for
   house-style consistency.
2. **Four-element contract shape** adapted from the session-skill template's generic four elements
   (which assume a question corpus + coverage lenses this route lacks) to: Re-entry Detection /
   Sibling-Context Ingestion, Derived Messaging, and Runtime Re-read / Taste-Free Content-First
   Discipline / Wireframe-Artefact Format. Follows the fr-4-1 precedent of re-deriving the contract,
   which the session-skill template explicitly sanctions as the expected resolution.
3. **Compose-two-template-schemas-into-one-file** decision for Element 4: the priority-guide content
   section leads and one-or-more page-scaffold variant sections follow under it in a single `{page}.md`,
   keeping both templates' YAML blocks and key names intact. Spec Data Models frames the per-page file
   as "Priority-Guide content + layout notes" — one file — and the two fr-1-3 templates
   (`priority-guide.md`, `page-scaffold.md`) are standalone, so a composition rule was needed. No new
   keys invented; `sitemap-ref` and `built-from` both retained.
4. **Self-commit vs defer** resolved to **defer to the human**, following the fr-4-1 sitemap precedent —
   the route writes `{page}.md` and leaves the commit to the user present in the main-thread session.

**Why the deviation:**
- The task prompt explicitly named these four decisions as delegated latitude requiring recording, not
  silent resolution.
- The generic four-element template assumes machinery (a question corpus, coverage-lens tracking) that
  has no analogue for a per-page wireframing route, and the artefact composition question is a genuine
  gap between the plan's "one file" Data Models framing and the two standalone fr-1-3 templates.

**What assumption was wrong:**
No assumption was wrong — this is not a runtime correction of a bad assumption but the intended
exercise of planner-delegated latitude, settled once and recorded for audit-trail continuity, per the
fr-4-1 precedent this task prompt cited.

**What this teaches us:**
- The four-element discipline (four independently spot-checkable elements) continues to generalise
  across conversational routes with materially different domain concerns — sitemap's whole-site IA and
  wireframe's per-page two-stage content/layout split both re-derive the contract cleanly while
  preserving the count and independence discipline.
- Composing two standalone templates into one artefact file (Element 4) is itself a reusable shape:
  when a spec's Data Models section names a single per-unit file but earlier tasks produced multiple
  standalone template schemas for that unit, the later route's documentation step should expect to
  record a composition-rule deviation rather than treat the mismatch as a defect in either the template
  or the spec.

**Impact on remaining tasks:**
- fr-6-1 (design) is the next conversational route under the same `generator/session-skill.md` advisory
  template and will likely face at least the phase-decomposition and element-contract latitude points
  again, plus its own artefact-format resolution (the pin schema, per spec). This session's resolutions
  are a precedent it may reference but is not bound to.
- No spec or plan update is needed — the delegation was anticipated and pre-approved at task-creation
  time.

### Disposition Shifts

**Reinforced patterns:**
- The four-phase conversational archetype (full frontmatter -> Philosophy -> Context Loading ->
  Pre-init Refusal -> Phase-Gated Session Flow -> Four-Element Contract -> Boundaries -> What This Route
  Does NOT Do) now generalises cleanly across two structurally different conversational domains
  (whole-site IA authoring in fr-4-1; per-page two-stage content/layout wireframing in fr-5-1).
- `conversational-skill-validation-discipline`'s main-thread-execution requirement again produced
  evidence the evaluator could independently re-verify (Behavioural-S1–S5 all passed against
  independently re-read live sources, apart from the one Low S1 finding below), reinforcing the
  discipline's value over a subagent-dispatched static-prose audit.

**Challenged patterns:**
- The "quote from a throwaway fixture, then clean it up" validation shape (used identically in fr-4-1
  and now fr-5-1) has a latent evidentiary gap the evaluator surfaced this phase for the first time: once
  Cleanup removes the fixture, a fixture-sourced quote in the evidence file is no longer independently
  re-checkable against a live source. This did not surface as a finding in fr-4-1 because that
  evaluator did not need to re-verify a fixture-sourced quote the same way; fr-5-1's Scenario 1 quoted
  fixture `sitemap.md` fields (purpose/primary-cta), and the gap became visible. See Qualitative
  Feedback below.

**New patterns emerged:**
- The Element 4 composition problem (spec names one per-unit file; upstream tasks produced multiple
  standalone template schemas for that unit) is a shape distinct from anything fr-1-3 through fr-4-1
  encountered, since `sitemap.md` mirrored a single template 1:1. It resolved cleanly by keeping both
  templates' YAML keys intact and treating one H1 as an in-file divider — a composition approach future
  routes with a similar "spec says one file, templates say two" mismatch can reuse.

### Validations

Markdown-only deliverable — `validations: []` in `tasks/index.yaml` for `fr-5-1`. Type-check, lint,
test, build, and browser are all not-applicable per the evaluator's markdown-only variant. Evaluator
verdict: **pass**, two Low findings (non-blocking, see Qualitative Feedback), zero Critical/High/Medium.

### Assumption Validation Log audit

Read `.context/praxis/specs/frontend-framework/spec.md`'s `## Assumption Validation Log` (confirmed
present, rows A1–A7, table at lines 106–114 before this session's edit). Phase 5 is the **first
exercise of A2** ("Content stage must help derive per-page messaging — marketing pillars are thin") and
**continues A1** (route decomposition).

**A2 disposition — Confirmed-partial, but `Current Status` stays `Pending`.** The generator's proposed
transition in `validation-evidence.md`'s `## Assumption Validation Log — proposed transitions` section
labels A2 "Confirmed (partial — one page's content stage only)", grounded in Scenario 1 observation 6
and the Phase 2 recorded response: the content stage derives this page's value-prop -> supporting
pillars -> proof points from the thin marketing layer (one pillar "sections as version-controlled
config" plus its chain-walk derivatives in `pillar-cluster-architecture-v1.md`) and the page's
conversion role (`conversion-hub-v1.md`), rather than consuming a ready-made per-page pillar map — the
"derive, don't consume" behaviour A2 assumes, exercised and held. Per this task's prompt, the honest
disposition does NOT flip `Current Status` to `Confirmed` on this evidence alone (one page's content
stage on a fixture target is partial evidence, not a full close), and `Refined` is not appropriate
either (no counterexample surfaced — the assumption held as stated, it just needs more evidence, not a
qualification). I recorded the partial evidence directly in the AVL table this phase (the A6 row's
existing "Pending + partial `Validated When`/`Validation Method`/`Outcome`" shape is the precedent),
editing `spec.md`'s A2 row: `Current Status` remains `Pending`; `Validated When` set to "Phase 5
(fr-5-1) — partial"; `Validation Method` and `Outcome` filled with the grounded citation above. Verified
via `git diff -- spec.md` (see below) — exactly the A1/A2 rows changed, nothing else in the file
touched.

**A1 disposition — continued partial support, `Current Status` stays `Pending`.** fr-4-1's
documentation step (session-010) recorded A1's partial evidence in prose only and explicitly deferred
any spec.md edit to a later phase. fr-5-1 is the second conversational route authored cleanly against
the same four-phase archetype with no merge/split pressure observed during authoring or validation — the
wireframe route descends from sitemap's page entries and hands section-grouped content to design with
no overlap. This session performs the **first** spec.md write for A1 (the fr-4-1 step deliberately left
the row untouched), recording the cumulative partial evidence across both routes: `Current Status`
remains `Pending`; `Validated When` set to "Phase 4-5 (fr-4-1, fr-5-1) — partial"; `Validation Method`
and `Outcome` name both routes and state explicitly that the design (Phase 6) and library (Phase 7)
seams remain unexercised.

**`git diff -- spec.md` verification (mandatory per task prompt):**

```
$ git diff -- .context/praxis/specs/frontend-framework/spec.md
```

confirms exactly the A1 and A2 table rows changed (Current Status unchanged at `Pending` for both;
`Validated When`/`Validation Method`/`Outcome` populated) — no other line in `spec.md` touched.

**A3, A5** remain `Confirmed` from earlier phases; no new evidence this phase, untouched. **A4** (
model-judged visual diff), **A6** (Tailwind->Blade port), **A7** (interactivity judged statically) are
design-route/Phase-6 concerns — not touched by this phase, statuses unchanged.

**AVL-write ownership note for fr-5-review**: this documentation step (fr-5-1) owns the initial
partial-evidence write of both the A1 and A2 transitions recorded above. The downstream `fr-5-review`
documentation step should **audit and confirm** this write landed (re-read the A1/A2 rows, re-check the
cited scenario+observation grounding) rather than re-deriving or duplicating the write.

### Coordination Notes / Carry-forward for fr-5-review

Two Low, non-blocking evaluator findings from `handoffs/evaluator-result-1.md` are carried forward here
for `fr-5-review` awareness — neither blocks this task's `pass` verdict and neither requires an
immediate fix:

1. **Fixture-quote post-cleanup unverifiability (Behavioural-S1).** Scenario 1's recorded content-stage
   response quotes purpose/primary-cta fields from the throwaway fixture
   `targets/fr5-fixture/sitemap.md`. The fixture was correctly removed at Cleanup before the evaluator
   ran, and `validation-evidence.md`'s Fixture Setup section describes the fixture's fields rather than
   inlining its literal content, so there is no surviving copy to independently re-check those specific
   quotes against. The evaluator rated this Low (not Critical) because the fixture was generator-authored
   in the same session as the quote — a purpose-built test artefact, not a pre-existing artefact at risk
   of drift or misquotation — so the specific failure mode (recording sourced from the wrong file, or
   fabricated) carries materially lower risk here than for the four independently-owned sibling sources,
   all of which verified clean. Recommendation for future scenarios of this shape (build-a-throwaway-
   fixture-sibling-artefact-and-quote-from-it): inline the fixture's literal content in the evidence
   file's Fixture Setup section before Cleanup removes it, so the record stays independently
   re-checkable after the throwaway tree is gone. No action required on this iteration.
2. **Generator handoff Coordination-notes misattribution.** `generator-result-1.md`'s Coordination notes
   claims the Element 4 (priority-guide/page-scaffold) template parity "is re-audited in Phase 7 per the
   spec." `spec.md`'s only named `cross-source-schema-parity` audit (weight 5) is scoped explicitly to
   the **pin schema** (the `design` SKILL, the `library` SKILL, the pin template, and Data Models) — not
   to the wireframe route's priority-guide/page-scaffold templates, which spec.md does not name as a
   Phase 7 audit target. This is a minor misattribution in the handoff prose only; it does not affect the
   `SKILL.md` deliverable and creates no downstream tracking gap, since the evaluator's own Element 4
   check already re-verified the parity directly against both live templates this iteration. No action
   required; future handoffs citing "re-audited in Phase 7" should point to the specific spec.md-named
   audit (the pin schema) rather than implying blanket re-audit coverage.

### Portability and runtime re-read (contracts, not deviations)

Two items the evaluator confirmed are contracts the SKILL satisfies, not generator deviations:

- **Portability**: `rg -i "wp-component-editor"` over `SKILL.md` returns zero hits; subject and target
  are always `{subject}`/`{target}` parameters. The evaluator's broader `\bwebsite\b` grep found exactly
  one hit, the phase's own illustrative carve-out ("e.g. `website`" for `{target}`), not a baked-in
  literal.
- **Runtime re-read**: the SKILL embeds a "the live file wins" re-verification instruction in both
  `## Context Loading on Startup` and Element 2 (`Sibling-Context Ingestion, Derived Messaging, and
  Runtime Re-read`), directing its future runtime to re-read live sibling artefacts and the target's
  `sitemap.md` rather than trust a frozen snapshot — the two-level `spec-assumption-verification`
  discipline the task prescribed.

### Lessons Applied

- `conversational-skill-validation-discipline` (weight 4) — Applied at the behavioural-validation level.
  The generator ran main-thread as the SKILL's own runtime (no subagent dispatch), producing each
  scenario response from the authored SKILL prose and recording it verbatim in `validation-evidence.md`
  with source citations the evaluator's Phase Behavioural-S independently re-verified (S1–S5, all passed
  apart from the one Low S1 finding above).
- `spec-assumption-verification` — Applied at both levels. Authoring-time: the Element 4 schema was
  verified against the live fr-1-3 templates (`priority-guide.md`, `page-scaffold.md`) and spec Data
  Models, with no divergence found. Runtime: the SKILL itself carries the two-level runtime re-read
  discipline (see above), so future invocations re-check live sources rather than trusting a frozen
  snapshot.
- `agent-git-discipline` (universal, visibly present) — No `git add`/`git commit` was run by the
  generator or the evaluator; only read-only `git status`/`git diff` for state inspection. The authored
  SKILL extends the same discipline to its own runtime (Boundaries: "Does not commit its own artefact").
- `out-of-scope-validation` (universal) — Not separately load-bearing this task in the deferred-fix
  sense: the two Low findings above are carry-forward review-awareness items, not out-of-scope defects
  this task should have fixed. Neither the generator nor the evaluator deferred a fix that fr-5-1 had
  edit authority to make.

### Next action

- Dispatch `fr-5-review` (Phase 5 review — wireframe route). Phase 5 is not yet complete: `fr-5-1` is
  now `passed` but `fr-5-review` (also phase 5, `dependencies: [fr-5-1]`) remains `pending`.
- `fr-5-review` audits and confirms the A1/A2 AVL partial-evidence writes recorded above (does not
  duplicate them), and is the natural closer for the two Low carry-forward findings noted above.

---
