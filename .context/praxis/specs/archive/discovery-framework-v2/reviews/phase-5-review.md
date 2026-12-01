# Phase 5 Review — discovery-framework-v2

## Summary

Phase 5 lands cleanly across all three implementation tasks. The init SKILL now seeds `.context/discovery/categories/` with four per-category guidance files, the four v1 category SKILL directories are removed (~874 lines deleted), and `routes.md` correctly reflects the six surviving routes with a discovery orchestrator whose trigger surface carries the union of v1 discovery plus the four deleted category SKILLs' triggers (41 phrases). All four verification appendices pass mechanically. The single Medium-severity finding is that A6 in the spec's Assumption Validation Log remains "Pending" at Phase 5 close despite Phase 5 being its named validation point.

## Changes Overview

Phase 5 landed in three commits:

- **`a84fabca` [df2-5-1]**: Four surgical Edits to `.frameworks/discovery/routes/init/SKILL.md` adding the per-category guidance scaffolding (Step 2 directory list extension 6→7 items; Step 3 third recursive copy operation; Step 4b verification table row 11; Step 5 success report Copied list third entry; Step 4 intro orphan "both"→"all three" fix).
- **`f3e9f4b8` [df2-5-2]**: Four `git rm -r` invocations removed the v1 category SKILL directories (`discovery-{identity,positioning,audience,messaging}/`), totalling 874 deleted lines. Two in-scope dangling-reference fixes applied to `init/SKILL.md` (one pointer update inside an inline File 2 YAML comment block) and `category-retrospective/SKILL.md` (three pointer updates: Element 1 canonical-source citation, audience facilitator-notes paragraph, Boundaries section) — pointers narrowed from the four deleted category SKILLs to the surviving `discovery-framework` SKILL.
- **`4bb251ad` [df2-5-3]**: Two surgical Edits to `.frameworks/discovery/routes.md` — Status paragraph v1→v2 framing rewrite ("nine routes"→"six routes"; "four category-session skills"→"unified `discovery-framework` SKILL") and Workshop section collapse (five v1 H3 entries → two v2 entries: `[discovery]` orchestrator + `[discovery-framework]`). Bootstrap, Evolution, and Synthesis sections preserved byte-for-byte. Discovery orchestrator trigger surface carries 41-phrase union (5 v1 base + 8 identity + 9 positioning + 9 audience + 10 messaging).

## Validation Results

| Check | Result | Notes |
|-------|--------|-------|
| type-check | N/A | markdown/YAML deliverable; not applicable |
| lint | N/A | markdown/YAML deliverable; not applicable |
| tests | N/A | markdown/YAML deliverable; not applicable |
| build | N/A | markdown/YAML deliverable; not applicable |
| Phase 5-Specific Appendix A (six-route verification) | PASS | All four bare-form ripgreps return zero hits; directory listing returns exactly six route directories; `rg -c '^- \['` on `routes.md` returns 6 |
| Phase 5-Specific Appendix B (init SKILL integration audit) | PASS | All seven sub-checks pass (Step 2 has 7 items, third copy operation present, Step 4b has 11 rows, Step 5 reports "Created 7 directories", File-N-of-M headings unchanged at 8) |
| Phase 5-Specific Appendix C (trigger-phrase coverage audit) | PASS | All four v1 discovery base phrases + all four category-themed words + framework-id aliases (ikigai, dunford, storybrand, empathy map, cx journey) present in `[discovery]` H3 entry |
| Phase 5-Specific Appendix D (A6 advancement) | FAIL | A6 row in spec.md line 56 still reads "Pending" with no Outcome — see M1 below |

## What's Good

