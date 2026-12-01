# Review Prompt — sba-6-review: Phase 6 (Admin Islands and PHP Admin)

You are conducting the Phase 6 boundary review for spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`.

## Base Template — Read It First, In Full

Read `.context/praxis/templates/review/phase-review.md` now, in full. That template owns the review's structure and is authoritative for everything structural: the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the severity-prefix numbering scheme (`C1`/`H1`/`M1`/`L1` — never `F-1, F-2, ...`), the sub-header enforcement inside Sections 2 and 3, the context-loading procedure, the analysis dimensions, the Task Design Assessment, Process Observations, Template Evolution Analysis, and the Lesson Alignment Verification. This prompt does not restate those contracts — it layers the Phase 6 specifics on top. Where this prompt and the base template overlap, the template wins on structure and this prompt wins on what to examine.

Output goes to `.context/praxis/specs/sek-brand-application/reviews/phase-6-review.md` (or `phase-6-re-review.md` when a previous phase-6 report exists — follow the template's re-review procedure).

## Phase 6 Orientation

Phase 6 has two implementation tasks plus this review. Together they carry the brand across the editor's scope boundary — onto the admin islands and the PHP-rendered admin chrome — without fighting wp-admin. This phase is also the spec's second named review trigger ("after Phase 6 — visual system complete").

- **sba-6-1 (admin-island tokenisation)**: introduced the `.sek-admin` scope so tokens/utilities reach the FOUR islands (mass-migration, global-sections-list, section-usage-list, and the plan-post-dating sections-list — a pre-approved reality correction), via a grouped extension of `src/index.css`'s scoping machinery (utilities scope, universal border/outline rule, reduced-motion collapse — with the `.sek-editor` field-edge block deliberately NOT extended); migrated the island portal containers off `.sek-editor` (which had been painting an empty bordered cream strip on island pages since sba-5-4 — the stray-box artifact); and closed an eight-row hardcoded-hex cleanup ledger (WP blues/reds/greens/greys in `mass-migration.css` and four components) onto sba-5-2's tinted-surface idioms with a per-row disposition table. Its handoff's **scope-mechanism record** (selector form that compiled, `.sek-admin` base block, preflight decision, per-island class placement) is the phase's first cross-task contract.
- **sba-6-2 (PHP admin chrome)**: Bitter 500 page titles on every SEK admin screen across both plugins via a new small static admin-chrome stylesheet per plugin; the `sek-fonts` enqueue (URL carrying Bitter 500/600 since sba-5-1) extended to the SEK screens that lacked it; a light functional-register body touch; and the load-bearing NEGATIVE check — fonts and chrome CSS absent on non-SEK admin pages, DOM-asserted on both sites plus PHPUnit gating tests. Its handoff's **screen-ID inventory table** (every SEK screen → fonts/chrome disposition, including the post-edit doorframe row where WordPress's own h1 stays un-Bittered) is the phase's second cross-task contract. It also absorbed the sba-5-2 carry-forward: the free config-editor page's PHP title/Save chrome.

Both tasks used agent-browser as the browser-gate; no Playwright specs were authored this phase, deliberately.

Beyond the template's context-loading procedure, also read:

- `.context/praxis/research/sek-current-styling-surface.md` — § 1 (scoping machinery), § 4 (the hex inventory sba-6-1 closed; note it predates the rename and named three islands), § "Fonts" (the greenfield this phase built on).
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the `php-admin-pages`, `toast`, `reconciliation-surfaces`, and `_global` entries the phase implements (Bitter solely on PHP titles; primitives unreachable; info lavender; red at consequence).
- `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register items 6 and 9, the Assumption Validation Log (**A4** is this phase's primary row; **A3** closes here via sba-6-2's negative check; **A7** accrues), and Review Triggers (A4 infeasibility re-opens the spec assumption, not an ad hoc workaround).
- Each task's `handoffs/` (latest iterations): the disposition table + scope-mechanism record (6-1), the screen-ID inventory + body-touch record (6-2), and the evaluators' sweep tables and screenshot evidence.

## Phase-Specific Focus Areas

Layer these five concerns onto the template's standard analysis dimensions. Findings route into the spine per the template's rules — code-level findings into Section 1, lesson-flavoured into Section 2, template/catalogue-flavoured into Section 3; the mechanical verifications live in the appendices below.

