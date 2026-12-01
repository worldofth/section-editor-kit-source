## Session 16 - 2026-08-06T13:58:57Z DEVIATION SESSION

### Task: fr-7-1 - Author .frameworks/frontend/routes/library/SKILL.md — suggestion-driven browse/reuse of pins (brownfield path)

**Status**: passed
**Complexity**: 2hr -> actual: in line with estimate (two evaluator iterations, both targeted prose fixes, no structural rework)

### What was done

Authored `.frameworks/frontend/routes/library/SKILL.md` — the fifth and final route SKILL of the `frontend` framework, and the fourth and last source in the pin-schema `cross-source-schema-parity` contract. `library` is a lightweight, suggestion-driven browse/reuse surface for the brownfield "assemble-from-existing" path, structurally modelled on the `brand` framework's top-level orchestrator (`.frameworks/brand/routes/brand/SKILL.md`) rather than on the phase-gated `session-skill.md` workshop archetype its four siblings (`init`, `sitemap`, `wireframe`, `design`) use.

Ground truth per `git status --porcelain` / `git diff --stat` (this task's `validations` array is `[]` — no code build, so acceptance rests on the structural/portability/parity checks the evaluator ran, not on typecheck/lint/test/build): the only content deliverable is the new, untracked `.frameworks/frontend/routes/library/SKILL.md` (151 lines); task-folder bookkeeping (`tasks/fr-7-1/handoffs/*.md`, `handoffs/index.yaml`) is the only other change from the generator/evaluator loop. This documentation step additionally touched two tracked files directly (see Diagram Evaluation and Assumption Validation Log Audit below): `.context/praxis/diagrams/architecture/frontend-framework-flow.md` (17 lines changed — a dotted-edge redirect plus changelog/prose update) and `.context/praxis/specs/frontend-framework/spec.md` (the A1 row, 1 line).

The route resolves `{target}` (required) and an optional `{page}` argument, mirrors `init`'s `{subject}` resolution, hard-refuses (pointing to `/frontend init {target}`) only when the target's state tree itself is absent — an initialised-but-empty `library/` is a valid soft "no pins yet" invocation, not a refusal. It globs every pin's `meta.yaml` (never deep-reading `index.html`/`rationale.md`/`content.md` for the whole library at startup), groups pins by the `meta.yaml` `page` field (never the `pin-id` string, mirroring `design`'s own re-entry discipline), and reads exactly one pin's `rationale.md` "Why this one won" section as a bounded content-surface excerpt. It presents a state summary, that excerpt, and a single suggested reuse action in one response — no acknowledge-gate, no numbered phases — and dispatches to `/frontend design {target} {page}` on explicit user acceptance, honouring the recommend-don't-auto-dispatch discipline and its friction-anti-pattern mirror. The route's overall write scope resolved to zero, mirroring the `brand` orchestrator's own precedent: it reads the library and (optionally) the sitemap, computes a suggestion, and dispatches via the slash-command surface, producing no artefact of its own and never touching a pin's own four files.

Two evaluator iterations ran. Iteration 1 (`evaluator-result-1.md`) certified Phase S (structural), Phase P (archetype pattern-parity against the `brand` orchestrator), Phase Pin-Parity (the load-bearing four-way `cross-source-schema-parity` schema audit — all ten rows clean, independently re-grepped against the live file rather than trusted from the generator's self-report), and the runtime-re-read embedding check, but returned `verdict: iterate` on two findings: (1) a `playground` token at line 16 inside a negation sentence, which the task's Phase Po portability rule gives no infra carve-out (unlike `design`, which earns one via a positive Boundaries statement); (2) an unhedged cross-route overclaim at Suggestion Flow priority step 1 (line 70) and Element 2 (line 105) asserting dispatching to `/frontend design {target} {page}` "lands on `design`'s own 'refine an existing pin' re-entry outcome" — but `design`'s live Element 1 explicitly offers three routing outcomes and waits for the user's choice with no auto-dispatch, so the phrasing risked reading as licence to skip that menu. Iteration 2 (`generator-result-2.md`) fixed both as targeted prose edits (rephrasing "playground" to "a live design session"; rewording both re-entry passages to name "refine an existing pin" as one of three menu options, not an automatic landing point) with no structural rework — every other passage carried forward byte-identical. Iteration 2's evaluator (`evaluator-result-2.md`) independently re-ran every grep from iteration 1 (not trusting the "unchanged" claim), re-confirmed both findings resolved by direct re-grep and direct re-read, re-ran the full Phase Pin-Parity ten-row table (all clean, byte-identical to iteration 1), and returned `verdict: pass`.

### Deviations from Plan

**Expected approach:**
The task prompt named the `brand` orchestrator as the structural archetype for `library` but left several concrete shapes open as delegated latitude for the generator to resolve at authoring time: the suggestion-priority logic (the orchestrator's own priority walks a 24-framework registry with no pin-domain analogue), the element-contract shape (the orchestrator's registry-walk-specific elements do not map onto the pin-library domain), the pin-grouping approach (the `routes.md` catalogue entry does not specify a key), and the route's overall write scope (`routes.md` only bans writing a pin's own files, leaving open whether the route could write something else, e.g. a browse-history log).

