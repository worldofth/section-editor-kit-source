# Task Creation Result — srf-2-2

## Task overview

srf-2-2 establishes the i18n extraction pipeline and its baseline: make-pot tooling (a `scripts.make-pot` block in each plugin's `composer.json` plus a root Makefile `make-pot` target running both plugins in the php-cli container) and the first committed `.pot` baseline for each plugin, generated from the current pre-reshape code. In context, the `.pot` baseline is the extraction-integrity guard for the entire reshape: Phases 4–5 regenerate and diff against it byte-for-byte to prove no literal was mangled, dropped, or pulled out of its gettext call. The baseline MUST be captured before any reshape churn, which is why this task precedes Phase 3. It also runs make-pot once with audit enabled to resolve assumption A6 (whether the real-codebase run is clean).

## Template catalogue patterns referenced

Generator: `generator/general.md` — config + tooling + generated-artefact work, neither React nor migration nor refactor. Mode-B shape (empty `context[]` + annotated runtime-read list): the Sage `package.json` make-pot precedent, the Makefile `test` target's in-container-exec pattern, and both `composer.json` files are canonical and read live.

Evaluator: adapts `evaluator/prompt.md` with a **first-class generated-artefact structural-verification phase** (Phase 2) inserted between the mechanical gate and qualitative review — because the deliverable IS the generated `.pot`, the evaluator must verify msgid counts, plural-pair extraction, correct domain headers, and idempotence, not just run `make test`.

Documentation: `documentation/deviation.md` (not `standard.md`) — the plan flags the real-codebase make-pot run as the most probable Phase 2 deviation source.

## Validations rationale

`[php-test]`, confirmed in `commands.json` (`make test`). This task changes no PHP source, so `make test` is a regression net proving the tooling/baseline additions moved no test. `type-check`/`lint`/`build` are TS checks → `not-applicable`; no `browser` flow. The substantive verification is the Phase-2 `.pot` structural check (counts, `msgid_plural` pairs, idempotence), which the evaluator owns as its own phase.

## Prompt design choices

The generator prompt is optimised around three load-bearing correctness properties. First, **baseline-from-current-code**: it repeatedly forbids touching `Strings.php`/`DocsLinks.php`, because the baseline's entire value is being a faithful snapshot of the pre-reshape literals. Second, **schema-generation-invariant** (the task's prescribed lesson): the `.pot` is a generator-produced committed artefact guarded by a future freshness check (srf-6-1), so it must be produced by running make-pot and never hand-edited, with idempotence as the proof — the prompt makes this the central discipline and calls out the one bounded exception (the `POT-Creation-Date` timestamp header) with an explicit instruction to resolve it deterministically so two runs compare byte-identical. Third, **in-container execution**: WP-CLI lives only in the php-cli container, so the prompt pins the Makefile target to the `test` target's `docker compose exec -T php-cli` mechanism and explains the bind-mount relationship (write to the container path, the `.pot` appears on the host for commit). It also directs a one-time audit run (no `--skip-audit`) to surface A6 warnings, with instructions to report them honestly and flag for deviation-recording rather than suppress.

The `--skip-audit` flag is kept in the committed script (repeatable exit-status-clean runs) while the audit is a one-time task diagnostic — the prompt separates these two clearly so the generator does not bake audit-nag noise into every future CI run.

Context files: none staged; the runtime-read list names the four canonical files plus the spec-time verification research note (reference-only, for the proven working invocation).

## Concerns and risks

Moderate, and mostly anticipated. The likeliest friction is the timestamp header defeating idempotence — the prompt names it explicitly and requires a documented deterministic resolution, but the exact WP-CLI flag support is version-dependent (2.12.0 in-container), so the generator may need to normalise the header post-generation instead. The audit run (A6) is expected to be the deviation; the documentation prompt is pre-wired to frame any warnings as a finding-corrects-assumption record and to carry forward via a `COORDINATION-NOTE (open):` any warning whose source fix belongs to a later reshape phase. Second risk: sandbox permissions on `make up` / `docker compose exec` — if the generator cannot bring the stack up or exec into the container, make-pot cannot run; the prompt sequences the stack-up preflight first and the evaluator has a fallback to verify idempotence by inspection if it cannot re-run. No predecessor deviations bear on this task.

## Post-review revisions (create-next-tasks phase review, two Low findings)

1. **Timestamp handling (generator).** The original latitude offered "pass a `wp i18n make-pot` flag to pin the date if supported" as a co-equal option, but current WP-CLI has no reliable native flag, so an agent could burn a cycle on it. The "Handling the timestamp header" section now names **target-level normalisation as the primary path** (stripping/pinning `POT-Creation-Date:` inside the reusable make-pot target so srf-6-1's freshness check regenerates through the identical normalisation) and explicitly de-emphasises flag-hunting. The byte-identical-content invariant and the reusable-target requirement are unchanged.
2. **Documentation deviation-variant fit (documentation).** `deviation.md` remains pre-selected (the audit deviation is the likely case), but the prompt now states explicitly that the deviation is *anticipated, not certain*: on a clean audit with no other deviation, the flow degrades to the standard path (`type: standard`, record A6's clean resolution) and the agent must not manufacture a deviation that did not happen.
