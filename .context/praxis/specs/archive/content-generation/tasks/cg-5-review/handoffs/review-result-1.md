# Code Review: content-generation - Phase 5: Derivative generation

## Summary

Phase 5 authors one deliverable — `.context/praxis/templates/generator/derivative-generation.md`, a new praxis *generator* template a future content spec runs to turn one finished, human-approved anchor article into a set of facet-differentiated derivatives (one genuinely re-authored post per live channel, across three post classes, each through a lighter human-in-loop de-AI pass) — plus its inline registration in `composition-diagram.md`. There is one implementation task, `cg-5-1` (passed, no deviations), followed by this review (`cg-5-review`).

This is a markdown/YAML phase: `cg-5-1`'s `validations` array is `[]` and there is no runtime suite, so the base template's type-check/lint/test/build gate is `N/A (markdown/YAML deliverable — no runtime surface)` by design (recorded in the manifest), and its absence is not a finding. Validation substance lives in Appendix A (structural contracts) and Section 1. The plan's *behavioural* gate ("generate a derivative set from a real anchor across the three classes") is a downstream real-content-run activity — it requires a real co-authored anchor that this praxis-expansion spec does not produce (A5 is itself Pending) — and its deferral is correct, not a red finding.

The deliverable is structurally sound and its load-bearing contracts hold: the facet-map execution contract is encoded correctly (channel assignments are read from the immutable `angle.md`'s frozen `## Per-channel facet map`, never re-derived from the marketing corpus), the three post classes and their inferred-not-fielded stance trace correctly to `research-findings.md` §5, the genuineness discipline reproduces the marketing corpus verbatim, the lighter de-AI pass derives from `draft-de-ai.md`'s real D2 "Lighter — inline highlight-and-ask" heading, the per-post-class de-AI weight is framed as an authored A3 decision (not read from a source), the runtime-reverification instruction is present at both global and per-section granularity, and the catalogue registration landed in the generator-template shape on both surfaces. Independent re-verification (not trusting the evaluator's recorded passes) confirmed every one of these.

One genuine defect survived the generator and evaluator passes: an **internal contradiction** in the deliverable between line 38 (which instructs the executing agent NOT to add a `post_class:` or `derivative-of:` field to "anything you write here") and the prescribed `derivatives/{channel}.md` frontmatter schema (lines 70, 78–79), which adds exactly those two fields to the derivative working file. This lands on the `derivative-of` inference contract the spec is built around and is consumed by the downstream log-emit phase (cg-6-1), so it is routed as M1 to review-fix. This is the only actionable finding; there are no Critical or High findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/templates/generator/derivative-generation.md` | new file (~116 lines) | WARN — structurally sound and all external contracts hold; one internal contradiction (M1) between line 38 and the frontmatter schema |
| `.context/praxis/templates/composition-diagram.md` | +2 additions (H3 subsection @783 under `## Generator Templates`; Template Reference list line @1155) | PASS — both surfaces present, backtick-wrapped generator-template shape, in agreement |

Task-bookkeeping files (`tasks/cg-5-1/handoffs/*`, progress `session-014.md`, indexes) are excluded from the assessment table per convention.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown/YAML deliverable — no runtime surface. `validations: []` in `tasks/index.yaml`; `commands.json` carries no gate for praxis-template authoring |
| Lint | N/A | markdown/YAML deliverable — no runtime surface |
| Tests | N/A | markdown/YAML deliverable — no runtime surface |
| Build | N/A | markdown/YAML deliverable — no runtime surface |
| Markdown-review pass | PASS (with M1) | Full read of the deliverable + independent re-run of every parity grep (facet-map contract, D2 heading, §5 inference, genuineness quotes, registration both surfaces, `derivatives/` collision check). All external contracts verified; one internal contradiction found (M1) |
| Behavioural gate (A3) | Deferred (by design) | "Generate a derivative set from a real anchor across the three classes" requires a real co-authored anchor; A5 is Pending and no real content piece exists in this praxis-expansion spec. Downstream real-content-run activity, not a red finding |

## What's Good

- **The facet-map execution contract is encoded exactly as the immutable-angle commit gate requires.** The load-bearing section (lines 24–28) states verbatim that "channel assignments come from `angle.md`'s `## Per-channel facet map`, and you do not re-derive them from the marketing corpus," backed by a runtime re-verification against `translate-to-angle.md`'s own schema comment (independently confirmed: `translate-to-angle.md:97` reads "This map is set once, here, and is what Phase 5 derivative generation executes / against without re-deriving it"). The context table's read-discipline column and the Boundaries section (line 90) reinforce the never-re-derive rule. No path in the template re-derives channel assignments.
- **Source attribution is precise and corrects the plan's implication.** The three post classes and the `derivative-of`-presence inference are attributed only to `research-findings.md` §5 (the only source that carries them), not to the marketing sessions — and the template explicitly flags that `repurposing-engine-v1.md`'s "hook-plus-drive" framing predates the three-class split, so the executing agent does not read it as license to route every derivative back to the anchor. This is careful corpus-layering.
- **The genuineness discipline is load-bearing prose, verbatim from the corpus.** Both marketing-session quotes block-quoted and attributed (independently confirmed byte-for-byte against `repurposing-engine-v1.md` and `pillar-cluster-architecture-v1.md`), paired with an operational strip-to-the-difference test that includes a worked failure ("a repost wearing a derivative's clothes").
- **The lighter de-AI pass is derived, not invented.** It names `draft-de-ai.md`'s real D2 heading "Lighter — inline highlight-and-ask" (confirmed at `draft-de-ai.md:41`), defines itself by explicit contrast with the full blank-context `Explore` loop, and mirrors D4's delegated-fix re-inspection discipline. The per-post-class weight is framed as "a design decision you make and record per piece, not a value you look up," with §5/§3 correctly cited as carrying no de-AI-weight material.
- **The spec-assumption-verification two-level discipline is genuinely executed.** Level 1 (authoring-time) verifications are recorded in the task-creation-result and generator handoff; level 2 (runtime re-read) is embedded in the template globally ("Read every source below live … the live file wins and you note the drift in your handoff") and reinforced per-section.
- **Registration was landed inline, not deferred.** cg-7-1 (cross-posting) depends on this template being selectable; the in-task registration honours that dependency and follows cg-3-2's in-task-registration precedent rather than deferring to review-fix.

---

## Section 1: Code Findings

Findings are categorised by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The prompt's High-if-wrong candidates were each checked and each holds:
- The facet-map execution contract reads channel assignments from `angle.md` and never re-derives them from the corpus (verified against `translate-to-angle.md`'s live `## Per-channel facet map` and its "executes against without re-deriving it" schema comment).
- The runtime-reverification instruction is present (level 2 of `spec-assumption-verification`) — see Appendix A contract 7 for the quoted sentence.

### Medium (M)

**M1 — Internal contradiction: line 38 forbids the `post_class:`/`derivative-of:` fields that the prescribed frontmatter schema then requires.** (`derivative-generation.md`, lines 38 vs 70 & 78–79)

Line 38 instructs the executing agent: *"You do not add a `post_class:` field or a `derivative-of:` field to anything you write here — that emission is log-emit's job (Phase 6), downstream of this step."* But the derivative working file this step DOES write — `./content/{piece}/derivatives/{channel}.md` — is prescribed (line 70 prose and the lines 78–79 frontmatter example) to carry exactly those two fields:

```
post_class: drive-to-article | native-value | probe
derivative_of: <anchor piece slug>   # present only when post_class is drive-to-article
```

The two statements cannot both be followed literally. The intended distinction is defensible and is what the surrounding prose is reaching for — the *marketing calendar-piece* emission (log-emit's job, where post class is "inferred, not fielded" per §5) is a different surface from the *derivative working file's own frontmatter* (Phase 5's recorded stance, which feeds log-emit) — but line 38's absolute wording "to anything you write here" collides head-on with the frontmatter block 40 lines later. This survived because the generator's Acceptance Reasoning and the evaluator's Phase Q each verified the two elements *in isolation* (Phase Q separately confirmed "derivative-of emission correctly located at log-emit — line 38" and "the `derivatives/` convention … with a worked YAML-frontmatter example") without cross-checking them against each other — the classic isolated-verification miss an independent review exists to catch.

**Failure scenario.** An executing agent that anchors on line 38 omits `post_class:`/`derivative_of:` from the derivative frontmatter, leaving log-emit (cg-6-1) without the recorded stance in the structured form the frontmatter schema promises; a different agent that anchors on the frontmatter schema includes them and reads line 38 as contradicted/wrong. Two agents produce structurally different derivative files, and the surface the divergence lands on — the `derivative-of` inference — is the exact contract cg-6-1 consumes to set the calendar-piece's `derivative-of` and thereby infer post class. This is why it is Medium rather than Low: cg-6-1 depends on cg-5-1 and will build on this contract.

**Recommended fix (review-fix, one-sentence rescope).** Re-scope line 38 to the marketing-emission surface it means, and make the two-surface distinction explicit — e.g. "You do not emit a `derivative-of` field *into the marketing tree* — that emission is log-emit's job (Phase 6); you DO record the stance in the derivative file's own frontmatter (below) as the evidence log-emit reads from." Keep the frontmatter schema as-is (recording the stance in the working file is the right design and is what makes the folder auditable, as line 70 argues). Secondary consideration for the fix: line 38 and §5 spell the marketing key `derivative-of` (hyphen) while the working-file frontmatter uses `derivative_of` (underscore) — if the divergence is intentional (distinguishing the two surfaces) it is fine, but the fix should state so in one clause so a reader does not treat it as a typo.

### Low (L)

**L1 — Handoff-narrative overclaim (no deliverable defect, no action required).** The generator-result handoff (`generator-result-1.md:6`) states "neither marketing session uses the terms 'drive-to-article,' 'native-value,' or 'probe' at all." A word-boundary check returns one hit for "probe" in `repurposing-engine-v1.md` — the compound "fit-probe" ("Bluesky and Mastodon were run as a near-free shared cross-post fit-probe"), an unrelated usage. The evaluator already caught and dispositioned this (`evaluator-result-1.md`, Phase C), and `session-014.md` records it accurately ("with one 'fit-probe' compound usage unrelated to the taxonomy"). Crucially, the *deliverable itself* never asserts session-absence of the word "probe" — it only attributes the three-class *taxonomy* and the `derivative-of` inference to §5, which is independently confirmed true. Recorded for audit-trail completeness only; no template correction needed.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "multiple agents across tasks" does not apply. The single generator process reflection (`process-reflection-generator.md`) reported two low-cost friction points, both self-resolved: (1) a single-line `rg -F` against a sentence that soft-wraps across two markdown lines in `translate-to-angle.md` returned zero hits until narrowed to a same-line substring; (2) `composition-diagram.md` (1260 lines) truncated on the first untargeted Read, requiring targeted `rg -n` anchor discovery before two offset reads.

#### Effective Patterns

- **Independent evaluator re-verification.** The evaluator re-ran every cited self-check grep against the live files rather than trusting the generator's narrated results (Phase C), and ran Phase Po deliberately rather than default-skipping it. This is the discipline that makes the markdown-only evaluator trustworthy in the absence of a runtime gate.
- **Corpus-version-skew callout.** The generator surfaced the `repurposing-engine-v1.md` "hook-plus-drive" pre-split framing explicitly instead of silently smoothing it — a reusable pattern for citing corpus sources at different levels of temporal alignment.

#### Prompt Improvement Recommendations

- The generator's own suggestion is sound: `generator/skill-implementation.md`'s "Large-Catalogue Single-Section Reads — Pre-Cite an Anchor" guidance should be applied to *this* task shape too — a task authoring a new generator-template registration should pre-cite the `rg -n` anchor for the two `composition-diagram.md` registration surfaces in its runtime-read list, saving one discovery round. Cited by `process-reflection-generator.md`. Routed to Section 3 as a low-priority recommendation.
- The M1 miss suggests a cross-element consistency check the evaluator's Phase Q does not currently perform: when a template both (a) states a field-emission prohibition and (b) prescribes a frontmatter/artefact schema, the two should be read against each other. See Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**cg-5-1 — prescribed lesson: `spec-assumption-verification`.**

- **What was prescribed:** `spec-assumption-verification` (the two-level template discipline: level 1 — the template's corpus-derived claims trace to the real live sources; level 2 — the template encodes a runtime re-verification instruction directing its future executing agent to re-read the live sources and let the live file win).
- **What was self-reported:** `session-014.md` and `generator-result-1.md` both report applying it at both levels. Level 1: three authoring-time corrections were verified against live sources (the facet map is frozen in `translate-to-angle.md`; the three post classes and `derivative-of` inference live only in §5; the per-post-class de-AI weight exists in no source). Level 2: the runtime re-read instruction is embedded globally and reinforced per-section.
- **What the evidence shows:** Confirmed genuine. I independently re-ran the level-1 greps: the facet-map contract sentence is at `translate-to-angle.md:97`; §5's "Post class is inferred, not fielded" rule is at `research-findings.md:37`; the D2 heading is at `draft-de-ai.md:41`; both genuineness quotes match verbatim; §5/§3 carry no per-post-class de-AI weight. The level-2 instruction is present and quotable (Appendix A contract 7). This is the load-bearing verification the prompt asked for, and it holds. **The lesson was effective** — it is exactly what kept the template's corpus attributions accurate (the precise §5-only attribution of the post classes, and the "authored not sourced" framing of the A3 weight, are direct products of the level-1 discipline).

Note: M1 is *not* a `spec-assumption-verification` failure — it is an internal self-consistency defect between two sections of the same deliverable, orthogonal to whether the template's external corpus citations trace to live sources (they do).

### Suggested Actions

- **No new lessons recommended.** The M1 defect is a single-deliverable internal contradiction, not a recurring cross-task pattern that would warrant codifying a lesson; it is adequately handled by routing to review-fix and by the Section 3 evaluator recommendation. The existing `two-pass-acceptance-audit` lesson (applied in cg-4-1) already covers the "verify each acceptance element independently" discipline; M1 is a case where that discipline needs a *cross-element* companion check, which is a template/evaluator recommendation (Section 3), not a new lesson.
- **No weight adjustments.** `spec-assumption-verification` performed exactly as prescribed at its current weight; no evidence for an increase or decrease from this single-task phase.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cg-5-1 (has `task-creation-result.md`).**

- **Prompt effectiveness:** High. The task-creation reasoning correctly identified the phase's central contract (execute against the frozen facet map, never re-derive) and the three genuine uncertainties (the A3 per-post-class weight, the `derivatives/` layout, the lighter-pass structure), and the generator produced exactly that shape. The set-shape/cardinality resolution the task-creation-result describes ("a Phase-5-review finding on the first authoring pass") was pre-empted into the prompt and landed cleanly (Appendix A contract 2b PASS).
- **Prompt issues:** The prompt did not direct the generator to cross-check its own field-emission prohibition (line 38) against its own frontmatter schema — the two were specified as separate required elements and the generator satisfied each independently, producing M1. This is a prompt/evaluator gap, not a generator error.
- **Template catalogue usage:** Correct. The manifest adapts `generator/skill-implementation.md` as the authoring backbone with the deliverable's spine authored specifically for derivative generation — the same authoring family as `translate-to-angle.md` and `draft-de-ai.md`, no template combination needed. The evaluator variant (`evaluator/prompt-markdown-only.md`, Phases S/P/C/Q always + light Po; A/R/Behavioural-S out of scope) matched the markdown-only deliverable shape. The `deviation.md` documentation variant matched the genuine A3/layout/lighter-pass design latitude.
- **Validations accuracy:** `validations: []` was correct (no runtime surface). The evaluator caught the external-contract elements but missed the internal contradiction (M1) — validations were complete for the deliverable's *external* parity but lacked a *cross-element self-consistency* check.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cg-5-1 | `templates/base/standard-pipeline.yaml` (generator `skill-implementation.md`, evaluator `prompt-markdown-only.md`, documentation `deviation.md`) | 8 customisation entries (adapting-not-combining; load-bearing frozen-facet-map predecessor contract; two-level `spec-assumption-verification`; markdown-only evaluator phase selection; `deviation.md` documentation keeping A3 Pending; `validations: []` rationale; no static context files) | None structural — the generator followed the authoring family's shape; the family's `## Output format`-folds-process-reflection convention was matched exactly (`derivative-generation.md:112–116` ≈ `draft-de-ai.md:125–129` ≈ `translate-to-angle.md:135–139`) |

### Pattern Observations

Single-task phase — the "2+ tasks" thresholds for customisation/context-removal/optional-step/handoff-format candidates cannot be met and none are raised. The one cross-cutting observation is the M1-class miss: an evaluator that verifies each acceptance element independently can pass a deliverable whose elements contradict each other.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `templates/evaluator/prompt-markdown-only.md` (Phase Q, or a small addition to the Qualitative-review checklist)
- **Change:** Add a **cross-element self-consistency check** to Phase Q: when a template both states a field/emission *prohibition* and prescribes an *artefact schema* (frontmatter, YAML block, file shape), read the two against each other and flag any field the prohibition forbids that the schema then requires (or vice-versa). This is the specific miss that let M1 through.
- **Evidence:** cg-5-1 — Phase Q verified line 38's emission location and the frontmatter example independently and passed both, but the two contradict each other (M1). The generator's own Acceptance Reasoning made the same independent-element pass.
- **Rationale:** Markdown-only deliverables have no runtime gate to catch internal contradictions; the evaluator's structured phases are the only backstop, and they currently verify elements in isolation.

**Recommendation 2** (priority: low)
- **Template:** `templates/generator/skill-implementation.md` (the "Large-Catalogue Single-Section Reads — Pre-Cite an Anchor" guidance), and, for future phases, the task-authoring prompt's runtime-read list
- **Change:** When a task authors a new generator-template registration, pre-cite the `rg -n` anchor for the two `composition-diagram.md` registration surfaces (`## Generator Templates` H3 block and the `## Template Reference` list) in the task prompt's runtime-read list.
- **Evidence:** `process-reflection-generator.md` — the untargeted Read of the 1260-line `composition-diagram.md` truncated and cost one discovery round; the task prompt named the file as a runtime-read source but did not pre-cite the anchor.
- **Rationale:** The template's own guidance already recommends anchor pre-citation for large-catalogue reads; applying it to the registration surfaces saves a discovery round at zero risk.

---

## Phase 5-Specific Analyses

### Appendix A — Derivative-Generation Structural Contracts

Independently re-verified against the deliverable and the live predecessor/corpus files — the evaluator's recorded passes were not trusted; every grep below was re-run for this review.

| # | Contract | Present? | Evidence — file + sentence | Verdict |
|---|----------|----------|----------------------------|---------|
| 1 | **Facet-map execution contract** — reads channel assignments from `angle.md`'s frozen `## Per-channel facet map`, never re-derives from corpus; angle immutable/read-only | Yes | `derivative-generation.md:26` "channel assignments come from `angle.md`'s `## Per-channel facet map`, and you do not re-derive them from the marketing corpus"; `:18` read-discipline "Execute against it; never edit it, never re-derive its assignments"; `:90` boundary. Runtime target confirmed: `translate-to-angle.md:97` "This map is set once, here, and is what Phase 5 derivative generation executes / against without re-deriving it" | **PASS** |
| 2 | **Three post classes + inferred-not-fielded** — drive-to-article/native-value/probe defined with correct behaviour; class inferred via `derivative-of` presence/absence; emission located at log-emit (Phase 6) | Yes | `derivative-generation.md:34–36` all three defined with correct `derivative-of` behaviour; `:38` quotes §5 verbatim and states "that emission is log-emit's job (Phase 6), downstream of this step." §5 source confirmed at `research-findings.md:37` | **PASS** (see M1 for an internal-consistency defect on the *field* placement, not the stance definitions) |
| 2b | **Set-shape / channel→post-class cardinality resolved** — two axes distinct; one post per live channel, each carrying channel facet + one post-class stance; assignment a per-piece judgement, not a fixed rule, not an N×3 cross-product | Yes | `derivative-generation.md:42` "two independent axes, not one. Do not cross them: this step does not produce three posts per channel"; `:44` "one derivative per live channel … one post-class stance you choose … a per-piece judgement you make, not a fixed rule this template hardcodes … Record the channel→post-class shape you chose per piece" | **PASS** |
| 3 | **Genuineness / no copy-paste reposts** — facet-differentiation discipline present as load-bearing prose reproduced from corpus | Yes | `derivative-generation.md:46–56` dedicated section; both quotes block-quoted and attributed; strip-to-the-difference test with worked failure. Verbatim confirmed: `repurposing-engine-v1.md:11` "a derivative is an opportunity to highlight a small, real part of the anchor, never a teaser or a paraphrase" and `:42` "not the same sentence reworded"; `pillar-cluster-architecture-v1.md:13` "A post that only shrinks the article to fit is a repost, not a derivative" | **PASS** |
| 4 | **Lighter de-AI pass derivation** — from `draft-de-ai.md`'s `inline highlight-and-ask` (real heading) + `de-ai-checklist.md`, with bias-to-hand-edit and delegated-fix re-inspection | Yes | `derivative-generation.md:60` names `draft-de-ai.md`'s D2 "Lighter — inline highlight-and-ask" and requires confirming the heading live; `:62` bias-to-hand-edit + "if you do delegate a fix, re-inspect it against the checklist afterward, the same discipline `draft-de-ai.md`'s D4 applies." Heading confirmed at `draft-de-ai.md:41`; D4 re-inspection at `draft-de-ai.md:54` | **PASS** |
| 5 | **Per-post-class de-AI weight recorded as an authored A3 decision** — framed as a design decision the agent tunes and records, not read from a source | Yes | `derivative-generation.md:64` "A3 — genuinely uncertain, authored here, not read from a source … This is a design decision you make and record per piece, not a value you look up," with reasoned defaults and "record the weight you actually used per class in your handoff." §5/§3 independently confirmed to carry no per-post-class de-AI material | **PASS** |
| 6 | **`./content/{piece}/derivatives/` layout convention** established alongside `angle.md`, `draft-v{n}.md`, `change-rationale-trail.md` | Yes | `derivative-generation.md:66–70` establishes `./content/{piece}/derivatives/{channel}.md`, one file per channel, with a worked frontmatter example; `:68` confirms no conflicting convention exists (collision check re-run: only `translate-to-angle.md` mentions `derivatives/`, as a forward pointer, with no file-shape) | **PASS** |
| 7 | **Runtime-reverification instruction present** (spec-assumption-verification level 2) | Yes | `derivative-generation.md:14` (quoted): *"Read every source below live, at the start of your session — not from any paraphrase carried over in this template, a dispatching task, or a prior turn's memory. The corpus and the predecessor artefacts are the ground truth; if any of them disagrees with what this template says about it, the live file wins and you note the drift in your handoff."* Reinforced per-section at `:26`, `:32`, `:54`, `:60` | **PASS** |
| 8 | **Catalogue registration landed (generator-template shape)** — `## Generator Templates` H3 subsection AND `## Template Reference` list line both present and in agreement | Yes | `rg -c '^### .generator/derivative-generation' composition-diagram.md` → `1` (H3 subsection at `:783`, under `## Generator Templates` @45); Template Reference list line at `:1155`, under `## Template Reference` @1140. Both name `generator/derivative-generation.md`, backtick-wrapped, and agree on shape/role | **PASS** |

All eight contracts PASS. Contract 2's stance definitions are correct; the M1 finding concerns an internal contradiction over the *field* placement (line 38 vs the frontmatter schema), which does not break the post-class definitions themselves but does need review-fix before cg-6-1 consumes the `derivative-of` contract.

### Appendix B — Spec-Level Acceptance Closure

**Acceptance criterion this phase is scoped to establish:** *"Derivatives are produced per channel across the three post classes through a lighter de-AI pass (A3)."*

- **Status: PARTIAL — mechanism established, real production is downstream.** Phase 5 establishes the *mechanism*: the `derivative-generation` template + its facet-map execution contract + its three-post-class model + its lighter de-AI pass, all structurally sound. It does not *produce a real derivative set* — that is a later real-content-run activity requiring a co-authored anchor that this praxis-expansion spec does not create. Stated precisely: the template that would produce per-channel, three-post-class, lighter-de-AI-passed derivatives now exists and is correct; running it against a real anchor is out of this spec's scope. (The M1 fix should land before that downstream run, since it touches the `derivative-of` recording the run depends on.)

**Assumption Validation Log:**

| Row | Assumption | Status | Assessment |
|-----|------------|--------|------------|
| A1 | Opt-in co-authoring/pause flag is inert by default | **Confirmed** (unchanged) | Closed at cg-1-review; not borne on by Phase 5 |
| A2 | Marketing cycle briefing is the authoritative seam reconciliation | **Confirmed** (unchanged) | Closed at cg-2-review; not borne on by Phase 5 |
| A3 | Facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop | **Pending — keep Pending** | This is the row Phase 5 bears on, and it is **behavioural**: it can only be evidenced by a real derivative set produced through the lighter pass and judged not to re-enter slop. Authoring the template produces no such evidence. The *mechanism* is in place (the template exists, is structurally sound, carries the genuineness discipline + lighter-pass + recorded-weight machinery), but terminal confirmation requires a real derivative set, which this spec does not produce (A5 is itself Pending). **Do NOT advance A3 to Confirmed on clean structural authoring** — that would confirm a behavioural claim on structural evidence. Correctly left Pending in `spec.md:47` and by cg-5-1's documentation |
| A4 | Content phase-review adapts cleanly from `phase-review.md` | **Confirmed** (unchanged) | Closed at cg-4-review; not borne on by Phase 5 |
| A5 | Human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator | **Pending — stays Pending** | Requires a real anchor co-authored end-to-end through the draft-de-AI loop; no real content piece exists in this praxis-expansion spec. Recorded here explicitly per the prompt |

**Cross-spec residue check.** No Phase-1 through Phase-4 concept was expected to be superseded by Phase 5 — the phases are additive (enablement → angle → draft loop → content review → derivatives), and cg-5-1 edited no prior-phase deliverable (confirmed: the only source edits are the new `derivative-generation.md` and the two additive `composition-diagram.md` registration lines; `git status`/session-014 confirm no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `review/content-phase-review.md`, the marketing corpus, or the spec). No residue to classify.

**Open coordination-note sweep.** `rg -n 'COORDINATION-NOTE \(open\)'` over the spec's progress and tasks trees returns only descriptive/template-guidance prose plus the single real note (session-002 line 83, the A1 reality-test), which was already flipped to `COORDINATION-NOTE (closed: cg-1-review)` at Phase 1 (confirmed by direct read of session-002:83). No live open notes exist in any Phase-5 surface (session-014, cg-5-1 handoffs). Nothing to route, close, or re-carry.

---

## Recommendation: REQUEST_CHANGES

The Phase 5 deliverable is structurally sound and every external, load-bearing contract holds under independent re-verification — the facet-map execution contract, the §5-traced three-post-class model, the verbatim genuineness discipline, the correctly-derived lighter de-AI pass, the authored-not-sourced A3 weight, the two-level runtime-reverification instruction, and the two-surface catalogue registration (Appendix A: 8/8 PASS). There are no Critical or High findings, and the markdown/YAML phase's absent runtime gate and deferred behavioural gate are correct by design, not findings.

REQUEST_CHANGES is warranted by the single Medium finding **M1**: an internal contradiction between line 38 (which forbids adding `post_class:`/`derivative-of:` fields to "anything you write here") and the prescribed `derivatives/{channel}.md` frontmatter schema (which adds exactly those two fields). It lands on the `derivative-of` inference contract that the downstream log-emit phase (cg-6-1) consumes, so it should be reconciled before Phase 6 builds on it — a one-sentence rescope of line 38 to the marketing-emission surface it means, keeping the frontmatter schema as-is. L1 (a handoff-narrative overclaim already dispositioned by the evaluator) requires no action. Route M1 to review-fix; on a clean re-review this phase is otherwise APPROVE-ready.

A3 stays **Pending** (behavioural, not evidenced by structural authoring); A5 stays **Pending**; A1/A2/A4 stay **Confirmed**.
