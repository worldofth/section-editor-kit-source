# Code Review: frontend-quality-floor-and-budgets - Phase 1: Compiled design-contract

## Summary

Phase 1 authors the compiled `design-contract.md` — the spine the entire quality-floor spec hangs off — by cloning brand's `generate:tokens` pipeline. Two tasks delivered it: **qfb-1-1** built the deterministic value-layer generator (`scripts/generate-design-contract.mjs` with a pure `computeArtifacts` export), the side-effect-free freshness gate (`scripts/check-design-contract-freshness.js`, exit‑1‑stale / exit‑2‑computation-failed), the vitest freshness test, and the `package.json` + `commands.json` wiring; **qfb-1-2** appended a prose craft-floor body transcluding three brand sources (`rules.json` do/dont + `_global`, `voice.yaml` banned list, `distilled-principles-v1.md` principle-set) verbatim below the frontmatter fence.

The delivered artefact is deterministic (byte-clean two-run idempotence, independently re-verified), the frontmatter round-trips cleanly through the **real** Impeccable detector (`parseFrontmatter` + `normalizeDesignSystem`, keys `colors`/`typography`/`rounded`, 23 colours, 9 scale steps, 4 radii, `hasPillRadius: true`), the value layer resolves aliases to literal hex with no `{sek.*}` residue and no fabricated spacing set, and all three transcluded prose blocks are byte-identical to their live brand sources. The full validation gate is green (type-check, lint, 132 files / 2080 tests). One pre-approved, additive deviation (exporting `resolveAlias` from `generate-tokens.mjs`) is correctly scoped and caused no regression.

No blocking issues. Findings are two Medium (an edge-case exit-code leak that mirrors the token precedent; a dangling diagram reference recurring across the spec) and three Low (documentation/wording nits).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/generate-design-contract.mjs` | +314 (new) | PASS — pure `computeArtifacts`, fixed-order emission arrays, no timestamp, marker-guarded transclusion extraction |
| `scripts/check-design-contract-freshness.js` | +45 (new) | PASS w/ note — mirrors `check-tokens-freshness.js`; exit-1/exit-2 distinct (see M1 for the missing-`tokens.json` edge) |
| `scripts/generate-design-contract.test.ts` | +168 (new) | PASS — freshness shell + in-process idempotence + self-contained subset-parser A4 proof |
| `scripts/generate-tokens.mjs` | +7/-1 | PASS — additive `resolveAlias` export only, pre-approved deviation, no behavioural change |
| `.context/frontend/subjects/wp-component-editor/design-contract.md` | +262 (new) | PASS — value layer + prose body, byte-deterministic, verbatim-faithful |
| `package.json` | +2 | PASS — `generate:design-contract` / `check:design-contract` next to the token pair |
| `.context/praxis/config/commands.json` | +1/-1 | PASS — `check-design-contract` in validation block |
| `spec.md` | +1/-1 | PASS w/ note — A4 row advanced to partial (see L3 wording nit) |
| progress + handoff artefacts | additive | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` → exit 0 |
| Lint | PASS | `npm run lint` → exit 0 |
| Tests | PASS | `npm run test -- --run` → 132 files / 2080 tests, incl. 7/7 in `generate-design-contract.test.ts` and the unchanged `generate-tokens.test.ts` regression check |
| Build | N/A | Correctly excluded — the artefact is markdown, touches no bundle input |
| check:design-contract | PASS | exit 0, "design-contract.md is up to date" on a clean tree |

## What's Good

