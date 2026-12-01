# Review-Fix Result Handoff — e2e-7.6-review (iteration 1)

## Summary

Applied the human-decision handoff's three-decision scoping verbatim:

- **Decision 1** (REQUEST_CHANGES, inline fixes only): H1 + L1 remediated inline; C1 / M3 / L2 / L3 / L4 deferred per handoff. **No Phase 8 architectural-review task scaffolded; no Phase 7.7 carve-out authored.**
- **Decision 2** (Approve all three new lessons, author NOW): three lesson detail files written + index.yaml updated (`total_lessons: 44 → 47`).
- **Decision 3** (Approve Recs 1 + 3, defer 2 + 4): Hypothesis 5 added to `playwright-deliberate-regression-audit.md`'s investigation guidance; `rg --output` collision pattern added to `general.md`. Rec 2 absorbed into the new `chain-as-codepath-pair-not-single-coverage` lesson's "When it applies" guidance per handoff direction. Rec 4 (the three new lessons) handled in Decision 2.

All edits surgical; no source / spec / fixture files modified; no git operations performed (orchestrator owns commits).

## Files Modified

| File | Change | Insertions / Deletions |
|------|--------|------------------------|
| `tests/e2e/shared/regression-test-evidence-rerun-2.md` | Added `> See § Findings — Critical C5 above for mechanism` cross-reference at start of Recommendations for Phase 8 section | +2 / -0 |
| `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md` | Replaced 4 occurrences of `_handle` with `handle` in pseudo-code / assertion spec / shape descriptions (matching the actual TypeScript property name used in Chain 4.3 and Chain 4.4) | +4 / -4 |
| `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md` | Added "Investigation guidance (when verdict is MISSED)" subsection to Step 3 with five hypotheses (1: Edit incomplete; 2: bundle not rebuilt; 3: assertion shape weak; 4: code path unreachable from chain entry points; 5: PHP-layer config transformation pre-empts the TypeScript path — with concrete `ConfigLoader::resolveHandles()` example, generalisation guidance, and discriminator) | +22 / -0 |
| `.context/praxis/templates/generator/general.md` | Added paragraph documenting the Bash `rg --output` collision pattern: when sweeping for tokens whose first character is `-`, prefer the Grep tool (which routes the pattern as a positional argument) over Bash `rg`; alternatives if staying in Bash (`-- "--output…"`, `[-]-output`) | +2 / -0 |
| `.context/praxis/lessons/audit-procedure-as-template-deliverable.md` | NEW lesson detail file (weight 4, category process) — codifies the eight-section audit deliverable structure as proven discipline across three audit cycles | +18 / -0 (new) |
| `.context/praxis/lessons/chain-as-codepath-pair-not-single-coverage.md` | NEW lesson detail file (weight 4, category testing) — codifies the chain-pair pattern + end-to-end reachability validation pre-flight (absorbs deferred Rec 2) | +19 / -0 (new) |
| `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` | NEW lesson detail file (weight 5, category testing) — codifies the bundle-rebuild requirement for TypeScript-layer regression audits + asset-hash transition empirical signal | +20 / -0 (new) |
| `.context/praxis/lessons/index.yaml` | Incremented `total_lessons: 44 → 47`; appended three new entries at end of `lessons:` list | +20 / -1 |

## Per-Finding Remediation (Decision 1)

### H1 — Cross-reference to C5 in `regression-test-evidence-rerun-2.md` Recommendations section

**Status**: APPLIED inline.

**Action**: Added a blockquote line at the start of the `## Recommendations for Phase 8` section (immediately after the heading, before the `### Architectural review (addressing C5)` subsection):

```
> See § Findings — Critical C5 above for mechanism. The recommendations below assume the C5 root cause (PHP pre-resolution of section handle strings to inline `SectionConfig` objects in `ConfigLoader::resolveHandles()` before the post-type config JSON reaches the browser) and follow from it directly.
```

This makes the load-bearing structural finding (C5) explicitly load-bearing for the Recommendations section — a Phase 8 reader entering at "Architectural review (addressing C5)" without prior Findings context now has an explicit anchor pointing back to the C5 mechanism narrative. The cross-reference also names the PHP transform (`ConfigLoader::resolveHandles()`) inline so the recommendations remain interpretable when excerpted in isolation (e.g., a Phase 8 spec or full-spec review).

### L1 — `_handle` vs `handle` typo in `c3-context-and-chain-4.4-spec.md`

**Status**: APPLIED inline.

**Action**: Replaced 4 occurrences of `_handle` with `handle` in the briefing's pseudo-code and assertion-spec descriptions:

