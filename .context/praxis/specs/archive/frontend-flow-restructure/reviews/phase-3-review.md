# Code Review: frontend-flow-restructure - Phase 3: Pin-Schema Graph Migration

## Summary

Phase 3 has a single implementation task (`ffr-3-1`): it migrated the pin schema from a flat,
self-contained four-file node into a **graph node**. Two new keys were added — `child-references`
(a list of `{ altitude, id, variant }` triples carrying the graph edges) and `render-link` (a scalar
path binding the pin's durable `.context/` half to its rendered `.astro` half across the two-tree
split) — growing the schema from six keys to **eight**. The `altitude` vocabulary was reconciled so
the `meta.yaml` scalar, the folder dimension, and the `pin-id` scheme all agree (folder vocabulary
wins: `page`/`section`/`element`, retiring the former `layout` value). Two pre-existing drifts were
closed: the design SKILL's "five keys" vs "six keys" contradiction (both now "eight keys") and the
stale "four sources"/"Phase 7" parity-count prose across the four framework files (now "six sources"
/ `frontend-flow-restructure` Phase 3). The whole change landed byte-symmetric across all six parity
sources plus the seventh anchor-describer file (`frontend-flow-restructure/spec.md` § Data Models),
which now carries the concrete field shapes as canonical.

This is the schema lock every downstream phase (wireframe P5, design P6, init P7, library P8) consumes,
so the six-source byte-symmetric parity audit is the load-bearing dimension of this review. I re-ran
that audit independently — per-key paired `rg -Fc` across all six sources, the underscored-variant
anti-grep, the inventory-independent distinct-key enumeration, the two drift-fix sweeps, and the
altitude/`layout` residue sweep — and did **not** trust the generator's or evaluator's counts. The
audit is **CLEAN** (see Appendix A). The two findings below are documentation/coordination-register
hygiene, not schema defects; the schema itself is sound and byte-symmetric.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/.../frontend-flow-restructure/spec.md` | +8/-8 (§ Data Models firmed up + A4 AVL row) | PASS |
| `.context/.../frontend-framework/spec.md` | +2/-4 (§ Data Models parity sentence, three-way anchor by role) | PASS |
| `.context/.../frontend-quality-floor-and-budgets/spec.md` | +1/-1 (§ Data Models parity sentence, three-way anchor by role) | PASS |
| `.frameworks/frontend/templates/pin-meta.yaml` | +42/-8 (eight-key schema, new keys, altitude reconciliation) | PASS |
| `.frameworks/frontend/templates/pin-rationale.md` | +15/-… (graph-node schema-anchor note) | PASS |
| `.frameworks/frontend/routes/design/SKILL.md` | +10/-… (Element 4, Phase 4 line, altitude enums) | PASS |
| `.frameworks/frontend/routes/library/SKILL.md` | +16/-… (Element 3, Context-Loading, state-summary) | PASS |
| Task bookkeeping (handoffs, indexes, session-011) | +… | PASS |

No `.ts`/`.tsx`/`.php`/playground file, no `composition-model.md`, no `init/SKILL.md` in the diff —
boundary integrity confirmed.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Markdown/YAML-only deliverable; `validations: []`; no TS surface touched |
| Lint | N/A | No lintable source touched |
| Tests | N/A | No test surface touched |
| Build | N/A | No build output touched |
| YAML parse (`pin-meta.yaml`) | PASS | 8 top-level keys in canonical order; `child-references` a list, `render-link` a scalar, `budget-profile` a map (independent `yaml.safe_load`) |
| Six-source parity audit | PASS | Independent `rg -Fc` re-run matched count-for-count; see Appendix A |

The task's `validations: []` is correct: `config/commands.json` exposes only TS/PHP/build checks,
none of which apply to praxis/framework markdown. The parity audit **is** the gate, and it is
realised in Appendix A.

## What's Good

- **The load-bearing dimension landed clean.** Byte-symmetric parity holds across all six sources for
  every key, the anchor asymmetry (`budget-profile` FW=0; new keys FW=0/QF=0) is correctly preserved
  for the new keys, and zero underscored variants leaked. This is the hardest thing the task had to do
  and it is genuinely correct, not merely asserted — my independent re-run reproduced it.
- **Schema coherence, not just presence.** The `{ altitude, id, variant }` triple expresses
  pages→sections→elements directionality with element pins carrying `child-references: []` and
  referencing nothing below; `render-link` genuinely binds the two-tree halves; the altitude
  reconciliation resolves the folder / scalar / `pin-id` tension identically in every source, and the
  `{page}-page-01` "two reading `page`" collision is explicitly acknowledged as coherent. An
  incoherent-but-symmetric schema would have passed a naive grep; this one is coherent.
- **The seventh anchor is locked, not deferred.** `frontend-flow-restructure/spec.md` § Data Models
  now carries the concrete `child-references` list-of-triples and `render-link` scalar shapes, the
  altitude decision, the eight-key ordered list, and the three-way anchor split — exactly the Phase-2
  deferral being paid down.
- **Both lessons genuinely applied** (not merely cited) — the reconcile OUTPUT is present and
  independently reproducible; the parity self-check is single-line-pinned for `rg -F` replay. See
  Section 2.
- **Honest AVL disposition.** A4 was left `Pending` with grounded partial evidence rather than
  overclaimed to `Confirmed` on the generator's own self-check — the correct third disposition,
  leaving the closure to this independent audit.

---

## Section 1: Code Findings

The schema deliverable is clean. The findings below are in the coordination-note register (the
spec's cross-phase drift-tracking surface), not in the schema.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — The standing `init/SKILL.md` coordination note was mis-described and mis-tagged during the
ffr-3-1 carry-forward, corrupting the register's forward accuracy.**

The standing open note originates at `ffr-1-1` (session-001 line 84) and concerns the **DRIFT-GUARD
playground-infra mirrors** in `.frameworks/frontend/routes/init/SKILL.md` — Files 1–5
(`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`, the
placeholder variant), which the Astro migration changed but whose inline mirrors were deliberately
left stale for Phase 7 / `ffr-7-1` to reconcile. `ffr-2-review` re-carried it accurately (session-010
line 43: "the init route must scaffold the altitude structure and Astro playground project").

At `ffr-3-1` the note was re-written (session-011 line 96 and `documentation-result-1.md` line 88) as:

> `COORDINATION-NOTE (open): [ffr-6-1] .frameworks/frontend/routes/init/SKILL.md (Phase 7 / ffr-7-1) — "Phase 7" audit reference and stale "four sources" parity count; scope boundary defers route behaviour work to Phase 6/8; correctly carried forward and not closed by ffr-3-1.`

Two defects: (a) the origin is tagged `[ffr-6-1]`, a Phase-6 task that has not run yet and cannot be
the note's origin; (b) the described content — an `init/SKILL.md` "'Phase 7' audit reference and
stale 'four sources' parity count" — **does not exist in `init/SKILL.md`**. Independent grep of
`init/SKILL.md` for `four source|Phase 7|schema|parity|budget-profile|altitude|byte-symmetric` returns
zero hits; the route embeds the playground *infra* mirrors, not the pin schema. The "Phase 7"/"four
sources" language belongs to the *separate* new governing-spec note (see M2/note 3) and appears to
have cross-contaminated the standing note's description.

**Failure scenario:** Phase 7 / `ffr-7-1` runs its open-coordination-note sweep, reads this note, and
looks for "Phase 7 audit reference and stale four sources parity count" prose in `init/SKILL.md` —
finds nothing — while the real deferred work (updating the Files 1–5 infra mirrors to the Astro
shape) is obscured behind the wrong description. **Non-blocking**: the note still points at the right
file and owner, `ffr-7-1`'s own task brief is accurate, and the accurate original survives in
session-001/003. But the register is a deliberate cross-phase integrity mechanism, and a mutated
carry-forward is exactly the drift it exists to prevent. **Fix:** restore the standing note's
description to the DRIFT-GUARD infra-mirror content and correct the origin tag (e.g.
`[ffr-1-1, re-carried]`). This is a one-line edit to session-011 and can be folded into the
ffr-3-review documentation step.

### Low (L)

**L1 — The new governing-spec residual-prose note (note 3) names only `frontend-framework/spec.md`;
`frontend-quality-floor-and-budgets/spec.md` carries the same stale "four source" prose outside
§ Data Models and should be named in the Phase-9 register entry.**

Note 3 (session-011 line 100) correctly defers the residual "four sources"/"Phase 7" narrative in
`frontend-framework/spec.md` (real: lines 206, 265–266, 301, outside § Data Models) to Phase 9
`ffr-9-2`. But independent grep shows `frontend-quality-floor-and-budgets/spec.md` also still carries
"four-source"/"four source" parity language at lines 20, 42, 63, 72, 117, 121, 126 — all outside its
§ Data Models block (105–115), all legitimately outside `ffr-3-1`'s edit boundary. `ffr-9-2`'s scope
("reconcile acceptance across both specs") would likely catch these, so the risk is low, but the
register entry should name **both** governing specs so the QF residuals cannot slip. **Fix:** broaden
note 3 to name both specs. Non-blocking, deferred to Phase 9.

### Process Observations

#### Common Friction Points

Only one task in the phase, so "common" reduces to per-step friction:

- **Evaluator anchor-check grep pattern was a phantom.** The evaluator prompt's suggested Phase-P
  anchor-split check (`rg -n 'anchored|any drift is a finding'`) returned a false zero in all six
  sources because the sources phrase it "anchor **to**" and "any drift **across the six sources** is a
  finding". The evaluator recovered with a broader case-insensitive re-grep and correctly logged it as
  a prompt-pattern nit, not a generator defect (evaluator process reflection; evaluator-result Phase-P
  note). Feeds Section 3.
- **Deviation-count / edit-surface ambiguity at documentation time.** The documentation reflection
  reports friction distinguishing "2 vs 3 deviations" and parsing whether the pre-approved spec.md
  divergence meant "edited at all" vs "§ Data Models only". Feeds Section 3.

#### Effective Patterns

- **Canonical-first + six-source-mirror-in-lockstep.** Authoring the shapes in the anchor spec first,
  then mirroring byte-identically in one change, produced a clean parity result on the first pass
  (generator: all Edits landed first-attempt; evaluator + this review reproduced counts exactly).
- **Generator self-check → evaluator independent re-run → reviewer independent re-run** three-layer
  parity verification gave high confidence; all three layers agree count-for-count.
- **Single-line-pinned parity/anchor sentences** made the `rg -F` replay trivial at every layer.

#### Prompt Improvement Recommendations

- Correct the evaluator template's anchor-check grep pattern (see Section 3, Recommendation 1).
- Add a coordination-note carry-forward integrity check to the documentation template so a re-carried
  note's description and origin tag are verified against the origin session, not paraphrased fresh
  (this would have caught M1). See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ffr-3-1` prescribed two lessons: `cross-source-schema-parity` (weight 5) and
