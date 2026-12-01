# Review: pds-1.5-review — Phase 1.5 (Bootstrap-globals prefixing)

You are conducting the single-phase code review of sub-phase 1.5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `1.5`
- Phase title: Review Fix: Bootstrap-globals prefixing
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-1.5-review.md` (or `phase-1.5-re-review.md` if a prior report exists)

Sub-phase 1.5 was created by the pds-1-review review-fix step from the human's "Prefixing" sign-off decision (`tasks/pds-1-review/handoffs/human-decision-result-1.md`). It has one implementation task:

- **pds-1.5-1** replaced the 17 unprefixed file-scope service variables in `site/web/app/plugins/section-editor-kit/section-editor-kit.php` with a single `sek_bootstrap()` function. It moved `sek()` from `global $sectionRenderer` to an explicit `$GLOBALS['sek_section_renderer']` slot, which also repairs `sek()` under wp-cli and PHPUnit, where the plugin file is included from function scope and `sek()` threw a `TypeError`. It also rewrote the `commands.json` `wp-eval-bootstrap-globals` recipe. (Generator `refactor.md`, evaluator `prompt.md`, documentation `standard.md`; lessons `handoff-runtime-read`, `test-failures-never-out-of-scope`.)

The theme-facing `sek()` / `sek_text()` / `sek_docs_url()` names are deliberately **not** renamed. The human routed the short-prefix question to the wp.org review (pds-6-3) with a prepared rationale. Their presence is not a finding; renaming, aliasing or suppressing them would be.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract. Honour the three-section spine verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the pre-spine headers, the severity-prefixed finding IDs, and the Context Loading Procedure. That procedure includes the out-of-pipeline-commit sweep with prefix `pds`, the open coordination-note sweep and the AVL terminal-state checkpoint. Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Do not re-state the base template's scaffold here; the focus areas below are added on top of it.

Load pds-1.5-1's task context (`tasks/pds-1.5-1.md`), handoffs (latest iterations), progress session and manifest per the base template.

## Phase-1.5 focus areas (fold into Section 1)

- **The old approach is gone, everywhere.** Independently re-run the reader sweep from `tasks/pds-1.5-1/generator/prompt.md` Step 1 over `site/web/app/plugins`, `site/web/app/themes`, `site/web/app/mu-plugins`, `packages`, `docs-site/src` and `.context/praxis/config`. No `global`/`$GLOBALS` read of the 17 old names may remain, no file-scope `$x = new \SEK\…` line may remain in the bootstrap, and no alias or compatibility slot may exist. Use a self-signalling terminator and a positive control (`function sek_bootstrap` present exactly once).
- **`sek()` works where it was broken.** Run the wp-cli probe (`wp eval 'echo get_class(sek());'`) on both sites and confirm it prints `SEK\SectionRenderer`. Confirm that the new PHPUnit regression test exists, runs by name, and asserts both the instance type and instance identity.
- **Behaviour parity.** Compare the bootstrap diff hook by hook: the same hook names, priorities, accepted-args counts, callbacks and relative order, and `register_activation_hook` still bound to the plugin file. Spot-check the browser surfaces the evaluator covered: the Sections list, the hidden `sek-config-edit` page, and a front-end page that renders sections. Check them on both sites with agent-browser (absolute screenshot paths).
- **commands.json.** The `wp-eval-bootstrap-globals` recipe describes the new reality and is valid JSON. Its `prefer-eval-file` / `no-argv` keys are unchanged.
- **Regression surface.** Run `make test` (after `make up SITE=free && make up SITE=premium && make isAccessible`), `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free` and `npm run build:premium`, all green, with your own runs recorded in `## Validation Results`. Apply the runtime-notice check from `php-evaluator.md` (§ Baseline-Failure Triage → Runtime-notice check) to the `make test` log: there must be no plugin-attributable `Deprecated`/`Notice`/`Warning`. Re-run Plugin Check Pass S from `pcp-baseline.md` §2 and confirm it still shows only the four findings already owned by later tasks (B004, B005, B044 → pds-3-1; B043 → pds-4-2).

## Coordination notes at authoring time

At scaffold time, `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` listed **2 closed** notes (`[pds-1-1 → pds-1-4]`, `[pds-1-1 → pds-1-3]`, both closed by phase-1-review) and **7 open** notes. None of the open notes is owned by sub-phase 1.5: `[pds-1-1 → pds-3-1]`, `[pds-1-1 → pds-4-2]`, `[pds-1-2 → pds-3-1]`, two `[pds-1-2 → pds-3-2]`, `[pds-1-4 → pds-5-2 / A6]`, and the inbound `[ms-6-2]` in `spec.md`. The pds-1-review documentation step may add or re-carry notes after this scaffold was written. Run the sweep yourself, record each note's disposition as found, and treat any note pds-1.5-1 emitted under the base template's rules.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Record these under `### Sign-off points for the human-decision gate`:

- **AVL**: no assumption validates in sub-phase 1.5. Confirm no row was flipped.
- **Theme-facing prefix**: confirm `sek()` / `sek_text()` / `sek_docs_url()` were left untouched, per the human's routing to the wp.org review. Say whether the rationale the human asked for (public theme API; renaming breaks every theme) is recorded anywhere pds-6-2/pds-6-3 will find it. If it is not, recommend where it should live.

Save the report to the output path above.
