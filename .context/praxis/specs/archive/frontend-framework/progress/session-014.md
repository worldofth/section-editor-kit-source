## Session 14 - 2026-08-06T14:00:00Z DEVIATION SESSION

### Task: fr-6-1 - Author .frameworks/frontend/routes/design/SKILL.md — variant fan-out, agent-browser visual gate, pin to library; owns the pin schema

**Status**: passed
**Complexity**: 4hr -> actual: 4hr

### What was done

- Authored `.frameworks/frontend/routes/design/SKILL.md` — the third conversational route in the
  `frontend` tree and the framework's core loop. It walks a human through fanning out N raw-Tailwind-
  HTML variants for a page (at a chosen altitude — layout / section / element) into the Phase 2
  `playground/{target}/{page}/` render surface, running a model-judged `agent-browser` visual gate
  against the human-selected reference, and pinning the chosen variant to `library/{pin-id}/`. It
  mirrors the fr-5-1 `wireframe` sibling's house style, phase-gate rhythm, and four-element-contract
  discipline, and owns the pin schema — the third of the spec's four `cross-source-schema-parity`
  sources (pin template fr-1-3, this SKILL, the future `library` SKILL fr-7-1, and spec Data Models).
- Behaviourally validated the SKILL by running it as its own runtime in the main conversation thread
  across two scenarios, recorded verbatim in `generator/validation-evidence.md`: Scenario 1 (fresh
  page, full four-phase loop through a written pin) and Scenario 2 (the paired pre-init refusal).
  Scenario 1 included a **live `agent-browser` road-test** of the render → screenshot → pin loop
  against the real Phase 2 playground — `npm run design:dev` served three variants, each was
  navigated to directly and screenshotted, the reference variant was captured twice to confirm
  byte-identical determinism (md5 `5b5a29d8491e06ad7e5dc2facac245d9` both times), and one
  see→react→refine fix cycle was exercised end-to-end: variant-c's CTA read like a stretched text
  input against the human-selected reference, `w-fit` was added, and the re-screenshot confirmed the
  fix. Screenshots are retained under `handoffs/screenshots/` as cited evidence. Both scenarios
  reached **PASS** with no SKILL prose modifications required. All throwaway fixture state (target
  tree `…/targets/fr6-fixture/`, `playground/fr6-fixture/`, pin `fr6-page-layout-01`) was built and
  fully removed at scenario close; the playground nav was regenerated back to its pre-validation
  `1 target(s), 2 variant(s)` content.
- `git status` and `git diff --stat` confirm the actual file-level change surface: one deliverable
  (`.frameworks/frontend/routes/design/SKILL.md`, new/untracked), one evidence file
  (`generator/validation-evidence.md`, new/untracked), the generator/evaluator handoffs and process
  reflections (new/untracked), the `handoffs/screenshots/` directory (new/untracked, five PNGs), and
  task-folder bookkeeping (`handoffs/index.yaml`, modified). No `.ts`/`.tsx`/`.php` files, no changes
  to the Phase 1–5 deliverables or the Phase 2 playground infra (`vite.config.ts`, `playground.css`,
  `determinism.css`, `generate-playground-nav.mjs`), no writes into `.context/{brand,marketing,
  discovery}/` or brand `tokens.json`.
- The evaluator (markdown-only deliverable variant, task-specific composition) ran Phase S, Phase P,
  Phase Q, Phase Behavioural-S (load-bearing, re-verified quoted grounding excerpts and gate sentences
  against live sources), Phase Br (Browser-Road-Test Evidence Verification — independently reproduced
  the determinism md5, viewed the actual screenshot PNGs, and independently confirmed the pre/post-fix
  `variant-c` hashes differ), Phase Pin-Parity (load-bearing, weight 5 — the pin schema's five
  `meta.yaml` keys and four `rationale.md` sections all match the fr-1-3 templates and spec Data
  Models in name, order, and shape), Phase Po (narrower portability grep — zero project-identity-token
  hits, `playground`/`design:dev`/`agent-browser` correctly left unscrubbed as framework infra), and
  the Runtime-Re-verification-Embedding check (the two-level re-read discipline confirmed present in
  both Context Loading and Element 2). Zero findings across every phase. `verdict: pass`.

### Deviations from Plan

