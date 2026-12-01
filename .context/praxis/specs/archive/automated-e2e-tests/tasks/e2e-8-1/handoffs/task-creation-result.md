# Task Creation Result — e2e-8-1

Task folder authored by `create-next-task` on 2026-05-10.

## Task overview

`e2e-8-1` is the implementation task for Phase 8 — Documentation + lessons capture. The deliverable is markdown/YAML batch authored against the praxis lessons corpus and the spec's Assumption Validation Log: 5–8 new lesson detail files at `.context/praxis/lessons/{id}.md`, an updated `.context/praxis/lessons/index.yaml`, and Assumption Validation Log row updates for A2 / A8 / A10 in `spec.md`. The task closes out Phase 8 implementation; Phase 8 also includes `e2e-8-review` (the review task authored alongside).

The declared dependencies in `tasks/index.yaml` are `[e2e-6-1, e2e-7-2]`, but the realistic lessons-capture surface spans Phases 1–7.6 (including the carve-out Phases 7.5 and 7.6). Phase 7.6 review-fix already authored three new lessons (`audit-procedure-as-template-deliverable`, `chain-as-codepath-pair-not-single-coverage`, `bundle-rebuild-precondition-for-typescript-regressions`) — those are NOT candidates again; this task captures additional patterns NOT yet codified.

## Template catalogue patterns referenced

