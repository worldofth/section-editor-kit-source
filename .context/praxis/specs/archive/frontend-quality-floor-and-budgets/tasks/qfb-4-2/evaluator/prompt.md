# Evaluator — qfb-4-2: wire the motion pass into the route outside the determinism envelope + behavioural validation

You are the evaluator for a task whose deliverable is a **surgical edit to a conversational SKILL**
(`.frameworks/frontend/routes/design/SKILL.md`, adding an outside-the-envelope motion pass) plus a
main-thread validation record (`generator/validation-evidence.md`) that includes a **live agent-browser
road-test of the wired motion pass**. There is no source code to type-check/lint/test/build — the
deliverable is markdown, and the road-test drives the existing playground with a throwaway variant,
changing no code. Confirm the task's `validations` array in `tasks/index.yaml` is `[browser]` before
proceeding; if it is anything else, stop and flag.

This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` (read it at runtime for
Phases S / P / Q and **Phase Behavioural-S** with its sub-checks and severity scheme) and borrows the
agent-browser evidence-verification discipline from
`.context/praxis/specs/frontend-framework/tasks/fr-6-1/evaluator/prompt.md` (Phase Br). It is the direct
sibling of the qfb-2-2 evaluator (which verified the Phase-2 floor wiring) — the same shape, with the
**determinism-envelope placement inverted** (the motion pass runs OUTSIDE the envelope, not inside).

> **Deliberate template-precondition override (read this).** `prompt-markdown-only.md`'s own routing
> says a `validations` array carrying `browser` should route to the standard `evaluator/prompt.md` and
> that the evaluator should confirm `validations` is empty. This prompt **intentionally overrides
> both**: the deliverable is a markdown SKILL edit (so the standard template's source + mechanical
> checks do not apply), yet it carries a `[browser]` gate realised as **evidence verification of a
> generator-recorded road-test** (the fr-6-1 / qfb-2-2 shape), not a re-executed mechanical browser run.
> Neither base template fits this "markdown deliverable with a behavioural-browser road-test" shape
> cleanly — it is the recognised catalogue gap that qfb-2-2's evaluator already documented (both fr-6-1
> and qfb-2-2 re-derived the override). The override is expected here; do not treat the `[browser]` array
> as a stop-and-flag condition. The phase review should consider a Section-3 template-catalogue
> recommendation for this recurring shape.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with
`cd /data/projects/wp-component-editor/ &&`.

> Search-tool note: `grep` is aliased to `rp` — never invoke `grep`/`grep -E`. Use the Grep tool or `rg`
> directly; `rg -F` for literal metacharacters. Make must-be-zero sweeps self-signalling with
> `; echo "SWEEP_DONE exit=$?"`.

Read the generator's handoff at `handoffs/generator-result-{iteration}.md`, the edited SKILL, and
`generator/validation-evidence.md` first. **Do NOT re-run the full agent-browser road-test** — a
dispatched evaluator subagent may have restricted browser perms, and re-execution introduces
evidence-drift. Your job is recording-vs-source cross-checking plus independent cleanup verification.

## Phase set

Run, in order: **Phase S** (structural), **Phase P** (motion-pass pattern-parity + determinism
segregation, scoped), **Phase Q** (qualitative), **Phase Behavioural-S** (load-bearing), **Phase Br**
(browser road-test evidence verification), **Phase Po** (portability grep, narrower token set), and the
**Runtime-Re-verification-Embedding** check. Do NOT run Phase 1 Mechanical Checks (no code deliverable —
`type-check`/`lint`/`test`/`build`/`php-test` are all `not-applicable`; but DO run `npm run test` once
as a no-source-regression guard and confirm it is green, per `test-failures-never-out-of-scope`).

## Phase S — Structural Verification

1. Confirm `.frameworks/frontend/routes/design/SKILL.md` still parses as the same route (frontmatter
   intact: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) and that the
   edit is confined to the motion-pass insertion — the Phase-3 floor wiring qfb-2-2 authored, the other
   phases, the four-element contract, the Boundaries, and the gate sentences of Phases 1/2/3/4 are
   untouched.
2. Confirm `generator/validation-evidence.md` exists with the prescribed structure (a Scenario walking
   the wired motion-pass flow, a **Browser road-test log** subsection, Observations, Verdict; a
   `## Assumption Validation Log — proposed transitions` block; a `## Cleanup` section). Confirm
   `handoffs/screenshots/` contains the cited screenshots (`ls` them).
