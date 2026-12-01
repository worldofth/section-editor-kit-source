# Full-Spec Review: audit-remediation

## Executive Summary

`audit-remediation` is a verify-then-act cleanup of the 2026-06-12-1 audit's medium/low backlog, and it lands as a coherent, disciplined whole: five independent phases each recorded a verdict before editing, every declared non-goal is demonstrably untouched in the current tree, and the full validation gate is green at HEAD (type-check, lint, build, Vitest 116/116, PHP `make test` 255 tests / 1358 assertions). The spec's central thesis — that an audit's context-free findings are hypotheses, and the earned non-goals are as much a deliverable as the fixes — held end to end, most visibly in Phase 5's exhaustive dual-build verdict table but equally in Phases 1–4's pre-classified buckets. The only closure gap is a single stale AVL row (A4 still reads `Pending` although its validating condition — `boundary-safety-hardening` landing first with no shared-file merge conflict — is now resolvable to a terminal state), which is a fixable Medium; everything else is clean.

## Changes Overview

47 source files changed across the spec (commit range `937ea66f~1..HEAD`; implementation commits `9b5a2dc4` ar-1-1, `55614b90` ar-1-review sibling-fix, `a490f4da` ar-2-1, `02f6be4a` ar-3-1, `6e03358a` ar-4-1, `fc897d17` ar-5-1, `e91d3c4e` ar-5-2). Grouped by phase:

