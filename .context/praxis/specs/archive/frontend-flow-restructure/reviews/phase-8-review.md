# Code Review: frontend-flow-restructure - Phase 8: Support Routes — library + sitemap

## Summary

Phase 8 closes the two support routes of the `frontend` framework against the altitude-keyed graph model the earlier phases established. Two markdown route-SKILL touch-ups landed, one per task:

- **ffr-8-1** reworked `library/SKILL.md` from the retired flat `library/{pin-id}/` pin store to the altitude-keyed `design/` folders `design` (ffr-6-1) now writes into — repointing six read-location tokens to three globs (`pages|sections|elements /*/design/*/meta.yaml`), surfacing the `child-references` reference mechanism at v1 in three anchors (Boundaries, Suggested-reuse priority step 2, What This Route Does NOT Do), logging the rich-browse deferral durably, and closing the standing `[ffr-6-1] → ffr-8-1` coordination note. It closed AVL row A5.
- **ffr-8-2** touched up `sitemap/SKILL.md` so the Element 4 `page` id explicitly keys the altitude `pages/{page}/` directory, and repointed a stale `(wireframes/ and library/)` flat-folder phrase in the Pre-init Refusal recovery text to the altitude collection folders. It correctly deferred a matching `routes.md` drift as a new open coordination note for Phase 9.