3. Run `git status`. The only changed files should be `design/SKILL.md`, `validation-evidence.md`, the
   screenshots, and task-folder bookkeeping. No `.ts`/`.tsx`/`.php`; no change to
   `scripts/design-motion.mjs` (qfb-4-1 owns it) or `scripts/design-floor.mjs` (qfb-2-1 owns it) — a
   change to either is scope drift; no change to the Phase 2 playground infra (`vite.config.ts`,
   `playground.css`, `determinism.css`, `generate-playground-nav.mjs`); **no throwaway variant left
   under `playground/`**. Any such change is a finding.

## Phase P — Motion-Pass Pattern-Parity + Determinism Segregation (scoped)

Confirm the edit inserts the motion pass as a **distinct pass segregated from the byte-identical
screenshot gate** — NOT as another step inside the Phase-3 determinism-governed screenshot loop, NOT
before the human-selects-the-reference gate, NOT as an auto-gate. The **determinism segregation is
load-bearing and is the inverse of qfb-2-2's check**: qfb-2-2's floor runs INSIDE the envelope; this
motion pass must run OUTSIDE it. Confirm the prose states the motion pass runs outside the determinism
envelope (does not inherit the reduced-motion / duration-zeroing the screenshot gate depends on) and
does not conflate it with the screenshot loop. Motion-pass prose placed inside the envelope, or folded
into the byte-identical screenshot loop, is a **High** finding (it would measure zeroed motion). The
phase gate sentences must survive unchanged: run
`rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/design/SKILL.md`
and confirm each phase's gate sentence is present exactly as before (the edit adds a pass, it does not
add or remove a gate sentence). The **human-selects-the-reference gate** must still precede the
visual-gate loop — its removal or bypass is a High finding.

## Phase Q — Qualitative Review

- **Sharpens, never gates.** The SKILL surfaces the manifest + the motion-cap read to the human *before
  they judge* and frames them as input to taste — NOT a pass/fail that blocks, auto-rejects, or
  auto-advances a variant. Language that lets the motion pass gate automatically is a High finding (the
  human commit is the sole gate — lesson `conversational-skill-validation-discipline`).
- **Runnable invocation.** The wired step names a concrete `scripts/design-motion.mjs` invocation that
  matches qfb-4-1's actual contract. Cross-check against `../qfb-4-1/handoffs/generator-result-*.md` and
  the live `scripts/design-motion.mjs`: the arg shape (variant direct URL), the manifest output, and the
  cap read must match what the script actually accepts and returns. A wired call that does not match the
  script's real signature is a High finding (it would fail at runtime).
- **Determinism placement (inverse of qfb-2-2).** The motion pass runs *outside* the Phase 3 determinism
  envelope and is segregated from the screenshot gate — confirm the SKILL does not erroneously push it
  inside the envelope or conflate it with the byte-identical screenshot loop.