- **Anchor compliance was strong across df2-5-1 (4 anchor blocks) and df2-5-3 (2 anchor blocks)**: df2-5-3's two anchors matched byte-for-byte with no re-derivation; df2-5-1 had a single non-uniqueness rejection (Edit 1's six-item directory list matched both Step 2 and Step 4a) that was resolved by adding one extra prose line of surrounding context — exactly the discipline the Verbatim-Anchor Pattern prescribes.
- **The `refactors-replace` lesson was applied at the correct scope by df2-5-2**: the Deletion-List-as-Authorisation-Contract framing produced a clean four-deletion outcome; the Cross-task contract-shift boundary extension sub-pattern was applied at two appropriate levels (within-task: V3 sweep surfaced dangling references that were fixed in scope; across-sibling: routes.md references were correctly deferred to df2-5-3).
- **Sweep completeness is genuinely closed**: independent re-runs of the four bare-form ripgreps (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) against `.frameworks/discovery/` return zero hits. The phase-end state of the framework directory contains no living references to the deleted category SKILL names.
- **Self-containment re-read caught a count-arithmetic orphan**: df2-5-1's self-containment re-read found "running both copy operations" still present in the Step 4 intro after the main Edits shifted to three operations, and corrected it in scope. The post-edit init SKILL has no count-arithmetic contradictions across its four affected surfaces (Step 2 directory list, Step 3 copy operations, Step 4b table, Step 5 success report).
- **Trigger-phrase migration is the documented 41-phrase union**: df2-5-3's migration table enumerates the five source SKILLs' trigger counts (5+8+9+9+10 = 41) and the live `[discovery]` entry carries all 41 phrases including all major category-themed words and framework-id aliases. Category-session-specific phrases (e.g., "run identity session") were correctly excluded per the v2 per-framework framing.

## Section 1: Code Findings

### Critical

No Critical findings.

### High

No High findings.

### Medium

**M1 — A6 Assumption Validation Log row still reads "Pending" at Phase 5 close** (`.context/praxis/specs/discovery-framework-v2/spec.md:56`)

The A6 row reads:

```
| A6 | Init's only behavioural change is dropping the question-ledger seed and adding the four categories seeds | Assumed (high confidence) | Pending | Phase 5 | Read of init SKILL pre- and post-edit; confirm no other behavioural drift | - |
```

Per the spec's "Validated When" column, Phase 5 is A6's validation point. Per the spec's Acceptance Criteria final clause, "All seven Assumption Validation Log rows transition Pending → Confirmed, Refined, or Invalidated by spec close based on Phase 5 and Phase 6 outcomes." Phase 5 has now closed for A6's deliverable surface (df2-4-1 dropped the question-ledger seed, df2-5-1 added the four categories seeds, and the init SKILL is otherwise behaviourally unchanged per the seven sub-checks of Appendix B). The row should have transitioned to "Confirmed" (with rationale citing df2-4-1's question-ledger removal and df2-5-1's categories scaffolding) but remains "Pending" with no entry in the Outcome column.

Severity Medium per the prompt's Appendix D rubric: the Validation Log is the spec's contract for tracking assumption disposition; an unchanged Pending row at the validation phase's close leaves future readers without the evidence that the assumption held.

**Suggested remediation**: At Phase 5 review-fix time, edit the A6 row to read:

```
| A6 | Init's only behavioural change is dropping the question-ledger seed and adding the four categories seeds | Assumed (high confidence) | Confirmed | Phase 5 | Read of init SKILL pre- and post-edit; confirm no other behavioural drift | df2-4-1 removed the question-ledger inline write from Step 3 of init/SKILL.md; df2-5-1 added the third recursive copy operation, the Step 2 categories/ directory entry, the Step 4b table row 11, and the Step 5 success-report categories/ entry. File-N-of-M headings remain at 8 (unchanged), the "eight inline files" prose count is preserved, and no other behavioural surface in init/SKILL.md was modified. |
```

### Low

No Low findings.

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**`refactors-replace` (prescribed for df2-5-2)** — the lesson was applied effectively. The Deletion-List-as-Authorisation-Contract framing was embedded structurally in the generator prompt (four directories named explicitly with `tracked, recursive → git rm -r`; deletion exhaustive and mandatory; cross-grep sweep as closed verification loop). The generator's V3 cross-grep sweep surfaced two dangling-reference cases the Phase 4 sweep had not caught — one in `init/SKILL.md` inside an inline File 2 YAML comment block, three in `category-retrospective/SKILL.md`. The generator correctly applied the within-task Cross-task contract-shift boundary extension sub-pattern by fixing the references in scope rather than deferring (the alternative — leaving surviving routes citing non-existent deleted routes — would have left dead pointers in production prose). The across-sibling boundary was also correctly observed: routes.md references were left for df2-5-3, since that task explicitly owns the rewrite.

