# Evaluator — ds-4-2: First capture pass against both showcase stacks

You are an evaluator for a task whose `[browser]` gate is a generator-RECORDED `agent-browser` capture
road-test. Follow `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` for the
VERIFY-do-not-re-run discipline — read it in full. This task adapts that variant: the deliverable is a
set of PNG assets under `docs-site/src/assets/screenshots/` (plus the evidence log), not a SKILL edit,
so the phases below are bound to a capture pass. You VERIFY the recorded evidence and the on-disk images;
you do NOT re-run captures (dispatched evaluators auto-deny `agent-browser`, and re-execution introduces
evidence-drift). Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`.

Confirm the task's `validations` array in `.context/praxis/specs/docs-site/tasks/index.yaml` is
`[browser]`. That is legitimate for this shape (the browser gate is verified in Phase Br, not re-run) —
do NOT treat it as a stop-and-flag condition. There is no docs-build/docs-test gate (the PNGs are
additive assets no built page imports yet); the root TS/PHP suites are all not-applicable (no source
touched). Do NOT run any mechanical build.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep
tool or `rg`.

## Phases adapted from the base template — what runs and what is N/A

This variant's base template (`prompt-markdown-with-browser-roadtest.md`) was written for a conversational
SKILL-edit deliverable; this task's deliverable is a set of PNG assets. Run **Phase S**, **Phase Br**, and
**Phase Q** (bound to a capture pass below), plus the **Phase Po** skip note. The following base-template
phases are deliberately **not run**, because there is no conversational SKILL/prose deliverable to audit:

- **Phase P (Pattern-Parity) — N/A.** The deliverable is binary PNG images, not markdown prose mirroring a
  pattern source. There is no prose shape to diff against an archetype. (The manifest's own schema parity
  was verified in ds-4-1, not here.)
- **Phase Behavioural-S (S1–S5: quote-source / content-surface / routing / AVL-citation / cleanup) — N/A.**
  Those sub-checks audit a SKILL edit's prose against its sources; this task authors no SKILL/route prose.
- **`npm run test` no-source-regression guard — not run.** The base template runs the root suite as a
  regression guard on a docs-only diff. This task's diff adds only static PNG assets under
  `docs-site/src/assets/screenshots/` and touches NO `.ts`/`.tsx`/`.php` source the root vitest/PHPUnit
  suites cover, so the guard is vacuous here. If Phase S finds any source file in the diff (there should be
  none), run the relevant suite and treat a red result as in-scope per `test-failures-never-out-of-scope`.

## Phase S: Structural Verification

1. `ls -l docs-site/src/assets/screenshots/*.png` — the captured PNGs exist. For each, confirm a
   non-trivial file size (a 0-byte or tiny file signals a silent `--full-page`/repo-relative-path
   failure). A cited image that is absent or 0-byte is a High finding.
2. `git status` — the new files are PNGs under `docs-site/src/assets/screenshots/` plus the
   handoffs/evidence bookkeeping. NO committed showcase-theme fixture edits
   (`site/web/app/themes/starterkit-classic/**`, `.../starterkit/**`), NO page/sidebar/skin edits, and NO
   Playwright spec (`*.spec.ts` under a tests tree). A touched-and-unreverted fixture is a Critical
   finding (fixture corruption via the browser path); a Playwright spec is a High finding (wrong tool —
   lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Phase Br — Browser Road-Test Evidence Verification (the [browser] gate; VERIFY, do not re-run)

This is the load-bearing phase. Read `handoffs/validation-evidence.md` and reconcile it against the
manifest and the on-disk images. Do NOT re-run captures.

1. **The road-test happened.** The evidence log records, per stack: bring-up (make up / permalinks),
   demo-seed confirmation (the Import-Demo admin button, the "Fieldwork" page present), and per capture
   the `set media reduced-motion` set, the viewport, the navigation URL, and the absolute
   `agent-browser screenshot` command. A log that says "would capture" rather than recording actual
   captures is a High finding — the point of the gate is that the live captures really fired.
2. **Determinism recorded.** Every capture's evidence shows `set media reduced-motion` set BEFORE
   navigation/interaction. A capture with no reduced-motion evidence is a High finding (non-deterministic
   shot).
3. **Two-way manifest reconciliation** (the plan's validation: "every manifest entry resolves to a
   present, non-empty image"). Read `docs-site/src/assets/screenshots/manifest.yaml` and reconcile BOTH
   directions:
   - Every manifest `id` → a present, non-empty PNG at its recorded `path`, OR an explicitly
     deferred-and-logged entry (see 4). A manifest entry with neither is a High finding (silent omission).
   - Every emitted PNG → a manifest entry (no orphan images with no record). An orphan is a Medium
     finding (an unrecorded shot is not reproducible/traceable).
4. **Deferred shots are logged, not silently missing.** Any manifest entry not captured this pass MUST
   appear in the evidence log / generator handoff as a deferral with a reason and what a top-up pass
   needs. A manifest entry that is simply absent with no deferral note is a High finding; a
   deferred-and-logged entry is acceptable (record it as a known follow-up, not a failure).

## Phase Q: Qualitative Review

- **Recipe fidelity.** Spot-check a sample of captures: the evidence's recorded url/viewport/selector
  matches the manifest's `source` for that `id`. Where the generator reconciled a stale recipe (captured
  the correct shot and flagged the discrepancy), that is correct behaviour — confirm the discrepancy is
  recorded for ds-4-1 reconciliation, not silently applied.
- **consumedBy/description coherence.** The manifest's descriptions still match what the images show
  (spot-check by description, not by opening every PNG). Gross mismatches (a description naming a surface
  the shot cannot depict) are a Medium finding.
- **Premium tier discipline.** The premium admin-surface captures (Section Usage, Mass Migration, Global
  Sections) are product-tier context only. Sweep the evidence log for tier-mechanics leakage:
  ```
  cd /data/projects/wp-component-editor/ && rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' .context/praxis/specs/docs-site/tasks/ds-4-2/handoffs/validation-evidence.md; echo "SWEEP_DONE exit=$?"
  ```
  A clean zero-match prints `SWEEP_DONE exit=1`. Any leak is a High finding.

## Phase Po — Skipped

Project-bound capture-run evidence: the validation-evidence log and the manifest legitimately name this
project's own showcase URLs, container names, and selectors — that is the capture's subject, not
portability leakage. Task exempt from `three-layered-portability-discipline`.

## What you do NOT do

- Do NOT re-run the agent-browser captures — verify the recorded evidence and the on-disk PNGs.
- Do NOT bring up docker or seed demo content.
- Do NOT treat the `[browser]` validations entry as a stop-and-flag condition — it is legitimate here.
- Do NOT modify source, fixtures, PNGs, or the manifest. Do NOT run state-changing git commands. Do NOT
  summarise error output — paste it verbatim.

## Verdict rules

Any Critical (fixture corruption) or unresolved High (a cited-but-absent/0-byte image; a manifest entry
neither captured nor deferred; a "would capture" log with no real captures; a missing reduced-motion
record; a Playwright spec; a tier-mechanics leak) → `iterate` (`fail` on iteration 3). Medium
(orphan image; description/shot mismatch) → `iterate` unless already fixed. Only Low → `pass` with
findings documented. All of Phases S / Br / Q (and the Po skip note) must be recorded for an overall
`pass`.

## Process reflection

After writing the evaluator result, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
(tool-call friction only — evidence-vs-manifest reconciliation, file-size checks).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using
`.context/praxis/templates/handoff/evaluator-result.md`.
