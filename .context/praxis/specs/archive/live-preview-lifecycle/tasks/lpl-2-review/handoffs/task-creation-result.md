# Task Creation Result — lpl-2-review

## Task overview

lpl-2-review is the Phase 2 boundary review for the live-preview-lifecycle spec, and it carries
the spec's first named Review Trigger: reality-test the anchor inversion before the Phase 3
client rewrite builds on it. Phase 2 is two tasks — lpl-2-1's contract inversion in both render
engines and lpl-2-2's eight-template marker migration — and everything Phase 3 consumes is
decided here: the fragment shapes (raw root-with-anchor output, the legacy fallback wrapper, the
new `warnings` payload key), the attr string contract, and the live-page byte-cleanliness. The
review's centrepiece is an independent agent-browser reality test (working preview on the new
contract, in-place updates, zero fallback warnings, byte-clean live page), not a re-read of the
task evaluators' evidence. It closes with the standard three-gate human decision.

## Template catalogue patterns referenced

All four prompts adapt their canonical review-pipeline templates. `review/prompt.md` adapts
`templates/review/phase-review.md`: the three-section spine, the sub-headers inside Sections 2
and 3, and the four pre-spine headers are preserved verbatim, with eight phase-specific focus
areas (reality test, engine parity, removal completeness, marker completeness,
detection/fallback quality, A2 consumer grep, AVL audit with the premature-advancement inversion
for A1/A3/A6/A8, and the e2e dispatch-evidence audit) layered as Section 1 subsections or the
`## Phase 2-Specific Analyses` appendix — the canonical appendix pattern, never top-level peers
of the spine. `review/human-decision.md` adapts `templates/review/human-decision.md` keeping the
three gates intact, surfacing the appendix verdicts inline at Decision 1, and naming the Phase 3
seam as the forward-looking weight (a deferred fragment-shape finding gets baked into the client
rewrite). `review/review-fix.md` adapts `templates/review/review-fix.md` with the established
compensation: scoping is already decided at the human-decision gate, the prompt directs the agent
to the recorded verdicts and forbids re-asking; it defaults to the inline path given the
concentrated surface, lists the likely Phase 2 fix shapes, and explicitly walls off Phase 3
surfaces (a finding that seems to need a `preview.ts` change escalates rather than expands).
`documentation/prompt.md` adapts `templates/documentation/review.md` with the concrete
orchestrator-context values and the phase-boundary computation (current_phase → 3, next_task →
lpl-3-1 on a clean pass).

## Validations rationale

The `validations` array is empty, as for all review tasks — the review step itself runs the full
gate set (type-check, lint, full Vitest, both builds, `make test` with Docker preflight, config
lint) and records it in the Validation Results table, and the review-fix prompt re-runs whatever
gates its remediation touches. The four Playwright specs are deliberately NOT re-dispatched by
default: lpl-2-2's evaluator ran them sequentially against this tree, and the review audits that
evidence instead, re-dispatching only if the tree changed since or the evidence is thin — a full
re-run would double the phase's longest wall-clock cost for no new signal.

## Prompt design choices

The review prompt is optimised for two things. First, independence: the Review Trigger demands
its own evidence, so the reality test is specified as a from-scratch agent-browser pass with the
two lpl-1-1 evaluator corrections baked in (target `post_type=page` — `main` is the ConfigLoader
fallback key, not a slug; verify the iframe via network log + `contentDocument` — it has no
`src`), and the removal/marker sweeps are re-run by the reviewer rather than trusted from
handoffs (double verification as discipline). Second, seam-awareness: severity calibration and
the Decision 1 framing both point at Phase 3 — parity, fragment shape, and warnings-channel
findings are the ones that compound if deferred, and the recommendation criteria say so
explicitly. The AVL focus area inherits lpl-1-review's inverted premature-advancement check for
the rows without Phase 2 evidence while verifying the documentation prompts' mechanical rules
were followed: A4 `Confirmed`, A2 `Refined`, and A5/A7/A9 correctly still `Pending` with recorded
partial-disposition notes (the missing note, not the unchanged status, is the finding there). Sweep commands are given in their quoting-safe single-quoted
forms with self-signalling markers, since the marker grep is exactly the brace-bearing shape that
silently zero-matches under double quotes. No static context files: everything the reviewer needs
is in the spec tree, the task handoffs, the two research artefacts, and the diff, all referenced
by stable path.

## Concerns and risks

Three. First, the reality test depends on premium-site state (a section-bearing page rendering
the migrated templates); posts 222/224 are named as known targets with a do-not-destructively-
edit guard, but if the site state has drifted the reviewer burns cycles on target discovery —
the WP-CLI page-list probe is included as the fallback. Second, proportionality: eight focus
areas on a two-task phase invites over-generation; the prompt legitimises short dimensions
(security/performance get one honest sentence each) but an opus reviewer may still inflate — the
human gate is the backstop. Third, the strict engine-parity check may surface an lpl-2-1
escaping asymmetry only observable after lpl-2-2's migration; the prompt treats that as a
normal Phase 2 finding (fix at the review boundary) rather than attribution confusion, but the
human should expect that a parity finding here can implicate already-committed lpl-2-1 code.
