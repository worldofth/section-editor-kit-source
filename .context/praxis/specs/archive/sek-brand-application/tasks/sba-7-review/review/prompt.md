# Review Prompt — sba-7-review: Phase 7 (Voice Pass)

You are conducting the Phase 7 boundary review for spec `sek-brand-application` at `.context/praxis/specs/sek-brand-application`.

## Base Template — Read It First, In Full

Read `.context/praxis/templates/review/phase-review.md` now, in full. That template owns the review's structure and is authoritative for everything structural: the three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), the severity-prefix numbering scheme (`C1`/`H1`/`M1`/`L1` — never `F-1, F-2, ...`), the sub-header enforcement inside Sections 2 and 3, the context-loading procedure, the analysis dimensions, the Task Design Assessment, Process Observations, Template Evolution Analysis, and the Lesson Alignment Verification. This prompt does not restate those contracts — it layers the Phase 7 specifics on top. Where this prompt and the base template overlap, the template wins on structure and this prompt wins on what to examine.

Output goes to `.context/praxis/specs/sek-brand-application/reviews/phase-7-review.md` (or `phase-7-re-review.md` when a previous phase-7 report exists — follow the template's re-review procedure).

## Phase 7 Orientation

Phase 7 has two implementation tasks plus this review. Together they are the voice pass: the copy in the Phase 3 string stores now complies with the terminology bank and carries the SEK register where the brand concentrates. This phase's distinctive property is that its acceptance gate was QUALITATIVE — the sba-7-2 evaluator judged copy against voice.yaml rather than running a deterministic check — so this review's job includes independently re-exercising that judgement, not just auditing evidence trails.

- **sba-7-1 (violation closure)**: terminology + punctuation compliance over the ten stores. Four families: the "component" family → section vocabulary (ddp-05's exact "Add a section"), "Content Types" → unhyphenated post-type vocabulary, the WCE family (reconcile-verify; the one sanctioned survivor `Install WP Component Editor Pro` renamed), and em-dash removal under a glyph-vs-prose discriminator (recorded glyph rows: emptyValueGlyph, titleRuleSeparator, menuLocationsSuffix — verify the final dispositions in its handoff). Store KEYS and PHP method names encoding old vocabulary renamed in lockstep with consumers (a human-approved authoring decision — the old→new map is in its handoff). Tests updated across four surfaces (Vitest, PHPUnit including ConfigFileManagerTest's byte-pins, CLI, Playwright), with a SCOPED Playwright dispatch (three premium mass-migration/content-type specs) at evaluation time. Its handoff's **sweep table** (candidate | disposition | reason, all four families) is the phase's first cross-task contract.
- **sba-7-2 (expressive-tier rewrite)**: the caregiver moments rewritten against voice.yaml + the rules.json expressive entries — toasts (ddp-07), lost-values panel (ddp-13), save validator (ddp-10, with a truthfulness pin: the blocking `cannotSaveAlert` may not be dressed as safe-to-fail), reconciliation copy (ddp-03), empty states (ddp-06), upsell (grounded, no hype). One routed straggler: `useMigrationFailureDrain.ts`'s inline failure-toast copy (including raw `JSON.stringify(rule)` — a live ddp-03 violation) extracted onto the store and rewritten. Its handoff's **rewrite table** (key | old | new/kept | citation | rationale) is the phase's second cross-task contract and the maker's Phase 8 review surface.

Both tasks were copy-only by contract: no behaviour changes, no `rule.message` precedence change, no wire-contract edits.

Beyond the template's context-loading procedure, also read:

- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — in FULL: persona, voice chart, signature, spectra, tone-by-context, terminology bank, all thirteen ddp pairs. You judge against this file directly.
- `.context/brand/subjects/wp-component-editor/system/rules.json` — the expressive entries (`toast`, `save-validator`, `inactive-fields-panel`, `reconciliation-surfaces`, `empty-states-onboarding`) and the term rules (`section-selector-modal`, `button`, `php-admin-pages`).
- `.context/brand/subjects/wp-component-editor/syntheses/verbal.md` — register depth (anti-clever, care-as-equipping, earn-through-specificity).
- `.context/praxis/research/sek-strings-surface.md` — the plan-time violation list this phase closed (§ Terminology violations, § Em dashes).
- `.context/praxis/specs/sek-brand-application/spec.md` — Decisions Register item 3 (voice compliance is AI-judged; the grep is a courtesy tripwire), the acceptance criteria (violation list closed; no em dashes; expressive-tier reviewed "with maker approval" — which lands at Phase 8, not here), and the Assumption Validation Log (no row closes this phase; A7 accrues if no amber appeared).
- Each task's `handoffs/` (latest iterations): the sweep table + key-rename map (7-1), the rewrite table + e2e decision rows + straggler record (7-2), and both evaluators' results.

## Phase-Specific Focus Areas

Layer these five concerns onto the template's standard analysis dimensions. Findings route into the spine per the template's rules — code-level findings into Section 1, lesson-flavoured into Section 2, template/catalogue-flavoured into Section 3; the mechanical verifications live in the appendices below.

1. **Voice-register fidelity.** The rewritten copy actually carries the register: claim first, care as equipping, first-person ownership on errors, mechanism named, recovery equipped, no manufactured enthusiasm, anti-clever. A rewrite that is term-clean but flat (or worse, performatively clever) passed one evaluator's read — your independent read in Appendix A is the check on that judgement. Also the negative: functional-tier strings should NOT have gained ceremony.
2. **Sweep and rewrite-table completeness.** Both contracts claim coverage: the sweep table claims every violation hit is dispositioned; the rewrite table claims every expressive surface has a row (rewritten or kept-with-rationale). Completeness cannot be certified from the tables themselves — Appendix B re-enumerates independently (`enumerate-then-reconcile-for-completeness-contracts`).
3. **Wire-contract containment.** The vocabulary sweep had a named stop-line: the `'content-type'` scope discriminators, REST route `/sek/v1/usage/content-types-ranked`, `content_types` response key, `content-type=` query params, CSS class fragments, and the `sek-config-content-types` menu slug are code surface and must be byte-unchanged. An over-eager "fix" here is a functional regression wearing brand clothes — check both directions (contracts unchanged AND the mass-migration flow still works, which Appendix D's Playwright run proves).
4. **Test-lockstep integrity.** Four test surfaces updated in the same diffs, update-don't-weaken: no deleted tests, no matchers loosened to dodge a literal, no store-imports substituted for hardcoded literals, ConfigFileManagerTest byte-pins updated not removed. The scoped dispatches at task time covered only the directly-affected specs — the FULL suite proof is this review's Appendix D.
5. **Truthfulness of recovery claims.** The register's most seductive lines ("nothing is lost", recovery-led framing) must match verified behaviour. sba-7-2's handoff should carry a verified-data-path record; Appendix A spot-checks one claim against the code itself. Any behaviour-vs-copy conflict the tasks recorded for Phase 8 (e.g. the blocking cannotSaveAlert) must have survived into the handoffs/session records — a dropped observation is a finding.

Also honour the template's assumption-log dimension: no assumption row closes this phase; verify neither task's documentation step over-claimed one (in particular, the spec's voice acceptance criterion requires MAKER approval — Phase 8's gate — and any "criterion met" claim this phase is an over-claim finding).

## Phase 7-Specific Analyses

Per the base template's Phase-Specific Adaptation rules: these four appendices go under `## Phase 7-Specific Analyses`, AFTER Section 3 and BEFORE the final `## Recommendation`. They operationalise the focus areas; they do not compete with the spine.

### Appendix A — Independent Voice Spot-Read + Truthfulness Check

Do not re-read the sba-7-2 evaluator's verdicts and agree with them — re-judge the copy yourself against the sources. Select a stratified sample from the rewrite table: at least one row per expressive surface (toast, lost-values panel, save validator, reconciliation/migration-failure copy, empty state, upsell), including at least one `kept` row and the straggler's rewritten strings. For each sampled row, record: the live string (Read the store file — not the handoff's quote), the ddp/rules entry it answers to, your verdict, and one line of reasoning. Judge against voice.yaml's tone-by-context and signature directly; a taste disagreement is not a finding, a named-rule violation is.

Truthfulness check (mandatory, code-level): pick one recovery/safety claim in the shipped copy (the migration-failure toasts' value-preservation claim is the natural target) and trace the actual data path in `src/lib/migrations/` / `src/hooks/useMigrationFailureDrain.ts` to confirm the copy tells the truth. Record the trace. If the tasks recorded a behaviour-vs-copy observation for Phase 8, verify it appears in the progress session or handoffs where sba-8-1 will find it.

### Appendix B — Independent Violation Re-Sweep

Reproduce the phase's closure independently over all ten stores (`src/strings/{editor,fields,validation}.ts`, the four `src/admin/*/strings.ts`, both plugins' `includes/Strings.php`, `cli/lib/strings.js`) plus the straggler file, with self-signalling markers:

```bash
rg -in 'component' <the ten stores>; echo "SWEEP_DONE exit=$?"          # every hit maps to a sweep-table exempt/comment row
rg -in 'content.type' <the ten stores>; echo "SWEEP_DONE exit=$?"       # every hit is a wire-contract or comment row
rg -n 'WCE|WP Component Editor' <the ten stores>; echo "SWEEP_DONE exit=$?"   # expect exit=1
rg -Fn '—' <the ten stores> src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # only recorded glyph rows / comments
rg -in 'powerful|seamless|frictionless|effortless|robust|game-changing|revolutionary|innovative|disrupt|page builder|orphaned data|stale fields' <the ten stores>; echo "SWEEP_DONE exit=$?"
rg -n 'JSON.stringify' src/hooks/useMigrationFailureDrain.ts; echo "SWEEP_DONE exit=$?"   # expect exit=1
```

Reconcile EVERY hit row-by-row against the two tables — your enumeration is independent of both tasks', so a hit neither task listed cannot hide. Also verify ddp-05's exact form ("Add a section") on the live button/title strings and the unhyphenated "Post Types" family including the normalised "Post Types Directory". Record a table (pattern | expectation | exit | reconciliation verdict).

### Appendix C — Containment Reconciliation

Three contracts against the live tree: (1) **wire contracts byte-unchanged** — `git diff <phase-7 commit range>` shows no edit to the scope-kind union, REST routes, query-param builders, CSS class fragments, or menu slugs; `rg -n 'content-types-ranked|content-type=' src/admin/ tests/e2e/` hits present and untouched. (2) **Key-rename map complete** — re-run the orphan sweep (`rg -n '<old keys/methods from 7-1's map>' src/ site/web/app/plugins/ --glob '!**/vendor/**'` → exit 1) and spot-check three consumers compile against new keys. (3) **Functional tier undisturbed** — `validateRule()` defaults byte-identical, `rule.message ?? validationStrings.` precedence intact in `ValidationContext.tsx`, `src/strings/fields.ts` value-unchanged except sba-7-1's terminology/dash rows, aria-labels/placeholders/table-headers not register-rewritten. Also: the stale "routed to Phase 7" markers are gone from every store, and `ValidationContext.test.tsx` is absent from sba-7-2's diff.

### Appendix D — Phase-Exit Gate Set

The spec's Testing Strategy requires the full gate set green at every phase exit. This phase changed e2e-asserted strings and the tasks ran only scoped Playwright dispatches — the FULL Playwright run here is the phase's exit proof. Run each gate, capture exit codes via the logfile-and-`$?` discipline, and record a table (gate, command, result, notes):

| Gate | Command |
|---|---|
| Type-check | `npm run type-check` |
| Lint | `npm run lint` |
| Vitest | `npm run test --` |
| Build free | `npm run build:free` |
| Build premium | `npm run build:premium` |
| PHPUnit (both suites) | `make test` — Docker preflight first (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`) |
| CLI suite | `cd cli && npm test` (commands.json key `cli-test`) |
| Config lint | `npm run lint:config` and `npm run lint:config:field-types` |
| Schema freshness | `npm run check:schema` |
| Token freshness | `npm run check:tokens` |
| Playwright | Fresh builds first, then each non-setup project individually: `npx playwright test --project=<name> --output=test-results/sba-7-review-<name>`. Read `playwright.config.ts` for the canonical project names before dispatching; record per-project wall-clock. The inactive-fields, clipboard spot-check, and mass-migration specs assert strings this phase rewrote — a stale assertion surviving the scoped dispatches surfaces exactly here. |

Any red gate is fail-eligible per `test-failures-never-out-of-scope` (weight 5) — "baseline" is not an absolution; a red gate routes to REQUEST_CHANGES or BLOCK, never a pass-with-caveats.

## Section 2 / Section 3 Leads (candidates to assess, not conclusions to copy)

For Section 2: this phase produced two boundary disciplines worth assessing against the evidence — the **wire-contract exemption** (a vocabulary/rename sweep with a named code-surface stop-line; sba-2's ledger had `keep-forever` rows as a sibling shape, so this may be a refinement of an existing pattern rather than a new lesson) and the **glyph-vs-prose punctuation discriminator** (one instance; likely a catalogue-note, not a lesson). Also assess the APPLICATION quality of `sweep-table-in-handoff` (prescribed for sba-7-1) — if the evaluator's independent reconciliation caught gaps the table missed, that is lesson-relevant signal in either direction. For Section 3: the standing Phase 5 Skips hold — the `evaluator/agent-browser-visual.md` variant and the mapping-table note were presented and SKIPPED at the Phase 5 gate; do not re-recommend without materially new evidence, and acknowledge the prior Skip if you do. Fresh candidate: a `generator/voice-rewrite.md` copywriting-over-stores pattern (flagged at sba-7-2's authoring; ONE instance this phase, below the three-instance codification threshold — a catalogue-note-level mention at most, unless you judge the shape certain to recur in the marketing-framework spec). Treat all of these as leads to evaluate against the evidence, and surface anything else the evidence supports.

## Recommendation

Close with the template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` block and rationale. Remember the standing rule: after you return, the orchestrator presents your findings at the human-decision gate and WAITS — do not pre-apply any fix, including trivial ones.