`enumerate-then-reconcile-for-completeness-contracts` (weight 3).

- **`cross-source-schema-parity` (weight 5) — genuinely applied, effective.**
  - *Prescribed:* hold the schema byte-symmetric across all sources; hyphenation discipline; prose
    renamed-identifier sweep; single-line-pin the audit sentences.
  - *Self-reported* (session-011 Lessons Applied): canonical-first authoring; per-key paired-`rg -Fc`
    self-check; hyphenation held with the note extended to the new keys + triple sub-fields; prose
    sweep (`four sources`→`six sources`, `Phase 7`→`Phase 3`, `layout`→`page`); single-line pins.
  - *Code evidence:* CONFIRMED. My independent per-key `rg -Fc` matched the reported counts exactly;
    underscored-variant anti-grep returned zero; both drift-fix sweeps returned the expected results;
    the anchor-split sentence resolves in all six sources plus the seventh anchor; the hyphenation note
    in `library/SKILL.md` Element 3 now enumerates `child-references`/`render-link` and the triple
    sub-fields. The lesson demonstrably prevented the most likely silent break (a hyphen/underscore
    slip in one source).
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3) — genuinely applied, effective.**
  - *Prescribed:* certify completeness by an inventory-independent enumeration, not from the author's
    own row set; carry the reconcile OUTPUT in the handoff.
  - *Self-reported:* ran the distinct-hyphenated-key enumeration over the three YAML-key sources and
    reconciled each of 17 forms to exactly one disposition.
  - *Code evidence:* CONFIRMED. I reproduced the enumeration (`rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:'`
    over PM+DS+LS, sorted-unique): 17 distinct forms, exact form-for-form match with the generator's
    disposition table. The reconcile OUTPUT (not just a claim the sweep ran) is present in the
    generator handoff and reproducible. No form is unaccounted-for.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced no pattern not already captured. M1 (coordination
  -note carry-forward drift) is a documentation-template process gap, not a reusable engineering
  lesson — it is better addressed as a template check (Section 3) than a lesson.
