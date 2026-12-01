# Review Prompt — sba-5-review: Phase 5 (Core Editor Retheme)

You are conducting the Phase 5 boundary review for spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`.

## Base Template — Read It First, In Full

Read `.context/praxis/templates/review/phase-review.md` now, in full. That template owns the review's structure and is authoritative for everything structural: the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the severity-prefix numbering scheme (`C1`/`H1`/`M1`/`L1` — never `F-1, F-2, ...`), the sub-header enforcement inside Sections 2 and 3, the context-loading procedure, the analysis dimensions, the Task Design Assessment, Process Observations, Template Evolution Analysis, and the Lesson Alignment Verification. This prompt does not restate those contracts — it layers the Phase 5 specifics on top. Where this prompt and the base template overlap, the template wins on structure and this prompt wins on what to examine.

Output goes to `.context/praxis/specs/sek-brand-application/reviews/phase-5-review.md` (or `phase-5-re-review.md` when a previous phase-5 report exists — follow the template's re-review procedure).

## Phase 5 Orientation

Phase 5 has four implementation tasks plus this review. Together they re-materialise the editor onto the brand — colour, type, radius, motion, and the field edge change; layouts and interaction patterns do not (spec Decisions Register item 8).

- **sba-5-1 (theme foundation)**: `@theme inline` rewrite of `src/index.css` mapping shadcn slots onto the generated `--sek-*` tokens (cream `--color-background`, green primary, LAVENDER `--color-ring` — the brand's "secondary" token; shadcn's `secondary` slot deliberately maps to a warm neutral by ROLE), tokens.generated.css imported for the first time, Google Fonts enqueue in both AssetLoaders (handle `sek-fonts`, screen-gated), 13px→15px editor body, radius derivations landed on 0/2/4/pill, dark-mode machinery totally stripped (verified surface at authoring: 20 `dark:` lines / 12 files, `@custom-variant`, the dark block), `src/App.css` deleted (verified unreferenced). Its handoff's **slot-mapping table is a cross-task stability contract** — 5-2/5-3 extend it via documented ADDENDA and sba-6-1 consumes it next phase.
- **sba-5-2 (component-level remap)**: selection remapped off the now-green `selection:bg-primary` onto a lavender selection slot pair (theme addendum), pill primary button + one-primary-per-surface audit (table in handoff), destructive rest-state discipline per rules.json, a six-row hardcoded-colour cleanup with disposition table (three MUST rows: blue Inline badge, white slider thumb, `#e5e7eb` ColorField fallback; three JUDGEMENT rows: gallery scrim, swatch hairline, swatch-icon shadow — retain-with-rationale was legitimate), lavender info toasts via the Toaster wrapper.
- **sba-5-3 (motion ladder)**: ease-var addendum (`--ease-sek*`), global `--default-transition-timing-function` → workhorse (approved ease-in-out eviction), tw-animate retunes (accordion → workhorse @ 250ms), PreviewPanel curve fix (the lone `ease-in-out` literal), reduced-motion block (1ms floor — NEVER 0, Radix animationend; delays zeroed; NO iteration clamp; loop exemptions), arrival stagger on InactiveFieldsPanel mount + section-list first render (index × 25ms capped at 8, `fill-mode-backwards`, first-render-only guard). dnd-kit pinned untouched.
- **sba-5-4 (field edge)**: three-arena boundary work — cream begins inside the postbox (metabox arena), field fills the content area (hosted config-editor arena), zero preview-iframe assertion; non-default admin colour-scheme self-containment check; four-principles verdict tables from BOTH generator and evaluator; mount contract (`.sek-editor`, `sek-editor__root`, `data-*`, `initSectionEditors()` detection) inviolable.

All four used agent-browser as the browser-gate (per `live-user-reproductions-belong-to-agent-browser-not-playwright`) — no Playwright specs were authored in this phase, deliberately.

Beyond the template's context-loading procedure, also read:

- `.context/praxis/research/sek-current-styling-surface.md` and `.context/praxis/research/sek-motion-surfaces.md` — the verified surfaces and the motion decision table the implementations must match.
- `.context/brand/subjects/wp-component-editor/system/index.md` and `system/rules.json` — the four principles and per-component do/don't contracts the phase implements.
- `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register items 5–9, the Assumption Validation Log (A2 is this phase's row; A3 partial — positive check here, negative check in sba-6-2; A7 accrues evidence), and Review Triggers (a temperature-verdict failure routes through the brand framework, not ad hoc fixes).
- Each task's `handoffs/` (latest iterations): the slot-mapping table + addenda, the disposition and audit tables, the four-principles verdicts, and the evaluators' sweep tables and screenshot evidence.

## Phase-Specific Focus Areas

Layer these five concerns onto the template's standard analysis dimensions. Findings route into the spine per the template's rules — code-level findings into Section 1, lesson-flavoured into Section 2, template/catalogue-flavoured into Section 3; the mechanical verifications live in the appendices below.

1. **Theme-contract integrity.** The slot-mapping table (5-1) plus addenda (5-2 selection pair, 5-3 ease vars) must together describe the live `@theme inline` block exactly — no undocumented slots, no drift between handoff tables and `src/index.css`. The tier rule holds: NO primitive palette token (`--sek-color-<palette>-<tone>`) is mapped into a Tailwind namespace; semantic tokens only. The role-mapping decisions must be internally coherent (ring = lavender; shadcn `secondary` = warm neutral; destructive = error red at consequence).
2. **Removal completeness.** Dark-mode machinery, App.css, the old HSL palette, the banned radius derivations, and the ease-in-out defaults must be GONE, not shadowed (Appendix B reproduces the sweeps independently). Check the diff for compatibility shims, commented-out old values, or dual paths — `refactors-replace` at phase scale.
3. **Browser-gate evidence quality.** Each evaluator handoff must carry real screenshot evidence with checkpoints, and every degraded check must be a DOCUMENTED fallback, not a silent skip — specifically: sba-5-3's reduced-motion check (CDP emulation vs the sanctioned code-path review), any unreachable fixture (slider field, inline badge, live preview), and sba-5-4's colour-scheme restore confirmation. An undocumented skip is a finding.
4. **Three-arena and mount-contract discipline.** No brand assertion inside `src/preview/` or the iframe; metabox-arena styling confined to the field boundary (ancestor styling justified or flagged); mount contract byte-intact (`.sek-editor`, `sek-editor__root`, `data-post-type`/`data-field-id`, `initSectionEditors()` detection).
5. **Cross-task boundary hygiene.** The phase deliberately split ownership: 5-1 owns theme vars, 5-2 owns component classes (the ring var/class double-ownership seam), 5-3 owns motion, 5-4 owns the edge. Verify no task silently re-did or undid a sibling's surface; dnd-kit untouched across all four diffs; `src/strings/*.ts` byte-preserved everywhere including the `editorStrings.installProCta` Phase 7 guard; the `<Toaster />` mount position in App.tsx unmoved.

Also honour the template's assumption-log dimension: A2 should be Confirmed (or carry a documented conservative hold) after sba-5-4's documentation step; A3 should reflect the positive-check-only state; an untouched "Pending" A2 with clean evidence is a finding.

## Phase 5-Specific Analyses

Per the base template's Phase-Specific Adaptation rules: these four appendices go under `## Phase 5-Specific Analyses`, AFTER Section 3 and BEFORE the final `## Recommendation`. They operationalise the focus areas; they do not compete with the spine.

### Appendix A — Independent Visual Spot-Pass (agent-browser)

Do not trust the evaluators' screenshots without reproduction. This review runs post-commit; rebuild both bundles first (`npm run build:free && npm run build:premium`), then drive the premium site via agent-browser (login per `config/commands.json` → `wordpress.premium` + `browser-testing.wp-login-flow`; `snapshot -i` before `@ref`; screenshots to `.context/praxis/specs/sek-brand-application/tasks/sba-5-review/handoffs/screenshots/`):

1. Page editor: cream field inside the postbox, WordPress chrome untouched outside it (the sba-5-4 edge).
2. Manrope at 15px; no layout breakage in a form-dense section.
3. Primary action: green pill; at most one primary on the surface.
4. Tab focus: lavender ring. Text selection in an input: lavender family.
5. Accordion open/close: quick decisive ease-out (~250ms), no symmetric cushioning; dialog opens AND closes cleanly (animationend coupling).
6. Section-list first render: subtle top-down arrival stagger; no re-stagger when toggling a tab.
7. Inline badge (if an inline child section is reachable): token-driven, no blue.
8. Live preview (if reachable): iframe interior unbranded.

Record each checkpoint (pass/fail + screenshot path) in a table. Free-site spot-check (metabox + `sek-config` page renders on-brand) is a two-checkpoint addendum. Any checkpoint you cannot exercise gets an explicit documented-fallback row, mirroring the discipline you are auditing.

### Appendix B — Independent Removal Re-Sweep

Reproduce the phase's zero-grep set independently (self-signalling markers; `rg -F -- '<pat>'` for `--`-leading patterns):

```bash
rg -n 'dark:' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"                 # expect exit=1
rg -F '@custom-variant' src/index.css; echo "SWEEP_DONE exit=$?"            # expect exit=1
rg -n 'radius-(xl|2xl|3xl|4xl)' src/; echo "SWEEP_DONE exit=$?"             # expect exit=1
rg -n 'hsl\(' src/index.css; echo "SWEEP_DONE exit=$?"                      # expect exit=1
ls src/App.css; echo "LS exit=$?"                                           # expect exit≠0
rg -n 'blue-' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"                 # expect exit=1
rg -n 'ease-in-out' src --glob '*.tsx' --glob '*.css'; echo "SWEEP_DONE exit=$?"  # expect exit=1
rg -F "#e5e7eb" src; echo "SWEEP_DONE exit=$?"                              # expect exit=1
rg -n 'selection:bg-primary' src --glob '*.tsx'; echo "SWEEP_DONE exit=$?"  # expect exit=1
```

Plus the presence set: `tokens.generated.css` imported; `@theme inline` (and no bare `@theme {`); `--ease-sek` vars; `--default-transition-timing-function` override; `sek-fonts` handle in both AssetLoaders; `prefers-reduced-motion` block. Record a table (pattern | expectation | exit | verdict).

### Appendix C — Theme-Contract Audit

Reconstruct the full slot table from the three handoffs (5-1 base + 5-2/5-3 addenda) and diff it against the live `@theme inline` block in `src/index.css`, cell by cell. Verify: every live slot appears in a handoff table with matching source var; every handoff cell appears live; judgement cells (card/popover/nesting ladder, JUDGEMENT cleanup rows) carry documented rationale; no primitive palette references (the tier rule); the generated file itself is byte-unchanged this phase (`git log --oneline -- src/styles/tokens.generated.css` shows no Phase 5 commits touching it, and `npm run check:tokens` exits 0).

### Appendix D — Phase-Exit Gate Set

The spec's Testing Strategy requires the full gate set green at every phase exit. Run each gate, capture exit codes via the logfile-and-`$?` discipline, and record a table (gate, command, result, notes):

| Gate | Command |
|---|---|
| Type-check | `npm run type-check` |
| Lint | `npm run lint` |
| Vitest | `npm run test --` |
| Build free | `npm run build:free` |
| Build premium | `npm run build:premium` |
| PHPUnit (both suites) | `make test` — run the Docker preflight first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`) |
| CLI suite | `cd cli && npm test` (commands.json key `cli-test`) |
| Config lint | `npm run lint:config` and `npm run lint:config:field-types` |
| Schema freshness | `npm run check:schema` |
| Token freshness | `npm run check:tokens` |
| Playwright | Fresh builds first, then each non-setup project individually: `npx playwright test --project=<name> --output=test-results/sba-5-review-<name>`. Read `playwright.config.ts` for the canonical project names before dispatching; record per-project wall-clock. Playwright asserts strings/selectors the retheme may have brushed — a spec failure here is exactly what this gate exists to catch. |

Any red gate is fail-eligible per `test-failures-never-out-of-scope` (weight 5) — "baseline" is not an absolution; a red gate routes to REQUEST_CHANGES or BLOCK, never a pass-with-caveats.

## Section 2 / Section 3 Leads (candidates to assess, not conclusions to copy)

For Section 2: this phase ran `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) and `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) across four consecutive browser-gated tasks — assess whether the applications were clean (they are both already high-weight; look for sharpening evidence or counter-evidence rather than promotions). If the stagger guard or reduced-motion floor surfaced novel failure patterns during iteration, assess whether a lesson is warranted. For Section 3: the agent-browser-heavy evaluator adaptation recurred in all FOUR tasks this phase (mechanical checks + removal sweeps + agent-browser scenarios + bundle-freshness precondition) — assess recommending an `evaluator/agent-browser-visual.md` variant capturing that recurring shape, per the catalogue's 3+-recurrence threshold. The mapping-table-as-cross-task-contract pattern (base table + documented addenda across sibling tasks) is a second candidate (three instances: 5-1/5-2/5-3, with 6-1 scheduled). Treat both as leads to evaluate against the evidence, and surface anything else the evidence supports.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale. Remember the standing rule: after you return, the orchestrator presents your findings at the human-decision gate and WAITS — do not pre-apply any fix, including trivial ones.
