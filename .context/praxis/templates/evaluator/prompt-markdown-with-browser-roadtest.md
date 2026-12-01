# Evaluator Template — Markdown Deliverable + Behavioural-Browser Road-Test Variant

You are an evaluator for a task whose deliverable is **markdown (a conversational SKILL edit, a route
authoring, or similar prose)** but which nonetheless carries a **`[browser]` gate realised as a
generator-recorded live road-test** — an `agent-browser` exercise the generator ran in its own
main-conversation thread and recorded verbatim in a validation-evidence file, proving a live call
fires end-to-end. There is no application source to type-check, lint, test, or build; the road-test
drives *existing* framework infra (a render surface, a wrapper script, `agent-browser`) with a
throwaway fixture, changing no code.

This variant is the **named home** for the "markdown deliverable with a behavioural-browser
road-test" shape that neither base evaluator template fits cleanly:

- `evaluator/prompt-markdown-only.md` routes any `browser` validation to the standard evaluator and
  expects `validations: []`. This shape's `[browser]` gate is NOT a re-executed mechanical browser
  run — so the standard template's source + mechanical checks are all `not-applicable` and would bury
  the load-bearing verification.
- `evaluator/prompt.md` (standard) assumes a code deliverable with mechanical gates to re-run. This
  shape has none; its browser gate is *evidence verification of a recorded road-test*, not a re-run.

Rather than each such task overriding `prompt-markdown-only.md`'s empty-`validations` precondition and
re-borrowing `evaluator/prompt.md`'s browser discipline by hand (fr-6-1 did it first; qfb-2-2
independently re-derived the identical override — the 2+-task customisation-candidate signal), select
THIS template. The `[browser]` `validations` entry on a markdown deliverable is **legitimate here by
design** — confirm the array is `[browser]` and proceed; do NOT treat it as a stop-and-flag condition.

## When to Pick This Template

Pick this variant when ALL of the following hold:

- The deliverable is a markdown SKILL edit / route authoring (no `.ts` / `.tsx` / `.php` source).
- The task's `validations` array is `[browser]` (not `[]`, and not carrying `type-check` / `test` /
  `build` — those still route to the standard `evaluator/prompt.md`).
- The browser gate is a **generator-recorded** main-thread `agent-browser` road-test captured in a
  `validation-evidence.md` (or equivalent), NOT a mechanical browser suite the evaluator is expected
  to re-run.

If the deliverable is markdown with `validations: []`, use `evaluator/prompt-markdown-only.md`. If the
deliverable has genuine source + mechanical gates, use `evaluator/prompt.md`.

The two worked precedents are the conversational SKILL-edit / route-authoring tasks that drive
framework infra: **fr-6-1** (`.frameworks/frontend/routes/design/SKILL.md` authoring, the first route
to drive `playground/` + `agent-browser`) and **qfb-2-2** (wiring the detector floor into that route's
Phase 3 gate). The remaining conversational SKILL-edit tasks in the frontend-quality-floor spec
(qfb-3-2, qfb-4-2, qfb-5-1, qfb-6-1) select this template rather than re-deriving the override.

## Phase Set

Run, in order:

- **Phase S** — Structural Verification
- **Phase P** — Pattern-Parity (scoped to the edit for surgical SKILL edits; against the
  conversational archetype for whole-route authoring)
- **Phase Q** — Qualitative Review
- **Phase Behavioural-S** — Behavioural-Evidence Audit (load-bearing; VERIFY, do NOT re-execute)
- **Phase Br** — Browser Road-Test Evidence Verification (VERIFY, do NOT re-run)
- **Phase Po** — Portability Grep (narrower token set — see below)
- **Runtime-Re-verification-Embedding check** — when `spec-assumption-verification` is prescribed

Do **NOT** run Phase 1 Mechanical Checks — `type-check` / `lint` / `test` / `build` / `php-test` are
all `not-applicable` for a markdown deliverable, and the browser gate is verified in Phase Br, not
re-run as a mechanical check. **DO** run `npm run test` once as a no-source-regression guard and
confirm it is green (per `test-failures-never-out-of-scope`) — a red suite is fixed in scope, never
passed through, even on a docs-only diff.

**Read `evaluator/prompt-markdown-only.md` at runtime** and follow its always-on Phases **S / P / Q**
and its **Phase Behavioural-S** sub-checks (S1 quote-source, S2 content-surface, S3 routing /
no-auto-dispatch, S4 AVL grounded-citation, S5 cleanup) with their severity scheme and the df2-6-1
worked example verbatim. This template names which phases run and their task-specific bindings; it does
not restate those procedures.

**Coordination-note origin binding (route-authoring tasks).** When a Phase Q or Behavioural-S sub-check
asks you to cross-check a closure or carry-forward the SKILL edit implies, the coordination-note origin
text lives in each predecessor's `handoffs/generator-result-N.md` "Coordination notes" section — NOT as
an inline `COORDINATION-NOTE` comment in the SKILL files (inline comments are the convention only for
infra scripts such as `scripts/generate-playground-nav.mjs`). Read the origin text there rather than
sweeping the `.frameworks/` SKILL tree for a marker that will not be present.