- **No weight adjustments.** Both lessons applied cleanly at their current weights on a single task;
  one clean application is insufficient evidence to move a weight. `cross-source-schema-parity` at
  weight 5 continues to earn its rank (it carried the spec's most schema-sensitive change without a
  parity break).
- **No deprecations or merges.** Both lessons are actively load-bearing.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ffr-3-1` (`task-creation-result.md`):

- **Prompt effectiveness:** High. The generator produced exactly what the task-creation reasoning
  intended — a byte-symmetric six-source migration with the new keys' shapes chosen by the generator
  (deliberately not pre-frozen), the three-way anchor split held, and both drift fixes folded in. The
  generator process reflection reports all Edits landing first-attempt and the self-check running
  verbatim from the prompt with no adaptation.
- **Prompt issues:** Two minor friction points traceable to prompts, both non-blocking: (a) the
  evaluator's suggested anchor-check grep pattern was a phantom (recovered); (b) the documentation
  prompt's deviation grouping and spec.md edit-surface phrasing needed a re-read (documentation
  reflection). Neither caused a wrong output.
- **Template catalogue usage:** The COMBINE of `generator/cross-source-schema-parity-briefing.md` +
  `generator/cross-source-parity-table.md`, folded into `generator/prompt.md` with an empty `context[]`
  + runtime-read list (house convention, live-drift), matched the task shape precisely. The evaluator's
  `prompt-markdown-only.md` + Phase E (Completeness-Contract Enumeration) + Phase Po (portability, two
  portable templates) was the right selection; `documentation/deviation.md` correctly captured the
  pre-approved planner divergences.
- **Validations accuracy:** `validations: []` is correct for a markdown/YAML deliverable; the parity
  audit is the real gate and the evaluator ran it (Phase P/E). The evaluator caught what it should;
  the only gap was the phantom grep pattern, which it self-corrected.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-3-1 | `templates/base/standard-pipeline.yaml` | 7 (COMBINE of two parity templates; empty-context/runtime-read house convention; three-way anchor framing; two folded drift fixes; evaluator Phase E + Po scoping; deviation.md documentation variant; opus/sonnet/haiku model split) | None structural — all steps produced the expected handoff shapes; the customisations were planned adaptations, not fit failures |

### Pattern Observations

Single-task phase; the 2+-task thresholds do not trigger. Recorded for cross-phase retrospective:

- **Customisation candidates:** none (single task).
- **Context removal candidates:** none — the empty-`context[]`/runtime-read convention is deliberate
  and worked; nothing to remove.
- **Optional step candidates:** none — Phase C and Phase A were correctly skipped (neither
  `spec-assumption-verification` nor `acceptance-criteria` prescribed) and this was recorded, not a
  silent skip.
- **Handoff format candidates:** the generator and evaluator handoffs were clean and downstream-parseable;
  the one soft spot is the documentation handoff's coordination-note carry-forward (M1).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and any six-source
  parity briefing that seeds the Phase-P anchor-check) § the Phase-P pattern-parity grep block.
- **Change**: Replace the suggested anchor-split literal `rg -n 'anchored|any drift is a finding'`
  with a pattern matching the sources' actual phrasing — e.g. `rg -ni 'anchor to|any drift across the
  six sources is a finding'` or the looser `rg -ni 'anchor|drift'` — so the check does not return a
  phantom zero that the qualitative re-read must then dismiss.