1. **Scope-boundary correctness.** `.sek-admin` must deliver utilities to island trees WITHOUT importing the editor's field-edge treatment (no `p-3 rounded-lg border` cream box under a bare `.sek-admin`), and the class must sit on ISLAND-OWNED elements only — never on WP-owned `<td>`s, `.wrap` divs, or PHP chrome. Symmetrically, the editor's own rendering must be untouched by the grouped-selector change. The reduced-motion collapse and universal border/outline rule must cover both scopes.
2. **Token-tier fidelity.** Every replacement colour references semantic sources: shadcn slot utilities or `var(--sek-color-<semantic>)` in island code; on token-less PHP pages, literal hexes copied from `tokens.generated.css` WITH provenance comments (no invented values, no full editor-CSS enqueued onto plain PHP pages, no primitive palette tones anywhere).
3. **Idiom parity with Phase 5.** The islands speak sba-5-2's vocabulary — lavender info tints, red only at consequence (error banners, failure rows), green success on the primary family — rather than inventing a parallel dialect. Bitter appears solely on PHP admin page titles; `rg 'Bitter' src/` is zero.
4. **Enqueue-gating completeness.** Re-walk sba-6-2's screen-ID inventory against the live menu registrations: every SEK screen carries fonts + chrome; every non-SEK screen carries neither; the doorframe row's reasoning holds; the `sek-fonts` handle/URL is single-sourced (dedupes across plugins, no second Google Fonts URL).
5. **Copy freeze.** Phase 7 owns the words: every h1 string, island string store, and toast string is byte-identical this phase ("Content Types" survives untouched). Any copy drift is a finding regardless of how brand-correct the new wording looks.

Also honour the template's assumption-log dimension: **A4** should be Confirmed (or carry a documented conservative hold) after sba-6-1's documentation step; **A3** should be Confirmed after sba-6-2's negative check; an untouched "Pending"/"Refined" row with clean evidence is a finding. A4's spec-level escape hatch (tokenisation infeasible against wp-admin → re-open the assumption) is BLOCK territory, not a workaround.

**Known-issue lead (from task authoring):** the pro global-section edit page echoes its title unescaped — `echo '<h1>' . $pageTitle . '</h1>';` at `section-editor-kit-pro/includes/AdminPages.php` ~line 391, unlike its `esc_html`'d siblings. Pre-existing (predates Phase 6) and outside both tasks' diffs; the sba-6-2 evaluator was instructed to carry it as an out-of-scope observation. Verify it is still unescaped at review time, trace `$pageTitle`'s provenance (fixed Strings-store literals vs anything request- or DB-derived — the severity turns on this), and route it as a Section 1 finding at the severity the provenance supports rather than leaving it observation-only a second time.

## Phase 6-Specific Analyses

Per the base template's Phase-Specific Adaptation rules: these four appendices go under `## Phase 6-Specific Analyses`, AFTER Section 3 and BEFORE the final `## Recommendation`. They operationalise the focus areas; they do not compete with the spine.

### Appendix A — Independent Visual Spot-Pass (agent-browser)

Do not trust the evaluators' screenshots without reproduction. This review runs post-commit; rebuild both bundles first (`npm run build:free && npm run build:premium`), then drive the sites via agent-browser (login per `config/commands.json` → `wordpress.premium` / `wordpress.free` + `browser-testing.wp-login-flow`; discover pro page slugs live via `rg -n 'add_menu_page|add_submenu_page'` over both AdminPages.php files and navigate by `admin.php?page=<slug>`; `snapshot -i` before `@ref`; screenshots to `.context/praxis/specs/sek-brand-application/tasks/sba-6-review/handoffs/screenshots/`):

