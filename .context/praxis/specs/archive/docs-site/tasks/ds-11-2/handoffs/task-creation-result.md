# Task Creation Result — ds-11-2

## Task overview

ds-11-2 is the second standard task of Phase 11 ("post-closure content polish") of the
`docs-site` spec. Its deliverable is a set of seeded screenshots of the premium Mass Migration
admin interface *with real migration targets in view*, embedded with explanatory prose into
`schema-evolution/mass-migration.mdx`, plus a manifest reconcile. Today that page describes the
feature thoroughly in prose and embeds a single overview shot
(`premium-mass-migration-admin`), but the reader never sees what actually running a migration
looks like — the scope/operation picker, a populated preview of pending changes, the per-row
actions, and the apply-all path. The task seeds a real migratable scenario on the premium
showcase (grounded in the e2e suite's proven setup and enabled by the ds-10-review M1
UsageIndexer fix, which now indexes editor-saved posts), captures the four interface states,
wires each into the page with prose, reconciles the manifest as a clean two-way index, and
tears the seeded fixtures and DB state back down.

The task fills a concreteness gap: Mass Migration is the most operator-facing premium surface,
and the docs described it entirely in the abstract. It builds no new capability; it is a
seeded-capture content pass in the same family as ds-10-3 and ds-10-5, closing out the docs'
last "described but not shown" premium surface before the full-spec review.

## Template catalogue patterns referenced

The prompt combines two Phase-10 precedents. The capture and evaluation discipline is ds-10-5's
(`generator/general.md` reshaped as a capture brief; the evaluator adapts
`templates/evaluator/prompt-markdown-with-browser-roadtest.md` under its PNG-asset "VERIFY,
do-not-re-run" adaptation, per `capture-evidence-verified-not-re-run-for-asset-gates`). The
seed-on-the-premium-showcase-with-fixture-isolation discipline is ds-10-3's (seed whatever
content the shot needs, ground the enablement in source, then hand-revert and confirm a clean
git status). The structural backbone is the capture brief; ds-10-3 provides the seeding and
product-tier conventions. This combination was necessary because ds-11-2 is neither a pure
recapture (ds-10-5 re-shot existing states) nor a pure prose task — it must *manufacture* a
runtime state (a non-empty migration preview) that does not exist in the seeded showcase by
default, which is the hardest part of the task and the reason it carries `requires_human_review:
true` and a 4hr estimate. The documentation step uses `templates/documentation/deviation.md`,
consistent with the seeded-capture Phase-10 tasks.

## Validations rationale

`validations: [docs-build, browser]`. The `browser` gate reflects the live agent-browser
capture + seeding against the premium showcase — the deliverable is captured assets produced by
driving the running admin UI. `docs-build` (`cd docs-site && npm run build`, confirmed in
`commands.json`) gates the MDX embeds: every new image path must resolve or Starlight fails the
build. Both are already recorded in `tasks/index.yaml`. Per the capture-evidence lesson, the
`browser` gate is discharged as recorded road-test evidence that the evaluator VERIFIES rather
than re-runs (docker/agent-browser are not assumed available at evaluator time). TypeScript and
PHP checks are not applicable — the task touches no source (reading the plugin, e2e specs, and
fixtures for the migratable setup is verification, not modification).

## Prompt design choices

The prompt is optimised for the one thing most likely to fail: seeding a scenario that yields a
NON-EMPTY preview. It refuses to let the agent invent a scenario, pointing instead at the exact
e2e artifacts that already prove a migratable setup (`mass-migration-admin.spec.ts`, the
`mass-migration-test.yaml` fixture, its Sage blade) and at the ds-10-review M1 fix that explains
why an editor save + Rebuild Index now surfaces seeded posts as targets. `config-enablement` is
elevated to load-bearing with an explicit "verify Preview returns rows before capturing" gate,
and the evaluator independently requires demonstrated non-empty rows — an empty preview is the
task's characteristic failure mode and is guarded on both sides. The four target UI states are
named as a completeness set (mirroring ds-10-5's fixed-candidate-set discipline) while leaving
the states→shots mapping to the generator's judgement, so the evaluator can audit coverage
against a named set rather than open judgement. Fixture isolation is spelled out as two-part —
on-disk revert (git-clean) AND DB teardown of seeded posts/rows — because the git-status check
does not cover database state, a gap that would otherwise leave seeded rows polluting the live
showcase. The product-tier pin is included because Mass Migration is premium and prior reviews
(ds-4-2, ds-6-1, ds-10-3) repeatedly caught gating-mechanics leaks on premium surfaces.

Context files: none. The prompt uses an empty `context[]` with an in-prompt runtime-read list
(manifest.yaml, RECIPE.md, commands.json, mass-migration.mdx, the two e2e references, the
ds-10-review handoffs). These are live, and the seeding discipline depends on reading current
source and the current e2e setup rather than a snapshot — a static context file would risk
freezing a fixture shape that has since moved.

## Concerns and risks

This is the highest-risk task of the phase. Seeding a migratable scenario end-to-end on the live
premium showcase — a section carrying `migrations:` rules, a post storing the pre-migration
`_sek_data` shape, and the usage index rebuilt so the post is a target — is genuinely fiddly,
and the `_sek_data` envelope/tab-key traps plus the docker DB-access traps are exactly the kind
of thing that burns iterations. The prompt mitigates this by pointing at the e2e spec (which
already encodes a working setup) and the commands.json seeding notes, but the generator still
has to reproduce that setup through a browser/wp-eval path rather than the Playwright harness.
The `requires_human_review: true` flag is appropriate. A secondary risk is capture framing —
the interface has several dense table states, and a too-broad full-page shot may not read; the
prompt allows element crops (the ds-10-5 `get box` + PIL approach) but does not mandate them. A
third risk is teardown completeness: if the agent reverts on-disk fixtures but forgets the DB
rows, the showcase is left polluted; the two-part fixture-isolation instruction and the
evaluator's explicit DB-teardown check are the guard. If the seeding proves intractable within
the iteration budget, the honest fallback is a logged deferral (a `COORDINATION-NOTE (open)`)
rather than an empty-preview shot passed off as "migrations in action" — the prompt and
evaluator both forbid the latter.
