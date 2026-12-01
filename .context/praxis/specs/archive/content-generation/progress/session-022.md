## Session 22 - 2026-08-04T14:00:00Z REVIEW-FIX SESSION

### Task: cg-review-full - Full-spec review remediation (Phase 999)

**Status**: passed
**Complexity**: ~35min
**Type**: review-fix

### What was done

The content-generation full-spec review (recommendation: APPROVE; 0 Critical / 0 High / 0 Medium / 1 Low; one Section-2 advisory; three Section-3 catalogue recommendations) was remediated per the human-decision scope contract (`handoffs/human-decision-result-1.md`), honoured verbatim. Three decisions in scope: Decision 1 (REQUEST_CHANGES scoped to L1 only), Decision 2 (broaden one lesson summary), Decision 3 (approve T1/T2/T3). No spec-closure work was performed — the closure question resolved as reading (a) deferred-by-design, whose transcription is `cg-final`'s job, not this step's (Boundary 1). No `spec.md`, `active.yaml`, `completed.yaml`, or content-piece-flow diagram touched. No content-piece deliverable manufactured (Boundary 2). Reading (b) did not fire, so no escalation (Boundary 3).

**Decision 1 / L1 (Low) — process-reflection filename drift in the two late-phase content templates.** The first three content generators name their reflection after the step id and carry a convention note; `log-emit.md` and `cross-posting.md` had reverted to the generic `handoffs/process-reflection-generator.md` (latent filename-collision risk against an ordinary `generator` step in a composed pipeline). Fixed both:
- `log-emit.md:115` — reflection filename → `handoffs/process-reflection-log-emit.md`, plus the sibling convention note ("record `agent_step: generator` — this step plays the generator role in its pipeline even though its step id is `log-emit`, mirroring the convention `translate-to-angle.md`, `draft-de-ai.md`, and `derivative-generation.md` already establish").
- `cross-posting.md:96` — reflection filename → `handoffs/process-reflection-cross-posting.md`, plus the equivalent convention note (step id `cross-posting`).

Each fix REPLACES the generic name — no stale filename left alongside. Verified: neither file now contains `process-reflection-generator.md`.