- **Determinism engineered in, not bolted on.** No generation timestamp anywhere; emission order fixed by the `LIGHT_COLOR_ROLES` / `TYPOGRAPHY_SCALE_KEYS` / `ROUNDED_KEYS` arrays. Two consecutive `generate` runs left a byte-identical tree (checksum unchanged). The idempotence claim is proven three ways: shell double-run, in-process `computeArtifacts` `toBe` assertion, and this reviewer's independent re-run.
- **The A4 proof is mechanical, not asserted.** The generator ships a self-contained reproduction of the detector's `parseYamlSubset` in the test file, proving unknown-key / list / prose-body inertness without waiting for Phase 2 — and the emitted frontmatter also round-trips through the *real* external detector.
- **Verbatim transclusion is genuinely verbatim.** All three brand blocks are byte-identical to source (independently spot-checked here, not trusted from the freshness test), with marker-based extraction that throws on missing boundaries rather than silently truncating — the correct guard against a deterministic-paraphrase drift.
- **The reuse deviation is minimal and honest.** Exporting an existing pure function (`resolveAlias`) rather than duplicating alias-walk logic or importing async MCU machinery is the lowest-risk path, pre-approved and prompt-directed, with a full-suite green confirming no token-pipeline regression.
- **Evaluators did real independent work** — cp-based restore discipline, real-detector imports, scripted 24-component order audits — rather than trusting generator self-reports.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The load-bearing exit-code contract's designed paths are intact and empirically demonstrated: a malformed brand source → exit 2, a stale/missing committed contract → exit 1, side-effect-free in both cases (see Appendix A). The distinction is not collapsed.

### Medium (M)

**M1 — Missing (not malformed) `tokens.json` mislabels a computation failure as staleness (exit 1, raw crash).**
`scripts/check-design-contract-freshness.js:14` reads `tokensText` with `readFileSync(TOKENS_PATH)` **outside** the try/catch. A *malformed* `tokens.json` is caught inside `computeArtifacts` and correctly exits 2; but a *missing/unreadable* `tokens.json` throws at line 14, uncaught, exiting 1 with a raw Node stack trace instead of the intended "computation failed" exit 2. The other three sources (`rules.json` / `voice.yaml` / `distilled-principles-v1.md`), read via defaults *inside* `computeArtifacts` (inside the try), correctly exit 2 when missing — so the four sources are inconsistent. Since exit 1 tells the operator "run generate to fix it" but regeneration cannot fix a deleted source, this is a genuine (if narrow) break in the exit-1-vs-exit-2 contract for one of the four inputs.
*Failure scenario*: `rm .context/brand/.../tokens.json` → `npm run check:design-contract` prints a `node:fs` stack trace and exits 1; a script keying off the exit code would loop on `generate:design-contract` forever.
*Verified*: CONFIRMED empirically (missing `tokens.json` → exit 1; missing `rules.json` → exit 2).
*Context / severity rationale*: This **faithfully mirrors the `check-tokens-freshness.js` precedent** (`check-tokens-freshness.js:13` reads `TOKENS_PATH` outside its try identically), and only triggers on deletion of a committed brand file — not a realistic drift scenario — which is why it is Medium, not High. *Fix*: move the `tokensText` read inside the try (or wrap it) so a missing source exits 2; ideally patch the token precedent for parity in the same pass.