**Expected approach:**
The task-creation prompt sketched the session-skill four-phase archetype (the same rhythm as the
`sitemap` and `wireframe` siblings) but left several shape decisions to the generator's delegated
latitude: the specific phase decomposition for this route's genuinely different domain (variant
fan-out and visual gating rather than IA authoring or content/layout wireframing), the shape of the
four-element contract (the session-skill template's generic elements — re-entry / skip-log /
coverage-map / artefact-format — do not map cleanly because `design` has no question corpus or
coverage lenses), the `pin-id` naming scheme (unspecified), and whether the route self-commits its
pin artefact or defers to the human.

**Reality required:**
The generator resolved all four decisions at authoring time, each `pre_approved: true` (named as
delegated latitude in the task prompt) and `budget_counted: false` (a planner-sanctioned shape
decision, not a runtime scope expansion):

1. **Core-loop phase decomposition** — Phase 1 Page load and re-entry check (with altitude agreement);
   Phase 2 Variant fan-out into the playground (closing at the load-bearing human-selects-the-reference
   gate); Phase 3 Model-judged `agent-browser` visual gate; Phase 4 Pin to the library. Mirrors the
   fr-4-1/fr-5-1 four-phase rhythm for house-style consistency, with the human-selects-the-reference
   sequencing deliberately placed as the Phase 2/3 boundary — the discipline that keeps taste in the
   loop rather than letting the machine recommendation drive the visual gate.
2. **Four-element contract shape** — re-derived to Element 1 Re-entry Detection; Element 2 Wireframe +
   Sibling-Context Ingestion and Runtime Re-read; Element 3 Variant Fan-out and Visual-Gate Discipline;
   Element 4 Pin-Artefact Format. Preserves the four-independently-spot-checkable-elements discipline
   while carrying this route's real load-bearing concerns, following the fr-4-1/fr-5-1 precedent the
   template explicitly sanctions for domain-specific re-derivation.
3. **`pin-id` naming scheme** — `{page}-{altitude}-{nn}` (two-digit zero-padded ordinal per page-and-
   altitude, e.g. `home-layout-01`). Page-prefixed so a page's pins sort together in the library
   listing, altitude-tagged for at-a-glance reading, ordinal-suffixed so a fresh fan-out for an
   already-designed altitude does not collide. The authoritative re-entry match remains the `meta.yaml`
   `page` field, not the `pin-id` string itself.
4. **Self-commit vs defer** — resolved to **defer**: the route does not self-commit its variants or
   pin; it leaves the commit to the human present in the main-thread session. Follows the fr-4-1/fr-5-1
   precedent; the frontend spec is silent on route self-commit, and deferring keeps
   `agent-git-discipline` simple.

**Why the deviation:**
- The task prompt explicitly delegated these four shape decisions rather than prescribing them,
  because the design route's domain (variant fan-out + visual gate + pin, the framework's only route
  that legitimately drives playground and `agent-browser` infra) has no direct precedent in the
  session-skill template's generic four-element shape.
- Evidence that required this resolution: the sitemap/wireframe siblings' four-element contracts
  (question-corpus/coverage-lens-shaped) genuinely do not carry across to a route with no question
  corpus and no coverage lenses — attempting to force-fit them would have produced elements that don't
  describe the route's actual load-bearing concerns.

**What assumption was wrong:**
No assumption was wrong — this is a pre-approved planner divergence, not a runtime correction. The
plan correctly anticipated that the design route's phase/element/naming/commit shape could not be
fully specified ahead of authoring and delegated the decision to the generator within named guardrails
(house-style consistency with the two prior conversational routes).

**What this teaches us:**
- The four-element contract discipline generalizes across genuinely different route domains (IA
  authoring, content/layout wireframing, variant-fan-out design) as long as each re-derivation keeps
  the four-independently-spot-checkable-elements property, rather than trying to reuse the same four
  element names verbatim.
- Delegated-latitude decisions on a third sibling route consistently converge on the two prior
  siblings' precedent (four-phase rhythm, defer-to-human commit) even without an explicit instruction
  to do so — house-style consistency is emerging as a stable convention across the framework's
  conversational routes.

**Impact on remaining tasks:**
- fr-7-1 (the `library` SKILL) inherits the pin schema this task authored as canonical (byte-symmetric
  with the fr-1-3 templates and spec Data Models) and must mirror the same five `meta.yaml` keys and
  four `rationale.md` sections — the four-way `cross-source-schema-parity` audit is the Phase 7
  boundary, not this task's.
- No spec.md edit was needed for these four deviations; they are descriptive audit trail only
  (`budget_counted: false`).

### Disposition Shifts

**Reinforced patterns:**
- The four-phase gated-workshop archetype (page load/re-entry → primary authoring stage → refinement
  loop → closing artefact write) continues to hold across a third, domain-different conversational
  route without structural strain.
