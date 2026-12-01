# Task Creation Result — ds-10-5

## Task overview

ds-10-5 is a recapture pass driven by a human review of the shipped screenshots: several are
too broad (full wp-admin frames where only an element matters), `editor-inactive-fields-panel`
carries a full-page stitching artifact (the fixed toolbar/sidebar repeats mid-image), and the
section-clipboard page has no shot of the add-section modal's clipboard/paste affordance. The
task re-captures the broad shots at tighter element crops, fixes the artifact (and reconciles
its manifest `selector` discrepancy), adds the missing clipboard shot wired into
`history-and-clipboard.mdx`, and reconciles the manifest as a clean two-way index.

## Template catalogue patterns referenced

`generator/general.md` reshaped as a recapture brief with the enumerate-then-reconcile
completeness discipline as the backbone. The evaluator adapts
`prompt-markdown-with-browser-roadtest.md`'s PNG / captured-asset adaptation (the ds-4-2 /
ds-9.5-4/5/6 precedent) — the browser gate is a VERIFY-recorded capture pass with a two-way
manifest↔on-disk reconcile, mechanical gate bound to `docs-build`. Documentation is
`deviation.md`, and it carries the ds-9.5-review T1 fix (derive the completeness total from
the reconcile-table sum, not a re-count).

## Validations rationale

`[browser, docs-build]`. `browser` gates the re-captures and the new clipboard shot — live
agent-browser work, verified-not-re-run per `capture-evidence-verified-not-re-run-for-asset-gates`.
`docs-build` gates that the new clipboard embed path resolves and the site still builds. Both
are in `commands.json`. No unit surface (docs-test omitted).

## Prompt design choices

Optimised for auditable completeness and clean crops. Load-bearing instructions: (1) the
enumerate-then-reconcile disposition table over every `selector: full` record + the
human-review-named broad shots, with recrop/keep-full/artifact-fix/defer dispositions, so no
shot is silently left broad; (2) the explicit artifact-fix on `editor-inactive-fields-panel`
including reconciling the manifest `selector: full` field that contradicts its own
focused-viewport prose comment; (3) the new clipboard record kept distinct from
`editor-add-section-picker` (different `consumedBy`); (4) the capture-flag discipline
(`--full` before an ABSOLUTE path; element-scoped capture for crops) and reduced-motion; (5)
fixture isolation on any seeding; (6) an explicit deferral-logging path for the capture-volume
risk the plan flagged. Context files: none — manifest.yaml, RECIPE.md, commands.json, and
history-and-clipboard.mdx are runtime reads.

## Concerns and risks

Capture volume is the main risk — the manifest has ~24 records and many are `selector: full`;
recropping all of them in one session may not be feasible, so the prompt explicitly sanctions
logged deferrals rather than a silent partial pass, and the documentation step carries a
coordination-note path for any top-up. Element-scoped crops depend on stable element ids
(`#sek-section-usage-list`, `#sek-mass-migration-admin`) resolving on the current premium
build — the generator must `snapshot -i` to confirm. The clipboard modal shot requires
reaching the add-section picker with the clipboard affordance populated (something must be on
the clipboard), which may need a copy action first. Fixture isolation on any seeding is
load-bearing to avoid corrupting the showcase.

## Post-review revision (ds-10-review REQUEST_CHANGES: fix all)

The recrop scope carried "use judgement" latitude the review flagged as the phase's softest
completeness contract. It is now pinned to a FIXED CANDIDATE SET: the two mandatory
element-crops (`premium-section-usage-list`, `premium-mass-migration-admin`) plus sixteen
enumerated broad wp-admin / config-editor shot ids, each of which MUST appear in the
disposition table with an explicit recrop/keep-full verdict + reason. The recrop-vs-keep-full
CALL per shot still rests with the generator (that judgement is irreducible), but the candidate
SET is no longer a judgement — it is a named list the evaluator checks for completeness (a
candidate absent from the table is now an `iterate` finding). This converts the soft contract
into an auditable one without pretending the readability call can be mechanised.