**M2 — `architecture/frontend-quality-floor-flow.md` is referenced by 12 tasks' `diagrams` arrays but does not exist.**
Both Phase 1 tasks (and 10 downstream tasks) list this diagram in `tasks/index.yaml`, but the file is absent from the repo. Both tasks' documentation steps hit it, reported it, and skipped diagram evaluation (session-001 line 84-86; session-002 line 48-49; `process-reflection-documentation.md`). The documentation step's diagram-evaluation is therefore a guaranteed no-op every phase until the diagram is authored, and the spec's Architecture Overview already prescribes the flow the diagram would render.
*Failure scenario*: every remaining phase's documentation agent re-discovers the dangling reference and burns a read confirming absence; no diagram is ever produced.
*Fix*: author `architecture/frontend-quality-floor-flow.md` (the spec's Architecture Overview is the source), or drop the dangling reference from the `diagrams` arrays. Small, non-code change. Routable to review-fix or a dedicated diagram task.

### Low (L)

**L1 — `qfb-1-2/handoffs/generator-result-1.md` miscounts the rule components (23 vs actual 24).**
The generator handoff prose says "23 rule-bearing components including `_global`"; `rules.components.length` is 24 and the rendered contract carries all 24 `###` headings (verified). Documentation-only miscount in the handoff summary; session-002 states 24 correctly and the deliverable is complete. The qfb-1-2 evaluator already flagged this as not-a-deliverable-defect. No action required beyond noting.

**L2 — Process-reflection format inconsistency (fenced vs raw YAML).**
qfb-1-2's `process-reflection-generator.md` and `process-reflection-evaluator.md` wrap their body in a ` ```yaml ` fence; qfb-1-1's reflections and qfb-1-2's documentation reflection are raw YAML. Both parse and both surface `predecessor_reads`, so the audit-grep discipline still works — purely cosmetic. Optional: standardise the process-reflection template on one form.

**L3 — spec.md A4 Outcome wording: "five frontmatter keys emit (`colors`, `typography`, `rounded`)".**
The Outcome cell says "five" but lists three top-level keys; the contract emits exactly three top-level frontmatter keys (`colors`, `typography`, `rounded`). Minor wording imprecision carried from session-001 into the spec.md AVL row. A one-word spec.md fix ("three" or "the three keys").

### Process Observations

#### Common Friction Points
- **Dangling diagram reference (both tasks).** The only friction reported by *both* tasks' documentation steps — see M2. Systemic, not task-specific.

#### Effective Patterns
- **Scripted verbatim-transclusion audit.** The qfb-1-2 evaluator converged on a scripted source-array-vs-extracted-array presence+order diff for the 24-component block and explicitly recommended it as a default for many-entry transclusion audits (`process-reflection-evaluator.md`).
- **Near-zero tool friction.** qfb-1-1 generator/evaluator/documentation and qfb-1-2 generator reported empty `tool_friction`; first-pass clean generation, idempotence, and full-suite green across the board. The clone-source preflight (`git ls-files | rg -F` batched) and marker-based edit-site location worked first try.

#### Prompt Improvement Recommendations
- Codify the scripted-transclusion-audit method into the `generative-artefact-pipeline-verification.md` T4 guidance (see Section 3, Recommendation 1) — the qfb-1-2 evaluator's own suggestion, supported by its reflection: the audit method was left open and cost a moment of hesitation between spot-check and full-script.
- The detector path (`cli/engine/design-system.mjs`, singular `engine`) briefly collided with a sibling `engines/` dir during the qfb-1-2 evaluator's exploration (count 1, resolved via `find`). Too minor to templatise, noted for completeness.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**qfb-1-1** — prescribed `[schema-generation-invariant, test-failures-never-out-of-scope]`.
- *schema-generation-invariant* (w3): self-reported (session-001, generator handoff) as determinism-by-design (no timestamp, fixed-order arrays, pure-function idempotence). **Code confirms** — reviewer re-ran `generate` twice for a byte-identical tree; the in-process `computeArtifacts` `toBe` test is present. Effective, applied genuinely.
- *test-failures-never-out-of-scope* (w5): self-reported as a full-suite green gate run specifically to catch any regression from the shared `generate-tokens.mjs` export edit. **Code confirms** — 2080/2080 green including the unchanged `generate-tokens.test.ts`. Applied in preventive/confirming mode (tree was green at HEAD); the discipline of running the *full* suite after touching a shared file is the operative point and was honoured.

**qfb-1-2** — prescribed `[schema-generation-invariant, handoff-runtime-read, test-failures-never-out-of-scope]`.
- *schema-generation-invariant* (w3): applied — additive append, no timestamp, source-order-preserving; idempotence re-confirmed. Confirmed.
- *handoff-runtime-read* (w5): **confirmed with the exact audit the prompt requires** — `process-reflection-generator.md` names `qfb-1-1` in `predecessor_reads` with the specific `handoffs/generator-result-1.md` and load-bearing notes, and records that the edit site was re-located by structural marker (the `computeArtifacts`/`BODY` comment) not line number. The `predecessor_reads` field surfaces the predecessor without cross-referencing. Effective.
- *test-failures-never-out-of-scope* (w5): applied — full gate + `check:design-contract` green. Confirmed.

No lesson was claimed-but-contradicted; no non-prescribed lesson was violated; every prescribed lesson is mentioned in its progress session.

### Suggested Actions

**No new lessons recommended.** The phase's two candidate patterns — the in-repo reproduction of an external parser's subset to prove coexistence (A4 test), and the marker-guarded verbatim-transclusion-with-throwing-boundaries — are both real and reusable, but each is narrow and already captured operationally in the task prompts / evaluator overlay; neither yet has the cross-spec recurrence that warrants a standalone lesson. Revisit if Phase 2's live-detector integration or a later transclusion task re-exercises them.

**No weight adjustments.** All three lessons applied cleanly in a single phase; the codified bar for a weight change is demonstrable success (or failure) across multiple tasks/specs, which one phase does not establish. `schema-generation-invariant` (w3), `handoff-runtime-read` (w5), and `test-failures-never-out-of-scope` (w5) are correctly weighted for the observed impact.

**No summary rewrites, deprecations, or merges.** The three prescribed lessons' one-liners guided implementation accurately (the generator/evaluator reflections cite them by their operative concern, not just id).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**qfb-1-1** (task-creation-result.md present):
- *Prompt effectiveness*: High. The generator produced exactly what the task-creation reasoning intended — the trio + artefact + wiring — on a first clean pass with empty `tool_friction`. The prompt's naming of clone-source structural markers (not line numbers) and its `frontmatter-contract.md` static context (distilling the ~1000-line external parser's three-key contract) front-loaded the knowledge the generator couldn't cheaply infer, and it showed: `resolveAlias`-with-empty-palettes "worked exactly as reasoned through statically."
- *Prompt issues*: None traceable. The one deviation (`resolveAlias` export) was pre-flagged in both `prompt.md` and `frontmatter-contract.md`.
- *Template usage*: `generator/general.md` (node-build-script backbone) + `evaluator/prompt.md` + `generative-artefact-pipeline-verification.md` overlay matched the task shape exactly. T2 was correctly dropped (no domain gate beyond staleness); T4 was correctly augmented with the real-detector round-trip.
- *Validations accuracy*: `[type-check, lint, test]` correct; `build`/`php-test`/`browser` correctly excluded. The evaluator caught what it should (idempotence, exit-code tripwire, scope, alias-resolution sweep).