- **Motion-cap evaluation is present.** The manifest is evaluated against the `motion` budget axis from
  the live `design-contract.md` (qfb-3-1's five-axis vocabulary), surfaced, not gated.
- **Acceptance Reasoning is substantive** — names the insertion site, the outside-the-envelope-and-
  segregated property, the manifest-surfaced-before-judgement property, the motion-cap evaluation, the
  preserved gate sentences, and the road-test scenario. Boilerplate is a finding.

## Phase Behavioural-S — Behavioural-Evidence Audit (load-bearing; do NOT re-execute)

Follow the template's Behavioural-S sub-checks. Task bindings:
- **Quote-Source Verification.** Every quoted SKILL excerpt in `validation-evidence.md` (the gate
  sentences, the motion-pass prose) must appear **verbatim** in the authored `design/SKILL.md`. A quoted
  excerpt absent from source is Critical; paraphrase in a quote-attributed context is High.
- **No-Auto-Dispatch / waits-for-human.** Confirm the recording shows the flow surfacing the manifest +
  cap read and then **waiting for the human** to judge/select — NOT auto-advancing past the gate on the
  strength of the manifest. A recorded auto-advance is a Critical no-auto-dispatch violation.
- **Outside-the-envelope proof in the road-test.** Confirm the recorded manifest has a **non-empty
  `animations` inventory** for the animated throwaway variant — this is the behavioural proof the motion
  pass ran outside the envelope (an empty inventory for a genuinely-animated variant means it measured
  zeroed motion). An empty inventory presented as success is a High finding.
- **AVL Grounded-Citation.** For each row in the evidence's AVL-proposed-transitions block, confirm the
  citation names a specific scenario + observation (not boilerplate) and is honest about partial-vs-full
  evidence (one variant's motion run is partial evidence). The generator only proposes; the documentation
  step writes spec.md — do not edit spec.md yourself.

## Phase Br — Browser Road-Test Evidence Verification (VERIFY, do not re-run)

The `browser` gate is the generator's recorded live road-test — you verify it and independently confirm
cleanup; you do NOT re-run the navigate → run-motion-pass → screenshot loop. Confirm the road-test log
records: the `design:dev` serve (server-listening confirmation), the direct-URL navigation to the
animated throwaway variant, an **actual `scripts/design-motion.mjs` invocation with its returned
manifest** (not merely "the motion pass would run" — the point of the browser gate is that the wired call
really fired AND returned a non-empty `animations` inventory), the cap read, and the screenshots (confirm
the cited files exist under `handoffs/screenshots/`; a cited-but-absent screenshot is a High finding).
Independently confirm cleanup: `ls playground/{throwaway}/` must error with "No such file or directory"
(a lingering subtree is Critical), and no temp artefacts remain. Record the Phase Br outcome explicitly
(a silent skip is a process failure).

## Phase Po — Portability Grep (narrower token set, scoped to the edit)

The design route is portable framework content, but it legitimately drives `playground/`, `design:dev`,
`agent-browser`, `scripts/design-floor.mjs`, and now `scripts/design-motion.mjs` — those are
framework-standard infra and MUST appear; do NOT flag them. Over the SKILL only:
`rg -i "wp-component-editor" .frameworks/frontend/routes/design/SKILL.md` → expected zero hits (the
subject id appears only as `{subject}`); `rg -i "sek\.dev|tom-hopkins|wce-config" …` → expected zero. The
`validation-evidence.md` deliverable and throwaway fixtures are exempt (they legitimately name the real
subject as project-state records). Record the Po outcome explicitly.

## Runtime-Re-verification-Embedding check

`spec-assumption-verification` (template-author-embeds-runtime-reverification): confirm the wired
motion-pass prose instructs its future runtime to invoke the **live** `scripts/design-motion.mjs` and
read the **live** `design-contract.md` motion cap, rather than baking in a frozen manifest format or cap
set. Absence of a runtime re-read/re-invoke instruction is a High finding.

## Verdict

Any Critical (scope drift; a change to `scripts/design-motion.mjs` / `scripts/design-floor.mjs` or the
Phase 2 playground infra; a Behavioural-S quote-source mismatch; a recorded auto-advance past the human
gate; a Phase Br cleanup failure) or unresolved High (the motion pass authored inside the envelope or
conflated with the screenshot gate; the motion pass authored as an auto-gate; a wired invocation that
does not match the script's real contract; a road-test manifest with an empty animations inventory
presented as success; a missing human-selects-the-reference gate; a missing/absent road-test screenshot
or a road-test that never actually invoked the script; a portability leak; a missing runtime re-invoke
instruction; a disturbed gate sentence or the qfb-2-2 floor wiring; a red `npm run test`) → `iterate`
(`fail` on iteration 3). Medium (boilerplate AVL citation; weak Acceptance Reasoning) → `iterate` unless
already fixed. Only Low → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`; on a non-pass verdict
include `next_step: generator`. Capture command output verbatim. Then write a process reflection to
`handoffs/process-reflection-evaluator.md` (friction only).