- **Evidence**: `ffr-3-1` evaluator process reflection and evaluator-result Phase-P note both report
  the pattern returning zero in all six sources despite the statement being correctly present.
- **Rationale**: A grep pattern that cannot match the canonical phrasing wastes a re-run and risks a
  reviewer mis-reading the false zero as a real parity gap on a future six-source audit.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § the Coordination-Note
  Carry-Forward Register step (Step 3b).
- **Change**: Add an instruction that a *re-carried* (option-c) coordination note must reproduce the
  origin session's description and origin tag **verbatim** (or, if condensed, be verified against the
  origin session before writing), rather than paraphrased fresh — and add a mechanical check that the
  note's named file actually contains the described drift (`rg` the surface for the described tokens).
- **Evidence**: `ffr-3-1` re-wrote the standing `init/SKILL.md` note with a wrong origin tag
  (`[ffr-6-1]`) and a description (`"Phase 7" audit reference and stale "four sources" parity count`)
  that does not exist in `init/SKILL.md` — see M1. The documentation reflection independently asked for
  exactly such a greppable coordination-note check.
- **Rationale**: The register's whole value is forward-accurate cross-phase carry-forward; a
  paraphrase-on-carry step silently corrupts it, misdirecting the owning phase.

---

## Phase 3-Specific Analyses

