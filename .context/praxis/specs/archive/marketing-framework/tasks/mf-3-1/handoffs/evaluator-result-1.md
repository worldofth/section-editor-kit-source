# Evaluator Result: mf-3-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback

feedback:
  - issue: "`measurement-setup.md`'s only `## Consumes` entry (`foundation-section: Audience`) is marked `soft gate`, but the File 2 schema (init SKILL, `### File 2 of 14`) fixes discovery-foundation entries as a HARD gate unconditionally: \"The discovery foundation is a HARD gate — a missing `.context/discovery/subjects/{subject-id}/foundation.md` (or a required section within it) refuses the session. Brand artefacts are a SOFT gate.\" Spec Requirement 9 says the same thing (\"Missing discovery foundation refuses; missing brand artefacts warn and degrade\"). A full sweep of every `foundation-section:` line across all 17 registry files (`rg -n 'foundation-section:.*gate' .frameworks/marketing/templates/frameworks/*.md`) shows `measurement-setup.md` is the ONLY file in the entire 17-definition set where a `foundation-section:` entry is not `hard gate` — all sixteen other occurrences (across both mf-2-1's nine and this task's other seven) are `hard gate`. This is an isolated schema violation, not a defensible judgment call: the schema does not permit a foundation-section entry to be soft. The generator's own Acceptance Reasoning states the fact plainly (\"`measurement-setup.md`: 1 entry, soft (`foundation-section: Audience`)\") without flagging it as a deviation from the hard-gate rule or offering any rationale — Phase A Pass 1 requires the handoff to substantiate every contract element, and gate posture is named explicitly as part of that contract (\"per-file consumes gate postures\"); an unflagged rule violation presented as a plain fact is a gap in that substantiation, independent of the underlying defect."
    why: "If the runner implements gate posture per the definition file (as the schema says it must — 'gate posture' is read from the Consumes section), a missing or incomplete discovery foundation would NOT refuse a measurement-setup session even though the spec and schema require it to. This is a functional correctness defect in the artefact this task is graded against, not a cosmetic one."
    suggestion: "Change `measurement-setup.md`'s `foundation-section: Audience` entry from `soft gate` to `hard gate`, matching every other foundation-section citation in the registry and the File 2 schema's unconditional rule."
    files: [".frameworks/marketing/templates/frameworks/measurement-setup.md"]

  - issue: "The pre-existing `measurement.md` category file (authored in mf-1-2, untouched by this task) states 'Measurement's second framework reads `kpis.yaml`' — but per the registry order (`measurement-setup` is listed first / 6a, `reporting-rhythm` second / 6b) and per the definition files' own content, it is the FIRST framework, `measurement-setup.md`, that reads `kpis.yaml` (\"Measurement Setup wires reporting infrastructure onto the KPI ids `kpi-definition` already wrote — it reads `kpis.yaml`\"); `reporting-rhythm.md`'s single Consumes entry is `foundation-section: Brand purpose` and never mentions `kpis.yaml`. Phase Q.8 asks whether the new definitions' Purpose sections sit inside, and do not contradict, the owning category file's framing — this is a direct ordinal contradiction between the category file and the new definition set it is meant to describe."
    why: "A reader using `measurement.md` as the map to the category would look to the SECOND framework (reporting-rhythm) for kpis.yaml consumption and not find it there, while the actual consumer (measurement-setup, listed first) goes unmentioned by that description. This is exactly the kind of cross-file drift the spec's schema-parity discipline names as a finding regardless of which file is 'at fault.'"
    suggestion: "This file is out of mf-3-1's edit scope (git status confirms it was not touched), so the fix belongs to a follow-up task/backport rather than this evaluator asking the generator to edit a file outside its mandate — but the mismatch should be recorded as a coordination note so it is not silently lost. Flagging here rather than treating as blocking; recommend the generator's Coordination notes explicitly surface this in the next iteration."
    files: [".frameworks/marketing/templates/categories/measurement.md"]

  - issue: "`channel-plan.md`'s Coverage map carries 6 lenses (`channel-fit`, `cadence-and-format`, `race-stage-tagging`, `capacity-cost-check`, `time-to-results-expectation`, `audience-presence`), one above the 4–5 band mf-2-1's nine siblings establish (eight of nine land exactly 5; `race-structuring.md` lands 4; none reach 6). The evaluator prompt names this exact check (Phase P.2): 'a new file far outside that band is a finding.'"
    why: "Minor pattern-parity drift — not a correctness defect, since all six lenses are substantive and instance-neutral, but it is the one file across the eight-file set that departs from the established granularity norm the prompt explicitly asks to check."
    suggestion: "Either fold `audience-presence` into `channel-fit` (both are checking whether the channel and audience genuinely match) or leave as-is with a one-line note in the handoff acknowledging the deliberate 6-lens departure and why channel-plan's ground is wider than its siblings'. Low severity — would not by itself block a pass."
    files: [".frameworks/marketing/templates/frameworks/channel-plan.md"]

  - issue: "Phase Q.3 expects channel-plan and campaign-plan to both 'name the envelope arithmetic against `cycle.yaml`'s capacity block and REFERENCE the cost table in `capacity-envelope.md` rather than restating it.' `channel-plan.md` does this explicitly ('the envelope recorded in the active cycle's `cycle.yaml`, using the per-activity cost table carried in full in `capacity-envelope.md`'). `campaign-plan.md`'s equivalent passage ('Campaign activity costs count against the exact same capacity envelope everything else in the cycle draws on... the facilitator names the arithmetic explicitly') never names `cycle.yaml` or `capacity-envelope.md` by filename — it only references the envelope conceptually."
    why: "Minor asymmetry between the two repeatable siblings on a check the prompt calls out by name for both files; does not restate the cost table (so it isn't a schema-parity risk), just less explicit than its sibling."
    suggestion: "Add an explicit `cycle.yaml` / `capacity-envelope.md` reference to `campaign-plan.md`'s capacity-cost-check paragraph, mirroring `channel-plan.md`'s phrasing, for full parity between the two repeatable files."
    files: [".frameworks/marketing/templates/frameworks/campaign-plan.md"]

# Verdict
verdict: iterate
iteration: 1