The phase's central contract — that library's reworked read glob can discover the pins `design` writes — holds under independent re-audit (Appendix A.1). The sixth byte-symmetric parity source (`library/SKILL.md` Element 3's eight-key block) is confirmed byte-unchanged (Appendix A.2). Both diffs are surgical, no frontmatter changed, and `routes.md` was correctly left untouched. Both tasks passed evaluator iteration 1 with zero retries. No Critical, High, or Medium findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/library/SKILL.md` | +11/-9 (5 hunks) | PASS — read-location repoint + reference-mechanism v1 + deferral log; eight-key schema block byte-unchanged |
| `.frameworks/frontend/routes/sitemap/SKILL.md` | +4/-3 (2 hunks) | PASS — Element 4 `page`-id keying extended, stale flat-folder phrase reconciled; schema/frontmatter untouched |
| `.context/praxis/specs/frontend-flow-restructure/spec.md` | +1/-1 | PASS — AVL row A5 Pending → Confirmed (Phase 8 / ffr-8-1) with grounded evidence |
| progress/index.yaml, session-022.md, session-023.md | +184 | PASS — two deviation sessions registered; coordination-note register maintained |
| tasks/index.yaml, task handoffs | bookkeeping | PASS — status transitions, deviation arrays populated |

`git diff --stat e8f40555..573f0577` confirms exactly the two SKILL files plus spec.md AVL + task/progress bookkeeping. `routes.md` carries zero diff.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Both tasks `validations: []` — pure praxis-framework markdown route edits; no build/test/lint gate |
| Lint | N/A | As above |
| Tests | N/A | As above — acceptance mechanism is residue-grep + diff verification |
| Build | N/A | As above |

The validation surface here is the residue-grep + surgical-diff + read-path-parity audit, all re-run independently in Appendix A. Every prescribed grep reproduces the recorded result.

## What's Good

- **The producer/consumer read path is genuinely closed.** Library's three globs mirror design's three write paths exactly (`pages/*/design/*/meta.yaml` ↔ `pages/{page}/design/{pin-id}/`). This was the whole point of the phase and it is verifiably correct, not merely asserted (Appendix A.1). The added "regardless of which altitude `design/` folder a pin's `meta.yaml` sits under" clause in Element 1 *strengthens* the group-by-`page`-field discipline against the new failure mode the location repoint could have introduced (inferring page membership from the containing folder).
- **Schema parity preserved by non-action, deliberately.** The manifest embedded `cross-source-schema-parity` as a hard NOT-to-touch boundary rather than a migration lesson. The only Element 3 hunk is the read-LOCATION sentence beneath the block; the eight key definitions, the anchor-split paragraph, and the hyphenation paragraph carry zero diff hunks. The sixth parity source stays byte-symmetric.
- **Reference-mechanism v1 is bounded cleanly.** Each of the three anchors names the same boundary — read the graph pins already loaded per Element 1, name composition edges, do NOT build a navigable browse surface — and each pairs the capability with the explicit deferral. No over-reach into a graph-browse UI anywhere in the diff.
- **Deferral is durable and traceable.** The "What This Route Does NOT Do" v1-scope-deferral paragraph quotes AVL A5's own parenthetical, so the closure statement is traceable to the exact row it closes.
- **Coordination-note hygiene is exemplary.** `[ffr-6-1]` closed with verbatim origin body preserved and only the token + trailing clause flipped; `[ffr-8-2]` opened with a greppable, verified-against-the-live-file drift for Phase 9. Both the closure and the new-open note were mechanically verified by their own steps and reconfirmed here.
- **Clean execution.** Both tasks: zero tool friction, zero retries, evaluator pass on iteration 1, every Edit matched first try because the live file was read before editing.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. The phase's two load-bearing risks (broken producer/consumer read path; drifted parity source) were independently re-audited and both are clean (Appendix A).

### Critical (C)

None.

### High (H)

None. The read-path parity contract holds (Appendix A.1); the eight-key schema block is byte-unchanged (Appendix A.2).

### Medium (M)

None. AVL A5 closed with grounded, non-overclaimed evidence; ffr-8-2 correctly recorded "no row closes this phase"; every open coordination note is dispositioned (Appendix A.5).

### Low (L)

**L1 — Phase 9 now carries an accumulating cross-file reconciliation load; make it explicit at Phase 9 planning.** Two open coordination notes legitimately re-carry into Phase 9: `[ffr-8-2]` (`routes.md` init catalogue entry still names the retired flat `sitemap, wireframes, library` per-target directories — verified live at `routes.md:15`) and `[ffr-3-1]` (both governing specs still carry stale "four source" parity-count prose *outside* their § Data Models blocks — `session-011.md:100`, deferred to ffr-9-2). Neither is a defect and both are correctly deferred, but they target overlapping surfaces (framework catalogue + governing-spec prose) and Phase 9 is the cross-spec/diagram reconciliation phase. Recommendation: Phase 9 task creation should fold both notes into a single explicit reconciliation sweep so neither is lost. Actionable at Phase 9, not now.

**L2 — Documentation reflection wording slightly overstates where the `[ffr-6-1]` token was flipped.** The ffr-8-1 documentation reflection says the state token was "flipped from `(open)` to `(closed: ffr-8-1)`", which reads as if `session-017.md` was edited. In fact — consistent with this spec's established convention (verified against the `[ffr-1-1]`/`[ffr-1-2]` origins in `session-001.md:84` / `session-003.md:89`, which remain verbatim `(open)` though closed by ffr-7-1) — the origin note in `session-017.md:60` is preserved verbatim and the closure is recorded as a re-stated `(closed: ffr-8-1)` line in the *closing* session (`session-022.md:55`/`:82`). The closure is correct and faithful; only the reflection's phrasing invites a misread. Cosmetic; no action required beyond noting the convention.

### Process Observations

#### Common Friction Points

None. Both `process-reflection-generator.md` files and both `process-reflection-evaluator.md` files report empty `tool_friction` and empty `suggestions`. The only recorded friction across the phase is a single *preventive* note in `ffr-8-2`'s documentation reflection: the task prompt's instruction to verify the AVL location with a plain-substring `rg` (not a `^## ` anchor) avoided a false-negative against the level-3 `### Assumption Validation Log` heading. That is a template success, not a friction point.

#### Effective Patterns

- **Live-file-first editing eliminated Edit-match churn.** Both generators read the live SKILL before every Edit; every `old_string` matched on the first attempt in both tasks. `handoff-runtime-read` was applied by reading the live predecessor artefact (design/SKILL.md, library/SKILL.md, init/SKILL.md) rather than the predecessor's handoff narrative — the reflections enumerate exactly which live files were load-bearing.
- **Reconciliation-anchors + residue-grep scaffolding is a clean acceptance substrate for markdown-route edits.** ffr-8-1's four prescribed residue greps ran verbatim and returned the expected zero-hit result with no brace-escaping friction, for both generator and evaluator. The scaffolding gave a no-code-gate task a mechanical, replayable pass condition.

#### Prompt Improvement Recommendations

The ffr-8-1 documentation reflection offers three concrete, well-scoped suggestions; all three are routed to Section 3 as template recommendations (they target the documentation `deviation.md` template, not this phase's prompts). No phase-prompt changes are recommended — the two task prompts produced faithful first-iteration passes.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Both Phase 8 tasks carry `lessons: []` in `tasks/index.yaml` — no lessons were *prescribed*. This is deliberate and documented in the ffr-8-1 manifest: `cross-source-schema-parity` (weight 5) was embedded as a hard NOT-to-touch **boundary** rather than added to the lessons array, "because no schema migration occurs — parity is preserved by non-action."

| Task | Prescribed | Self-reported applied (`lessons_applied`) | Code evidence |
|------|-----------|-------------------------------------------|---------------|
| ffr-8-1 | `[]` | `handoff-runtime-read`, `cross-source-schema-parity`, `agent-git-discipline` | **Confirmed.** Live design/SKILL.md was runtime-read (reflection enumerates it); eight-key block byte-unchanged in the diff (Appendix A.2); no `git commit` run by the generator. |
| ffr-8-2 | `[]` | `handoff-runtime-read`, `cross-source-schema-parity`, `agent-git-discipline`, `out-of-scope-validation` | **Confirmed.** Live library/SKILL.md + init/SKILL.md runtime-read for the consistency cross-check; path shape cross-verified across three live sources before writing; `routes.md` drift surfaced as a coordination note rather than silently fixed or ignored. |

No discrepancies. No lesson was claimed-but-contradicted; no non-prescribed lesson was violated. `cross-source-schema-parity` in **preservation mode** (guard a locked block against edits) demonstrably worked — a distinct, valuable application shape from its usual migration mode (ffr-3-1). `out-of-scope-validation` correctly held the scope line on `routes.md`.

### Suggested Actions

- **New lessons:** None recommended. The preservation-mode application of `cross-source-schema-parity` is already well-covered by the existing lesson's detail; this phase is a clean instance, not a new pattern.
- **Weight adjustments:** None. `cross-source-schema-parity` (weight 5) and `handoff-runtime-read` (weight 5) are already at ceiling and were applied effectively; no evidence supports a change.
- **Summary rewrites / deprecations / merges:** None. All applied lessons are clear and non-overlapping.
- **Observation (no action):** The lessons applied here live in the progress `lessons_applied` fields but not in the task `lessons` arrays — the "boundary, not lesses-array" pattern the manifest documents. This is sound and should be preserved as-is; a future lesson-corpus audit should not read the empty task `lessons: []` as "no lessons applied."

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ffr-8-1** (`task-creation-result.md` present). The task-author intent — repoint the read location, surface the reference mechanism at a plan-deferred depth, preserve the eight-key block, close `[ffr-6-1]`, close A5 — was fully realized. The generator produced exactly the three-anchor reference-mechanism surface the plan pre-approved as latitude, quoted A5's parenthetical for a durable deferral, and left the schema block byte-clean. **Prompt effectiveness: high.** No generator struggle traceable to prompt ambiguity (reflection: zero friction). **Template selection matched the task shape** — `praxis-route-update.md` with the two-static-context-file scaffolding (`sections-to-touch.md` + `reconciliation-anchors.md`) is the right fit for a surgical location-repoint with a hard preservation boundary. **Validations accuracy:** `validations: []` + `prompt-markdown-only.md` was correct; the load-bearing checks the evaluator ran (eight-key zero-hunk assertion; four residue greps; read-glob-mirrors-write-path cross-check) are exactly what this task needed, and they caught the right things.

**ffr-8-2** (`task-creation-result.md` present). Intent — extend Element 4's `page` bullet with the altitude-directory binding, bundle the Pre-init Refusal stale-folder fix, defer `routes.md` — fully realized in two hunks. **Prompt effectiveness: high.** The prompt's prediction that both cold-read greps would return one hit on the same line held exactly (reflection: no discovery loop). **Template selection matched** — same `praxis-route-update.md` base, but with the anchor set inlined and a single scope file (no companion anchors file) appropriately sized to the smaller surface. **Validations accuracy:** the Q-phase checks (page-id keying present, altitude-vocabulary consistency with library, stale-ref reconciled, `routes.md` untouched) are complete and correct.

Cross-task: both tasks are textbook applications of the surgical-route-update template. The evaluator caught what it should; nothing was too strict, too loose, or missing.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-8-1 | `templates/base/standard-pipeline.yaml` (generator `praxis-route-update.md`, evaluator `prompt-markdown-only.md`, documentation `deviation.md`) | 5 (two-static-context scaffolding; no-frontmatter-override; hard schema-block boundary; markdown-only evaluator w/ no Phase 0 guard; deviation.md for latitude + AVL/coordination-note closure) | None — generator followed the template structure; evaluator ran all prescribed phases (S/P/Q), documented Phase Po skip |
| ffr-8-2 | `templates/base/standard-pipeline.yaml` (same three steps) | 5 (inlined anchors, single scope file; no-frontmatter-override; bundled stale-ref fix pre-approved; markdown-only evaluator; deviation.md w/ "no AVL row closes this phase" disposition) | None — two-hunk surgical diff exactly matched the plan |

Both manifests' `customisations` entries are descriptive scoping notes (how the standard pipeline was tuned for a markdown-route edit), not signals of template misfit. No retries, no out-of-scope blockers, no structural deviations in any handoff.

### Pattern Observations

- **Customisation candidates:** None. The `praxis-route-update.md` + `prompt-markdown-only.md` + `deviation.md` triple fit both tasks with zero structural deviation. The recurring "no-frontmatter-override" and "markdown-only evaluator, no Phase 0 guard" customisations are already the documented defaults of `praxis-route-update.md` for no-nature-change route edits — they are confirmations, not gaps.
- **Context removal candidates:** None. ffr-8-1 used both static context files (`sections-to-touch.md`, `reconciliation-anchors.md`); ffr-8-2 used its single scope file. All context was load-bearing.
- **Optional step candidates:** None. All three pipeline steps ran and produced load-bearing output in both tasks.
- **Handoff format candidates:** None. Every downstream step parsed its predecessor's handoff cleanly (reflections confirm one-pass reads).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § the Coordination-Note Carry-Forward Register step (the "Carry-Forward Integrity Check" instruction)
- **Change**: Add a two-item inline checklist to the register step — `- [ ] Origin fidelity: origin tag + body reproduced verbatim; only the state token and trailing (deferred:→resolved:) clause changed` and `- [ ] Named-file drift grep: the file the note names actually carries the described drift`.
- **Evidence**: ffr-8-1 documentation reflection suggestion 1 explicitly asks for this; ffr-8-2 documentation reflection records running the named-file grep manually as a clean run. Both steps performed the check correctly by hand.
- **Rationale**: The ffr-3-review M1 failure in this same spec was a mis-tagged/paraphrased coordination-note closure. A surfaced checklist makes the verbatim-origin + named-file-grep discipline mechanical rather than a remembered convention, closing the exact gap that produced that finding.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § Assumption Validation Log Audit
- **Change**: Add a worked "deferral-confirmed" AVL closure example (confirm the v1 scope is acceptable while explicitly deferring a richer feature) and a preflight line: `rg -n 'Assumption Validation Log' spec.md` (plain substring, not a `^## ` anchor) to confirm the section exists before recording any "no AVL section" claim.
- **Evidence**: ffr-8-1 documentation reflection suggestions 2 and 3; ffr-8-2 documentation reflection's `tool_friction` entry records that the plain-substring instruction prevented a false-negative against the level-3 `### Assumption Validation Log` heading.
- **Rationale**: A5's "reference mechanism ships; rich browse deferred" is the canonical deferral-confirmed shape; a template example would give future deferral closures a model instead of re-deriving the pattern. The preflight grep guards against the historical "no AVL section" false-claim the template already warns about.

---

## Phase 8-Specific Analyses

### Appendix A — Producer/Consumer Read-Path Parity & Schema-Block Preservation Re-Audit

Independently re-verified (not trusting the ffr-8-1 / ffr-8-2 evaluator passes). Each sub-audit records its command and verdict for replay.

#### A.1 — Read-path parity table

Library read globs extracted from live `library/SKILL.md` (Context Loading step 5, Element 1); design write paths from live `design/SKILL.md` (`rg -n 'pages/\{page\}/design|sections/\{section\}/design|elements/\{element\}/design' design/SKILL.md` → lines 20, 117, 119, 158).

| Altitude collection | design writes | library reads (glob) | Discoverable? |
|---|---|---|---|
| pages | `pages/{page}/design/{pin-id}/meta.yaml` | `pages/*/design/*/meta.yaml` | **Yes** — `{page}`→`*`, `{pin-id}`→`*`, same terminal `meta.yaml` |
| sections | `sections/{section}/design/{pin-id}/meta.yaml` | `sections/*/design/*/meta.yaml` | **Yes** |
| elements | `elements/{element}/design/{pin-id}/meta.yaml` | `elements/*/design/*/meta.yaml` | **Yes** |

**Verdict: PASS.** A pin `design` writes is a pin `library` finds, at all three altitudes. The phase's central contract holds. No finding.

#### A.2 — Schema-block preservation

`git diff e8f40555..573f0577 -- library/SKILL.md` read hunk-by-hunk. The only Element 3 hunk is the durable-half location sentence (`library/{pin-id}/` → `{pages|sections|elements}/{instance}/design/{pin-id}/`). Zero hunks land on any of the eight key definitions (lines 113–120, confirmed present and intact via `rg -n '^- \`(page|altitude|variant-basis|interactivity-flags|provenance|budget-profile|child-references|render-link)\`'` → all eight matched), the anchor-split paragraph (line 122), or the hyphenation paragraph (line 124) — all appear only as unchanged diff context. Spelling parity cross-check: `rg -c 'child-references|render-link'` → library 8, `pin-meta.yaml` 4 (hyphenated in both); underscore anti-grep `rg 'child_references|render_link'` across both Phase 8 SKILLs → 0 hits (exit 1).

**Verdict: PASS.** The sixth byte-symmetric parity source is preserved. No finding.

#### A.3 — Reference-mechanism v1 + deferral log

Library names the composition edges as v1 grounding at three anchors (Boundaries line 138; Suggested-reuse priority step 2 line 71; What This Route Does NOT Do line 160), each bounded to "reads the graph pins already loaded per Element 1, never by walking a separate navigable browse surface." No navigable graph-browse UI appears anywhere in the diff. Durable deferral statement (line 160), quoted verbatim:

> **v1-scope deferral (graph-aware library, `frontend-flow-restructure` Phase 8).** … The rich browse-across-altitudes UI does NOT ship in v1 and is explicitly deferred: walking the `child-references` graph as a navigable surface a user clicks through, cross-altitude filtering, and a full graph-browse presentation are all out of v1 scope. This deferral statement is the durable record `frontend-flow-restructure`'s Assumption Validation Log row A5 … is closed against.

**Verdict: PASS.** Reference mechanism surfaced at v1; deferral logged durably and cites A5 by name.

#### A.4 — Sitemap keying + stale-ref fix

- `rg -n -F 'pages/{page}' sitemap/SKILL.md` → one hit at line 137: Element 4 `page` bullet binds the `page` id to `.context/frontend/subjects/{subject}/targets/{target}/pages/{page}/`, naming `content-hierarchy`, `wireframe`, `design` as the routes that descend into it and calling it "the single key unifying the sitemap entry, the altitude directory, and the pin `meta.yaml` `page` field." Consistent with init/SKILL.md:109 (content-hierarchy creates `pages/{page}/`; wireframe/design descend via subfolders).
- Element 4 file-shape schema (key list `page`/`purpose`/`intent`/`primary-cta`/`user-flow`, order, nesting) unchanged — the new content is one appended sentence on the `page` bullet's prose; the pre-existing "stable slug, not a display title" and `sitemap-ref` cross-reference guidance are preserved verbatim immediately before it.
- `rg -n -F 'wireframes/ and library/' sitemap/SKILL.md` → 0 hits (exit 1). The Pre-init Refusal recovery text now reads "(the pages/, sections/, and elements/ altitude collection folders)".

**Verdict: PASS.** Page-id keying bound; schema preserved; stale flat-folder text reconciled.

#### A.5 — Coordination-note & AVL verification

- **`[ffr-6-1]` closure.** Origin `session-017.md:60` body reproduced verbatim in `session-022.md:55`/`:82` with only the token flipped `(open)` → `(closed: ffr-8-1)` and the trailing `(deferred: …)` → `(resolved: library's read-location reconciled to the altitude-keyed design/ folders; library is now graph-aware)`. Faithful, not paraphrased. Code evidence (A.1) confirms the resolution landed. **PASS.**
- **`[ffr-8-2]` carry-forward integrity.** `rg -n -F 'wireframes, library' .frameworks/frontend/routes.md` → hit at line 15 ("creating the per-target directories (sitemap, wireframes, library)"). The named file genuinely carries the drift the note describes. Note validly **open**, correctly re-carried to Phase 9. **PASS.**
- **`routes.md` untouched this phase.** `git diff --stat e8f40555..573f0577 -- .frameworks/frontend/routes.md` → empty. **PASS.**
- **AVL A5.** `git diff` on spec.md shows the single row transition Pending → Confirmed, "Phase 8 (ffr-8-1)", with grounded evidence (the three globs match design's write paths; reference mechanism surfaced at three anchors; deferral logged) and a substantive, non-overclaimed Outcome. ffr-8-2's documentation recorded a truthful "No row closes this phase" (A5 closed by ffr-8-1, the preceding task). **PASS.**
- **Full open-note sweep.** Source-tree sweep `rg -n 'COORDINATION-NOTE \(open\)' .frameworks scripts playground src` → 0 hits (exit 1). Progress-narrative open notes remaining: `[ffr-3-1]` (governing-spec count prose, `session-011.md:100`) and `[ffr-8-2]` (`routes.md`, `session-023.md:68`) — both legitimately deferred to Phase 9 → re-carry (see L1). The init-route notes (`[ffr-1-1]`/`[ffr-1-2]`/`[ffr-4-1]`/`[ffr-5-1]`) are genuinely resolved by Phase 7 — verified: no source-tree marker survives, `rg 'page-scaffold' init/SKILL.md` → 0 hits, and init now scaffolds the empty `pages/`/`sections/`/`elements/` altitude folders (init/SKILL.md:3,16,109). Their origin-session `(open)` markers remain verbatim per this spec's consistent convention (closure recorded in the closing session, not the origin), and Phase 7 review already gated them — not a Phase 8 concern.

**Verdict: PASS.** Every open coordination note is dispositioned; AVL A5 closure is grounded and truthful.

---

## Recommendation: APPROVE

Both Phase 8 tasks are sound. The phase's two load-bearing risks were independently re-audited and both are clean: library's reworked read glob mirrors design's write path at all three altitudes (the producer/consumer contract the phase exists to close), and the sixth byte-symmetric parity source is byte-unchanged with only the permitted read-LOCATION sentence edited. The reference mechanism ships bounded at v1 with a durable, A5-citing deferral; sitemap's `page` id now keys the altitude directory and its stale flat-folder text is reconciled; both diffs are surgical, no frontmatter changed, and `routes.md` was correctly deferred rather than edited. AVL A5 is closed with grounded, non-overclaimed evidence, and every open coordination note is dispositioned.

No Critical, High, or Medium findings. The two Low findings (L1 accumulating Phase 9 reconciliation load; L2 cosmetic reflection wording) and the two low-priority template recommendations are all forward-looking — none blocks the phase or requires a review-fix pass. Phase 8 is ready to gate Phase 9.