**qfb-1-2** (task-creation-result.md present):
- *Prompt effectiveness*: High. The Predecessor Output section (operationalising `handoff-runtime-read`) and the verbatim-transclusion-with-rationale discipline produced a clean additive append that left the value layer byte-identical.
- *Prompt issues*: None. The prompt correctly anticipated the drift trap (a deterministic paraphrase would pass a naive freshness diff) and routed the load-bearing check into T4's independent byte-identity audit — which the evaluator ran.
- *Template usage*: same overlay; `documentation/standard.md` (fixed approach) appropriate. Good fit.
- *Validations accuracy*: identical, correct.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| qfb-1-1 | `templates/base/standard-pipeline.yaml` | 5 (general.md sidebars stripped; overlay T2-skip / T4-augment; deviation.md doc; frontmatter-contract static context; working-dir substitution) | None structural — generator/evaluator/doc handoffs matched expected format |
| qfb-1-2 | `templates/base/standard-pipeline.yaml` | 5 (general.md + Predecessor Output section; overlay T2-skip / T4-as-transclusion-audit; standard.md doc; empty context = all runtime-reads; working-dir substitution) | None structural |

### Pattern Observations

- **Customisation candidates**: The `generative-artefact-pipeline-verification.md` overlay was customised in **both** tasks in the same two ways — T2 skipped (no inner gate beyond staleness) and T4 augmented (real-detector round-trip / verbatim audit). This is a 2/2 recurrence and a genuine candidate for the overlay to name a "staleness-only, no domain gate" parameterisation and a "verbatim-transclusion T4" variant explicitly (see Recommendation 1).
- **Context removal candidates**: None. qfb-1-1's single static context (`frontmatter-contract.md`) was load-bearing; qfb-1-2's context array was deliberately empty (all runtime-reads). No unused context.
- **Optional step candidates**: T2 was skipped in both tasks — but correctly, by parameterisation, not as a template gap. Worth encoding as an explicit `INNER_GATE=none` path rather than an ad-hoc skip.
- **Handoff format candidates**: None problematic — every downstream step parsed its predecessor cleanly. The process-reflection fence inconsistency (L2) is cosmetic.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` § `T4` (freshly-emitted-artefact integrity)
- **Change**: Add explicit guidance that when T4 verifies a **verbatim transclusion** with more than a handful of entries, the evaluator should script a source-array-vs-extracted-array **presence + order** diff (parse the source, extract the rendered block, compare ordered id/term arrays and per-entry text) rather than manual spot-checking; and add a named `INNER_GATE=none` parameterisation so T2 is skipped by contract, not ad hoc.
- **Evidence**: qfb-1-2 evaluator converged on the scripted approach after a moment's hesitation and explicitly recommended codifying it (`process-reflection-evaluator.md` suggestion); both tasks skipped T2 and augmented T4 identically (2/2).
- **Rationale**: removes the audit-method ambiguity that cost hesitation, makes the many-entry transclusion audit exhaustive-by-default, and turns a repeated ad-hoc skip into a parameterised path.

**Recommendation 2** (priority: low)
- **Change**: When a task-folder's `diagrams` array references a not-yet-authored diagram, either the create-tasks step should author (or stub) the diagram, or the reference should be omitted until the diagram exists — so the documentation step's diagram-evaluation is not a guaranteed no-op.
- **Template**: the create-next-tasks / diagram-generation step that populates `tasks/index.yaml` `diagrams` arrays.
- **Evidence**: `architecture/frontend-quality-floor-flow.md` referenced by 12 tasks, absent; both Phase 1 documentation reflections reported the miss (M2).
- **Rationale**: prevents the same dangling-reference friction recurring in every remaining phase of this spec.

---

## Phase 1-Specific Analyses

### Appendix A — Generative-Artefact Pipeline & AVL Closure

All checks re-run independently by the reviewer (not trusted from the task evaluators' recorded Phase T passes). Commands shown for replayability; run from repo root.

| # | Check | Command | Result |
|---|-------|---------|--------|
| A.1 | Two-run idempotence (byte-clean tree) | `sha256sum <contract>; npm run generate:design-contract ×2; sha256sum <contract>; git status --short <contract>` | **PASS** — checksum `4ec828d1…b70050` unchanged across both regens; `git status` clean |
| A.2 | Freshness clean-tree | `node scripts/check-design-contract-freshness.js` | **PASS** — exit 0, "design-contract.md is up to date" |
| A.3 | Staleness tripwire → exit 1, side-effect-free | append `<!-- perturbation -->` to contract; run checker; inspect tail; `git checkout` | **PASS** — exit 1, "out of date"; perturbation still present (gate did NOT regenerate) |
| A.4 | Corrupted source → exit 2, side-effect-free | overwrite `tokens.json` with non-JSON; run checker; `git status` contract | **PASS** — exit 2, "computation failed" + JSON.parse stack; contract untouched |
| A.5 | Exit-1 vs exit-2 genuinely distinct paths | (A.3 vs A.4) | **PASS** — distinct code paths: try/catch around `computeArtifacts` → 2; stale/missing committed contract → 1 |
| A.6 | **Missing** (deleted) `tokens.json` edge | `mv tokens.json …; node checker` | **FAIL (edge)** — exit **1** via uncaught `readFileSync` at `check-…-freshness.js:14` (outside try), raw crash. Mislabels an unrecoverable computation failure as staleness. See **M1**. Missing `rules.json` correctly → exit 2. Mirrors the `check-tokens-freshness.js:13` precedent; edge-case (deletion, not corruption) → Medium |
| A.7 | Frontmatter round-trips real detector `parseFrontmatter` | import from `…/impeccable/cli/engine/design-system.mjs`, parse committed contract | **PASS** — keys `[colors, typography, rounded]`; 23 colours; 9 scale steps; rounded incl. `pill`; `normalizeDesignSystem` OK, `hasPillRadius: true` |
| A.8 | Unknown-key / list inertness (A4) via real detector | append `meta:` + `budget-profile:` list, re-parse + re-normalize | **PASS** — extra keys parsed-but-unread; `colors`/`typography`/`rounded` unaffected; `budget-profile` list → `{}` (no list support); normalize output key-parity identical |
| A.9 | Verbatim transclusion — `rules.json` (button block) | `node` dump of `components.find(id==='button')` vs contract lines 85-92 | **PASS** — every `statement` + `example` byte-identical; heading `brandWeight`/`tier` preserved |
| A.10 | Verbatim transclusion — `voice.yaml` banned list | js-yaml load of `terminology-bank.banned` vs contract lines 209-227 | **PASS** — all 19 terms, exact source order, no reorder/drop/add |
| A.11 | Verbatim transclusion — `distilled-principles-v1.md` | marker-slice extraction vs `contract.includes(slice)` | **PASS** — 3,828-char preamble+4-principles slice present verbatim, sub-blocks intact |
| A.12 | No fabricated spacing set | `rg -F 'spacing' <contract>` | **PASS** — zero hits in the value layer (word appears only in transcluded prose) |
| A.13 | No unresolved DTCG aliases | `rg '\{sek\.' <contract>` | **PASS** — zero hits |
| A.14 | Value-layer correctness | resolve via `computeArtifacts`; spot-check vs `tokens.json` | **PASS** — `primary #486455` (green.40), `brand-anchor #1B3629` (green.20), `scale.md 18px`, `rounded.pill 9999px`; dark scheme absent from value layer |
| A.15 | Full validation gate | type-check / lint / `test -- --run` | **PASS** — 132 files / 2080 tests, no regression from the `resolveAlias` export |
| A.16 | Open coordination-note sweep | `rg -n 'COORDINATION-NOTE \(open\)' progress tasks` | **PASS** — none open; nothing to disposition |

