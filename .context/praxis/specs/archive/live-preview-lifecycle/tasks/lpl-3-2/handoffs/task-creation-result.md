# Task Creation Result — lpl-3-2

## Task overview

lpl-3-2 converts the spec's only low-confidence assumption — A8, "editing a global reference
produces a usable fragment today" — into a recorded outcome. The fragment path renders by
`templatePath`, which a `__global_wrapper__` instance does not straightforwardly have (its
content resolves via the premium `sek/render_global_section` action on the Blade path only), so
this may be a pre-existing premium gap. The task creates a throwaway premium-site page carrying a
global reference plus a sibling section, exercises the fragment path with the payload-capture
snippet against the NEW client (lpl-3-1 is a hard dependency), categorises the result as exactly
one of works / degraded / broken, writes the findings document at the spec root, and updates AVL
row A8 itself. Outcome C fires the spec's Review Trigger — the task records and stops; the scope
decision belongs to the human. No outcome authorises a fix.

## Template catalogue patterns referenced

A combination: `generator/audit.md` supplies the auditor framing, the no-fix discipline, the
Default Deliverable Structure (with the per-unit table swapped for an Outcome decision block),
and the restore-mutating-fixtures requirement; the three-outcome A/B/C framing is instanced as
`generator/architectural-question.md` from
`templates/generator/three-outcome-categorisation-context.md` (the established instance name),
carrying the question, empirical signatures, the observe-before-source verification discipline,
action paths, and the mandatory dual-recording convention. The browser procedure is inlined in
the prompt rather than split into an `audit-procedure.md` — it is five setup steps and five
probes; a separate runbook would restate the prompt. The evaluator adapts
`evaluator/prompt-markdown-only.md` (validations is empty): Phases S/P/Q plus a task-specific
Outcome-Decision Verification (heading literal, rejected-outcome rationales, `deviations[0]`
flags, three-way outcome consistency across handoff/deliverable/AVL row) and a scoped
Evidence-Reproducibility check that prefers document-grounded adjudication and re-executes the
single decisive probe only when the recorded evidence is ambiguous. Phase Po is skipped with the
codified abbreviated rationale; C/A/E/R are not prescribed.

## Validations rationale

The array is empty (`[]`), unchanged from the tasks index and correct: the deliverable is a
markdown document plus one AVL row — no code diff exists to type-check, lint, test, or build, and
a `git status` beyond those two files is itself a failure condition the evaluator enforces. The
real gates are evidence-completeness (verbatim payloads, screenshots, the repeat-edit B-vs-C
discriminator) and the structural outcome-decision contract, both first-class evaluator phases.
Browser work happens inside the generator because the diagnostic IS the browser run — there is no
separate browser validation of an artifact.

## Prompt design choices

The prompt is optimised for evidence integrity under uncertainty. First, observation before
explanation: the static-context file's verification discipline orders probes before
source-reading, with an anti-instinct callout naming the exact trap (concluding "renders by
templatePath, therefore broken" from the research artefact without observing — the prediction
can be wrong in either direction). Second, clean site-state handling: the throwaway-page
lifecycle (create → exercise → delete, verified in both the generator's git-status confirmation
and the evaluator's WP-CLI deletion probe) was pre-pinned at task creation because DB state is
not git-restorable and the audit template's fixture-restore discipline has no other clean
realisation here; the phase-2 review's systemic fixes (container-name resolution via `make ps`,
no hardcoded post ids) are baked into both prompts. Third, the outcome contract as structure: the
dual-recording convention is pinned verbatim (heading literal + `deviations[0]` flags), the
evaluator greps for it by name, and the documentation step VERIFIES the generator's own A8 row
edit rather than editing it — a mismatch surfaces as a finding instead of being silently
repaired. The evaluator prompt also names the non-finding explicitly: the outcome LETTER is never
a defect — Outcome C with clean evidence passes, because iterating on bad news would pressure the
generator toward fabricating Outcome A. One deliberate convention exception is recorded in the
manifest: the generator's context array is non-empty (it lists `architectural-question.md`),
because the three-outcome framework's static-context file is the prescribed mechanism.

## Concerns and risks

Three worth naming. First, setup dependency on premium global-sections state: if the site
snapshot has no global-section rows and the admin UI cannot create one, the task blocks — the
prompt names that as a surface-don't-work-around blocker, but it would cost the run. Second, the
"edit the global reference" probe depends on what the editor UI exposes for a wrapper instance
(reference picker vs nested fields); the prompt leaves the field choice to the generator, which
is genuine latitude but could produce evidence that only covers one edit shape — the sibling
probe and repeat-edit check bound the ambiguity. Third, evaluator reproduction cost: the
throwaway page is deleted before the evaluator runs, so full re-execution requires fixture
re-creation; the prompt deliberately gates that behind document-grounded adjudication first,
trading a small residual trust in the recorded payloads for not doubling the browser wall-clock
on every iteration.