### Appendix A — Six-Source Byte-Symmetric Parity Audit

Sources: **FW** = `frontend-framework/spec.md`, **QF** = `frontend-quality-floor-and-budgets/spec.md`,
**PM** = `templates/pin-meta.yaml`, **PR** = `templates/pin-rationale.md`, **DS** = `design/SKILL.md`,
**LS** = `library/SKILL.md`. Matrix built from my **independent** `rg -Fc` re-run (not the handoff's).
`✓` = present as expected; `n-a` = legitimately absent per the anchor asymmetry. Cells show observed
line-hit counts.

| key | anchor | FW | QF | PM | PR | DS | LS | verdict |
|---|---|---|---|---|---|---|---|---|
| `page` | FW | ✓23 | ✓4 | ✓8 | ✓2 | ✓39 | ✓26 | symmetric ✓ |
| `altitude` | FW | ✓9 | ✓4 | ✓7 | ✓1 | ✓14 | ✓9 | symmetric ✓ |
| `variant-basis` | FW | ✓1 | ✓2 | ✓1 | ✓2 | ✓4 | ✓3 | symmetric ✓ |
| `interactivity-flags` | FW | ✓4 | ✓1 | ✓1 | ✓2 | ✓4 | ✓2 | symmetric ✓ |
| `provenance` | FW | ✓1 | ✓2 | ✓1 | ✓2 | ✓3 | ✓2 | symmetric ✓ |
| `budget-profile` | QF | n-a0 | ✓7 | ✓2 | ✓4 | ✓9 | ✓3 | FW=0 asymmetry preserved ✓ |
| `child-references` | **FFR** | n-a0 | n-a0 | ✓3 | ✓2 | ✓3 | ✓3 | new key; FW=0 & QF=0 mirror asymmetry ✓ |
| `render-link` | **FFR** | n-a0 | n-a0 | ✓2 | ✓2 | ✓3 | ✓3 | new key; FW=0 & QF=0 mirror asymmetry ✓ |
| `color-strategy` | QF (sub) | 0 | ✓4 | ✓1 | 0 | ✓2 | ✓2 | budget sub-key ✓ |
| `typographic-expression` | QF (sub) | 0 | ✓3 | ✓1 | 0 | ✓2 | ✓2 | budget sub-key ✓ |
| `depth-materiality` | QF (sub) | 0 | ✓3 | ✓1 | 0 | ✓2 | ✓2 | budget sub-key ✓ |
| `motion` | QF (sub) | 0 | ✓22 | ✓1 | 0 | ✓9 | ✓2 | common-prose axis; presence-parity ✓ |
| `delight` | QF (sub) | 0 | ✓9 | ✓1 | 0 | ✓3 | ✓2 | common-prose axis; presence-parity ✓ |

My counts match the generator's Acceptance-Reasoning table and the evaluator's Phase-P re-run exactly,
count-for-count.

**Byte-symmetric verdict: CLEAN.**

- **All eight schema keys resolve where expected.** The original five present in all six sources;
  `budget-profile` present in five with FW=0 (the established, legitimate anchor asymmetry); the two
  new keys present in the four framework sources (both templates, both SKILLs) and absent (FW=0/QF=0)
  from the two governing specs' literal-token grep — mirroring the `budget-profile` asymmetry exactly,
  because the new keys anchor to `frontend-flow-restructure`, not to either governing spec, which name
  them by role. No key is present in some sources and absent from another where symmetry is required.
- **Hyphenation discipline held.** `rg -F "child_references"` and `rg -F "render_link"` across all six
  sources plus the anchor return zero (exit 1). No underscored variant leaked.
- **Drift fix 1 (five-vs-six → eight) CLOSED.** `design/SKILL.md` lines 113 and 156 now both read
  "eight keys" with the full eight-key list; `library/SKILL.md` reads "eight-key"/"eight keys". No
  surviving "five keys"/"six keys" miscount.
- **Drift fix 2 (four sources / Phase 7) CLOSED within scope.** `rg -n 'four source|four-source|four-way|Phase 7'`
  across the four framework files (PM, PR, DS, LS) returns zero hits; the count reads "six sources" and
  the audit reference names `frontend-flow-restructure` Phase 3 (`ffr-3-review`). Residual "four
  source"/"Phase 7" prose survives only **outside** § Data Models in the two governing specs (FW lines
  206/265–266/301; QF lines 20/42/63/72/117/121/126) — outside `ffr-3-1`'s edit boundary and correctly
  deferred to Phase 9 (see L1; note 3 should name both specs).
