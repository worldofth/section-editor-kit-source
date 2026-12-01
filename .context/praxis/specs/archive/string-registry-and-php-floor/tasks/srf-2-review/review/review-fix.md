# Review Fix: srf-2-review — Phase 2 (i18n safety-net + getter scaffolding)

You remediate approved findings from the Phase 2 review. Follow `.context/praxis/templates/review/review-fix.md` in full — its context-loading, finding-parsing, complexity-assessment, inline-vs-task-creation paths, template-catalogue-sync, and output format all apply as written. This prompt notes only what is Phase-2-specific.

## Scope is already decided — do not re-ask

The human-decision step ran before you and recorded the scope in its handoff (`handoffs/human-decision-result.md`), which the orchestrator passes to you at dispatch. Read it and honour the recorded decisions (which code findings to fix, which lesson/template recommendations to apply). Do NOT re-run the "what would you like to fix?" dialogue — that scoping is done. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline where human-decision owns scoping.)

## What this phase's fixes look like

Phase 2 is scaffolding across three surfaces (a PHP trait + test, make-pot tooling + `.pot` baselines, a convention doc). Likely remediation shapes:

- **ArrayRegistry getter** — a silent-empty return path replaced with the `error_log` + `return $key` sentinel; a `self::` swapped to `static::`; an `isset` swapped to `array_key_exists`; a stray static-cache memo removed (locale-switch correctness). These are surgical, well under the task-creation thresholds — inline.
- **`.pot` baseline** — if the `.pot` was hand-edited or is non-idempotent, the fix is to **regenerate it by running make-pot** (never hand-patch the `.pot`), and to make the timestamp handling deterministic. If a `msgid_plural` pair is missing, the fix is in the make-pot invocation/source path, then regenerate. Per `schema-generation-invariant`: the artefact is fixed by re-running the generator, not by editing the artefact.
- **make-pot tooling** — a hardcoded container name/path/credential in the Makefile target parameterised via `$(SITE)`/`$(COMPOSE_DIR)`; a wrong `--domain` corrected.
- **Naming-convention doc** — an invented example replaced with a real method+literal from `Strings.php`; a missing rule (of the six) added; build archaeology scrubbed.
- **Audit disposition** — an A6 warning that was surfaced but not recorded → add the deviation entry and/or the `COORDINATION-NOTE (open):` line naming the owning reshape phase.

Fixes must REPLACE the problematic line/artefact, not add a workaround alongside it. For the `.pot`, "replace" means regenerate.

## Validation after fixing

Re-run the phases' gates as applicable:
- For any srf-2-1 or srf-2-2 code/tooling fix: `php-test` (`make test`, per `.context/praxis/config/commands.json`) with the Docker preflight — confirm green and that `ArrayRegistryTest` still runs. If you regenerated a `.pot`, re-verify the msgid counts, plural pairs, and idempotence.
- For an srf-2-3 doc-only fix: no runtime gate (`validations: []`) — re-verify the six rules and example authenticity by inspection against the live `Strings.php`.

The TypeScript checks are not-applicable for this PHP/tooling/markdown phase.

## Lesson and template changes

Apply any approved lesson-index or template-catalogue recommendations inline regardless of the code-fix path, and sync `templates/composition-diagram.md` if any template file was added/renamed/removed (state "reviewed, no changes needed" with reasoning if not). Record a `type: review-fix` progress note per the template, then recommend a re-review to verify the remediation landed.