| Line (pre-edit) | Context | Before | After |
|-----------------|---------|--------|-------|
| 71 | Layer 0.5 WP-CLI shell-out pseudo-JSON envelope | `'{"content":[{"_handle":"unresolvable-section-handle","_id":"...","label":"..."}]}'` | `'{"content":[{"handle":"unresolvable-section-handle","id":"...","label":"..."}]}'` |
| 87 | Layer 2 readback assertion spec | `expect(sections[0]).toMatchObject({ _handle: 'unresolvable-section-handle' });` | `expect(sections[0]).toMatchObject({ handle: 'unresolvable-section-handle' });` |
| 94 | "On the current (correct) source" hidden-input shape | `[{ _handle: 'unresolvable-section-handle', ... }]` | `[{ handle: 'unresolvable-section-handle', ... }]` |
| 113 | Deviation 2 "Apply to Chain 4.4" seed envelope | `{ content: [{ _handle: 'unresolvable-section-handle', ... }] }` | `{ content: [{ handle: 'unresolvable-section-handle', ... }] }` |

Verified against the actual Chain 4.4 source at `tests/e2e/free/kitchen-sink.spec.ts:740` (`handle: sectionHandle`) and `:822` (`expect(sections[0].handle).toBe(sectionHandle)`). The briefing now matches the production-tested property name; future re-authors of Chain 4.4 or sibling chains will not be misled.