**Decision 2 — broaden `deterministic-dispatch-vs-dynamic-execution` summary (index-only, no weight change).** `lessons/index.yaml:369` summary rewritten to the human-supplied generalisation: "Keep the deterministic dispatch decision separate from the dynamic execution it triggers — whether that boundary is slash-command→route-file or autonomous-subagent→main-thread execution — and render the two as distinct surfaces/paths." Weight unchanged (3); `total_lessons` unchanged (71). No detail-file edit needed (the summary line is the changed surface; the detail file's narrative is unaffected by the one-liner generalisation).

**Decision 3 / T1 — fold the content-authoring adaptation into `generator/skill-implementation.md` as a documented default.** Added a "Content-Authoring Adaptation (Default Shape for Content-Template / Live-Base-Adaptation Generator Tasks)" subsection codifying the three recurring customisations (six-instance recurrence: cg-2-1, cg-3-2, cg-4-1, cg-5-1, cg-6-1, cg-7-1): (1) empty `context[]` + annotated runtime-read list (frozen snapshot drifts); (2) the two-level `spec-assumption-verification` runtime-reverification instruction (verify at authoring time AND embed a runtime re-read instruction in the deliverable); (3) `## Output format` folds the process-reflection instruction, with the reflection named after the step id + the sibling convention note. Mirrored a one-line "As of the content-generation full-spec review-fix update (T1)" note into the template's `composition-diagram.md` subsection.

**Decision 3 / T2 — new `generator/praxis-reference-or-template-authoring.md` template + catalogue registration.** Created the SKILL.md-agnostic variant (Sections/keys-to-touch vs not-to-touch surgical diff, cold-read pre-flight, cross-source schema parity with a reciprocal-pin sub-rule + per-identifier `rg -F` self-check, predecessor runtime-read, self-containment + two-level runtime-reverification, Acceptance Reasoning enumeration). It omits the SKILL.md frontmatter / trigger-phrase no-change discipline and the Mermaid cut-list. Registered on both catalogue surfaces (H3 subsection under `## Generator Templates`, backtick-wrapped; one-line `## Template Reference` entry) and added a disambiguating clause to the `praxis-route-update.md` selection guidance (SKILL.md → praxis-route-update; schema doc / base YAML → the new variant).

**Decision 3 / T3 — three prompt-mechanics gaps: already codified by earlier phase-review remediations (verified via git).** All three T3 sub-items were already present in the tree at review-fix time:
- **T3(a)** backtick-aware registration grep — the "Backtick-Wrapped H3 Path Convention" section in `evaluator/prompt-markdown-only.md` (added by `audit-2-review`, commit ca759938) already documents `^### .generator/<file>`, and `composition-diagram.md`'s own "Grep verification (backtick-aware)" preamble bullet is the single source of truth. Added a reinforcing cross-reference in Phase P item 4 pointing to it (the one concrete new edit for T3(a)).
- **T3(b)** Phase-Q cross-element self-consistency check — already present at `prompt-markdown-only.md` Phase Q (added by `cg-5-review`, commit 65145a10, origin "cg-5-review M1"). No duplicate authored.
- **T3(c)** pre-cite the two composition-diagram registration anchors in `skill-implementation.md` large-catalogue guidance — already present as the "New generator-template registration — pre-cite both registration surfaces" subsection (added by `cg-5-review`, commit 65145a10). No duplicate authored.

Duplicating b/c would have created workaround-alongside guidance the base review-fix template forbids; per the "true no-op" exclusion clause, they are recorded as already-satisfied rather than re-authored.

### Review findings summary

| ID | Severity | Status | Rationale |
|---|---|---|---|
| L1 | Low | Fixed | `log-emit.md` + `cross-posting.md` reflection filenames renamed to step-id form + convention note added |
| Decision 2 lesson | Advisory | Fixed | `deterministic-dispatch-vs-dynamic-execution` summary broadened (index-only, weight unchanged) |
| T1 | Section 3 | Fixed | Content-Authoring Adaptation subsection folded into `skill-implementation.md` + catalogue note |
| T2 | Section 3 | Fixed | New `praxis-reference-or-template-authoring.md` template authored + registered on both catalogue surfaces |
| T3(a) | Section 3 | Fixed (reinforced) | Backtick-aware convention already present (audit-2-review); added Phase-P cross-reference |
| T3(b) | Section 3 | Already-satisfied | Phase-Q cross-element check present since cg-5-review (M1) — no duplicate |
| T3(c) | Section 3 | Already-satisfied | Pre-cited registration anchors present since cg-5-review — no duplicate |

### Human decisions accepted

- **Decision 1 — REQUEST_CHANGES scoped to L1 only.** L1 fixed in both files. No other Section-1 change made. Closure question resolved as reading (a); no spec-closure edit made here (cg-final's job).
- **Decision 2 — Lessons: Approve.** Summary broadened; no weight change, no new/deleted lesson.
- **Decision 3 — Template Catalogue: Approve T1/T2/T3.** T1 + T2 applied as new authored content; T3(a) reinforced; T3(b)/T3(c) verified already-landed.

### Files modified by review-fix

- `.context/praxis/templates/generator/log-emit.md` — L1 reflection filename → step-id form + convention note.
- `.context/praxis/templates/generator/cross-posting.md` — L1 reflection filename → step-id form + convention note.
- `.context/praxis/lessons/index.yaml` — Decision 2 summary broadened (weight/total unchanged).
- `.context/praxis/templates/generator/skill-implementation.md` — T1 Content-Authoring Adaptation subsection.
- `.context/praxis/templates/generator/praxis-reference-or-template-authoring.md` — T2 new template (created).
- `.context/praxis/templates/composition-diagram.md` — T2 registration (H3 subsection + Template Reference line + praxis-route-update selection-guidance disambiguation) and T1 catalogue note.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T3(a) Phase-P backtick-aware cross-reference.

No `spec.md` / `active.yaml` / `completed.yaml` / content-piece-flow diagram edit; no `./content` deliverable; no AVL row flip.

### Validation

Markdown/YAML praxis-infrastructure deliverable — no runtime type-check / lint / test / build gate (`validations: []`; absent runtime gate is by design, not a finding). Re-grep validation of every corrected surface against its canonical source:

- **L1**: both files carry the step-id reflection filename + convention note; `process-reflection-generator.md` no longer appears in either.
- **Decision 2**: `lessons/index.yaml` parses (yaml.safe_load); the broadened summary is present; weight 3 and `total_lessons: 71` both unchanged.
- **T2**: new template file exists; registered exactly once on each catalogue surface (`^### .generator/praxis-reference-or-template-authoring.md` = 1; `Template Reference` line = 1); the subsection points to a file that exists; `praxis-route-update.md` selection guidance now names the variant.
- **T1**: Content-Authoring Adaptation subsection present in `skill-implementation.md`; catalogue "As of ... (T1)" note present.
- **Diagram self-check**: no mermaid diagram file touched (`composition-diagram.md` matched a name grep only because "diagram" is in its filename — it is the catalogue, not a mermaid surface), so the `mmdc` parse self-check is N/A.

Validation result: PASS (re-grep against canonical sources). Absent runtime gate is by design.

### Deferrals

None within scope. T3(b)/T3(c) were not re-authored because they already exist in the tree (verified by git blame to cg-5-review); re-authoring would duplicate live guidance. This is an already-satisfied recording, not a deferral.

### Re-review recommendation

Recommend a light re-review to confirm remediation: L1's two renames + convention notes, the T1 subsection, and the T2 template + its two-surface registration. The re-review need not re-litigate the closure question (resolved as reading (a)) or re-audit the appendices (clean at review time). T3 needs only a confirmation that b/c were correctly identified as pre-existing rather than skipped.

### Next action

Full-spec review remediation complete. Orchestrator owns the commit (no git staging/commit run here). Session registered as session-022 (type review-fix, status passed). `cg-final` is next: it transcribes the Appendix-E `## Closure Disposition` into `spec.md`, moves the spec `active.yaml` → `completed.yaml`, and flips `content-piece-flow.md` from `prescriptive` to `implemented`.