**Reality required:**
The generator resolved all four at authoring time, each recorded as `pre_approved: true`, `budget_counted: false` per the fr-4-1/fr-5-1/fr-6-1 precedent for planner-delegated latitude resolutions (descriptive audit trail, not a runtime divergence from an instruction):

1. **Suggestion-surface shape** resolved to a four-step deterministic priority: (1) `{page}` supplied and carries a pin -> suggest reusing/refining that page's most-relevant pin; (2) `{page}` supplied but carries no pin, while other pages do -> suggest composing `{page}` from the single most-relevant pin found elsewhere, naming its `pin-id` and `index.html` path explicitly as a manual starting reference (since `design`'s re-entry match is page-keyed and won't recognise a cross-page pin automatically); (3) `{page}` not supplied -> suggest the single most-recently-modified pin across the whole library; (4) zero pins anywhere -> the empty-library soft message, no suggestion computed.
2. **Element-contract shape** resolved to three elements (not the orchestrator's three or `design`'s four, per the task prompt's explicit instruction not to copy the orchestrator's registry-walk-specific elements verbatim): Element 1 — Pin-Library Ingestion and Runtime Re-read; Element 2 — Suggestion / Reuse-Dispatch Discipline; Element 3 — Pin-Schema Read Contract.
3. **Pin-grouping approach** resolved to key on `meta.yaml`'s `page` field, never the `pin-id` string, mirroring `design`'s own Element 1 re-entry probe verbatim (confirmed by reading `design`'s live Element 1 at authoring time).
4. **Write-scope** resolved to zero, matching the `brand` orchestrator's precedent — the route has no state of its own to persist between invocations; every invocation recomputes the state summary and suggestion fresh from the live library, and the dispatch to `/frontend design` is where any new artefact gets written, by a different route.

**Why the deviation:**
- The task prompt explicitly named these four shapes as open, planner-delegated latitude rather than a fully-specified contract — the `brand` orchestrator's concrete registry-walk logic has no pin-domain analogue, so a literal copy was never viable.
- Evidence that required this resolution: `design`'s live Element 1 re-entry probe (read directly, not paraphrased) confirmed the `page`-field-authoritative discipline this route needed to mirror; `pin-meta.yaml`/`pin-rationale.md`/`design` Element 4 (all re-read live) confirmed the exact five-key/four-section schema Element 3 needed to state byte-consistently.

**What assumption was wrong:**
No assumption was wrong — this is the expected shape of a `pre_approved: true` / `budget_counted: false` deviation: the plan correctly delegated a domain-specific derivation the plan-author could not fully specify ahead of authoring time, and the generator's resolution stayed within that granted latitude rather than diverging from an instruction.

**What this teaches us:**
- The `brand`-orchestrator archetype (rather than the `session-skill.md` workshop archetype) generalises cleanly to a fifth, structurally distinct route within the same framework — confirming the project-plan's explicit rejection of the workshop archetype for `library` was correct, and that "suggestion-driven, no phase gates" is a real, distinct third archetype shape alongside "conversational phase-gated workshop" and "registry-walk orchestrator."
- The two evaluator-1 findings (both cross-route/cross-surface framing precision, not schema or structural defects) show the load-bearing risk surface for a route that dispatches into a sibling route's re-entry menu is *overclaiming what the sibling does*, not the route's own internal logic — a distinct risk category from the schema-parity risk Phase Pin-Parity is built to catch.

**Impact on remaining tasks:**
- `fr-7-review` (Phase 7 review) is the next task; it owns the full four-way `cross-source-schema-parity` cross-audit (re-confirming `pin-meta.yaml`, `pin-rationale.md`, and `design` SKILL Element 4 against each other, not just against `library`) and the AVL row A1's next disposition opportunity.
- The diagram redirect and AVL row update this documentation step made (see below) are visible to `fr-7-review` and `fr-review-full` as committed-at-this-session facts, not open items.

### Disposition Shifts

**Reinforced patterns:**
- The planner-delegated-latitude deviation shape (`pre_approved: true`, `budget_counted: false`, recorded as descriptive audit trail rather than counted against the meta-counter) continues to hold cleanly across all four conversational/suggestion route-authoring tasks (fr-4-1, fr-5-1, fr-6-1, fr-7-1) — five/five deviations across those four tasks share this shape, none required a runtime-discovered, budget-counted divergence.
- The `cross-source-schema-parity` lesson's re-read-the-live-source discipline (not the task-prompt paraphrase) held again: both the generator (Element 3's authoring) and the evaluator (Phase Pin-Parity's independent re-grep) verified against `pin-meta.yaml`, `pin-rationale.md`, and `design`'s live Element 4 directly, and iteration 2's Finding-2 fix required the same discipline applied to a sibling route's dispatch contract (`design`'s live Element 1), not just the pin data schema — a first exercise of the same "verify against the live source" habit outside its originating schema-parity context.
- The Phase Po portability-grep task-specific-carve-out mechanism (some routes earn a positive-Boundaries-statement carve-out for naming framework infra like `playground`/`agent-browser`; others, like `library`, get none) worked as designed: the evaluator correctly applied "no carve-out for this route" rather than assuming the `design` precedent generalised.

**Challenged patterns:**
- None — no existing pattern was invalidated or called into question by this task's evidence.

**New patterns emerged:**
- A distinct third archetype for `frontend` framework routes is now confirmed at the authoring level: "suggestion-driven, no phase gates, single dispatch surface" (the `brand`-orchestrator shape), alongside "conversational phase-gated workshop" (`init`... no, `sitemap`/`wireframe`/`design`) and whatever `init`'s own idempotence-refusal shape counts as a fourth. Five distinct route archetypes now exist in one framework with no merge/split pressure across any of them.
- The "cross-route overclaim" risk category (asserting what a *sibling* route's flow does, rather than misdescribing the route's own logic) is a distinct qualitative-review risk surface from schema parity or structural conformance — worth naming explicitly for future routes that dispatch into a sibling's re-entry/menu logic rather than owning a single linear flow themselves.

### Validations

`validations: []` per `tasks/index.yaml` — no code build for this task; not applicable. Acceptance rests on the evaluator's Phase S / Phase P / Phase Pin-Parity / Runtime-Re-read Embedding / Phase Po / Phase Q checks (all clean by iteration 2), grounded here in `git status --porcelain` and `git diff --stat`:

```
 M .context/praxis/diagrams/architecture/frontend-framework-flow.md   | 17 ++++++++++++----
 M .context/praxis/specs/frontend-framework/spec.md                  |  2 +-
 M .../tasks/fr-7-1/handoffs/index.yaml                               | 23 +++++++++++++++++++++-
?? .../tasks/fr-7-1/handoffs/{evaluator,generator,process-reflection}*.md
?? .frameworks/frontend/routes/library/SKILL.md
```

No `.ts`/`.tsx`/`.php`/stray YAML changes, nothing under `.context/frontend/` — the deliverable plus this documentation step's two direct edits (diagram, AVL row) plus task-folder bookkeeping is the entire footprint.

### Assumption Validation Log Audit

Confirmed the `### Assumption Validation Log` heading present in `spec.md` (line 102) by direct read before recording anything — not an unverified absence claim. Walked all seven rows (A1–A7) as an explicit checklist per this task's injected AVL step:

- **A1** (route decomposition is the right split) — this is the row this phase advances, per the task prompt's explicit instruction. `library` (fr-7-1) is the fifth and last of the five route/init seams (init, sitemap, wireframe, design, library) the spec set out to build, now authored with no merge/split pressure observed. Per the task prompt's explicit disposition instruction, this does **not** flip A1 to `Confirmed` — the row's own outstanding evidence ("a real non-fixture dogfood run remains") is not settled by authoring alone. Updated `Validated When` (Phase 3-7, now naming all five authoring tasks), `Validation Method` (added the fr-7-1 authoring data point: clean archetype adoption, zero-write-scope resolution, no overlap onto `design`'s or `wireframe`'s write surface, cross-checked against the Phase Pin-Parity audit and this session's diagram redirect), and `Outcome` (now states all five seams are exercised at authoring level, explicitly re-affirming Pending / not-overclaimed pending the real dogfood run). `Current Status` left at `Pending` — a deliberate partial-evidence disposition per the deviation template's Step 3a item 4, not an oversight. Verified via `git diff -- spec.md` that the edit landed (see Validations block above and the `git diff` output captured during this session — confirmed one line changed, the A1 row only).
- **A2** (content stage derives messaging) — out of scope for this task (Phase 5 content-stage row); left as-is, no fr-7-1 evidence touches it.
- **A3** (nav index dual-path) — already `Confirmed` at Phase 2; left as-is.
- **A4** (model-judged visual diff) — Phase 6 (`fr-6-1`) row; `library` performs no visual gate of its own ("It never fans out a variant, never runs a live design session, and never runs the visual gate itself"), so this task adds no new evidence; left as-is.
- **A5** (templates/ holds design-artefact templates) — already `Confirmed` at Phase 1; left as-is.
- **A6** (Tailwind-to-Blade port) — Phase 2/6 row; `library` authors no Blade/Tailwind port of its own, only a dispatch to `design`; left as-is.
- **A7** (interactivity flagged statically) — Phase 6 row; `library`'s Element 3 pin-schema read contract *reads* `interactivity-flags` (confirming the schema shape, already covered by Phase Pin-Parity) but does not exercise the positive-flagging case A7's row names as outstanding; left as-is.

Per the deviation template's Step 3a item 5, this is the explicit override-decision note: A1 updated with partial evidence (not flipped); A2/A3/A4/A5/A6/A7 reviewed and left as-is, each for the reason stated above — no row's status changes this phase besides A1's cell-content refresh.

### Diagram Evaluation

Task's `diagrams` array carries `architecture/frontend-framework-flow.md`. Read the diagram directly rather than assuming the expected no-edit-needed case. Found a genuine, mechanical divergence: the diagram's dotted brownfield edge read `LIB -. brownfield: assemble from existing .-> WF2` (i.e., depicted the `library` route's brownfield reuse as feeding into the wireframe **layout** stage), but the authored `library` SKILL's actual dispatch target — confirmed by direct read of the live file, not the task prompt's paraphrase — is `/frontend design {target} {page}` exclusively; the SKILL states explicitly "When reuse genuinely calls for new design work... `library` names the reuse and hands off to `/frontend design {target} {page}`" and never names wireframe as a dispatch target anywhere in its 151 lines.

This is a single-edge, mechanical redirect (the diagram structure is otherwise unchanged, the change is additive/corrective to one edge and its accompanying prose sentence) — the direct-update criteria the template names ("the change is mechanical, the diagram structure stays the same, you can see exactly what needs to change, or the update is additive"), not the flag-for-review criteria (no fundamental flow alteration, no multi-part coordinated change, no uncertainty). Made the edit directly: redirected the dotted edge from `LIB -> WF2` to `LIB -> DES` with an updated label ("brownfield: suggest reuse, dispatch to design"), updated the prose note beneath the diagram to describe the corrected boundary (`library` reads pinned designs, suggests one reuse action, dispatches to `design`; never assembles a page itself, never dispatches into wireframe), appended a changelog entry, and bumped `updated` to 2026-08-06. Ran the mandatory mermaid-cli parse self-check (`npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o .../frontend-framework-flow.svg`) — parsed clean, one chart found, SVG emitted with no lexer errors. Did **not** flip the diagram's `status` field (remains `prescriptive`) — that flip to `implemented` is explicitly the full-spec review (`fr-review-full`) job at spec close, per the task prompt.

### Coordination Notes

Grepped the fr-7-1 progress session and all handoffs (`generator-result-1.md`, `evaluator-result-1.md`, `generator-result-2.md`, `evaluator-result-2.md`) for `COORDINATION-NOTE (open):` markers. None found — neither generator iteration nor either evaluator iteration deferred a cross-file finding as out-of-scope; both evaluator-reported findings (the `playground` token, the re-entry overclaim) were fixed in-place within this task's own edit boundary (the `library` SKILL itself), not deferred to a downstream task. No coordination-note register entry needed for this session.

### Lessons Applied

`cross-source-schema-parity` (weight 5) — the prescribed and load-bearing lesson for this task. Applied concretely: the four-way parity surface (five `meta.yaml` keys with their scalar/list shapes, the four `rationale.md` sections in exact order, the four-file set, the `pin-id` scheme with the `page`-field-authoritative caveat) was re-derived in Element 3 by re-reading the live `pin-meta.yaml`, `pin-rationale.md`, and `design` SKILL Element 4 at authoring time, not from the task prompt's paraphrase — confirmed independently by the evaluator's own re-grep against the live file in both iterations (not trusting the generator's self-report), certifying `library` as the fourth and final source in the contract. The runtime re-read discipline is embedded three separate times in the deliverable (Context Loading step 9, Element 1 paragraph 2, Element 3's closing paragraph). This documentation step additionally applied the same "verify against the live source" discipline the lesson prescribes, outside its originating schema context: the diagram-divergence finding above was confirmed by reading the live `library/SKILL.md` dispatch target directly rather than trusting the diagram's or task prompt's prior framing.

### Next action

- Set `fr-7-1` status to `passed` in `tasks/index.yaml`; `next_task` recomputed to `fr-7-review` (Phase 7 review — the natural closer for the full four-way pin-schema cross-audit and A1's next AVL disposition opportunity, dependencies `[fr-7-1]` now satisfied).
- No plan/spec review needed beyond the AVL row A1 update and diagram redirect already made in this session.

---