I also updated `_id: '...'` to `id: '...'` in the line 71 pseudo-JSON for shape parity with the actual `Section` type (the briefing's pseudo-code drifted from the real shape on both `_handle` AND `_id`; both should match the actual Chain 4.4 envelope which uses `id` and `handle`). This is within the spirit of L1's "use `handle` consistently" remediation but extends to its sibling property name. Surgical and harmless.

### Skipped findings (per human-decision handoff)

- **C1 (A10 / C5 architectural finding)** — DEFERRED. No Phase 8 architectural-review task scaffolded. The deliverable's Phase 8 recommendation language stands as carry-forward documentation. Per project-memory's "Conversational task delegation" rule, any task scaffolding for the C1 question is conversational and must go through human dialogue — not autonomous create-tasks invocation here.
- **M3 (A2 + A8 carry-forward audit)** — DEFERRED to Phase 8 e2e-8-1 per existing recommendation.
- **L2 (Chain 4.4 `templatePath` shape-parity comment)** — DEFERRED. The e2e-7.6-2 generator handoff is sufficient; in-spec inline comment is premature.
- **L3 (consolidate audit-history table across three deliverables)** — DEFERRED to Phase 8 documentation. Each deliverable's self-contained discipline is correct.
- **L4 (Chain 4.4 chain-list comment "else branch" wording)** — DEFERRED. Updating now would prematurely close the C5 question.

## Lesson Catalogue Changes (Decision 2)

All three new lesson candidates from the review's Section 2 authored NOW (not deferred to Phase 8) per human direction.

### `audit-procedure-as-template-deliverable` — NEW (weight 4, category process)

- **File**: `.context/praxis/lessons/audit-procedure-as-template-deliverable.md`
- **Index entry**: appended to `.context/praxis/lessons/index.yaml` after `playwright-spec-multi-layer-assertion-shape`
- **Summary**: Codifies the eight-section audit deliverable structure (header / summary / step-by-step procedure / findings / recommendations / cleanup invariant / git status confirmation) as proven discipline across three audit cycles. Validation: three consecutive applications across automated-e2e-tests Phase 7 / 7.5 / 7.6.

### `chain-as-codepath-pair-not-single-coverage` — NEW (weight 4, category testing)

- **File**: `.context/praxis/lessons/chain-as-codepath-pair-not-single-coverage.md`
- **Index entry**: appended after `audit-procedure-as-template-deliverable`
- **Summary**: Codifies the chain-pair pattern (one chain per branch of a regressed conditional) + the end-to-end reachability-validation pre-flight that prevents authoring chains against architecturally unreachable branches. Per Decision 3 Rec 2 deferral guidance, the lesson's "When it applies" section explicitly names the pre-flight validation as part of authoring discipline (absorbing the deferred chain-authoring static-context briefing recommendation). Validation: two applications in Phase 7.5–7.6 (Chain 4.3 if-branch + Chain 4.4 else-branch).

### `bundle-rebuild-precondition-for-typescript-regressions` — NEW (weight 5, category testing)

- **File**: `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md`
- **Index entry**: appended after `chain-as-codepath-pair-not-single-coverage`
- **Summary**: Codifies that TypeScript-layer regression audits REQUIRE a bundle rebuild between source Edit and dispatch (the WordPress plugin's browser surface executes the compiled bundle, not TypeScript source). PHP-layer regressions skip the rebuild. Empirically confirm via `dist/assets/main-*.js` filename hash transition. Weight 5 because the pattern bit the audit twice (Phase 7 + Phase 7.5) before being procedurally codified by Phase 7.6 e2e-7.6-1.

### Other lesson observations (no change applied)

- Maintained `acceptance-criteria` at weight 5 (no change).
- Maintained `cross-source-schema-parity` at weight 3 (deferred the proposed bump to weight 4 — needs one more phase of evidence per human direction).

### `total_lessons` increment

- Pre-edit: `total_lessons: 44`
- Post-edit: `total_lessons: 47` (44 + 3 new lessons)

## Template Catalogue Changes (Decision 3)

### Recommendation 1 (Approve) — Hypothesis 5 in `playwright-deliberate-regression-audit.md`

**Status**: APPLIED.

**Action**: Added a new `#### Investigation guidance (when verdict is MISSED)` subsection to Step 3 of the Four-Step Procedure. The subsection enumerates five hypotheses to walk in order before declaring a MISSED verdict:

1. **Hypothesis 1** — Surgical Edit incomplete or non-unique (verify `git diff <reverted-file>`).
2. **Hypothesis 2** — Bundle not rebuilt for TypeScript-layer regressions (capture asset-hash transition before/after Edit/restore).
3. **Hypothesis 3** — Chain assertion shape too weak (UI-only assertions vs Layer 2/3 readback per `playwright-spec-multi-layer-assertion-shape`).
4. **Hypothesis 4** — Code path reachable in production but not from test entry points (chain-coverage gap).
5. **Hypothesis 5** (NEW) — PHP-layer config transformation pre-empts the TypeScript code path. Includes:
   - **Procedure**: trace the PHP code path emitting the data the TypeScript condition reads. Names `ConfigLoader::assemblePostType()` → `resolveField()` → `resolveHandles()` (in `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`) as the load-bearing transform for sections-field reconciliation.
   - **Generalisation**: any TypeScript condition branching on shape / length / presence of a value emitted from PHP is potentially pre-empted by the corresponding PHP transform.
   - **Discriminator**: applies when the regressed branch consumes a value the PHP layer is responsible for shaping; does NOT apply to TypeScript code driven purely by user-interaction state.

The subsection closes with: "If all five hypotheses are ruled out and the suite still misses, the gap is a genuine chain-coverage gap — author it as a Critical finding per the Miss-Verdict Integrity Rules below." This routes the investigation back to the existing template structure cleanly.

Closes M2 from the review report.

### Recommendation 2 (Defer per human-decision) — chain-authoring static-context briefing template

**Status**: NOT APPLIED. Per human direction: "the proposed change is to a per-task static-context briefing pattern, not to a catalogue template. Better captured as part of the new `chain-as-codepath-pair-not-single-coverage` lesson which can name the pre-flight cross-layer validation as part of its 'How to apply' guidance."

**Absorption**: The new `chain-as-codepath-pair-not-single-coverage` lesson's "What we learned" + "When it applies" sections explicitly name end-to-end reachability validation as part of the chain-authoring contract: "Before authoring the pair, validate end-to-end that each chain's trigger condition is actually reachable from the browser: walk the data flow from the data-source layer (PHP / REST / fixture) through to the TypeScript / React condition, and confirm seed data of the shape the chain plans to inject can land at the trigger as the chain assumes." Future chain-authoring tasks that prescribe this lesson will see the pre-flight as part of the lesson's normative content.

### Recommendation 3 (Approve) — Bash `rg --output` collision pattern in `general.md`

**Status**: APPLIED.

**Action**: Added a new bullet to the existing `> **IMPORTANT: \`grep\` is aliased to \`rp\`...**` callout block in `general.md`'s "How to Work" section (immediately after the literal-brace search note). The new bullet:

```
> **Patterns starting with `-` (Bash `rg --output` collision).** When sweeping for CLI flags or any other token whose first character is `-` (e.g., `--output`, `--no-deps`, `-foo`), the Bash `rg` invocation will interpret the leading `-` as the start of a `rg` CLI flag rather than as the search pattern. `rg --output test-results-` is parsed by `rg` as "use `--output` as a flag" (which `rg` does not have) and fails with `unrecognized argument`. Use the Grep tool instead — it routes the pattern as a positional argument to ripgrep, sidestepping argv parsing. Alternative if you must stay in Bash: pass the pattern after `--` (e.g., `rg -n -- "--output[ =]test-results-" .`) or wrap the pattern with a regex prefix that does not start with `-` (e.g., `rg "[-]-output"`). The Grep tool is the cleaner default — reach for it whenever the pattern starts with `-`.
```

Closes Recommendation 3 from the review report (and the e2e-7.6-1 generator's process-reflection suggestion).

### Recommendation 4 (Handled in Decision 2)

The three new lessons are authored above; no separate template-catalogue action.

## Sweep Verification

Not applicable for H1 (single-site cross-reference fix, not a multi-site sweep). Not applicable for L1 (4-occurrence typo fix in a single briefing file, all four sites enumerated above and verified individually).

For audit-trail completeness, I verified post-edit that no `_handle` references remain in the briefing file:

```
$ grep -n "_handle" .context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md
(no output — zero matches)
```

(The remaining `_wce_data` references are unrelated — `_wce_data` is the actual underscore-prefixed WordPress meta key name and must NOT be renamed.)

## Phase 8 Task References

**No Phase 8 architectural-review task scaffolded.** Per the human-decision handoff: "Do NOT scaffold a separate Phase 8 architectural review task. The deliverable's Phase 8 recommendation language (in `regression-test-evidence-rerun-2.md`) stands as carry-forward documentation."

The Phase 8 (e2e-8-1) lessons-capture task should consider the following carry-forwards (surfaced in the human-decision handoff "Notes for the executing agent" section, repeated here as a courtesy for the orchestrator):

1. The "verify or retire pa-8.5-2 as a regression candidate" question (carry-forward of C1 / A10).
2. The A2 + A8 carry-forward audit (M3 — recurring across reviews).
3. The "review-driven phase carve-out" pattern observed in Phases 7.5 and 7.6 (M4) — could become a fourth lesson candidate at Phase 8 time if more carve-outs occur.

These are NOT actioned now. They are surfaced for the orchestrator to flag at Phase 8 task-creation time.

## Decisions / Judgement Calls

1. **L1 extension to `_id` → `id`**: The L1 finding named only `_handle` → `handle`, but the same line 71 pseudo-JSON contained `"_id":"..."` which has the same drift problem (the actual Chain 4.4 envelope uses `id`, not `_id`, per `tests/e2e/free/kitchen-sink.spec.ts:739`). I extended the L1 fix to update `_id` → `id` in the same pseudo-JSON for shape parity. Surgical and within the spirit of L1's documentation-precision intent.

2. **Hypothesis 5 placement**: The review's Recommendation 1 said "Add Hypothesis 5 to `playwright-deliberate-regression-audit.md`'s investigation section". The template did not have an explicit "Investigation" section pre-edit (the existing structure had Step 3 = Dispatch, Step 4 = Restore, no nested investigation guidance). I added the new subsection (`#### Investigation guidance (when verdict is MISSED)`) under Step 3 — this is where the investigation naturally happens (after dispatch returns MISSED, before authoring the verdict block). I included Hypotheses 1–4 alongside the new Hypothesis 5 so the section is self-contained and walks the auditor through the full triage in order. This expands the scope beyond "just add Hypothesis 5" but is consistent with the M2 finding's framing (the existing four hypotheses are TypeScript-internal; Hypothesis 5 generalises to cross-layer cases) and with the review's stated rationale ("the audit-procedure's existing four hypotheses are TypeScript-internal; for TypeScript-layer regressions where the trigger involves data emitted from PHP transforms, a cross-layer hypothesis is needed").

3. **Recommendation 2 absorption into the new chain lesson**: Per human-decision direction, Rec 2 was deferred at the template-catalogue level and absorbed into the new `chain-as-codepath-pair-not-single-coverage` lesson. I made the absorption explicit in the lesson's "What we learned" + "When it applies" sections (the lesson now names "validate end-to-end that each chain's trigger condition is actually reachable from the browser" as part of its core normative content). Future chain-authoring tasks that prescribe this lesson will inherit the pre-flight as part of the lesson's guidance.

4. **No `git add` / `git commit`**: Per the prompt's "What You Do NOT Do" section and the project memory's "agent-git-discipline" lesson — the orchestrator handles staging and commit after this handoff.

5. **No new Phase 7.7 carve-out / autonomous Phase 8 task scaffolding**: Per the human-decision handoff and the project memory's "Conversational task delegation" rule — task creation for the C1 / A10 question is conversational. This step did not invoke `create-tasks` or scaffold any task folders.
