# Task Creation Result — ds-4-2

## Task overview

ds-4-2 is the second task of Phase 4 and the first full screenshot capture pass. It brings up each live
docker showcase stack (free `starterkit-classic` at `free.sek.dev.tom-hopkins.com`, premium `starterkit`
Sage/Blade at `sek.dev.tom-hopkins.com`, showcase editor post id 4), seeds the "Fieldwork" demo via the
admin Import-Demo button, and captures every entry in ds-4-1's manifest per its recorded recipe using
`agent-browser`. It depends on ds-4-1 (the manifest it consumes as the authoritative capture list). Its
output — the PNG set under `docs-site/src/assets/screenshots/` — is inherited by the content phases
(ds-5-1, ds-6-1, ds-7-1, ds-8-1) that embed the shots via the manifest's `consumedBy` index. It is the
spec's first end-to-end exercise of the docker + agent-browser capture recipe.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as a capture-orchestration brief (agent-browser road-test,
not app code), with a staged `capture-environment.md` static context. The evaluator adapts
`evaluator/prompt-markdown-with-browser-roadtest.md` — the closest-fitting home for a `[browser]` gate
realised as a generator-recorded road-test the evaluator VERIFIES rather than re-runs; it is adapted from
its SKILL-edit origin to a PNG-asset deliverable, with Phase Br reconciling the manifest two ways against
the on-disk images and confirming determinism evidence + deferred-shot logging. The documentation step
uses `documentation/deviation.md` because a first capture pass predictably diverges (environment friction,
deferred shots).

## Validations rationale

The validations array is `[browser]` — a `tasks/index.yaml` convention, not a `commands.json` token
(`browser` is not in commands.json's validation map, which holds only type-check/lint/test/build/
docs-build/docs-test) — realised as the generator-recorded `agent-browser` capture road-test that the
evaluator verifies (evidence + on-disk
PNGs), not a mechanical browser suite re-run. No TypeScript/PHP mechanical gate applies (the task touches
no source), and there is no `docs-build`/`docs-test` gate because the captured PNGs are additive assets
that no built page imports yet — they are consumed only when the content phases embed them. The root
suites and the docs build/test tokens are all not-applicable and are marked so.

## Prompt design choices

The prompt is optimised for a reproducible, honestly-recorded capture pass. It reads ds-4-1's
`manifest.yaml` at runtime as the authoritative capture list (never inventing or silently skipping shots)
and treats the live UI as authoritative over a stale recorded recipe, recording any discrepancy for
ds-4-1 reconciliation. The determinism rule (`set media reduced-motion` first), absolute output paths, and
the `--full`-before-path / never-`--full-page` screenshot discipline are stated as load-bearing because
each has a documented silent-failure history in this project; the `capture-environment.md` static context
consolidates the docker bring-up, demo-seed admin-button path, premium composer/vite build, container-name
convention, and the agent-browser command surface so the generator does not reassemble them from four
scattered sources (`commands.json`, research §2–§3, the agent-browser reference). Two disciplines are made
explicit: fixture isolation (seed via the idempotent DB importer, never edit a committed showcase-theme
fixture to stage a shot; hand-revert if touched) and deferred-shot logging (a shot that cannot be produced
this pass is deferred-and-logged with a reason, never silently omitted). The lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright` is embedded as a hard boundary: captures
are agent-browser, no Playwright spec is authored here.

The execution model is enforced structurally, not merely in prose: the generator step in `index.yaml`
carries a `# MAIN-THREAD EXECUTION` comment block (mirroring the fr-6-1 convention) instructing work-next
to run the step inline in the main conversation thread and drive `agent-browser` directly rather than
dispatch it as a sub-agent — because dispatched sub-agents auto-deny `agent-browser` (project memory), a
normal dispatch would fail at the first capture call. The generator prompt runs `agent-browser` directly
and records evidence to `handoffs/validation-evidence.md`; the evaluator VERIFIES that evidence rather
than re-running (a dispatched evaluator cannot drive the browser either).

The evaluator also explicitly dispositions the base roadtest-template phases that do not apply to a
PNG-asset deliverable, rather than silently dropping them: Phase P (Pattern-Parity) and Phase
Behavioural-S (S1–S5) are marked N/A (no prose/SKILL content to audit), and the template's `npm run test`
no-source-regression guard is not run because the diff adds only static image assets touching no source
the root suites cover (with an in-scope fallback if Phase S ever finds a source file in the diff).

## Concerns and risks

The main risk is a **silent capture failure** — a repo-relative path or `--full-page` invocation writes
no file, leaving a manifest entry unshot; the Phase Br two-way reconciliation plus the Phase S non-zero
file-size check guard it. The second is **fixture corruption via the browser path** — staging a shot by
editing a committed showcase fixture rather than the seeded DB page; the fixture-isolation boundary and the
Phase S `git status` fixture-edit check guard it. The third is **silent omission of deferred shots** — a
shot quietly skipped rather than logged; the deferred-shot logging discipline, the Phase Br deferral
check, and the documentation step's `COORDINATION-NOTE (open)` carry-forward guard it. The fourth is
**wrong-tool drift** — reaching for a Playwright spec for a live-site capture; the lesson boundary and the
Phase S spec-file check guard it. The fifth is the **agent-browser permissions model** — if the generator
is dispatched as a restricted sub-agent it will auto-deny agent-browser; this is closed structurally by
the `# MAIN-THREAD EXECUTION` comment block on the generator step in `index.yaml` (fr-6-1 convention),
which directs work-next to run the capture road-test inline in the main thread, and the evaluator is
verify-not-re-run precisely because a dispatched evaluator cannot drive the browser either.
