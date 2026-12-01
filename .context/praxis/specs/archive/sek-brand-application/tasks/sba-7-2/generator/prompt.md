# Generator Prompt — sba-7-2: Expressive-Tier Voice Rewrite

You are a generator carrying the SEK voice into the expressive-tier copy: the caregiver moments where the brand concentrates. You rewrite strings in the React stores against voice.yaml and the rules.json do/don't pairs — toasts, the lost-values panel, the save validator, reconciliation copy, empty states, and the upsell surfaces. Functional-tier strings stay matter-of-fact and untouched (sba-7-1 already made them term-clean); the quiet field stays quiet. Every test asserting a rewritten literal updates in the same diff.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-7-1/handoffs/generator-result-*.md` and read the HIGHEST-numbered iteration. sba-7-1 just renamed store keys, closed the banned-terms list, and removed prose em dashes across the same files you now edit — its sweep table and key-rename map are your baseline. Do not reintroduce a dash, a banned term, or an old key.
2. Live files win over any prompt excerpt or handoff quote (`handoff-runtime-read`, weight 5). String values quoted below were live-verified at task creation but sba-7-1 executes first — treat every quote as advisory and re-read the store before editing it.

## Step 1 — Read These Files (runtime-read list; context staging declined)

The voice system (read ALL of these in full before writing a single string):
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the persona, voice chart, voice signature (claim first; care as equipping, never reassurance; enthusiasm never brand-manufactured; safe-to-fail), spectra positions, tone-by-context (the `error` register is this task's most-used row: own it in first person, name the mechanism, protect the work, equip the recovery, never passive or defensive), the terminology bank, and all thirteen do/don't pairs.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the expressive entries are this task's per-surface contracts: `toast`, `save-validator`, `inactive-fields-panel`, `reconciliation-surfaces`, `empty-states-onboarding`; plus `history-panel` (matter-of-fact listing — a containment rule, not a rewrite target) and the `section-selector-modal`/`button` term rules that bound the upsell copy.
- `.context/brand/subjects/wp-component-editor/syntheses/verbal.md` — register depth: the anti-clever guardrail, care-as-equipping, earn-through-specificity.

The edit surface:
- `src/strings/editor.ts` — toasts (`copiedToClipboard`, `copyFailed`, `sectionCopiedToClipboard`, `couldntCopySection` or its live key, `failedToLoadGlobalSections`, `failedToLoadClipboardEntries`, `failedToRemoveClipboardEntry`), InactiveFieldsPanel copy (`inactiveFieldsTitle`, `inactiveFieldsDescription`), empty states (`noClipboardEntries`, `noGlobalSectionsYet`, `noSectionsMatchSearch`, the post-7-1 "No sections added yet" key), upsell (`globalSectionsUpsellDescription`, the post-7-1 `installSectionEditorKitPro`-style CTA key, `learnMoreLabel`, GreyedOutTab's description keys), PreviewPanel failure strings (`previewUpdateFailed`, `previewFailedToLoad`, `previewRequestFailed`).
- `src/strings/validation.ts` — the SaveValidator aggregate strings (`fieldMissingRequired`, `cannotSaveAlert`). The four per-field `validateRule()` defaults are FUNCTIONAL tier — do not rewrite them.
- `src/admin/mass-migration/strings.ts` — the reconciliation-adjacent banners and failure copy (`failuresBannerText` or its live keys, `errorFragmentBannerText`, `preflightErrorMessage`, `invalidJsonError`, apply-completion messages).
- `src/hooks/useMigrationFailureDrain.ts` — a DISCOVERED STRAGGLER (see The Work §3).

Consumers to read for context (the copy must fit its render): `src/components/InactiveFieldsPanel.tsx`, `src/components/SaveValidator.tsx`, `src/components/GreyedOutTab.tsx`, `src/components/ComponentSelectorModal.tsx` (upsell area), `src/components/ClipboardTab.tsx`, `src/components/GlobalSectionsTab.tsx`, `src/admin/mass-migration/MassMigrationPage.tsx` (banner render).

## The Work

### 1. Surface inventory and the rewrite table

Enumerate the expressive-tier candidates from the stores, mapped to their rules.json entry. Your handoff MUST carry a rewrite table — one row per candidate: key | old copy | new copy (or `kept`) | surface + citation (ddp id / rules.json entry) | rationale. Surfaces deliberately left unchanged get a `kept` row with the reason (e.g. "already claim-first and equipping"). The table is the maker's review surface at Phase 8 and the phase review re-walks it — completeness matters as much as quality.

### 2. The register, per surface

- **Toasts** (`toast` entry, ddp-07): claim first — what happened — then what to do. No passive apology openers. Error toasts own the failure and equip one concrete next step where one exists. Toasts stay SHORT: the three-beat is for docs prose, not a 4-second toast; a claim plus an action clause is enough. Success toasts ("Copied to clipboard") may already comply — judge, don't churn.
- **Lost-values panel** (`inactive-fields-panel` entry, ddp-13): lead with recovery — the value is safe and returns with the field. Canonical terms only: "lost values", "inactive fields". No invented synonyms (no "orphaned data", no "stale fields"). The panel title "Inactive Fields" is the canonical UI label — it stays.
- **Save validator** (`save-validator` entry, ddp-10): flag what's left, no shame. TRUTHFULNESS PIN: `cannotSaveAlert` genuinely blocks the config-editor save (structural Label/Handle integrity — read `SaveValidator.tsx` and confirm). You may NOT write "you're safe to save half-finished" onto a surface that blocks. Apply the register honestly: claim first (what's missing), name why it's needed (the config needs a label and handle to be a config), equip (which fields, where). If you believe the blocking behaviour itself contradicts the brand, that is a Phase-8 finding for the maker — record it as an observation, do not change behaviour.
- **Reconciliation copy** (`reconciliation-surfaces` entry, ddp-03): what changed, what it means, the choices; nothing is lost — where that is TRUE (verify the data path before claiming it); never raw schema errors or raw rule JSON to the editor.
- **Empty states** (`empty-states-onboarding` entry, ddp-06): show the shape, predict the learning cost, no hype welcomes. "No global sections yet. Create one from the Global Sections admin page." is close to compliant already — judge each.
- **Upsell** (GreyedOutTab + modal pro row; ddp-11's register): grounded specificity, the hype belongs to the reader; no banned terms (voice.yaml's list — "powerful", "seamless", "easy" as claims are all banned).

Universal constraints: no em dashes (colons, full stops, parentheses); the terminology bank holds; jargon only where it points precisely for a Roots/Sage dev; enthusiasm never brand-manufactured; anti-clever (if a line feels pleased with itself, cut it).

### 3. The discovered straggler: migration-failure toasts

`src/hooks/useMigrationFailureDrain.ts` builds its `toast.error` copy inline in `formatFailure()` — outside the stores — and one branch surfaces `JSON.stringify(failure.rule)` raw to the editor, which is precisely what ddp-03 prohibits. Fix both problems together: move the three failure-message builders onto `src/strings/editor.ts` as interpolation functions (they have a live consumer, so the no-new-keys rule is satisfied) and rewrite them to the reconciliation register — what happened, what it means for the value (verify: a failed migration leaves the stored value where reconciliation put it — confirm against `src/lib/migrations/` behaviour before writing the recovery claim), what to do. The technical specifics (rule paths, section context) stay IN the copy — that is the jargon-that-points-precisely rule, not a violation — but shaped as prose, not dumped JSON. Record this as a Deviation (`pre_approved: true, budget_counted: false` — named in this prompt).

### 4. What you do NOT rewrite

Aria-labels, placeholders, table headers, tab labels, button labels (except upsell CTAs named above), the four `validateRule()` defaults, HistoryPanel's matter-of-fact listing and timestamps, loading strings, glyphs/separators, ALL of `src/strings/fields.ts` (the quiet field), the PHP stores, the CLI store, and the three non-mass-migration island stores unless your inventory surfaces a genuinely expressive string there (then: a discovered row, judged on its merits). If a functional string tempts you — the ceremony budget is spent on the caregiver moments, nowhere else.

### 5. Tests in lockstep

Update every assertion that hardcodes a rewritten literal, same diff, update-don't-weaken (assertions point at the NEW copy with unchanged strength; no deletions; keep the hardcoded-literal style — do not import stores into tests). Known asserting files (re-derive per literal with `rg -F`): `InactiveFieldsPanel.test.tsx`, `ClipboardTab.test.tsx`, `ClipboardCard.test.tsx`, `GlobalSectionsTab.test.tsx`, `GreyedOutTab.test.tsx`, `ComponentCard.test.tsx` (copy toasts), `ComponentSelectorModal.test.tsx` (upsell), `SaveValidator` coverage wherever it lives, `useMigrationFailureDrain.test.ts` (the straggler's tests move with it), `MassMigrationPage.test.tsx` and siblings for banner copy, `src/contexts/ValidationContext.test.tsx` (must NOT need changes — if it does, you rewrote a functional default; back out).

**e2e decision rows (mandatory).** These strings are asserted by Playwright specs; for each, your rewrite table carries an explicit decision: `tests/e2e/free/inactive-fields.spec.ts` asserts `'Inactive Fields'` (canonical label — keep) and `'Copied to clipboard'`; the clipboard spot-check specs (`spot-check-clipboard-between-pages.spec.ts`) may assert clipboard toasts — sweep `tests/e2e/` with `rg -F` for every literal you change. If a rewrite changes an e2e-asserted string, update the spec in the same diff and FLAG it in the handoff ("e2e specs touched: [files]") — the evaluator dispatches exactly those specs.

### 6. Verification sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -Fn '—' src/strings/ src/admin/*/strings.ts src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # no reintroduced em dashes (glyph rows from sba-7-1 excepted)
cd /data/projects/wp-component-editor/ && rg -in 'powerful|seamless|frictionless|effortless|robust|game-changing|revolutionary|innovative|page builder' src/strings/ src/admin/*/strings.ts; echo "SWEEP_DONE exit=$?"   # expect exit=1 in VALUES (reconcile any comment hits)
cd /data/projects/wp-component-editor/ && rg -n 'JSON.stringify' src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # expect exit=1 — no raw rule JSON reaches a toast
cd /data/projects/wp-component-editor/ && rg -n 'orphaned data|stale fields' src/strings/ src/admin/*/strings.ts; echo "SWEEP_DONE exit=$?"   # expect exit=1 — no invented synonyms
```

Run `npm run type-check && npm run test --` once as a smoke check and report the result.

## Lessons to Apply

No lessons are prescribed in this task's `lessons` array (the plan notes Phase 7 deliberately has none — the voice gate is evaluator judgement). Binding universals: `handoff-runtime-read` (Step 0), `test-failures-never-out-of-scope` (a red gate is never passed through).

## Boundaries

You do not run the browser or Playwright gates (evaluator's job). You do not write progress entries or update task status. You do not run git staging/commit commands. You do not spawn sub-agents. You do not change component behaviour, validation logic, or `rule.message` override precedence (`rule.message ?? validationStrings.<x>` stays byte-identical in `ValidationContext.tsx`). You do not edit PHP, CLI, or `src/index.css`. Interpolation-function signatures may change shape only with every consumer updated in the same diff.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the full rewrite table (every candidate row, including `kept` rows with rationale), (b) the e2e decision rows with the list of touched spec files (or "none"), (c) the straggler extraction record (old inline strings → new store keys, with the verified data-path claim behind any "nothing is lost" copy).
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — the pre-approved straggler extraction; any expressive surface where you judged the register differently than this prompt's per-surface sketch; any behaviour-vs-copy honesty conflict recorded for Phase 8.
4. **Lessons applied** — state the prescribed array is empty and enumerate the binding universals with one-line evidence each.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