The application produced two budget-counted deviations (recorded in tasks/index.yaml `current_count: 2`, `tasks_with_deviations: [df2-5-2]`). Both were narrow pointer updates with no substantive content changes. The lesson's discipline produced the right outcome — the deletions cleared the framework directory cleanly, the surviving routes no longer reference deleted routes, and routes.md's deferral to df2-5-3 was respected.

### Suggested Actions

**No new lessons recommended.** Phase 5 did not surface a novel pattern. The friction points encountered (non-unique Edit anchors, rg exit-code-1 on zero matches, ANSI-colored ls output, evaluator S1 rule wording vs in-scope lesson-required modifications) are minor template-surface refinements rather than process-level lessons. They are surfaced as suggestions in Section 3 below.

**Sharpening recommendation for `refactors-replace`**: the lesson's Cross-task contract-shift boundary extension sub-pattern primarily worked from React component branches + type unions + unit tests + integration assertions (the ifm-6 worked example). Phase 5 of this spec demonstrated the same shape applied to **prose-level pointer references inside surviving markdown SKILLs** (canonical-source citations, route-identifier mentions, code-block-embedded comments). The sub-pattern generalises but the lesson's prose currently names only code-shaped consumer surfaces. A minor sharpening would add "prose-level pointer references inside surviving markdown documents (canonical-source citations, route-identifier mentions, code-block-embedded comments)" to the enumerated consumer surfaces in the Discipline section. This is an optional refinement — the application worked correctly here without the sharpening.

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**df2-5-1** (Update init SKILL to seed categories) — `generator/skill-implementation.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md`

- **Prompt effectiveness**: Strong. Four anchor blocks landed on first attempt; one non-uniqueness rejection (Edit 1, the duplicate six-item directory list appearing in Step 2 and Step 4a) was resolved by adding surrounding prose context — the canonical Verbatim-Anchor Pattern fallback. The four template files at `.frameworks/discovery/templates/categories/{cat}.md` were verified to exist before any Edit fired (the Predecessor Output Runtime-Read Pattern). The Step 4 intro orphan "both"→"all three" fix surfaced via the self-containment re-read step — exactly what that step exists for.
- **Prompt issues**: One. The duplicate-list anchor non-uniqueness was an authoring artefact; the generator's process-reflection suggestion to include one extra prose line in anchor blocks where the list shape repeats is a sound template-level refinement.
- **Template catalogue usage**: `skill-implementation.md` matched the task shape precisely. The Verbatim-Anchor Pattern is the right discipline for four surgical Edits inside an existing SKILL file.
- **Validations accuracy**: Empty array correctly applied per markdown-only convention. The evaluator's seven Phase S sub-checks plus three Phase P checks plus four Phase Q checks were substantively load-bearing — every check returned a verifiable outcome with cited line numbers.

**df2-5-2** (Delete four category SKILL directories) — `generator/refactor.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md`

- **Prompt effectiveness**: Strong. All four `git rm -r` invocations succeeded on first attempt with no sandbox denial. The Deletion-List-as-Authorisation-Contract framing produced a clean four-deletion outcome. The V3 cross-grep sweep surfaced two dangling-reference cases that the Phase 4 sweep had not caught (the inline File 2 YAML comment block; the four category-retrospective surfaces) — the sweep discipline did exactly what it was designed to do.
- **Prompt issues**: One template-level refinement opportunity surfaced by the evaluator: the S1 rule ("extra M entries indicate scope drift") does not distinguish between unexpected scope drift and lesson-required in-scope fixes. The evaluator correctly adjudicated this in Phase Q but flagged a Phase-S-wording refinement in their process reflection. Also surfaced by both generator and evaluator: routes.md lives at `.frameworks/discovery/routes.md` (one level up from `routes/`), but the S2 expected-listing prompt phrasing implies it sits inside `routes/`. This is a one-line prompt fix.
- **Template catalogue usage**: `refactor.md` matched precisely. The Deletion-List-as-Authorisation-Contract is the right discipline for a four-deletion task.
- **Validations accuracy**: Empty array correct. The evaluator's six Phase S sub-checks (S1-S6) plus four Phase Q sub-checks were load-bearing. Phase P was correctly marked N/A by design (wholesale directory deletion has no comparable shape in the corpus).

