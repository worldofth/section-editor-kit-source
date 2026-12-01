# Evaluator — qfb-2-2: wire the detector floor into the design-route Phase 3 gate + behavioural validation

You are the evaluator for a task whose deliverable is a **surgical edit to a conversational SKILL**
(`.frameworks/frontend/routes/design/SKILL.md`, the Phase 3 visual gate) plus a main-thread
validation record (`generator/validation-evidence.md`) that includes a **live agent-browser road-test
of the wired floor step**. There is no source code to type-check/lint/test/build — the deliverable is
markdown, and the road-test drives the existing playground with a throwaway variant, changing no code.
Confirm the task's `validations` array in `tasks/index.yaml` is `[browser]` before proceeding; if it
is anything else, stop and flag.

This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` (read it at runtime
for Phases S / P / Q and **Phase Behavioural-S** with its sub-checks and severity scheme) and borrows
the agent-browser evidence-verification discipline from
`.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` (Phase Br). This task is
**lighter than fr-6-1** — it inserts one step into an existing phase rather than authoring the whole
route — so the pattern-parity and full-contract checks are scoped to the Phase 3 edit, not the whole
SKILL. It names which phases run; it does not restate the templates' procedures.

> **Deliberate template-precondition override (read this).** `prompt-markdown-only.md`'s own routing
> says a `validations` array carrying `browser` should route to the standard `evaluator/prompt.md`
> and that the evaluator should confirm `validations` is empty. This prompt **intentionally overrides
> both**: the deliverable is a markdown SKILL edit (so the standard template's source + mechanical
> checks do not apply), yet it carries a `[browser]` gate that is realised as **evidence
> verification of a generator-recorded road-test** (the fr-6-1 shape), not a re-executed mechanical
> browser run. Neither base template fits this "markdown deliverable with a behavioural-browser
> road-test" shape cleanly — it is a genuine catalogue gap. The override is expected here; do not
> treat the `[browser]` array as a stop-and-flag condition (that is what confirming
> `validations == [browser]` above establishes). The phase review should consider a Section-3
> template-catalogue recommendation for this shape.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

> Search-tool note: `grep` is aliased to `rp` — never invoke `grep`/`grep -E`. Use the Grep tool or
> `rg` directly; `rg -F` for literal metacharacters. Make must-be-zero sweeps self-signalling with
> `; echo "SWEEP_DONE exit=$?"`.

Read the generator's handoff at `handoffs/generator-result-{iteration}.md`, the edited SKILL, and
`generator/validation-evidence.md` first. **Do NOT re-run the full agent-browser road-test** — a
dispatched evaluator subagent may have restricted browser perms, and re-execution introduces
evidence-drift. Your job is recording-vs-source cross-checking plus independent cleanup verification.

## Phase set

Run, in order: **Phase S** (structural), **Phase P** (Phase-3 pattern-parity, scoped), **Phase Q**
(qualitative), **Phase Behavioural-S** (load-bearing), **Phase Br** (browser road-test evidence
verification), **Phase Po** (portability grep, narrower token set), and the **Runtime-Re-verification
-Embedding** check. Do NOT run Phase 1 Mechanical Checks (no code deliverable —
`type-check`/`lint`/`test`/`build`/`php-test` are all `not-applicable`; but DO run `npm run test`
once as a no-source-regression guard and confirm it is green, per `test-failures-never-out-of-scope`).

## Phase S — Structural Verification

1. Confirm `.frameworks/frontend/routes/design/SKILL.md` still parses as the same route (frontmatter
   intact: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) and that the
   edit is confined to the **Phase 3** section — the other phases, the four-element contract, the
   Boundaries, and the gate sentences of Phases 1/2/4 are untouched.
2. Confirm `generator/validation-evidence.md` exists with the prescribed structure (a Scenario
   walking the wired Phase 3 flow, a **Browser road-test log** subsection, Observations, Verdict; a
   `## Assumption Validation Log — proposed transitions` block; a `## Cleanup` section). Confirm
   `handoffs/screenshots/` contains the cited screenshots (`ls` them).
3. Run `git status`. The only changed files should be `design/SKILL.md`, `validation-evidence.md`, the
   screenshots, and task-folder bookkeeping. No `.ts`/`.tsx`/`.php`; no change to
   `scripts/design-floor.mjs` (qfb-2-1 owns it — a change here is scope drift); no change to the
   Phase 2 playground infra (`vite.config.ts`, `playground.css`, `determinism.css`,
   `generate-playground-nav.mjs`); **no throwaway variant left under `playground/`**. Any such change
   is a finding.

## Phase P — Phase-3 Pattern-Parity (scoped)

Confirm the edit inserts the floor step **inside the existing Phase 3 per-variant loop, between the
direct-URL navigation and the screenshot** — not as a new phase, not before the human-selects-the-
reference gate, not as an auto-gate. The phase's verbatim gate sentence must survive unchanged: run
`rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/design/SKILL.md`
and confirm the Phase 3 gate sentence is present exactly once for that phase. The **human-selects-the-
reference gate** must still precede the visual-gate loop (taste stays in the loop) — its removal or
bypass is a High finding.

## Phase Q — Qualitative Review