- **Generator**: `templates/generator/skill-implementation.md` (adapting). Closest fit — the deliverable is praxis-infrastructure (lesson detail files + index entries) within the praxis tree. Stripped its YAML/skill-frontmatter sections (lesson detail files do NOT carry frontmatter; they follow `templates/lesson-detail.md`'s six-section markdown structure). Substituted task-specific guidance for the lesson-candidate selection, lesson-authoring discipline, Assumption Validation Log audit, and optional-route-reference-doc defer-with-rationale flow.

- **Evaluator**: `templates/evaluator/prompt-markdown-only.md` (adapting). `validations: []` so Phase 1 (Mechanical Checks) is dropped. Phase A — Two-Pass Acceptance Audit is enabled (acceptance-criteria prescribed). Phase C — Source-Citation Spot-Check is NOT enabled (`spec-assumption-verification` not prescribed; lesson detail files cite this project's own task handoffs, not external authors). Phase Po — Portability Grep is replaced with a documented `## Phase Po — Skipped` section per the project-bound rationale (lessons are inherently project-local context per the `.frameworks/` and `.context/` convention; running the grep would flood findings with the project's own identifiers).

- **Documentation**: `templates/documentation/standard.md` (with deviation autoswitch). The generator may report deviations from the briefing's recommended count (5–8 lessons) or from case-by-case fold-in vs author-separately decisions for candidates 4/6/7; autoswitch handles the deviation case. Step 3a (Assumption Validation Log Audit) is load-bearing — the task itself produces the audit, and the documentation step verifies the audit was applied to spec.md.

Two static-context files in `generator/`:

1. **`generator/lessons-candidate-briefing.md`** — the orchestrator-supplied research briefing condensing 25+ task handoffs across Phases 1–7.6 into a candidate menu (8 candidates) with phase evidence per candidate. Replaces the predecessor-handoff runtime read pattern — the generator does NOT re-read the underlying handoffs to re-derive the briefing; the orchestrator paid that context cost during create-next-task.

2. **`generator/predecessor-output.md`** — verbatim citations of the file paths and current shapes the generator will read or write to (`lessons/index.yaml` header + entry shape, `templates/lesson-detail.md` six-section structure, `templates/lessons-index.yaml` shape, `spec.md` Assumption Validation Log row format, `tasks/index.yaml` e2e-8-1 entry, optional reference-doc paths). Mandates absolute paths so the generator can Read without prefix-resolution retries.

## Validations rationale

The task's `validations` array is `[]` because the deliverable is markdown/YAML only — no automated test coverage applies. Mirrors the discipline of e2e-4-1 (route authoring) and e2e-7.6-1 (template editing) which also had empty validations and used the markdown-only evaluator variant.

The decision to skip Phase Po is the load-bearing variant choice. The skip rationale is documented in the evaluator prompt itself (per the markdown-only template's "Phase Po Skip Rationale" section): the lessons corpus is project-local context paired with the praxis framework per the `.frameworks/<name>/` ↔ `.context/<name>/` convention; lesson detail files cite this project's own task IDs and file paths verbatim, and treating those as portability leakage would require an inverted-grep allowlist that effectively re-implements the grep in inverted form.

## Prompt design choices

The generator prompt is optimised for a specific failure mode: a generator that, faced with a 1500-word research briefing naming 8 candidate lessons, defaults to authoring all 8 mechanically rather than exercising judgement. The prompt explicitly instructs the generator to author candidates 1, 2, 3, 5, 8 (the genuinely-new patterns the orchestrator already vetted) and decide candidates 4, 6, 7 case-by-case by reading the adjacent existing lesson detail file before deciding to fold-in or author-separately. This case-by-case framing is the antidote to mechanical compliance — the briefing is a menu, not a quota.

The Acceptance Reasoning section is load-bearing because the evaluator's Phase A Two-Pass Acceptance Audit Pass 1 reads it directly and Pass 2 independently re-verifies. The eleven acceptance criteria in `manifest.yaml` are the contract; a boilerplate Acceptance Reasoning that doesn't structurally map each criterion is the failure mode the `two-pass-acceptance-audit` discipline catches. Per the phase review's MEDIUM finding, the prompt was revised after first authoring to include an explicit enumeration-shape example (criterion 1 worked through end-to-end with the `ls` verification, the file-list citation, the count-confirmation, and the case-by-case framing for candidates 4/6/7). The example anchors the discipline at concrete file evidence rather than leaving the generator to derive the shape from the lesson reference alone.

The two static-context files are deliberately structured as a briefing (Section 1: existing index; Section 2: candidate menu; Section 3–4: defer recommendations; Section 5–6: carry-forwards; Section 7: file-path surface) rather than a flat reference. The generator should read the briefing once at the start, internalise the case-by-case framing, and refer back to specific sections as needed. The predecessor-output.md file complements the briefing by carrying verbatim shapes (index header lines, entry-shape example, template six-section structure) so the generator can author without re-reading the templates at runtime.

The orchestrator decided to defer all three optional reference docs (report-shape.md, cleanup-contract.md, docker-preflight.md) and recommend no-op on the diagram update. The generator may override either decision with rationale; the prompt's defer-with-rationale framing makes the override auditable rather than silent.

## Concerns and risks

- **Lesson-count under-shoot risk**: the briefing recommends 5–8 lessons. If the generator decides to author fewer than 5, the evaluator's Phase A criterion 1 ("5–8 new lesson detail files") will flag, and the generator will need to either author additional candidates or escalate the count divergence as a deviation. The case-by-case fold-in framing for candidates 4/6/7 means the realistic minimum is 5 (candidates 1, 2, 3, 5, 8 are author-not-fold), but if the generator decides candidate 3 should fold into the existing `bundle-rebuild-precondition-for-typescript-regressions` lesson (the briefing flags this as possible after reading), the count could drop to 4.

- **Briefing accuracy risk**: the orchestrator-supplied briefing was authored by a research subagent from handoff content. While the subagent verified phase evidence file paths exist, individual quotes may have minor paraphrase. The generator should re-read a specific handoff if a quote is load-bearing for the lesson's authority. The briefing explicitly invites this when needed.

- **A10 status decision risk**: A10 is currently `Invalidated` after Phase 7.6 e2e-7.6-3's third MISSED verdict with C5 (PHP architectural pre-emption). The generator's audit decision must reconcile against this — either retain Invalidated with carry-forward to Phase 9 (default recommendation), revise to "Invalidated-deferred-to-Phase-9-architectural-review" with explicit rationale, or in the unlikely case that Phase 8 surfaces new evidence, change to Confirmed. The prompt makes the default explicit but allows override.

- **Phase 7.6 carry-forward "review-driven phase carve-out pattern" lesson**: optional Candidate 9 (proposed id `review-driven-phase-carve-out-pattern`) is flagged as optional in the briefing because the orchestrator did not pre-decide. If the generator decides to author it, the count tips toward 8; if not, the count stays in [5, 7]. Either is acceptable.

- **Diagram-update no-op risk**: the briefing recommends no diagram update. If the generator silently skips the diagram without recording the no-op decision, Step 4 (Diagram Evaluation) in the documentation step will flag a silent omission. The generator prompt makes the no-op decision explicit and instructs documentation in the handoff.

- **Optional reference docs override risk**: if the generator overrides the defer recommendation and authors one or more of the three reference docs, the documentation handoff Files Changed section must list the file paths and the override rationale. Silent authoring without rationale is a Phase A criterion 11 finding.