1. Mass Migration page (premium): tokenised greys/status text, banner states where reachable (lavender info / brand red error), legibility against wp-admin chrome, Bitter 500 h1.
2. An island Radix dialog (Apply All confirm or global-sections Delete): fully styled through the `.sek-admin` portal container; DOM ancestry shows `.sek-admin`.
3. Global Sections list + Sections list (`sek-config`) row islands: token-styled actions legible inside native list tables; usage popup opens styled.
4. Section Usage page: tokenised list, Bitter h1.
5. Free site: Sections list + Content Types list h1s in Bitter 500; config-editor page title Bitter, Save chrome per the body-touch record.
6. NEGATIVE reproduction: Posts list (`edit.php`) on each site — page source has NO `fonts.googleapis.com` link and NO admin-chrome handle; the "Posts" h1 renders the stock admin font.
7. Stray-box check: end of `document.body` on at least one island page shows no empty bordered cream strip.
8. Editor regression: post editor still renders cream field / lavender focus / green primary (the grouped-selector change didn't brush it).

Record each checkpoint (pass/fail + screenshot path) in a table. Any checkpoint you cannot exercise gets an explicit documented-fallback row, mirroring the discipline you are auditing.

### Appendix B — Independent Removal Re-Sweep

Reproduce the phase's zero-grep set independently (self-signalling markers):

```bash
rg -n '#(f0f6fc|bdd7f0|1d4ed8|fff5f5|f5c6c6|c53030|e0e0e0|f0f0f1|c3c4c7|50575e|646970|d63638|00a32a|888)\b' src/admin/; echo "SWEEP_DONE exit=$?"   # expect exit=1 (retained JUDGEMENT cells must be disposition-documented)
rg -n "className = 'sek-editor'" src/admin/; echo "SWEEP_DONE exit=$?"    # expect exit=1 — portal containers migrated
rg -n 'Bitter' src/; echo "SWEEP_DONE exit=$?"                            # expect exit=1 — no Bitter in the React app
```

Plus the presence set: `.sek-admin` in all four island entries AND `src/index.css`; `.sek-admin`-scoped utilities present in the compiled premium CSS (`site/web/app/plugins/section-editor-kit-pro/dist/assets/*.css`) with NO field-edge declarations under a bare `.sek-admin`; the admin-chrome stylesheet + enqueue wiring present in both plugins (`rg -n 'admin-chrome|sek-fonts' site/web/app/plugins/*/includes/`); `fonts.googleapis` appearing ONLY in the two AssetLoader enqueues. Record a table (pattern | expectation | exit | verdict).

### Appendix C — Cross-Task Contract Reconciliation

Two contracts to reconcile cell-by-cell against the live tree: (1) sba-6-1's scope-mechanism record — the selector form in `src/index.css`, the `.sek-admin` base block contents, the preflight decision, and per-island class placement must each match the actual diff; (2) sba-6-2's screen-ID inventory — re-derive the SEK screen set from the live menu registrations and diff it against the table (a registered SEK screen missing from the inventory, or a non-SEK screen gaining an enqueue, is a finding). Also verify `src/styles/tokens.generated.css` is byte-unchanged this phase (`git log --oneline -- src/styles/tokens.generated.css` shows no Phase 6 commits, `npm run check:tokens` exits 0) and every literal hex in the new PHP stylesheets traces to a generated-file value via its provenance comment.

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
| Playwright | Fresh builds first, then each non-setup project individually: `npx playwright test --project=<name> --output=test-results/sba-6-review-<name>`. Read `playwright.config.ts` for the canonical project names before dispatching; record per-project wall-clock. The mass-migration admin spec exercises surfaces this phase restyled — a selector-brush failure here is exactly what this gate exists to catch. |

Any red gate is fail-eligible per `test-failures-never-out-of-scope` (weight 5) — "baseline" is not an absolution; a red gate routes to REQUEST_CHANGES or BLOCK, never a pass-with-caveats.

## Section 2 / Section 3 Leads (candidates to assess, not conclusions to copy)

For Section 2: this phase applied `portal-container-radix` (weight 2) through an unusual angle — a scope-class MIGRATION on existing portal containers rather than new wiring — and `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) with the island-chunk nuance (`massMigrationAdmin-*`, not `main-*`); assess whether either application sharpens the lesson text (the island-chunk discriminator is currently a plan-level note, not lesson text). The negative-enqueue-assertion discipline (assert fonts ABSENT on non-SEK pages with DOM evidence + PHPUnit negative tests) is a candidate pattern if the evidence shows it caught or would have caught a real gap. For Section 3: note that the `evaluator/agent-browser-visual.md` variant and the mapping-table catalogue note were PRESENTED AND SKIPPED at the Phase 5 Decision 3 gate — do not re-recommend them unless this phase produced materially new evidence; if it did, present the delta explicitly and acknowledge the prior Skip. A fresh candidate: a retheme-of-existing-islands selection note for `generator/react-island-on-php.md` (the template's creation checklist inverted into a wiring-points-are-done boundary — one instance this phase, below the codification threshold, so a catalogue-note-level mention at most). Treat all of these as leads to evaluate against the evidence, and surface anything else the evidence supports.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale. Remember the standing rule: after you return, the orchestrator presents your findings at the human-decision gate and WAITS — do not pre-apply any fix, including trivial ones.