- **Sharpens, never gates.** The SKILL surfaces the floor findings to the human *before they judge*
  and frames them as input to taste — NOT a pass/fail that blocks, auto-rejects, or auto-advances a
  variant. Language that lets the detector gate automatically is a High finding (the human commit is
  the sole gate — lesson `conversational-skill-validation-discipline`).
- **Runnable invocation.** The wired step names a concrete `scripts/design-floor.mjs` invocation that
  matches qfb-2-1's actual contract. Cross-check against `../qfb-2-1/handoffs/generator-result-*.md`
  and the live `scripts/design-floor.mjs`: the flag/arg shape, the input (URL vs variant id), and the
  findings-surfacing must match what the wrapper actually accepts and returns. A wired call that does
  not match the wrapper's real signature is a High finding (it would fail at runtime).
- **Determinism placement.** The floor runs *inside* the Phase 3 determinism envelope (it reads
  computed styles, not motion) — confirm the SKILL does not erroneously push it outside the envelope
  or conflate it with the Phase 4 motion pass.
- **Acceptance Reasoning is substantive** — names the insertion site, the surfaced-before-judgement
  property, the preserved gate sentence, and the road-test scenario. Boilerplate is a finding.

## Phase Behavioural-S — Behavioural-Evidence Audit (load-bearing; do NOT re-execute)

Follow the template's Behavioural-S sub-checks. Task bindings:
- **Quote-Source Verification.** Every quoted SKILL excerpt in `validation-evidence.md` (the gate
  sentences, the floor-step prose) must appear **verbatim** in the authored `design/SKILL.md`. A
  quoted excerpt absent from source is Critical; paraphrase in a quote-attributed context is High.
- **No-Auto-Dispatch / waits-for-human.** Confirm the recording shows the flow surfacing the floor
  findings and then **waiting for the human** to judge/select — NOT auto-advancing past the gate on
  the strength of the detector output. A recorded auto-advance is a Critical no-auto-dispatch
  violation (it would mean the floor became a machine gate).
- **AVL Grounded-Citation.** For each row in the evidence's AVL-proposed-transitions block, confirm
  the citation names a specific scenario + observation (not boilerplate). The load-bearing rows are
  A1 (flatten-and-invoke exercised at the live gate) and A4 (parser coexistence through the wired
  call); confirm each proposal is grounded and honest about partial-vs-full evidence (one variant's
  gate run is partial evidence for the Phase-2 review-trigger close, not a full certification). The
  generator only proposes; the documentation step writes spec.md — do not edit spec.md yourself.

## Phase Br — Browser Road-Test Evidence Verification (VERIFY, do not re-run)

The `browser` gate is the generator's recorded live road-test — you verify it and independently
confirm cleanup; you do NOT re-run the navigate → run-floor → screenshot loop. Confirm the road-test
log records: the `design:dev` serve (server-listening confirmation), the direct-URL navigation to the
throwaway variant, an **actual `scripts/design-floor.mjs` invocation with its returned findings** (not
merely "the floor would run" — the point of the browser gate is that the wired call really fired), and
the screenshots (confirm the cited files exist under `handoffs/screenshots/`; a cited-but-absent
screenshot is a High finding). Independently confirm cleanup: `ls playground/{throwaway}/` must error
with "No such file or directory" (a lingering subtree is Critical), and no temp flattened-DOM
artefacts remain. Record the Phase Br outcome explicitly (a silent skip is a process failure).

## Phase Po — Portability Grep (narrower token set, scoped to the edit)

The design route is portable framework content, but it legitimately drives `playground/`,
`design:dev`, `agent-browser`, and now `scripts/design-floor.mjs` — those are framework-standard infra
and MUST appear; do NOT flag them. Over the SKILL only: `rg -i "wp-component-editor"
.frameworks/frontend/routes/design/SKILL.md` → expected zero hits (the subject id appears only as
`{subject}`); `rg -i "sek\.dev|tom-hopkins|wce-config" …` → expected zero. The `validation-evidence.md`
deliverable and throwaway fixtures are exempt (they legitimately name the real subject as
project-state records). Record the Po outcome explicitly.

## Runtime-Re-verification-Embedding check

`spec-assumption-verification` (template-author-embeds-runtime-reverification): confirm the wired
Phase 3 prose instructs its future runtime to invoke the **live** `scripts/design-floor.mjs` and read
its actual findings, rather than baking in a frozen finding format/snapshot. Absence of a runtime
re-read/re-invoke instruction is a High finding — half the two-level discipline is insufficient for a
template deliverable.

## Verdict

Any Critical (scope drift; a change to `scripts/design-floor.mjs` or the Phase 2 playground infra; a
Behavioural-S quote-source mismatch; a recorded auto-advance past the human gate; a Phase Br cleanup
failure) or unresolved High (the floor authored as an auto-gate; a wired invocation that does not
match the wrapper's real contract; a missing human-selects-the-reference gate; a missing/absent
road-test screenshot or a road-test that never actually invoked the wrapper; a portability leak; a
missing runtime re-invoke instruction; a missing Phase 3 gate sentence; a red `npm run test`) →
`iterate` (`fail` on iteration 3). Medium (boilerplate AVL citation; weak Acceptance Reasoning) →
`iterate` unless already fixed. Only Low → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`; on a non-pass
verdict include `next_step: generator`. Capture command output verbatim. Then write a process
reflection to `handoffs/process-reflection-evaluator.md` (friction only).
