# Task Creation Result: ifm-7.7-2

## Task overview

ifm-7.7-2 diagnoses and fixes a divergence between the React reconcile path and the mass-migration runner for content-type-scoped migrations. The user reports that a migration rule defined on the `main` content-type config (`from: page_tabs.settings_tab.bg_color, delete: true`) runs cleanly inside the post editor (React reconcileFields → migrateAfterReconcile) but returns "no migrations" when entered as handle `main` on the mass-migration admin page. The bug surfaced during ifm-7.6-review's human-decision step as Bug B; the user has committed the repro into the working tree (`main.yaml` carries the handle rename `bg_color → bg_color_2` plus the new migration rule, both uncommitted on `main` so they remain visible as the live regression fixture).

The root cause is unknown at task-creation time, so the task uses a diagnostic-first shape with three legitimate outcomes (registry / post-enumeration gap, lostValues persistence gap, path-resolution / wrapper-discrimination divergence). The generator runs a four-step diagnostic against the live premium docker site, picks one outcome with concrete evidence, and applies the fix scoped exactly to that outcome.

## Template catalogue patterns referenced

The prompt is based on `generator/general.md` (not `react-component.md`) because the fix may touch PHP RestController, the TS runner, both, or neither — cross-stack work; a React-component lens would mis-frame the diagnostic. The three-outcome architectural-question framework is codified in `generator/architectural-question.md` as a static context file, applying the T-rec-1 template recommendation just promoted from ifm-7.6-review (the pattern originated in ifm-7.6-3 / ifm-7.6-5 / ifm-7.6-6 architectural-question + robustness-target docs).

The documentation variant is `documentation/deviation.md` (not `standard.md`) because `requires_human_review: true` in the index entry and the deliverable shape depends on the runtime outcome decision — runtime deviations are expected and the deviation template's prose conventions surface them faithfully in the session.

The evaluator adapts `templates/evaluator/prompt.md` with three first-class additions: the architectural-decision verification step (does the chosen outcome's fix actually match the diff?), the cross-source schema parity audit (only fires if Outcome B; surfaces fixture coverage + runner symmetry), and the live-user-reproduction discipline check (no new Playwright spec; working-tree user-repro preserved). The browser-gate variant is **agent-browser**, NOT Playwright dispatch, per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4) — the working-tree user repro IS the live fixture, and Playwright fixture authoring would burn iterations on mechanics that agent-browser bypasses.

## Validations rationale

The task validations array is `[type-check, lint, test, php-test, browser, build]`:

- `type-check`, `lint`, `test` — needed if any TS file changes (Outcomes B is the most likely TS touch)
- `php-test` — needed for any `RestController.php` or `Runner.php` change (all three outcomes touch PHP to some degree); runs both free and premium PHPUnit suites unconditionally via `make test` per `premium-suite-default-test` (weight 2)
- `browser` — agent-browser against the live premium docker site; the user-repro is the acceptance signal
- `build` — bundle rebuild precondition (only applies if TS changed; PHP-only changes skip the rebuild)

Docker preflight (`make up` + `make isAccessible`) is mandatory before `php-test` per the canonical PHP-evaluator pattern; the evaluator prompt names this explicitly.

## Prompt design choices

The generator prompt's Output Format (Step 2 + final Output Format section) names a REQUIRED handoff heading `## Outcome decision: A / B / C`. The evaluator's architectural-decision verification step reads THIS heading by name; the generator records the same outcome in `deviations[0]` as `pre_approved: true, budget_counted: false` with a `description` that cross-references the heading. Both must point to the same outcome — the evaluator flags inconsistency as a Medium finding. This dual-recording was tightened post-review (R3 fix-cycle) to close the structural-expectation mismatch the review subagent surfaced (generator had said "record as `deviations[0]`" while evaluator looked for an "Outcome decision" section).

The wp-cli / docker-exec commands in both `architectural-question.md` Step 1 and `predecessor-output.md`'s "Live posts to test against" section were updated post-review (R3 fix-cycle) to parameterise the container name. The generator runs `make ps SITE=premium` first to discover the wp-cli-capable container, then uses `<discovered-container-name>` as a placeholder in the example commands. This honours the `docker-exec-container-name-hardcoding-coupling` lesson (weight 2) and aligns the generator's diagnostic commands with the evaluator's audit sweep (which flags hardcoded container names as findings). The evaluator's own PHPUnit `--testdox` verification command was parameterised in the same pass.

The generator prompt is optimised for a diagnostic-first cross-stack fix. Three context files were selected:

- `generator/predecessor-output.md` — what ifm-7.5-2 (PHP section recursive descent) and ifm-6-1 (REST endpoints) shipped; the current shape of the content-type branch in RestController.php; the live user-repro working-tree changes verbatim; live post discovery commands
- `generator/architectural-question.md` — the three-outcome framework; the four-step diagnostic protocol; decision discipline (one outcome chosen, two rejected with rationale, no opportunistic multi-outcome fixes)
- `generator/integration-sites.md` — file locations, the cross-source parity discipline, the agent-browser browser-gate workflow against the live premium docker site, the bundle-rebuild precondition, the lessons list

The agent-browser workflow is embedded in `integration-sites.md` as a concrete six-step script because the generator may default to Playwright dispatch without this explicit guidance — three iterations of Playwright fixture burn was the canonical failure shape in ifm-7.5-1, and the lesson exists precisely to prevent recurrence.

The cross-source parity discipline is named upfront in both the prompt and the evaluator, with the fixture-driven test pattern as the regression net. The discipline only applies if Outcome B is chosen; Outcomes A and C explicitly do NOT require parity work (and surfacing the asymmetry as documented-intentional in the handoff is part of the discipline).

The evaluator's architectural-decision verification step is the load-bearing check that distinguishes a well-scoped fix from an opportunistic multi-outcome fix.

## Concerns and risks

The diagnostic phase may surface that two outcomes contribute (e.g., both Outcome A and Outcome C). The prompt explicitly instructs the generator to pick ONE as primary and address the secondary in a follow-up handoff section; this is a deliberate scope constraint. If the diagnostic shows the bug is genuinely multi-outcome and a single-outcome fix is insufficient, the generator should escalate to the human via the handoff rather than silently broadening scope.

The agent-browser browser-gate depends on the live premium docker site being reachable. If the site is down or unreachable, the evaluator's Phase 2 fails the preflight; the generator's pre-validation must catch this before declaring the fix done. The Docker preflight commands (`make up`, `make isAccessible`) are unconditional in both the generator's local check and the evaluator's Phase 1.

The architectural-question framework relies on the generator running the four-step diagnostic faithfully. If they skip ahead to a fix without recording the diagnostic findings, the evaluator's architectural-decision verification surfaces this as a finding ("Outcome decision section is missing diagnostic evidence" → iterate).

The cross-source parity audit assumes Outcome B touches both runners symmetrically. If the generator chose Outcome B but only changed one side (e.g., PHP only because the TS runner was already correct), the evaluator must distinguish "intentional one-side fix because the other side was already correct" from "incomplete fix that missed the other side". The generator handoff is the source of truth; an explicit "TS runner unchanged because <reason>" note in the handoff is required.

The PHPUnit `--testdox` verification step in the evaluator is needed because PHPUnit's default dot-progress output does NOT name test classes or methods. If the generator added new test methods, the evaluator must verify discovery (not just suite pass).