- **Three-way anchor split correctly stated.** All six sources plus the seventh anchor name: original
  five → `frontend-framework` Data Models; `budget-profile` → `frontend-quality-floor-and-budgets`
  Data Models; `child-references`/`render-link` → `frontend-flow-restructure` Data Models. The two
  governing specs name the new keys by role (asymmetry preserved); the four framework sources carry the
  literal tokens.
- **Anchor locked, not deferred.** `frontend-flow-restructure/spec.md` § Data Models (heading 102,
  ends at 112) now carries the concrete `child-references` list-of-triples shape, the `render-link`
  scalar shape, the altitude reconciliation decision, and the eight-key ordered list. The Phase-2
  deferral is paid down. Both governing-spec hunks stayed inside § Data Models (FW hunk at 239, within
  228–249; QF hunk at 111, within 105–115).
- **Completeness enumeration reconciled cleanly.** Independent `rg -oI '[a-z][a-z-]*-[a-z][a-z-]*:'`
  over PM+DS+LS yields 17 distinct hyphenated forms, an exact form-for-form match with the generator's
  disposition table. `child-references:` and `render-link:` are the two new schema keys; every other
  form maps to a known disposition (budget sub-key, `variant-basis` enum, SKILL frontmatter, prose).
  No form is unaccounted-for.