- `conversational-skill-validation-discipline` continues to produce PASS-with-zero-findings evaluator
  results when the generator runs genuine main-thread validation (including, this phase, a live
  browser leg) rather than a static prose audit.
- The defer-to-human commit discipline for framework-authored artefacts (variants, pins) is now
  consistent across all three conversational routes authored so far.

**Challenged patterns:**
- None. This phase's evaluator surfaced zero findings across every phase run, including the
  Behavioural-S1↔S5 fixture-inlining tension that surfaced a Low finding on the closest sibling task
  (fr-5-1) — this generator correctly inlined the throwaway fixture's quoted content before cleanup,
  closing that gap on the first attempt.

**New patterns emerged:**
- This is the first task in the spec where a route legitimately drives framework infrastructure
  (`playground/` via `design:dev`, `agent-browser`) as part of its own runtime, rather than treating
  all infra as something the route must never reference. The SKILL's Boundaries section states this
  positively (driving the infra is the route's job, not a boundary violation) rather than leaving it
  ambiguous against the project-identity-token portability sweep — the narrower Phase Po grep
  confirmed the framework-infra tokens are correctly exempt from the portability scrub while the
  project-identity tokens remain at zero hits.
- The Phase 3 visual gate is the first live exercise of a genuinely model-judged (not template-
  mechanical) decision loop in the spec — the see→react→refine cycle produced a real, verifiable fix
  (the `w-fit` CTA correction), independently corroborated by the evaluator via screenshot inspection
  and md5 hashing, not merely asserted in prose.

### Validations

- Type-check: not-applicable (no code deliverable)
- Lint: not-applicable
- Tests: not-applicable
- Build: not-applicable
- Browser: PASS (Phase Br — Browser-Road-Test Evidence Verification; road-test independently
  reproduced: determinism md5 matched, screenshots visually corroborated, pre/post-fix `variant-c`
  hashes independently confirmed to differ)
- Overall: PASS

### Assumption Log audit

Read `.context/praxis/specs/frontend-framework/spec.md`'s Assumption Validation Log (rows A1–A7,
confirmed present) in full before editing. Phase 6 is the first exercise of the visual gate and the
variant authoring, so this phase's evidence is genuinely new for four rows and produces the partial-
evidence third disposition (per `create-next-tasks`'s Step 3a #4) for three of them:

- **A1** (route decomposition) — substantial new data point, not a full close. Edited `Validated
  When`/`Validation Method`/`Outcome` to record the design route (the third of five route/init seams)
  exercised cleanly with no merge/split pressure. `Current Status` stays **Pending** — two seams
  (library, Phase 7; a real non-fixture dogfood run) remain unexercised.
- **A4** (model-judged visual diff suffices for v1) — first exercised this phase. The generator's
  `validation-evidence.md` proposed "Confirmed (partial — first exercise)"; I did **not** follow that
  proposed status. Running one page's visual gate on a throwaway fixture, with one fix cycle, is
  genuine but partial evidence — not enough to certify a full `Confirmed` per the partial-evidence
  third disposition. Edited `Validated When`/`Validation Method`/`Outcome` to record the grounded
  partial evidence (the live road-test, the determinism md5, the `w-fit` fix cycle) while leaving
  `Current Status` at **Pending**.
- **A6** (raw Tailwind ports near-mechanically under the two guardrails) — Phase 2 exercised only the
  render-surface half; Phase 6 is the first exercise of the authoring-under-guardrails half (every
  variant class a complete literal string; interactivity correctly flagged/not-assumed). The generator
  proposed "Pending (partial)", matching the correct disposition — edited the cells to record both
  halves' evidence while explicitly keeping the **port half open**: it is not exercised until a pin is
  actually ported to a theme (a downstream praxis spec), so `Current Status` stays **Pending**.
- **A7** (interactivity judged statically + flagged downstream) — first exercised this phase, but only
  for the *absence* case (`interactivity-flags: []` on a static pin with no interactive variant in the
  fixture scenario). Edited the cells to record this honestly-scoped partial evidence; `Current
  Status` stays **Pending** — the positive flagging case (a variant genuinely requiring a flag) is
  still unexercised.
- **A2, A3, A5** — reviewed, left as-is. A2 (derive-not-consume messaging): no new evidence this
  phase — the design route consumes the wireframe's already-derived content rather than re-deriving
  messaging. A3 (nav index dual-purpose): already Confirmed at Phase 2; this phase re-uses the same
  determinism mechanism as a consistency data point but proposes no status change. A5 (templates are
  design-artefact-shaped): already Confirmed at Phase 1; no new evidence.

Ran the mandatory `git diff -- .context/praxis/specs/frontend-framework/spec.md` verification after
editing; the diff shows exactly the four intended row edits (A1, A4, A6, A7) and nothing else.

**AVL-write ownership**: this documentation step owns the *initial* partial-evidence write of the
A1/A4/A6/A7 transitions for Phase 6. The downstream fr-6-review documentation step audits and confirms
this write landed; it does not duplicate it.

### Diagram evaluation

`fr-6-1`'s `diagrams` array names `architecture/frontend-framework-flow.md` — the framework's
prescriptive whole-flow diagram. Read it in full and compared the authored `design` route (the
phase decomposition, the human-selects-the-reference gate, the pin schema) against what the diagram
depicts:

- The diagram's `DES["design route: section / element variant fan-out"] --> VARS` node sequence
  (fan-out into the playground) matches the authored SKILL's Phase 2.
- `VARS --> REC["machine recommendation: which one, and why"]` matches the SKILL's advisory-only
  machine recommendation in Phase 2.
- `REC --> AB{{"agent-browser visual gate: screenshot then compare then list diffs then fix"}}` matches
  the authored Phase 3 see→react→refine loop exactly (viewport → direct-URL → screenshot → compare →
  fix).
- `AB --> HUM[/"human curates and commits the pin"/]` matches the resolved self-commit-vs-defer
  deviation: the route defers the git commit to the human present in the session, consistent with the
  diagram's human-commit gate framing.
- `HUM --> PIN["pin: index.html + rationale.md + content.md + meta.yaml"]` matches the authored pin
  schema's four-file set exactly, byte-symmetric with the fr-1-3 templates and spec Data Models.

No material divergence found — the design loop and pin schema as authored match the diagram exactly
at its architecture-level altitude. Per the project-plan's diagram-impact clause, the diagram's
`update-status` transition to `implemented` happens at the Phase 7 close, not per-task mid-build; since
this task did not change the diagram materially, no edit was made and the diagram's `status:
prescriptive` is left as-is for the Phase 7 closer.

### Lessons Applied

`conversational-skill-validation-discipline` — the entire Job 2 validation ran in the main
conversation thread with the generator as the SKILL's runtime, including the live `agent-browser` leg
(real `set viewport` / `open` / `screenshot` / `close` commands, not a static-prose audit). Responses
recorded verbatim from the SKILL's own prose; quoted grounding excerpts re-verified against live
sources; the throwaway fixture's quoted `wireframes/fr6-page.md` content was inlined into the evidence
before cleanup, closing the Behavioural-S1↔S5 gap that surfaced as a Low finding on the fr-5-1 sibling.

`spec-assumption-verification` — the two-level runtime-re-read discipline is embedded: the generator
verified the seams (playground infra shape, pin templates, sibling paths) against live sources at
authoring time, AND the SKILL itself carries a runtime re-read / "live file wins" instruction in
Context Loading and Element 2 so the executing agent re-checks the live sibling artefacts, playground
infra, and pin templates rather than trusting a snapshot.

`cross-source-schema-parity` — Element 4's pin schema was authored byte-symmetric with
`pin-meta.yaml` + `pin-rationale.md` + spec Data Models at authoring time (parity table in the
generator's handoff), not deferred to the Phase 7 audit. The evaluator's independent Phase Pin-Parity
pass (weight 5) confirmed all five `meta.yaml` keys, all four `rationale.md` sections, and the four-
file set match with no dropped, renamed, added, or reordered element.

`agent-git-discipline` (universal, visibly present) — the generator ran `git status`/`git diff`-class
reads only; no `git add`/`git commit`. The SKILL itself also encodes defer-to-human commit discipline
for its own runtime. This documentation step likewise ran no state-changing git command.

`out-of-scope-validation` (universal, visibly present) — the fr-7-1 `library` SKILL mirroring
obligation (the four-way pin-schema parity audit) was correctly named as a coordination note for the
Phase 7 boundary rather than pulled into this task's scope; no template or Data Models edit was made
since no drift was found.

### Next action

- Next task per priority order: `fr-6-review` (Phase 6 review — design route), dependency `fr-6-1` now
  satisfied. Phase 6 (this task's only implementation task) is now complete; the phase review is the
  natural next step and the natural closer of the AVL's partial-evidence dispositions recorded above.
- No plan/spec review is needed beyond the AVL edits already made — the four resolved deviations are
  descriptive audit trail (`budget_counted: false`) and require no further spec.md changes.

---
