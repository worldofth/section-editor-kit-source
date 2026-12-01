# Task Creation Result — qfb-2-2

## Task overview

`qfb-2-2` closes the Phase 2 implementation by wiring qfb-2-1's detector-floor wrapper into the
`design` route's Phase 3 visual gate. The edit inserts a per-variant floor call inside the existing
Phase 3 loop — between the direct-URL navigation and the screenshot — so the detector's fundamentals
findings are surfaced to the human alongside the visual read, before they judge. The floor
**sharpens** the human's judgement; it never becomes an automatic gate. The human-selects-the-
reference gate and the human commit stay the sole gates. The deliverable is a surgical markdown edit
to `.frameworks/frontend/routes/design/SKILL.md` plus a main-thread behavioural-validation record that
includes a live agent-browser road-test proving the wired call actually fires.

## Template catalogue patterns referenced

The generator adapts `generator/skill-implementation.md` — the canonical route-SKILL-edit template.
Its content-authoring adaptation drives two choices: the pipeline step's `context` is empty, and the
sources are carried as an annotated runtime-read list (a frozen snapshot of a live route SKILL plus a
just-authored predecessor script would be stale by dispatch time). The load-bearing runtime read is
qfb-2-1's generator-result handoff plus the live `scripts/design-floor.mjs`: the SKILL prose must name
the wrapper's *actual* invocation, so the generator wires against what qfb-2-1 built, not against this
prompt's description of it (lesson `handoff-runtime-read`). The Phase 3 anchor is located by its `###`
heading rather than a line number, since qfb-2-1 and other Phase-2 work may have shifted offsets.

The evaluator adapts `evaluator/prompt-markdown-only.md` (Phases S / P / Q + the load-bearing Phase
Behavioural-S) and borrows Phase Br (browser road-test evidence verification) from the fr-6-1
evaluator precedent — the closest conversational-SKILL-edit precedent in the codebase. It is scoped
lighter than fr-6-1 because qfb-2-2 inserts a single step into an existing phase rather than authoring
the whole route: the pattern-parity and contract checks target the Phase 3 edit, and the full
four-element / pin-parity machinery of fr-6-1 does not apply.

The documentation step uses `documentation/deviation.md` because a conversational SKILL edit carries
authoring latitude and the main-thread validation shape can surface deviations.

## Validations rationale

`[browser]` — matches the task's index entry. There is no code to type-check/lint/test/build (the
deliverable is markdown), so those are not-applicable — with one exception: the evaluator runs
`npm run test` once as a no-source-regression guard (a SKILL edit should cause none, but green-gate
discipline requires confirming it). `browser` is the real gate, realised the fr-6-1 way: the generator
records a live agent-browser road-test of the *wired* Phase 3 step (serve the playground, navigate to
a throwaway variant, actually invoke `scripts/design-floor.mjs` as the edited SKILL now instructs,
capture the findings + screenshots), and the evaluator VERIFIES that evidence and independently
confirms cleanup rather than re-running it (evidence-drift + restricted subagent browser perms). This
proves the wiring genuinely invokes the wrapper at the gate, not merely that the prose reads correctly.

## Prompt design choices

The generator prompt is optimised around one boundary and one contract-match. The boundary is
sharpens-not-gates: because the design route is a main-thread human-in-the-loop workshop
(`conversational-skill-validation-discipline`, weight 4), the prompt repeatedly frames the floor as
input to taste and forbids language that lets the detector block, auto-reject, or auto-advance a
variant — the evaluator's Behavioural-S no-auto-dispatch check enforces it, and a recorded auto-advance
past the human gate is Critical. The contract-match is the runtime read of qfb-2-1's handoff and the
live wrapper: the wired invocation must match the wrapper's real signature (URL vs variant id, flag
shape, findings-surfacing) or it would fail at runtime, so both the prompt and the evaluator cross-
check against qfb-2-1's actual output rather than the plan's assumption. The prompt also carries the
template-author-embeds-runtime-reverification sub-discipline (`spec-assumption-verification`): the
wired prose instructs its future runtime to invoke the live `scripts/design-floor.mjs` rather than
bake in a frozen finding format, and the evaluator's Runtime-Re-verification-Embedding check confirms
it. Determinism placement is called out explicitly (the floor runs *inside* the Phase 3 determinism
envelope — it reads computed styles, not motion — unlike the Phase 4 motion pass) so the generator
does not prematurely segregate it.

## Concerns and risks

The chief risk is a cross-task contract drift: qfb-2-2 depends on qfb-2-1, authored in the same phase,
so the wrapper's exact invocation is only knowable at qfb-2-2's runtime. The prompt mitigates this by
making qfb-2-1's generator-result handoff and the live `scripts/design-floor.mjs` mandatory runtime
reads and instructing the generator to stop and flag if the handoff is missing (qfb-2-1 not yet
passed). Second, the sharpens-not-gates boundary is a prose property that is easy to erode into an
implied gate ("if the floor flags contrast, drop the variant") — the Behavioural-S audit and the
Phase Q auto-gate check are the structural guards. Third, A1/A4 evidence from a single gate run is
partial; the documentation step is instructed to apply the partial-evidence AVL disposition and leave
the certifying close to qfb-2-review, which the spec schedules as a contemplative Phase-2 pause to
reality-test borrow-and-flatten.

## Revisions (Phase 2 review — REQUEST_CHANGES, fix-all)

The Phase 2 authored-prompts review flagged a template-selection tension (Low–Medium): the evaluator
adapts `evaluator/prompt-markdown-only.md`, whose own routing excludes a `browser` validation and
requires an empty `validations` array — a precondition the qfb-2-2 evaluator overrides. The override
is legitimate (the deliverable is markdown, but the `[browser]` gate is realised as verification of a
generator-recorded road-test, the fr-6-1 shape) but was previously only acknowledged in the manifest.
The evaluator prompt now carries an explicit "deliberate template-precondition override" callout
naming the override, the reason neither base template fits, and the "markdown-deliverable-with-a-
behavioural-browser-road-test" catalogue gap — and directs the phase review to consider a Section-3
template-catalogue recommendation for a first-class variant. qfb-2-review's review prompt carries the
matching note so the reviewer files it as a Section-3 catalogue observation rather than a Section-1
defect.