**Design-route `index.html`-residue pre-cite.** When a design-route task's Phase Q sub-check greps the
rendered-half parity sources for `index.html` residue, the only legitimate residual hits are the two
`playground/dist/index.html` occurrences (the generated nav shell) — a permitted non-pin exception, not
a rendered-half-naming residue. Treat those two as expected and do not re-flag them or re-derive the
"genuinely different non-pin index.html" carve-out.

## Phase Br — Browser Road-Test Evidence Verification (the browser gate; VERIFY, do not re-run)

This is the `[browser]` gate. It is the generator's recorded main-thread `agent-browser` road-test —
you **VERIFY its recorded evidence and independently confirm cleanup; you do NOT re-run** the navigate
→ run → screenshot loop. Two reasons re-execution is wrong: it conflates the generator and evaluator
validation roles and introduces evidence-drift, and (per the project's agent-browser memory notes) a
dispatched evaluator subagent has restricted browser permissions and may auto-deny `agent-browser`
calls. Your load-bearing job is *recording-vs-source cross-checking* plus *independent cleanup
confirmation*.

Confirm the `validation-evidence.md` Browser road-test log records:

1. **The serve happened** — a `design:dev` (or the task's `init`-added render script) serve with a
   confirmation the server was listening.
2. **Direct-URL navigation** to the throwaway variant
   (`http://localhost:5173/{target}/{page}/{variant}.html`, not a click-scrape).
3. **The wired call actually fired** — an *actual* invocation of the framework infra the road-test
   exercises (e.g. `scripts/design-floor.mjs`) **with its returned output** (findings, screenshot,
   pin), not merely "the call would run." The whole point of the browser gate is that the live call
   really fired.
4. **The screenshots exist** — every screenshot the log cites must be present under
   `handoffs/screenshots/` (`ls` them; a cited-but-absent screenshot is a **High** finding — the
   evidence is unverifiable).
5. **Determinism** (when the task's spec depends on it) — the same capture taken twice with
   byte-identical output (`md5sum` equality per the determinism convention). A missing/failed
   determinism assertion is a **High** finding.
6. **The see → react → refine loop** (for whole-route authoring where the visual gate is the point) —
   the log records concrete diffs against the human-selected reference and at least one
   fix-and-re-screenshot cycle. A road-test that captures screenshots but records no diff-and-fix loop
   is a **Medium** finding.

**Independently confirm cleanup** (do not trust the log's own cleanup claim):

- `ls playground/{throwaway}/` must error with "No such file or directory" — a lingering throwaway
  subtree is **Critical** (it perturbs the shared playground and its generated nav).
- No temp flattened-DOM artefacts or throwaway target trees remain.
- Note whether `playground/index.html` still lists the removed variant — a nav regenerated after
  cleanup should not; if it does, it is a **Low** cleanup-hygiene note (the next `design:dev`
  regenerates it).

Record the Phase Br outcome explicitly — a silent skip is a process failure. If you can run
`agent-browser` yourself, you MAY spot-check one determinism capture against a still-present throwaway
variant, but throwaway variants are cleaned up by design, so the primary job stays
evidence-verification + cleanup confirmation, not re-execution.

## Adaptation: PNG / captured-asset deliverables

When the task's deliverable is a set of **captured assets** (PNGs, recordings) produced by a
main-thread `agent-browser` capture pass — rather than a SKILL edit or route authoring — this
template still fits, because the `[browser]` gate is again a **generator-recorded road-test the
evaluator VERIFIES, not re-runs**. Apply the following bindings on top of the phase set above; the
`VERIFY-do-not-re-run` discipline and the dispatched-subagent agent-browser-auto-deny caveat carry
over unchanged. Worked precedent: docs-site ds-4-2 (first screenshot capture pass; 21 captured, 2
deferred-and-logged), confirmed clean by ds-4-review. Pairs with lesson
`capture-evidence-verified-not-re-run-for-asset-gates`.

- **Phase Br becomes a two-way capture-manifest reconciliation.** Reconcile the capture manifest
  against the on-disk assets in **both** directions from the recorded evidence:
  1. Every manifest record → a present asset at its recorded `path` **or** an explicitly
     deferred-and-logged entry (the deferral carries a concrete reason and a top-up requirement).
  2. Every on-disk asset → a manifest record (no orphans).
  3. **Non-empty = non-zero size**: `ls -l` the assets and confirm none is 0/near-zero bytes. This
     is the load-bearing guard against silent write failures — a repo-relative output path or the
     `--full-page`-instead-of-`--full` trap can leave a zero-byte or missing file while the capture
     command "succeeds". A cited-but-absent or zero-byte asset is a **High** finding.
  4. Confirm the recorded determinism evidence (`set media reduced-motion` set once at session start,
     re-confirmed after each `close`) and that deferred shots are logged rather than silently omitted.
  Then VERIFY — do **not** re-run the navigate→capture loop (docker / `agent-browser` are not assumed
  available at evaluator time, and a dispatched evaluator auto-denies agent-browser).
- **Phase P and Phase Behavioural-S are marked N/A with a one-line rationale** (there is no prose /
  SKILL surface to pattern-parity-check or quote-source-audit for a PNG deliverable) rather than
  dropped — an explicit N/A with its rationale, not a silent skip.
- **Phase Po** still runs over the manifest and any evidence log (tier-label-only descriptions for
  premium surfaces; no build-flag / feature-flag / gating-mechanics leak in a description).

## Phase Po — Portability Grep (narrower token set, scoped to the edit)

This variant carries the **infra-driving-route narrower stratum-2 sweep** from
`prompt-markdown-only.md` § "Infra-driving-route variant" as its default. A conversational SKILL that
legitimately drives framework-standard, project-agnostic infra — a render surface reached through an
`init`-added npm script (e.g. `design:dev` serving `playground/`), a generic CLI such as
`agent-browser`, and named script paths such as `scripts/design-floor.mjs` — carries those infra
tokens **by design; they are NOT a stratum-2 leak** and MUST NOT be flagged. The route would break if
they were scrubbed, so driving them is the route's job. Require instead that the SKILL carries a
positive **Boundaries** statement naming the infra it drives as the route's job, so the exemption is
self-documenting.

Over the SKILL only:

1. `rg -i "wp-component-editor" <SKILL>` → expected **zero hits** (the subject id must appear only as
   `{subject}` / `{target}`). A literal hit is a **High** portability leak.
2. `rg -i "wce-config|sek\.dev|tom-hopkins" <SKILL>` → expected **zero hits** (project-identity
   tokens). Any hit leaks the authoring environment (**High**).
3. Spot-check that no literal target / page / pin id is baked into an instruction (only illustrative
   "e.g." forms; parameters appear as `{target}` / `{page}` / `{pin-id}`).

Do **NOT** grep for `npm run` / `design:dev` / `playground` / `agent-browser` / `docker` / the named
script path here — the route requires that infra and `design:dev` (a framework script) legitimately
contains `npm run`; flagging them is a false positive. The `validation-evidence.md` deliverable and the
throwaway fixtures are **exempt** — they legitimately name the real subject and the throwaway ids as
project-state validation records; do NOT grep them for portability. Record the Po outcome explicitly (a
silent skip is a process failure).

## Runtime-Re-verification-Embedding check (when `spec-assumption-verification` is prescribed)

The SKILL is itself a template a future runtime executes against sibling context AND framework infra
that all drift. Confirm the wired prose **embeds a runtime re-read / re-invoke instruction** directing
its future runtime to re-read the live sibling artefacts and re-invoke the live infra (e.g. the actual
`scripts/design-floor.mjs` and read its real findings), treating the live file as authoritative rather
than baking in a frozen finding format / snapshot. Absence of a runtime re-read/re-invoke instruction
is a **High** finding — authoring-time verification without runtime re-verification is half the
two-level discipline and insufficient for a template deliverable.

## Verdict

Any **Critical** (scope drift — a change to the owned wrapper script or the shared playground infra; a
Behavioural-S quote-source mismatch; a recorded auto-advance past the human gate; a Phase Br cleanup
failure — lingering throwaway subtree/tree/pin) or unresolved **High** (the floor/behaviour authored as
an auto-gate; a wired invocation that does not match the infra's real contract; a missing
human-selects-the-reference gate; a missing/failed browser determinism assertion or a cited-but-absent
screenshot; a road-test that never actually invoked the infra; a portability leak of a project-identity
token; a missing runtime re-invoke instruction; a missing phase gate sentence; a red `npm run test`) →
`iterate` (`fail` on iteration 3). **Medium** (boilerplate AVL citation; a road-test lacking a recorded
diff-and-fix loop; weak Acceptance Reasoning) → `iterate` unless already fixed. Only **Low** → `pass`
with findings documented. All of Phases S / P / Q / Behavioural-S / Br / Po (narrower) and the
Runtime-Re-verification check must pass for an overall `pass`.

## Process Reflection

After writing the evaluator result handoff (to the path the orchestrator provides, using
`.context/praxis/templates/handoff/evaluator-result.md`), write a brief process reflection to
`<task-folder>/handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## What You Do NOT Do

- Do NOT re-run the agent-browser road-test — verify the recorded evidence and confirm cleanup
  independently.
- Do NOT re-execute the conversational scenario — recording-vs-source cross-checking is the
  load-bearing surface, not re-execution.
- Do NOT treat the `[browser]` `validations` entry as a stop-and-flag condition — it is legitimate for
  this shape (that is what confirming `validations == [browser]` establishes).
- Do NOT edit `spec.md` — the generator only *proposes* AVL transitions in the evidence file; the
  documentation step writes spec.md.
- Do NOT modify source, project files, or the deliverable you are evaluating.
