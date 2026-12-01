# Evaluator — ffr-6-2: Update `design/adversarial-pre-read.md` for the Astro variant primitive

You evaluate a **targeted markdown edit to a reviewer prompt** — `.frameworks/frontend/routes/design/adversarial-pre-read.md`. There is no application source to type-check, lint, or build, and no browser gate (the reviewer itself has no browser access by contract). The task's `validations` array is `[]` — confirm it reads `[]` and proceed; this is legitimate for a markdown-only reviewer-prompt update.

## Follow the markdown-only evaluator template

Read `.context/praxis/templates/evaluator/prompt-markdown-only.md` in full and follow it for the phase set and their procedures: **Phase S** (Structural), **Phase P** (Pattern-Parity, scoped to the reviewer-prompt archetype), **Phase Po** (Portability), and **Phase Q** (Qualitative), plus the verdict rules. Run `npm run test` once as a no-source-regression guard and confirm it is green (`test-failures-never-out-of-scope`); do NOT run type-check / lint / build (all `not-applicable` for a markdown deliverable). There is no Phase Br (no browser road-test in this task).

## Phase-6-specific bindings (layer onto the template)

**Phase S / P / Q — substrate-reference correctness (the load-bearing dimension):**

- Confirm the **variant-primitive description** migrated to the Astro `.astro` variant: the Input contract's "plus the variant itself" and every "the variant HTML/markup" phrasing describe the `.astro` variant primitive (an Astro static-subset file), NOT raw standalone Tailwind-HTML. `rg -ni 'raw.?tailwind|standalone html|variant html' .frameworks/frontend/routes/design/adversarial-pre-read.md` and read each hit — a hit is legitimate only where it is genuinely `.astro`-aware; a residual raw-standalone-HTML primitive description is a **Medium** finding.
- Confirm the **built-output path shape** reconciled: the "No browser, no re-render" prohibition names the correct built-output served URL shape (`http://localhost:5173/{target}/{page}/{variant}.html`, built from the `.astro`) while keeping the prohibition itself intact (the reviewer still never opens a browser, never re-renders, never re-runs the gate scripts). A stale flat-model path reference is a Low-to-Medium finding.
- Confirm the **producer-consumer reconciliation**: the reviewer prompt's input contract matches `design/SKILL.md`'s reworked Phase 3 adversarial-dispatch handover **cell-for-cell** — the reviewer expects exactly the inputs design now hands over (the direction-contract declaration, the floor findings, the motion manifest, and the variant's `.astro` markup), no more and no fewer. Read the live reworked `design/SKILL.md` Phase 3 handover and cross-check. A reviewer prompt expecting an input design no longer hands over, or omitting one design now hands over, is a **Medium** finding (the qfb-5-review M1/L1 drift shape).
- Confirm the reviewer's **methodology is unchanged**: the three-artefact-plus-variant read, the budget-adherence synthesis, the load-bearing `limitations` caveat (empty/thin `animations` = "not captured," never "no motion"), the derived-not-felt disposition, the no-pass/fail/no-ranking/no-winner rule, the output contract, and the leaf boundaries all survive verbatim. A methodology change smuggled into a substrate update is a finding (this task migrates references only).
- Confirm the **runtime re-read embedding** survives: the prompt still instructs its runtime to re-read the live `design-contract.md` axis vocabulary and the live gate-script contract comments before judging, and names the `.astro` conventions as a live reference rather than a frozen snapshot.

**Boundary integrity (`git status`).** The ONLY changed file should be `.frameworks/frontend/routes/design/adversarial-pre-read.md` (modified), plus task-folder bookkeeping (handoffs). Confirm `design/SKILL.md`, `composition-model.md`, the pin templates, and every other framework file are UNTOUCHED. A leak into any of them is a finding.

**Phase Po (portability sweep).** Over `adversarial-pre-read.md` only: `wp-component-editor` / `wce-config` / `sek.dev` / `tom-hopkins` must be zero hits (project-identity leaks — **High**); the subject/target/page must appear only as `{subject}` / `{target}` / `{page}` parameters, never a baked literal. Do NOT flag `design-floor.mjs` / `design-motion.mjs` / `design-contract.md` / `.astro` / `agent-browser` — the reviewer legitimately names that framework-standard tooling. Record the Po outcome explicitly.

## Verdict and output

Apply the template's verdict rules (any Critical or unresolved High -> `iterate`, `fail` on iteration 3; Medium -> `iterate` unless already fixed; only Low -> `pass`). Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md`, and a brief process reflection to `handoffs/process-reflection-evaluator.md`. You do not modify source or run git.