| File | Changes | Assessment |
|------|---------|------------|
| tests/e2e/premium/migrations-recursive-descent.spec.ts | +89/-~ (P1) | PASS — 6 execSync→execFileSync; shared container import; zero residue |
| tests/e2e/premium/mass-migration-admin.spec.ts | +305/-~ (P1) | PASS — 33 sites converted; 7 inline dynamic imports collapsed to one top-level import |
| tests/e2e/premium/mass-migration-content-type-scope.spec.ts | ±21 (P1 review-fix) | PASS — container-literal decoupled to shared config (L1/L2 remediation) |
| tests/e2e/premium/migrations-content-type-tabs.spec.ts | ±17 (P1 review-fix) | PASS — same decoupling |
| src/components/fields/ButtonGroupField.tsx (+.test) | +10 / +107 | PASS — loading/error surfaced inline, gated on showIcon; tests assert render |
| src/components/fields/ColorField.tsx (+.test) | +10 / +107 | PASS — surfaced in PopoverContent, gated on svgPath; tests assert render |
| src/components/fields/ShortcodeField.tsx (+.test) | +8 / +24 | PASS — renders `{error.message}` (Error object); test mocks a real Error |
| src/types/index.ts | +41 | PASS — SectionFailurePath + SectionDescentPath added beside Path; Path unchanged (NOTE only) |
| src/lib/migrations/failures.ts, runner.ts, migrateSections.ts | +2/-2 each | PASS — failure-shape param retyped to SectionFailurePath; field-address Path retained |
| src/admin/mass-migration/MassMigrationPage.tsx (+.test) | +17 / +4 | PASS — PreviewFailure retyped SectionDescentPath + postId/postTitle/editUrl added |
| site/.../Migrations/Runner.php (+RunnerTest.php) | +11 / +1 | PASS — `array $sectionPath = []` param mirror (pre-approved deviation); both emit sites thread it |
| tests/fixtures/migrations/parity-cases.json | +28/-1 | PASS — populated `case 15` (`["hero","hero-1"]`) in PHP emission key order |
| src/components/ui/popover.tsx | -36 | PASS — project-authored Popover trio removed; base quartet + PopoverAnchor intact |
| src/admin/mass-migration/MassMigrationPreviewDialog.tsx (+.test) | -4 / -1 | PASS — themeStylesheetUrl removed (TS + fixture layers) |
| site/.../wp-component-editor-pro/includes/AdminPages.php | -1 | PASS — themeStylesheetUrl wp_localize_script injection removed (PHP layer) |
| site/.../wp-component-editor/includes/AssetLoader.php | +2/-2 | PASS — stale wpi-4-2 comment corrected; parity branch untouched |
| src/hooks/useRegisteredShortcodes.ts | +11/- | PASS — WCE_QUERY_NAMESPACE inlined-then-deleted; queryKey carries `'wce'` |
| src/admin/**, src/components/**, src/hooks/**, src/lib/** (export narrowing) | 30 symbols across 24 files | PASS — 29 `export` drops + 1 value-dead deletion; each narrowed symbol still exists privately |
| src/lib/historyManager.ts | -7 | PASS — HistoryState deleted (TS6196 pre-approved deviation) |
| src/lib/sectionsDataLayer.ts | -18 | PASS — MULTI_VALUE_ARRAY_TYPES deleted (value-dead; superseded by isMultiValueField) |
| .context/praxis/lessons/* | 2 new + 1 fold + 1 new (P2 review-fix) | PASS — test-docker-exec, ts-export-visibility, sibling-hook-error-shape authored; subprocess bump 2→3 |
| .claude/CLAUDE.md | +1/-1 | PASS — rg brace-expansion example added (P5 review-fix R3) |

**Validation at HEAD (all re-run independently by this review):**

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) exit 0 |
| Lint | PASS | `npm run lint` (`eslint .`) exit 0 |
| Build | PASS | `npm run build` exit 0, premium profile, `main-BSP8l9k9.js`, tree-shaking intact |
| Tests | PASS | `npm run test` over the 6 touched suites — 116/116 pass |
| PHP suite | PASS | `make test` (premium stack brought up; `isAccessible` HTTP 200) — OK, **255 tests / 1358 assertions**, exit 0. Deprecation notices are pre-existing WP-core harness noise (`wp-includes/functions.php`), not failures. |

Docker/PHP note: the premium containers were stopped at review start (`make isAccessible` returned HTTP 404). This review brought the premium site up (`make up SITE=premium`, then polled to HTTP 200) and ran the full PHP suite live — the green PHP result above is an actually-run suite, not an asserted one.

## What's Good

- **The verify-then-act contract is real, not aspirational.** Every phase carried its findings through a recorded verdict before editing. Phase 5's `export-verdict-table.md` (349 lines, 50 findings → 50 rows) is the most explicit instance, but Phases 1–4 rested on pre-classified buckets that the phase reviews independently re-verified. Non-actionable findings are documented as decided-to-keep (vendored primitives, test-only exports, the three permission_callback idioms, the renderEnvelope docblock) rather than silently dropped.
- **The sectionPath cluster is byte-symmetric and drift-netted.** The overloaded `Path` was split into `SectionFailurePath` (operator-readable `[handle, id]`) and `SectionDescentPath` (machine-addressable descent breadcrumb) without touching the ~17-file field-address `Path` blast radius. The TS `PreviewFailure` key set `{sectionPath, rule, reason, postId, postTitle, editUrl}` matches the PHP consumer-facing set exactly (`RestController.php:1818` `array_merge`), and the populated parity `case 15` passes under both Vitest `toEqual` and PHPUnit order-sensitive `assertSame`.
- **Removals are clean cuts across every layer.** The three-layer `themeStylesheetUrl` (TS type + fixture + PHP injection) is gone with zero residue; `WCE_QUERY_NAMESPACE` was inlined-before-deleted (no dangling reference); the Popover trio is gone while the base quartet survives.
- **Both authored lessons are substantive and correctly registered.** `test-docker-exec-discipline` (weight 1) and `ts-export-visibility-discipline` (weight 2) both exist as detail files with matching `index.yaml` entries; `total_lessons` reads 64 with no double-count. The export lesson captures the load-bearing TS6196 "LSP 1 ref = declaration only → delete, not narrow" edge case with `HistoryState` named.
- **A working feedback loop converted friction into catalogue improvements.** Phase 1's L1/L2 (sibling-spec container literals) and template T1/T2, Phase 2's L1 (A3 label) and sibling-hook lesson, Phase 3's T1/T2, and Phase 5's L1/L2/R3 were each surfaced by a review and routed to their correct disposition (code fix vs lesson vs template rec vs CLAUDE.md).

---

## Section 1: Code Findings

Issues found across all phases, categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. Every High-eligible closure trigger the prompt named was checked and cleared:

- **A finding edited without a recorded verdict, or a non-actionable finding silently dropped** — not present. All 50 export findings carry a verdict row; Phases 1–4's edits map to pre-classified buckets that the phase reviews re-verified. (Verify-then-act appendix.)
- **sectionPath TS↔PHP key-set drift or a dead parity case** — not present. Key sets are byte-symmetric; `case 15` is live under both runners. (End-to-End Data Flow.)
- **A touched non-goal** — not present. `RestController.php`, `ConfigFileManager.php`, the permission_callback idioms, the renderEnvelope docblock, and `wce_extension_registry` are all absent from the source diff; only the project-authored Popover trio was removed; the PHP-REST-error-surfacing lesson was not authored here. (Non-goal appendix.)
- **A missing canonical phase-review doc while its per-task handoff exists** — not present. All five `reviews/phase-{N}-review.md` and all five per-task `review-result-1.md` exist. (Dual-Write appendix.)
- **An UNMET or silently-dropped acceptance criterion** — not present. (AC re-walk appendix.)

### Medium (M)

**M1 — AVL row A4 still reads `Pending` at closure although its validating condition has landed.** `spec.md`'s Assumption Validation Log row A4 ("Landing after safety spec avoids merge conflict") reads `Current Status: Pending`, `Validation Method: Cross-spec sequencing`, `Outcome: -`. Its precondition is now resolvable to a terminal state: `boundary-safety-hardening` is in `completed.yaml` (completed 2026-06-29), `audit-remediation` landed after it, and the shared files (`MassMigrationPage.tsx`, `MassMigrationPreviewDialog.tsx`, `RestController.php`) carry no merge-conflict markers and all gates are green — the assumption demonstrably held. Per the closure prompt's criterion 4, a row still reading `Pending`/`Assumed` at closure when its validating condition has landed clean evidence is a Medium finding. Fix: advance A4 to `Confirmed`, `Validated When: Closure (ar-review-full)` / scheduling, with an Outcome noting bsh completed 2026-06-29 and the shared-file set shows no conflict and green gates. This is the one item that should be resolved before the spec leaves `active.yaml`. (This is a genuine terminal-state advance — distinct from A1/A2, which are correctly terminal already, and A3, correctly `Refined`.)

### Low (L)

**L1 — Two cosmetic annotation errors in `ar-5-1/export-verdict-table.md` (carried from Phase 5 review, deferred by the human).** The §Recommendations sub-headers read `**admin (10)**` above an 11-item list and `**src-hooks (9)**` above a 7-item list, and the footer reads "30 symbols across 20 files" where the actual file count is 24. The itemized lists, the authoritative Summary bucket table, and the "30 symbols" total are all correct, and ar-5-2 executed against the itemized list without ambiguity — no downstream impact. The Phase 5 review recorded these as L1/L2; the human's REQUEST_CHANGES at ar-5-review scoped remediation to R3 (CLAUDE.md) and left these two for later. Fix if the table is ever amended: `(11)`, `(7)`, "24 files". Documentation-only.

**L2 — `runner.test.ts`'s optional `input.sectionPath?` is typed structurally, not via `SectionFailurePath` (carried from Phase 3 review, informational).** The fixture field is `Array<string | number>` rather than the named alias. Harmless and arguably defensible (fixture input is deliberately loose JSON-shaped data, not a production failure-shape site). No action required; noted for completeness.

### End-to-End Data Flow Analysis

Two failure channels are the spec's primary cross-phase data flow, both traced end to end in the current tree:

1. **TS edit-time failure channel.** `migrateSections.ts` builds `const sectionPath: SectionFailurePath = [handle, id]`; `runner.ts::migrateAfterReconcile(..., sectionPath: SectionFailurePath = [])` threads it to `appendFailure`; `failures.ts::MigrationFailure.sectionPath: SectionFailurePath` carries it; `useMigrationFailureDrain.ts::formatFailure` consumes it (reads `sectionPath[0]` as the handle, guarded on `.length > 0`). The producer→consumer chain is type-consistent on `SectionFailurePath` throughout; the drain hook was not itself edited (it reads the field transitively via `MigrationFailure`), which is correct.

2. **PHP mass-migration failure channel.** `RestController.php` runs `migrateAfterReconcile` and, on failure, `array_merge($failure, ['postId','postTitle','editUrl','sectionPath'])` (line 1818) — where `$failure` already carries `sectionPath`/`rule`/`reason` — yielding the six-key consumer set. `MassMigrationPage.tsx::PreviewFailure` declares exactly those six keys (`sectionPath: SectionDescentPath`, `rule`, `reason`, `postId`, `postTitle`, `editUrl`), and the consumers use them (`MassMigrationPage.tsx:480` renders `f.rule.from`/`f.reason`; `MassMigrationPendingChangeList.tsx` reads `change.sectionPath`/`change.editUrl`/`change.postTitle`). No produced key is unconsumed; no consumed key is unproduced. The `Runner.php` `$sectionPath` parameter mirror (the pre-approved deviation) is what lets the populated `case 15` round-trip; both harnesses thread `input.sectionPath ?? []`, and the 14 pre-existing cases default to `[]` and stayed green.

No breaks, dead ends, or shape mismatches in either channel.

### Cross-Phase Consistency

Naming and pattern conventions held across phases. The two new sectionPath types sit beside `Path` with parallel contrasting docblocks (Phase 3), matching the project's existing type-surface conventions. The error-surfacing tone/classes (`text-xs text-muted-foreground` for loading, `text-xs text-destructive` for error) are identical across `IconField`, `ButtonGroupField`, `ColorField`, `ShortcodeField` (Phase 2). The removal discipline (`refactors-replace`: clean cut, no dual path) is consistent across Phase 4's four units and Phase 5's narrowing/deletion. The empty-`context` + runtime-read-list task shape recurs across ar-1-1, ar-2-1, ar-4-1, ar-5-2 (ar-3-1 deliberately added one `canonical-sources.md` static anchor, correctly, for the byte-symmetry work). No Phase-5-does-it-differently-from-Phase-1 drift on any shared concept.

### Completeness Check

Everything the spec and plan described was built; nothing planned was dropped. Planned-and-delivered: uniform execFileSync conversion + lesson fold (P1); three-field error surfacing + per-field Vitest (P2); two-type split + PreviewFailure extension + populated parity case (P3); four dead-artefact removals + comment correction (P4); dual-build verdict table + narrowing + lesson (P5). Two unplanned-but-correct additions, both routed through review: the Phase 1 sibling-spec container-literal decoupling (ar-1-review REQUEST_CHANGES extended the `docker-exec-container-name-hardcoding-coupling` lesson suite-wide — a maintainability improvement, no injection surface) and the Phase 2 `sibling-hook-error-shape-asymmetry` lesson. No skill/capability references anything nothing provides.

### Component Boundary Analysis

This is a hygiene spec touching TS components, hooks, migration lib, PHP runner/controller, e2e specs, and fixtures rather than a multi-skill orchestration, so the boundary surface is narrow. The one cross-language boundary — the TS `PreviewFailure` interface ↔ the PHP failure builder — is clean and byte-symmetric (End-to-End Data Flow above). No overlapping responsibilities, no gaps, no stale references: `RestController.php` is the authoritative key-set source and was correctly NOT edited (the PHP change landed in `Runner.php`, which threads the param). `useMigrationFailureDrain.ts` reads the retyped field transitively and needed no edit.

### Previous Review Integration

All five phase reviews returned APPROVE; three (P1, P2, P5) triggered a human REQUEST_CHANGES scoped to non-blocking items, and every one was addressed:

- **P1 L1/L2** (sibling-spec container literals) — remediated in the `ar-1-review` commit (`55614b90`); current tree shows zero `DOCKER_PREMIUM_CLI`/`'wce_premium_php_cli'` literals in either sibling spec, and both import the shared const. **P1 T1/T2** (template recs) applied. Recorded in session-002.
- **P2 L1** (A3 label `Confirmed`→`Refined`) — applied; the `sibling-hook-error-shape-asymmetry` lesson authored (`total_lessons` 62→63); react-component.md note added. Recorded in session-004/005.
- **P3 L1** (fixture structural type) — accepted as-is (informational); T1/T2 template recs applied. Recorded in session-007. Carried forward here as L2.
- **P4** — clean APPROVE, no findings, nothing to carry.
- **P5 L1/L2** (verdict-table annotation counts) — human scoped remediation to R3 (CLAUDE.md brace-expansion example) and deferred L1/L2; carried forward here as L1.

Nothing fell through the cracks. The only items still open are the two the human explicitly deferred (this review's L1) and the informational P3 fixture-type note (L2) — neither is a regression.

### Spec Fidelity

The implementation matches the spec with only intentional, recorded deviations. `deviation_tracking.current_count` is 1 (ar-5-2's HistoryState deletion, budget_counted), well under the 2-per-10 budget. Two further pre-approved deviations (ar-3-1's `Runner.php` `$sectionPath` param and ar-5-1's A1 refinement) are correctly recorded as `budget_counted: false` because both were explicitly plan-anticipated (the plan's Deviation Budget named Phase 3's PHP consumer and Phase 5's split as the likely sources). The A1 `Refined` outcome (67% actionable vs assumed ~50%) is the deviation shape the plan predicted, not a defect. No silent drift surfaced anywhere in the diff.

### Process Observations

#### Systemic Friction Points

- **PIPESTATUS-through-`tail` lost exit codes — the single most recurring friction (Phases 1, 3, 4, 5 review/evaluator steps).** Capturing a validation command's exit code via `cmd | tail; echo ${PIPESTATUS[0]}` returns empty under this run-from-profile shell; the fix each time was to redirect to a logfile and read `$?` directly. Codified into `templates/evaluator/prompt.md` via ar-3-review's T2 — yet it still bit the ar-4-review and ar-5-review reviewers, showing template capture lags behind reviewer behaviour.
- **rg regex-metacharacter / glob-syntax friction (Phases 2, 3, 4, 5).** Bracket/paren literals needing `-F`; `--type tsx` unrecognised needing `-g '*.{tsx,ts}'`; `rg` absent inside the php-cli container. Partially codified via ar-5-review's R3 (brace-expansion example into CLAUDE.md).
- **Interface-extension / hidden-consumer surprise (Phases 3, 5).** ar-3-1's TS2739 (unswept `PreviewFailure` fixture consumer) and ar-5-2's TS6196 (`HistoryState` masked dead declaration) are the same class — editing a shared surface exposes a hidden consumer/dead-decl. Codified via ar-3-review's T1 (interface-extension pre-sweep directive into `refactor.md`). In both cases the gate caught it in-flight; nothing shipped broken.

#### Phase-over-Phase Improvement

The friction feedback loop worked but the raw shell/rg frictions persisted because later agents did not always pre-read predecessor reflections. The clearest improvement signal: by ar-3-review the reviewer anticipated the PIPESTATUS friction from the predecessor's reflection and avoided it up front (count 0) — the only "friction I saw coming." Documentation steps trended to near-zero friction across the arc (ar-1-1, ar-2-1, ar-2-review, ar-3-review, ar-4-1, ar-5-2, ar-5-review documentation reflections all report empty `tool_friction`).

#### Step-Specific Patterns

Generator friction is about editing scope / consumer discovery (replace-all disambiguation in large files, unswept interface consumers surfacing via type-check, rg glob syntax on edit sweeps). Evaluator friction is about exit-code capture and zero-match-sweep ambiguity (a zero-match `rg` looks identical to a silently-errored command; hence the ar-1-1 evaluator's `; echo SWEEP_DONE` suggestion). Reviewer friction is the evaluator superset plus cross-scope adjudication (ar-1-review's sibling-file scope classification; ar-2-review's wrong lesson-index path and hook file-extension guess). A consistent generator→evaluator→review→template propagation loop is visible across the spec.

#### Prompt Improvement Recommendations

1. **`templates/evaluator/prompt.md` and `templates/review/*` — make the exit-code-capture note load-bearing, not advisory.** The PIPESTATUS friction recurred in four phases and kept biting reviewers even after T2 codified the fix into the evaluator template, because reviewers work from a different template file. Add the same "redirect to logfile, read `$?` directly, never `| tail` + PIPESTATUS" note to the review templates, not only the evaluator prompt. Evidence: ar-1-review, ar-3-1-eval, ar-4-review, ar-5-review reflections.
2. **Project `CLAUDE.md` rg note (already partially done) — the brace-expansion example landed via R3; consider also noting the metacharacter-`-F` fallback and the php-cli-container-has-no-rg constraint.** Evidence: ar-2-1-eval (regex-vs-literal), ar-4-review (paren/bracket literals), ar-3-review (rg absent in container).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Every lesson prescribed across the five phases was self-reported in its progress session and corroborated by code evidence in this review. Highlights:

- **`subprocess-injection-via-args-array` (w3, P1)** — confirmed; also the subject of the P1 fold (2→3, summary rewritten with the partial-application prohibition and the sync-exception cross-reference). Diff confirms the index weight and detail-file additions.
- **`mock-referential-stability` (w3) + `acceptance-criteria` (w4) (P2)** — confirmed in code: module-level `MOCK_RETURN_*` constants; every new test asserts the UI renders (or, for gate-off, does not render), none is mount-only.
- **`cross-source-schema-parity` (w5, P3)** — confirmed load-bearing: `case 15` authored in PHP emission key order passes order-sensitive `assertSame`; walker symmetry holds after the `$sectionPath` mirror.
- **`refactors-replace` (w4)** — applied cleanly in both P3 and P4 (clean cuts, no dual paths, post-removal sweeps zero). Two consecutive clean cross-task applications; see Suggested Actions.
- **`out-of-scope-validation` (w5) + `sweep-table-in-handoff` (w3) (P5)** — confirmed: 50 findings → 50 verdict rows, `git status` clean throughout the ar-5-1 audit, nothing patched.
- **`test-failures-never-out-of-scope` (w5)** — confirmed effective in P5: ar-5-2's iter-1 TS6196 was a non-baseline self-introduced failure, root-caused and fixed within the pipeline (never passed to the human).

No lesson was claimed-but-contradicted; no non-prescribed lesson was violated within scope.

### Suggested Actions

- **The two authored lessons are endorsed as-is.** `test-docker-exec-discipline` (w1, testing) correctly scopes the no-Sync exception to the Playwright test-setup surface with four concrete justifications and a wp-eval scope boundary; its promotion condition ("a new e2e spec authored following this shape from the start") is right. `ts-export-visibility-discipline` (w2, architecture) is sweep-grounded, names the dual-build + dynamic-registry re-check as the narrowing precondition, and captures the TS6196 edge case with `HistoryState` named; weight 2 (repeated discipline from a single large sweep) is the correct rung, with weight 3 earned on a second independent application. No edits recommended to either.
- **Consider `refactors-replace` (w4) for a future 4→5 review — not yet.** It landed cleanly cross-task in both P3 and P4 this spec, which is supporting evidence, but a single spec's two applications is not the multi-spec streak the weight-bump heuristic wants. Re-evaluate when it lands clean in another spec. No change this closure.
- **No merges, deprecations, or summary rewrites.** The prescribed lesson one-liners each guided implementation correctly on the first iteration.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis

- **ar-1-1 (`generator/general.md`)** — high prompt effectiveness. The author front-loaded the "live file has MORE sites than the plan's ~31 estimate" correction and gated on `rg -F 'execSync(' == 0` rather than a site count, which prevented anchoring on a stale number (live file had 33 functional sites, all converted). The deliberate sync-variant inversion was pinned in manifest + generator + evaluator so it would not be mistaken for a missed conversion. `[type-check, lint]` correct and complete.
- **ar-2-1 (`generator/react-component.md`)** — excellent. Five load-bearing facts pinned (ButtonGroup inline/no-popover; ColorField PopoverContent; ShortcodeField `error.message`; gating on sprite consumption; ShortcodeField loading already present); generator honoured all five with zero deviation. The Error-object-vs-string asymmetry had two independent gates (generator + evaluator). `[type-check, lint, test]` correct.
- **ar-3-1 (`generator/refactor.md` + `canonical-sources.md`)** — high. The refactor.md "What Stays" backbone plus the cross-source-schema-parity four-layer defence (verbatim anchors, opus lift, PHP-runner mirror framing, inline parity audit) matched the highest-risk phase precisely. The one friction (TS2739 interface-extension pre-sweep gap) was self-correcting and became template rec T1. `[type-check, lint, test, build, php-test]` exactly right.
- **ar-4-1 (`generator/refactor.md`)** — high. Deletion-List-as-Authorisation-Contract with a per-identifier zero-hit sweep; evaluator PASS iteration 1, zero deviations. The author correctly declined a `canonical-sources.md` anchor (removal, not parity). Full gate correct.
- **ar-5-1 (`generator/audit.md` + `audit-procedure.md`)** — high. Pure read-only audit whose deliverable IS the work product; the added evaluator Phase T (verdict-table completeness + evidence-method audit) is exactly the load-bearing check no mechanical gate could cover. `validations: []` correct (gate is human review of the table). Minor friction: finding-source glob and unstated ar-4-1 overlap (Recommendations 1 & 2 below).
- **ar-5-2 (`generator/general.md`)** — high. The runtime-read Predecessor Output section worked (generator read ar-5-1's table + handoff + review before editing, narrowed exactly the confirmed subset). The single iteration was a correctly-caught TS6196 edge case surfaced by the deliberately-included `build` gate, not a prompt gap. `[type-check, lint, build]` correct and complete; the `build` gate earned its inclusion.

#### Cross-Phase Task Design Patterns

- **Prompt quality was high and even across phases** — this spec did unusually heavy front-loaded verification (three Explore agents pre-classified the backlog), so task authors inherited confirmed file:line targets and pre-classified buckets. Prompt quality did not need to "improve" across phases because it started high; the observable evolution is in template-rec accumulation (T1/T2 per phase) rather than in prompt-defect reduction.
- **Task-creation handoffs were useful across phases** — ar-5-2's runtime-read of ar-5-1's output is the clearest within-spec predecessor-handoff dependency, and it worked (the cross-category-schema-parity-via-predecessor-read shape applied to a within-spec successor). ar-5-1's discovery of the 3 ar-4-1-remediated findings required reading the ar-4-1 handoff — exactly what `handoff-runtime-read` guards, and it held.
- **The create-next-tasks review loop was effective** — every phase review that surfaced a non-blocking item routed it correctly (code fix vs lesson vs template rec). The recurring loop-surfaced problem (PIPESTATUS, interface-extension pre-sweep) each became a template rec, which is the loop working as designed.
- **One systemic signal worth naming: the dual-build-export-audit shape.** ar-5-1 is a distinctive audit shape (multi-method runbook: LSP findReferences against both build profiles + manual registry grep + manual PHP reasoning) that its own task-creation handoff flagged as a candidate `generator/dual-build-export-audit` catalogue pattern "if a similar sweep recurs." It has run once; a second occurrence would justify authoring it.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| ar-1-1 | 1 | templates/base/standard-pipeline.yaml (gen general.md / eval prompt.md / doc standard.md) | 5 | None structural — mechanical-conversion adaptation, sync-exception, zero-residue gate, evaluator reduced+2 structural phases, AVL scoped out |
| ar-2-1 | 2 | standard-pipeline.yaml (gen react-component.md / eval prompt.md / doc deviation.md) | 7 | None — deviation variant degraded cleanly to standard (no deviation reported) |
| ar-3-1 | 3 | standard-pipeline.yaml (gen refactor.md + canonical-sources.md / eval prompt.md + inline parity audit / doc deviation.md) | 6 | None — refactor.md + cross-source-schema-parity composed cleanly; opus lift on gen+eval |
| ar-4-1 | 4 | standard-pipeline.yaml (gen refactor.md / eval prompt.md + Removal Verification phase / doc standard.md) | 6 | None — standard doc variant, no degrade needed |
| ar-5-1 | 5 | standard-pipeline.yaml (gen audit.md + audit-procedure.md / eval prompt-markdown-only.md + Phase T / doc deviation.md) | 6 | audit.md stripped to read-only (no snapshot/mutate/restore); evaluator skips Phase Po with rationale |
| ar-5-2 | 5 | standard-pipeline.yaml (gen general.md / eval prompt.md + scope-containment Phase 2 / doc deviation.md) | 6 | None — runtime-read Predecessor Output; evaluator strips Docker/browser/Playwright |
| ar-1..5-review | 1–5 | templates/base/review-pipeline.yaml (review phase-review.md / human-decision / review-fix / doc review.md) | per-phase spine + Phase-N appendix | None — spine verbatim; AVL disposition tuned per phase (in-scope P2/P5, no-row P1/P3/P4) |

### Cross-Phase Template Usage

**Template: `generator/refactor.md`** (used in ar-3-1 P3, ar-4-1 P4)
- Phase 3: ar-3-1 — followed the "What Stays" backbone; composed with cross-source-schema-parity for byte-symmetry. Clean.
- Phase 4: ar-4-1 — followed the same "What Stays" + clean-cut discipline for pure removal; declined the parity anchor (correct). Clean.
- Evolution assessment: well-fitted; the one recurring gap (interface-extension pre-sweep) was captured as T1 into the template. No further change needed.

**Template: `generator/general.md`** (used in ar-1-1 P1, ar-5-2 P5)
- Phase 1: ar-1-1 — mechanical conversion + lesson sub-deliverable. Clean.
- Phase 5: ar-5-2 — surgical export edits + lesson sub-deliverable, with runtime-read Predecessor Output. Clean.
- Evolution assessment: well-fitted for "small mechanical edits + a lesson sub-deliverable." No change needed.

**Template: `review/phase-review.md`** (used in all five phase reviews)
- Followed the three-section spine + Phase-N appendix verbatim across all five; the AVL disposition was correctly tuned per phase (in-scope advance for P2/P5, no-row for P1/P3/P4) without spine drift. Well-evolved; no change needed.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Empty `context` + runtime-read list | 4 | ar-1-1, ar-2-1, ar-4-1, ar-5-2 | Already a formalised positive pattern (bsh-review-full); keep as the default self-contained shape |
| Evaluator reduced/stripped to the task's real gate + one custom structural phase | 5 | ar-1-1, ar-3-1, ar-4-1, ar-5-1, ar-5-2 | Keep as customisation; the custom phase is task-specific (zero-residue sweep / parity audit / removal verification / Phase T / scope containment) |
| PIPESTATUS exit-code-capture note | recurred 4 phases | reviews/evals | Promote into the review templates too (Section 1 Prompt Rec 1) — currently only in evaluator/prompt.md |

No customisation contradicts another across tasks; none is stretched beyond its base template's scope.

### Composition Diagram Accuracy

Template selection was correct in every task. `general.md` for mechanical/surgical edits + lesson sub-deliverables (ar-1-1, ar-5-2); `react-component.md` for the three-`.tsx`-plus-`.test.tsx` work (ar-2-1); `refactor.md` for the type replacement and the removals (ar-3-1, ar-4-1); `audit.md` for the read-only verdict table (ar-5-1). No systematic misselection — the composition diagram's criteria chose the right template each time.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: the task-specific `generator/audit-procedure.md` shape (and any future `generator/dual-build-export-audit` derived from it)
- **Change**: name the exact finding-source files/areas explicitly (the 5 areas carrying a `verifier-dead-code.md`) rather than globbing `areas/*/handoffs/verifier-dead-code.md`.
- **Evidence**: ar-5-1 generator and evaluator reflections both cite a per-area existence-probe step because 5 of 10 audit areas have no such file.
- **Rationale**: removes a discovery round-trip; the finding source is fixed and knowable at task-creation time.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `generator/audit-procedure.md` shape (audits whose finding source predates a removal phase)
- **Change**: pre-name known predecessor overlaps (e.g., "N findings already removed by ar-4-1; expect an already-remediated bucket").
- **Evidence**: ar-5-1 generator reflection — the ar-4-1 overlap was discovered via handoff-read + rg, not derivable from the finding source (the horizontal synthesis rolls up only 4 of 50 findings).
- **Rationale**: converts a runtime discovery into a stated precondition; complements `handoff-runtime-read`.

**Recommendation 3** (priority: low, scope: cross-template)
- **Template**: `templates/review/phase-review.md` and `templates/review/full-spec-review.md` (the exit-code note currently lives only in `evaluator/prompt.md`)
- **Change**: add the "redirect to logfile + read `$?` directly; never `| tail` + PIPESTATUS" note to the review templates.
- **Evidence**: the PIPESTATUS friction recurred in ar-1-review, ar-4-review, ar-5-review even after ar-3-review's T2 codified the fix into the evaluator prompt — reviewers work from a different file.
- **Rationale**: closes the gap the T2 codification left open for the review step specifically.

---

## Phase 999-Specific Analyses

### 1. Dual-Write Retroactive Sweep

Mechanical sweep against `tasks/index.yaml`'s `meta.phases` (non-999 entries 1, 2, 3, 4, 5):

```
phase-1-review.md OK
phase-2-review.md OK
phase-3-review.md OK
phase-4-review.md OK
phase-5-review.md OK
```

All five canonical `reviews/phase-{N}-review.md` exist. All five per-task `tasks/ar-{N}-review/handoffs/review-result-1.md` also exist. The dual-write discipline held for every phase — no canonical doc is absent while its per-task handoff exists. **Disposition: OK. No finding.**

### 2. Verify-then-act Contract Re-affirmation

Per phase, every edited finding carried a recorded verdict and every non-actionable finding is documented as decided-to-keep:

- **Phase 1** — the two premium specs' 39 execSync sites were pre-classified as a confirmed injection surface; each converted site appears in the ar-1-1 sweep table (candidate/decision/reason). The two sibling specs (no injection surface) were classified `docker-exec-container-name-hardcoding-coupling`-only and decoupled via review-fix, not silently. Verdict surface: ar-1-1 sweep table.
- **Phase 2** — A3 pre-classified `IconField` as the canonical pattern to mirror; the three quiet fields were made louder (not IconField quieter). Verdict surface: A3 AVL row (`Refined`) + per-field Vitest.
- **Phase 3** — the overloaded `Path` was pre-classified into two semantics; the ~17 field-address consumers were classified "what stays" and left untouched. Verdict surface: the two-type docblocks + the phase-3 "What Stays" audit.
- **Phase 4** — four artefacts pre-confirmed dead by grep; the base Popover quartet, the AssetLoader parity branch, and the retained window keys were classified "what stays." Verdict surface: the ar-4-1 Deletion-List-as-Authorisation-Contract + zero-hit sweeps.
- **Phase 5** — the most explicit: `export-verdict-table.md` records a verdict for all 50 findings (29 over-scoped-type-only + 8 test-only + 7 vendored + 1 value-dead + 5 already-remediated), with the 20 decided-to-keep documented, not skipped. Verdict surface: the verdict table.

No finding was edited without a recorded verdict; no non-actionable finding was silently dropped. **No finding.**

### 3. Non-goal Preservation Across the Whole Spec

Confirmed from the current tree (not the plan):

- **Vendored shadcn primitives** — untouched. `DialogClose`, `DialogTrigger` (dialog.tsx export block), `SelectGroup`, `SelectLabel`, `SelectSeparator` (select.tsx export block), `PopoverAnchor` (popover.tsx export block), `CalendarDayButton` (calendar.tsx) all remain exported; none of those files appears in the ar-5-2 narrowing diff. Only the project-authored `PopoverHeader`/`PopoverTitle`/`PopoverDescription` trio was removed (Phase 4).
- **The three `permission_callback` idioms** — `RestController.php` is absent from the entire source diff (0 changes); 15 `permission_callback` occurrences intact.
- **`renderEnvelope` docblock and `wce_extension_registry` comment** — both present in the tree, neither modified by any spec commit.
- **`ConfigFileManager`** — absent from the source diff (safety-spec H3 owns it).
- **Test-only / intentional / dynamic / vendored exports** — Phase 5 narrowed only confirmed over-scoped type-only symbols; all 8 test-only-consumer symbols (`UsePreviewOptions`, `MenuResult`, `PostSearchResult`, etc.) verified still-exported in-repo.
- **The PHP-REST-error-surfacing lesson** — NOT authored here (belongs to the safety spec's H1); `rg` over `lessons/index.yaml` finds no such entry.

Every declared non-goal is demonstrably untouched. **No finding.**

### 4. AVL Closure Re-affirmation

| Row | Validating phase | Current Status | Grounded? | Disposition |
|-----|------------------|----------------|-----------|-------------|
| A1 (sweep ~half actionable) | Phase 5 (ar-5-1) | Refined | Yes — dual-build verdict table, 30/45 examinable = 67%, driven by the type-only over-scope cluster | Terminal, correct. The materially-different split is the plan's anticipated Deviation-Budget outcome, NOT a defect. |
| A2 (no feature-flag false-reading cluster) | Phase 5 (ar-5-1) | Confirmed | Yes — findReferences dual-build + FieldRenderer registry-grep; zero flagged symbols registry-dispatched | Terminal, correct (strengthened: the hedged 3–5 turned out zero). |
| A3 (IconField pattern canonical) | Phase 2 (ar-2-1) | Refined | Yes — per-field Vitest; three principled adaptations enumerated | Terminal, correct. |
| A4 (landing after safety spec avoids merge conflict) | Scheduling | **Pending** | Resolvable now — bsh completed 2026-06-29, shared files show no conflict, gates green | **NOT terminal — Medium finding M1.** |

A1, A2, A3 are terminal and grounded. A4 alone remains `Pending` although its validating condition has landed clean evidence — the Medium recorded as M1 above.

### 5. Acceptance-Criteria Closure Re-walk

Walking `spec.md`'s Acceptance Criteria (and the plan's Success Criteria) against the current tree:

| Criterion | Status | Evidence |
|-----------|--------|----------|
| All execSync docker-exec calls in the two premium specs use execFileSync (uniform); weight bump + summary rewrite + test-docker-exec lesson land | **MET** | `rg -F 'execSync('` over both in-scope specs = 0; `subprocess-injection-via-args-array` w3 with partial-application clause; `test-docker-exec-discipline` authored + registered |
| ShortcodeField/ButtonGroupField/ColorField surface error/loading consistently with IconField | **MET** | Identical tone/classes; per-field Vitest 53/53; IconField untouched |
| sectionPath carried by two distinctly-named types; parity fixture covers a populated path under both runners; PreviewFailure declares postId/postTitle/editUrl | **MET** | SectionFailurePath + SectionDescentPath in types/index.ts; `case 15` passes Vitest + PHPUnit assertSame; PreviewFailure declares all three |
| Dead artefacts removed across every layer; AssetLoader comment reflects reality | **MET** | Popover trio, 3-layer themeStylesheetUrl, WCE_QUERY_NAMESPACE all zero-residue; AssetLoader comment corrected, parity branch intact |
| Per-finding export verdict table exists; over-scoped type-only narrowed; nothing test-only/intentional/dynamic/vendored touched | **MET** | `export-verdict-table.md` (349 lines, 50 rows); 29 narrowed + 1 value-dead deleted; non-goals verified untouched |
| Every declared non-goal demonstrably untouched; non-actionable findings documented as decided-to-keep | **MET** | Analysis 3 above; 20 decided-to-keep rows documented in the verdict table |
| All validation gates green across both PHP suites and the full TS gate | **MET** | type-check / lint / build / Vitest 116/116 / PHP `make test` 255 tests all green at HEAD |

All acceptance criteria are MET. No UNMET or silently-dropped criterion. **No finding.**

### No live-regression closure verification applies

`audit-remediation` has no live-site reproduction tasks (no DO-NOT-REVERT posts, no agent-browser browser-gate). Its validation surface is Vitest + PHPUnit + the TS gate, all run green above. There is no deferred live-verification note for the human-decision step to resolve.

---

## Recommendation: REQUEST_CHANGES

The spec is coherent, complete, and green: the verify-then-act contract held end to end, every declared non-goal is demonstrably untouched, both authored lessons are registered and substantive, the sectionPath cluster is byte-symmetric with a live cross-runner parity case, the dual-write discipline held for all five phases, and all seven acceptance criteria are MET with the full gate (type-check, lint, build, Vitest, live PHP `make test`) green at HEAD. There are no Critical or High findings.

The one item that should be resolved before the spec leaves `active.yaml` is **M1**: AVL row A4 still reads `Pending` although its validating condition — `boundary-safety-hardening` landing first (completed 2026-06-29) with no shared-file merge conflict and green gates — is now resolvable to a terminal state. The closure prompt makes a still-`Pending` row whose evidence has landed a Medium finding, and closure is the last gate where the AVL should be fully terminal. This is a one-line edit (advance A4 to `Confirmed` with the grounded outcome). The two Low findings (L1: verdict-table annotation counts the human already deferred; L2: informational fixture-type note) need no action.

- **REQUEST_CHANGES**: advance AVL row A4 to a terminal `Confirmed` state (M1). Once A4 is closed, the spec is clean to leave `active.yaml`. No code change is required — the source, tests, and both PHP suites are already green; the fix is documentation-only in `spec.md`'s Assumption Validation Log.