**df2-5-3** (Rewrite routes.md catalogue) — `generator/skill-implementation.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md`

- **Prompt effectiveness**: Strongest. Both anchors matched byte-for-byte; no re-derivation required. The Predecessor Output Runtime-Read Pattern was correctly applied (the generator read df2-1-1's and df2-2-1's iter-2 generator results to confirm the SKILL frontmatter descriptions, then verified df2-5-2 had landed via `ls .frameworks/discovery/routes/`). The trigger-phrase migration was the documented 41-phrase union derived from the static-context migration map with runtime cross-verification.
- **Prompt issues**: Minor. The generator's process-reflection noted that rg's exit-code-1 (zero matches) appeared as "Exit code 1" in Bash output and could be misread as a tool failure. This is a Bash/rg behaviour pattern, not a prompt issue. The evaluator surfaced one shell-escaping note (the dot in `.context/discovery` inside an rg pattern string is a regex metacharacter that happens to match correctly but the prompt's quick-verification command had a silent edge case).
- **Template catalogue usage**: `skill-implementation.md` matched precisely. The Verbatim-Anchor Pattern is the right discipline for two surgical Edits inside an existing markdown catalogue.
- **Validations accuracy**: Empty array correct. The evaluator's six Phase S sub-checks plus three Phase P checks plus four Phase Q checks were load-bearing — every check returned a verifiable outcome.

### Manifest Summary

| Task | Base | Generator | Evaluator | Documentation | Customisations |
|------|------|-----------|-----------|---------------|----------------|
| df2-5-1 | standard-pipeline.yaml | skill-implementation.md | prompt-markdown-only.md | standard.md | 6 |
| df2-5-2 | standard-pipeline.yaml | refactor.md | prompt-markdown-only.md | standard.md | 7 |
| df2-5-3 | standard-pipeline.yaml | skill-implementation.md | prompt-markdown-only.md | standard.md | 7 |
| df2-5-review | (this task) | — | review/phase-review.md | — | — |

All three implementation tasks used `templates/base/standard-pipeline.yaml` plus the canonical generator+evaluator+documentation triplet. df2-5-2 invoked `refactor.md` (deletion-shaped); df2-5-1 and df2-5-3 invoked `skill-implementation.md` (in-place-Edit-shaped). All three used `prompt-markdown-only.md` for the evaluator and `standard.md` for documentation — the canonical selection for markdown-only deliverables.

### Pattern Observations

**Verbatim-Anchor Pattern at scale** — Phase 5 applied six anchor blocks total (4 in df2-5-1, 2 in df2-5-3). Five matched byte-for-byte on first attempt; one (Edit 1 in df2-5-1) hit a duplicate-list non-uniqueness that was resolved with one extra prose line of surrounding context. The pattern's discipline ("if drifted, re-derive from live file") was not invoked at all — anchor compliance was 100% (with the one non-uniqueness rejection being an authoring artefact, not anchor drift). This is a strong signal that the pattern scales to multi-Edit surgical tasks.

**Sweep-completion verification chain** — df2-5-2's V3 cross-grep sweep + df2-5-3's S4 zero-hits-across-routes.md sweep form a two-stage closed verification loop. The first stage (df2-5-2) caught the inline-code-block dangling references the Phase 4 sweep had missed. The second stage (df2-5-3) confirmed the same four ripgreps return zero hits across the entire routes.md after the rewrite. The chain is the spec's Phase 4 sweep-clause acceptance criterion realised at Phase 5 close.

**Default-skip Phase Po recurrence** — Phase 5 brought the cumulative count to twelve consecutive default-skip applications (three more across df2-5-1, df2-5-2, df2-5-3 atop the prior nine). The default-skip rationale is now well-established for praxis-framework markdown tasks; the codification should be tightened further (see Specific Recommendations below).

### Specific Recommendations

**No specific template recommendations are mandatory.** Phase 5 stayed within the catalogue with no unexpected pattern surfacing. Three optional refinements surfaced via process reflections:

1. **`templates/generator/skill-implementation.md` Verbatim-Anchor Pattern** — add a note that anchor blocks targeting list structures that repeat across multiple file regions (e.g., the same numbered list in a "do" section and a "verify" section) should include one extra line of surrounding prose context to prevent the Edit-tool non-unique match rejection. Optional, low priority — the existing "include at least three surrounding lines of context" guidance covers most cases; this is a minor sharpening for duplicate-list edge cases.

2. **`templates/evaluator/prompt-markdown-only.md` S1 rule wording** — clarify that "extra M entries" indicate scope drift **except** when documented as in-scope refactors-replace fixes in the generator handoff (in which case they are adjudicated in Phase Q). The evaluator correctly handled this in df2-5-2 but flagged the wording ambiguity. Optional, low priority — the evaluator's judgment handled it correctly, but a one-line wording refinement would prevent the false-positive tension on iteration 1 for future deletion-shaped tasks.

3. **Phase Po default-skip codification** — twelve consecutive applications is enough recurrence to graduate the default-skip from "codified rationale" to "skip-by-default for praxis-framework markdown tasks unless an explicit project-bound identifier surfaces in the deliverable text." The evaluator template could carry an explicit Phase Po skip clause for the `praxis-framework markdown` task family with a one-paragraph rationale, rather than requiring each task's prompt to embed the full nine-recurrence default-skip rationale verbatim. Optional, medium priority — the cognitive cost of re-deriving the rationale each task is now well above the cost of codifying it once at the template level.

## Phase 5-Specific Analyses

### Appendix A: Six-Route Verification

**Method**: re-ran the directory listing and the four bare-form ripgreps independently.

**1. Directory listing** — `ls .frameworks/discovery/routes/`:

```
category-retrospective
discovery
discovery-framework
init
review-questions
synthesise-foundation
```

Exactly six route directories. (Note: `routes.md` lives at `.frameworks/discovery/routes.md`, one level up from `routes/`, not inside the `routes/` directory itself. The prompt's expected listing implied `routes.md` was inside `routes/`; the actual structure places it in the parent. This is a prompt-description discrepancy, not a deliverable issue.)

**2. Route-link bullet count** — `rg -c '^- \[' .frameworks/discovery/routes.md`:

```
6
```

Exactly six route-link bullets. PASS.

**3. Four bare-form ripgreps across `.frameworks/discovery/`**:

| Ripgrep | Result |
|---|---|
| `rg -F "discovery-identity" .frameworks/discovery/` | zero matches |
| `rg -F "discovery-positioning" .frameworks/discovery/` | zero matches |
| `rg -F "discovery-audience" .frameworks/discovery/` | zero matches |
| `rg -F "discovery-messaging" .frameworks/discovery/` | zero matches |

All four return zero hits. PASS.

**Appendix A overall: PASS.**

### Appendix B: Init SKILL Integration Audit

**Method**: re-ran df2-5-1's seven Phase S sub-checks independently against the post-Phase-5 init SKILL.

| # | Check | Result |
|---|-------|--------|
| 1 | Step 2 directory list — 7 numbered entries | PASS — lines 66-72 enumerate exactly seven entries with `.context/discovery/categories/` as item 2 |
| 2 | Step 3 "write the **eight** inline files" — one hit | PASS — single hit at line 80 |
| 3 | Step 3 third copy operation — `cp -r .frameworks/discovery/templates/categories` — one hit | PASS — single hit at line 573 |
| 4 | Step 3 post-copy summary — "After all three copies complete" — one hit | PASS — single hit at line 578 |
| 5 | Step 4b table — 11 rows | PASS — read of lines 606-618 confirms exactly eleven data rows, with row 11 enumerating identity.md, positioning.md, audience.md, messaging.md |
| 6 | Step 5 "Created 7 directories" — one hit; "4 per-category guidance files" — two hits | PASS — `Created 7 directories` at line 639 (one hit); `4 per-category guidance files` at lines 641 and 656 (two hits) |
| 7 | File-N-of-M headings — 8 lines, all "of 8" | PASS — exactly eight `### File N of 8` headings at lines 82, 180, 242, 284, 366, 398, 444, 491 |

All seven sub-checks pass. **Appendix B overall: PASS.**

### Appendix C: Trigger-Phrase Coverage Audit

**Method**: read the post-edit `[discovery]` H3 entry in `.frameworks/discovery/routes.md` (line 21) and verified the trigger surface against the required minima.

**v1 discovery orchestrator base phrases (4 required)**:
- "run discovery" — present
- "start discovery" — present
- "continue discovery" — present
- "open discovery" — present

**Category-themed words (4 required)**:
- "identity" — present
- "positioning" — present
- "audience" — present
- "messaging" — present

**Framework-id aliases (at least one from each category)**:
- "ikigai" (identity) — present
- "dunford" (positioning) — present
- "ideal-client" / "empathy map" / "cx journey" (audience) — all three present
- "storybrand" / "value proposition" (messaging) — both present

No category-themed words or framework-id aliases are missing. The trigger surface carries the documented 41-phrase union. **Appendix C overall: PASS.**

### Appendix D: A6 Assumption Validation Log Advancement

**Method**: read row A6 in `.context/praxis/specs/discovery-framework-v2/spec.md` line 56.

Current state:

```
| A6 | Init's only behavioural change is dropping the question-ledger seed and adding the four categories seeds | Assumed (high confidence) | Pending | Phase 5 | Read of init SKILL pre- and post-edit; confirm no other behavioural drift | - |
```

The "Current Status" column reads "Pending" and the "Outcome" column reads "-". Per the prompt's Appendix D rubric, this is a Medium-severity finding — the row should have transitioned to "Confirmed" at Phase 5 close, since:

- df2-4-1 (Phase 4 sweep) dropped the question-ledger seed from init/SKILL.md — verified by Appendix B's sub-check 7 (the "of 8" File-N-of-M headings show the eight inline files; the v1 ninth inline file that contained the question-ledger template was removed by the sweep).
- df2-5-1 added the four categories seeds — verified by Appendix B's sub-checks 3, 4, 5, 6 (third copy operation at line 573, post-copy summary at line 578, 11th table row, success report categories entries).
- The init SKILL is otherwise behaviourally unchanged — verified by Appendix B's sub-check 2 (the "eight inline files" prose count is preserved) and sub-check 7 (all eight File-N-of-M headings unchanged at "of 8").

Together, these constitute exactly the assumption A6 claimed (drop the question-ledger seed + add the four categories seeds + otherwise behaviourally unchanged). The verdict that should have been recorded is **Confirmed**, with rationale citing df2-4-1's question-ledger removal and df2-5-1's categories scaffolding.

This is captured as **M1** in Section 1 (Code Findings → Medium).

**Appendix D overall: FAIL** (A6 advancement was missed; Medium-severity finding recorded).

## Recommendation

**REQUEST_CHANGES**

One Medium-severity finding (M1) must be addressed before Phase 5 review can close:

- Update row A6 in `.context/praxis/specs/discovery-framework-v2/spec.md:56` to transition "Pending" → "Confirmed" with grounded rationale citing df2-4-1's question-ledger seed removal and df2-5-1's categories scaffolding (third copy operation, Step 2 directory list extension, Step 4b table row 11, Step 5 success-report Copied list third entry), plus confirmation that the init SKILL is otherwise behaviourally unchanged (eight inline files preserved, File-N-of-M headings at "of 8").

No other findings. All four Phase 5-specific appendices pass mechanically; the three implementation tasks landed cleanly with strong anchor compliance, correct sweep-completion verification, and effective application of the `refactors-replace` lesson.

Once M1 is remediated (single-line edit to one row in spec.md plus a rationale entry in the Outcome column), the phase is ready to close as PASS.
