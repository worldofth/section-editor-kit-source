# Task Creation Result — ffr-8-1

## Task overview

ffr-8-1 makes the `library` route graph-aware in a light v1: it reconciles library's pin
read-location from the retired flat `library/{pin-id}/` folder to the altitude-keyed
`pages/{page}/design/{pin-id}/`, `sections/{section}/design/{pin-id}/`, and
`elements/{element}/design/{pin-id}/` folders that the `design` route began writing into at
Phase 6; it surfaces the reference mechanism (the `child-references` composition edges) at v1;
and it explicitly logs the rich browse-across-altitudes UI as deferred. The task exists to close
the standing `[ffr-6-1] → ffr-8-1` producer/consumer gap: after Phase 6, `design` writes pins
into altitude-keyed `design/` folders, but `library` still read the flat location, so it could
not discover any of design's new pins. Closing that gap is the load-bearing deliverable; the
reference-mechanism surfacing and the deferral log are the "light v1" framing the plan and
AVL row A5 anticipated. The task also closes A5 (a light v1 library — reference mechanism ships,
rich browse deferred — is acceptable).

The crucial nuance, established by the dependency briefing, is that Phase 3 (`ffr-3-1`) already
migrated library's Element 3 to the eight-key graph schema byte-symmetric across six parity
sources. The plan's stale line-numbers imply a from-near-scratch graph rebuild; the genuine
remaining delta is much narrower — a read-*location* reconciliation plus v1 reference surfacing
plus a deferral log — and it must be executed without re-touching the parity-locked schema block.

## Template catalogue patterns referenced

The generator prompt adapts `generator/praxis-route-update.md` — the targeted-edit discipline
for revising an existing praxis route SKILL: sections-to-touch / sections-not-to-touch,
cold-read pre-flight, predecessor runtime-read (of `ffr-6-1`'s generator-result and the live
`design/SKILL.md`), and surgical-diff scope-containment. The template's recommended
two-static-context-file scaffolding is applied: `generator/sections-to-touch.md` carries scope
discipline (including the hard NOT-to-touch boundary on Element 3's eight-key block), and
`generator/reconciliation-anchors.md` carries the verbatim flat→altitude location anchors, the
new glob shapes, the reference-mechanism v1 definition, the deferral to log, the coordination
note to close, and the residue-grep commands.

This task departs from the ffr-5-1 / ffr-6-1 / ffr-7-1 precedent on one point: it does NOT
override the frontmatter. Those three tasks rewrote the `description` because the route's
substrate genuinely changed (text-only → render, raw-HTML → Astro). Library's nature does not
change here — it stays a read-and-suggest, zero-write browse/reuse surface — so
praxis-route-update.md's default no-frontmatter-change rule applies cleanly. The evaluator adapts
`evaluator/prompt-markdown-only.md` (validations `[]`), and the documentation step adapts
`documentation/deviation.md` (the task settles plan-deferred latitude, closes an AVL row, and
closes a coordination note).

## Validations rationale

`validations: []`. The deliverable is a single markdown SKILL file with no automated runtime
check — no `.ts`/`.tsx`/`.php` source, no scripts, no build output, no new render surface (the
route is read-and-suggest and writes nothing, so there is nothing to road-test in a browser).
The evaluator therefore uses the markdown-only variant with Structural / Pattern-Parity /
Qualitative phases as the substance, and no Phase 0 mechanical guard is folded in (unlike
ffr-7-1, which touched real `.mjs`/config files and needed a `npm run test -- scripts/`
no-regression check). The load-bearing evaluator phase is Pattern-Parity: P.1 asserts the
eight-key Element 3 schema block is byte-unchanged (zero diff hunks — parity preserved by
non-action), and P.2 asserts the read-location residue grep returns zero live flat-`library/`
pin-read hits. Phase Po is skipped (praxis-framework content).

## Prompt design choices

The prompt is optimised for one thing above all: reconciling the read location without breaking
the six-source schema parity that `library/SKILL.md` participates in. The single greatest risk
is an over-broad edit to Element 3 that touches the eight-key definitions. That risk is
countered in three places — the sections-to-touch file's "one hard boundary" section, the
generator prompt's Boundaries and its dedicated parity-preservation guardrail, and the
evaluator's Phase P.1 zero-hunk assertion. The distinction the prompt draws repeatedly is that
the read-*location* prose (where the durable files sit on disk) is library's own behaviour and
safe to repoint, while the eight key *definitions* are the parity contract and byte-locked.

Two context files were chosen because the anchor inventory (retired flat location, three new
altitude-keyed globs, residue-grep commands, the coordination-note text) is wide enough that
embedding it inline would inflate the prompt beyond reading-window comfort — the template's own
guidance for the two-file split. `reconciliation-anchors.md` also carries the group-by-`page`-
field invariant (unchanged) and the `pin-id`-scheme invariant (unchanged), so the generator does
not accidentally weaken them while moving the glob. `cross-source-schema-parity` is embedded as
a boundary rather than added to the task's `lessons` array, because no schema migration occurs —
the discipline here is preservation, not maintenance of an active N-source change.

The read-location reconciliation was deliberately scoped to the FULL flat-`library/` surface,
not only the pin-store glob, after the Phase-8 authoring review (M1) surfaced that a narrower
scope would leave stale bare-`library/`-as-a-place tokens behind. Post-ffr-7-1 there is no flat
`library/` folder at all, so the Pre-init Refusal empty-state narrative ("there is no `library/`
to browse", "an existing-but-empty `library/`"), the Context Loading step-5 empty-library probe,
and the Boundaries read-scope sentence are all stale and are now in-scope carve-outs (the refusal
TRIGGER — target-tree-absent — stays unchanged). The cold-read pre-flight and the evaluator's
P.2 both lead with a bare-`library/` sweep (matching ffr-8-2's pre-flight breadth) so these
empty-state tokens are surfaced, not just the anchored `library/{pin-id}` / `library/*/meta.yaml`
patterns. Separately, per review M2, the `[ffr-6-1]` coordination-note closure is anchored to the
VERBATIM origin line in `progress/session-017.md:60` (which carries a nuance a paraphrase drops —
ffr-6-1 reconciled the rendered-half naming in-scope but deliberately did NOT rework the
read-location) rather than to a reworded canonical, avoiding the ffr-3-review M1 paraphrase shape.

## Concerns and risks

The chief risk is the parity boundary being read as "do not touch Element 3 at all," which would
leave the read-location sentence inside Element 3 stale. The prompts thread this carefully (edit
the location sentence, not the key block), but a cautious generator might under-edit; the
evaluator's P.2 residue grep — now led by a bare-`library/` sweep — catches an under-edit (a
surviving flat pin-read/read-scope/empty-state-place reference is a finding). The converse — an
over-edit into the key block — is caught by P.1. The widened scope (empty-state framing + read
scope now in-scope) slightly raises the surface the generator edits, but each edit is a token
carve-out with a clear reconciliation target, and the surgical-diff scope-containment check bounds
it to the named sections while protecting the refusal trigger. A second, milder
risk is scope creep on "surface the reference mechanism": the prompt bounds v1 explicitly
(name composition edges as grounding; do NOT build a navigable graph-browse UI) and the
evaluator confirms the route does not over-reach. Finally, the altitude read paths cannot be
`ls`-verified (the directories are runtime-created with no committed fixtures), so correctness of
the read glob rests on cross-reading the live `design/SKILL.md` write paths — the prompt directs
this cross-read and the evaluator re-checks it, which is the right verification for a
producer/consumer path with no on-disk fixture.