**AVL row audit (rows Phase 1 touched):**

| Row | Current Status | Audit verdict |
|-----|----------------|---------------|
| **A4** | Pending (Validated When: Phase 1 (qfb-1-1) — partial) | **GROUNDED, honestly scoped.** The transition is real: the frontmatter parses through the real detector and is inert to unknown keys/lists/prose body (A.7-A.8, independently reproduced). The `Current Status = Pending` with a "partial" `Validated When` is the **correct** disposition, not a missed closure — A4's full claim ("coexists across real rendered DOM") is only closable when Phase 2's flatten step feeds the detector live variant DOM; Phase 1 proves only the frontmatter-shape half. Leaving it Pending rather than flipping to Validated is the honest call and matches the spec's own Review-Trigger ("reality-test A1, A4 after Phase 2"). Minor wording nit in the Outcome cell — see **L3**. |
| A1, A2, A3, A5, A6 | Pending | Correctly untouched — none is exercised by Phase 1 (all depend on Phase 2+). No missed closure. |

---

## Recommendation: APPROVE

Phase 1's deliverable is correct, deterministic, verbatim-faithful to brand, and the load-bearing freshness contract's designed paths (malformed→exit 2, stale→exit 1, side-effect-free) are intact and empirically re-demonstrated. The frontmatter round-trips through the real detector with unknown-key inertness, no spacing set is fabricated, the value layer resolves to literal hex with no alias residue, and all three prose blocks are byte-identical to their live sources. Lessons were prescribed, self-reported, and code-confirmed with no discrepancies. The full test gate is green with no regression from the one pre-approved additive deviation. The A4 AVL transition is grounded and honestly scoped as partial-Pending.

The findings are all non-blocking:
- **M1** (missing-`tokens.json` edge exits 1, not 2) is a genuine but narrow contract leak that faithfully mirrors the shipped `check-tokens-freshness.js` precedent and only triggers on deletion of a committed brand source; worth a small fix (move the read inside the try, in both checkers) but not a blocker.
- **M2** (dangling `frontend-quality-floor-flow.md` reference across 12 tasks) is a documentation gap that will recur every phase; route the small fix (author or stub the diagram, or drop the references) to review-fix or a dedicated diagram task.
- **L1-L3** are documentation/wording nits.

None of these compromises the phase's acceptance closure. Recommend **APPROVE**, with M1, M2, and L1-L3 addressed opportunistically (M1 and M2 are cheap and worth doing before they compound downstream).