- **Schema coherence (beyond presence).** The reference triple expresses `{ altitude, id, variant }`
  with pages→sections→elements directionality (element pins carry `child-references: []`, reference
  nothing below); `render-link` binds the durable `.context/` half to the rendered `.astro` half; the
  altitude reconciliation resolves the folder/scalar/`pin-id` tension identically in every source
  (folder vocabulary wins; `layout` retired; `{page}-page-01` collision explicitly acknowledged as
  coherent). `pin-meta.yaml` parses as valid YAML with eight keys in canonical order, `child-references`
  a list, `render-link` a scalar, `budget-profile` a map. The retained keys are unchanged. The `layout`
  residue sweep across PM/PR/DS/LS returns only the two deliberate "retiring the former `layout` value"
  reconciliation notes — no stray enum token survives.
- **Boundary integrity.** `composition-model.md` and `init/SKILL.md` are absent from the diff
  (confirmed untouched); the migration did not leak into either. Independent grep confirms
  `init/SKILL.md` embeds no pin-schema prose at all.

**Open coordination-note sweep (base-template item 9):** three open notes carried into this phase, all
dispositioned:
1. Standing `init/SKILL.md` DRIFT-GUARD infra-mirror note (Phase 7 / `ffr-7-1`) — **re-carried
   explicitly (option c)**; Phase 7 still owns it. Its ffr-3-1 carry-forward description/tag is
   corrupted → routed as finding **M1** (option b) for a one-line correction.
2. New `index.html` vs `.astro` rendered-half naming note (`ffr-3-1`) — **re-carried (option c)**; the
   four-file pin descriptions still name `index.html` while `render-link` points at `.astro`. This is
   byte-symmetric across all six sources (not a parity break) and genuinely belongs to the Phase 6
   design-route rework. Legitimately deferred.
3. New governing-spec residual-prose note (`ffr-3-1`) — **re-carried (option c)** to Phase 9 `ffr-9-2`;
   accurate for FW but should also name QF → routed as finding **L1**.

**AVL A4 closure:** A4 ("a graph pin schema fits the existing `meta.yaml`+folder shape without breaking
the byte-symmetric parity audit") was left `Pending` by `ffr-3-1` with grounded partial evidence — the
correct disposition. This independent audit is **CLEAN**, so **A4 closes to `Confirmed`**. Residual
risk routed to findings: the register-hygiene corrections (M1, L1) and the two legitimately-deferred
notes (index.html→.astro at Phase 6; governing-spec residual prose at Phase 9). None of these touch the
schema; the byte-symmetric contract every downstream phase consumes is sound.

**Appendix A verdict: CLEAN.**

---

## Recommendation: APPROVE

The load-bearing dimension of this phase — six-source byte-symmetric parity of the migrated graph
schema — is **CLEAN** under an independent re-audit: every key resolves where expected, the anchor
asymmetry is correctly preserved for the new keys, zero underscored variants leaked, both drift fixes
closed within scope, the three-way anchor split is correctly stated everywhere, the seventh anchor is
locked (not deferred), the completeness enumeration reconciles with no unaccounted key, and the schema
is coherent (it actually expresses the graph model, not merely a symmetric shape). `pin-meta.yaml`
parses with eight keys in canonical order. Boundary integrity holds (`composition-model.md` and
`init/SKILL.md` untouched). Both prescribed lessons were genuinely applied and independently verified.

The two findings (M1, L1) are coordination-note **register hygiene**, not schema defects: a
mis-described/mis-tagged standing note whose real content is preserved elsewhere and whose owner
(Phase 7) has an accurate task brief, and a residual-prose note that should name both governing specs
instead of one. Neither blocks the schema lock, and both are one-line markdown edits that can be folded
into the ffr-3-review documentation step (M1) or the Phase-9 reconciliation (L1). The two remaining open
notes are legitimately deferred to Phases 6 and 9.

Per Appendix A's CLEAN verdict, **AVL A4 closes to `Confirmed`**. This closes Decision 1 of the
human-decision step. APPROVE — the schema is sound and ready for every downstream phase to consume;
address M1/L1 as non-blocking register corrections.
