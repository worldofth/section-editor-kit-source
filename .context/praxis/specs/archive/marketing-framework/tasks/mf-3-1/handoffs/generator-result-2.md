## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with four findings. iter-1's deliverable — the eight Category 3–6 framework definition files at `.frameworks/marketing/templates/frameworks/` — is preserved unchanged except for the four targeted edits below; this handoff documents only the delta against `generator-result-1.md`.

## What Was Fixed

### Finding 1 — `measurement-setup.md`'s `foundation-section: Audience` entry incorrectly marked soft gate

The File 2 schema (init SKILL) fixes discovery-foundation entries as an unconditional HARD gate; a `foundation-section:` line is never permitted to carry a soft-gate posture. This was the only soft-gate `foundation-section:` entry across all 17 registry files (confirmed by a fresh full-registry sweep below). Fixed by changing `.frameworks/marketing/templates/frameworks/measurement-setup.md` line 25 from `— soft gate` to `— hard gate`. No other text on that line changed; the citation content (what the section is used for) was already accurate and needed no rewrite.

### Finding 2 — `measurement.md` category file's ordinal description of which framework reads `kpis.yaml` contradicts the definition files

`measurement.md` (mf-1-2's output, pre-existing, untouched by this task and outside mf-3-1's edit scope — it was not touched in iter-1 and remains untouched now) states "Measurement's second framework reads `kpis.yaml`," but per the registry order and the definition files' own content, it is the FIRST framework (`measurement-setup`, registry position 6a) that reads `kpis.yaml`, not the second (`reporting-rhythm`, 6b — whose single Consumes entry is `foundation-section: Brand purpose` and never mentions `kpis.yaml`). The evaluator explicitly scoped this as non-blocking and recommended surfacing it as a coordination note rather than an in-scope edit, since `measurement.md` sits outside mf-3-1's edit boundaries (the Boundaries section forbids edits to the category guidance files). Recorded below in Coordination notes for a follow-up task/backport to pick up; not fixed in this file.

### Finding 3 — `channel-plan.md`'s Coverage map at 6 lenses, one above the sibling 4–5 band

mf-2-1's nine siblings land at 4–5 lenses each (eight of nine at exactly 5; `race-structuring.md` at 4); `channel-plan.md` had drifted to 6 (`channel-fit`, `cadence-and-format`, `race-stage-tagging`, `capacity-cost-check`, `time-to-results-expectation`, `audience-presence`). Per the evaluator's first suggested remedy, folded `audience-presence` into `channel-fit` — both lenses were checking the same underlying question (whether the channel genuinely suits this audience, checked rather than assumed) rather than two distinct concerns. Fixed by removing the standalone `audience-presence` Coverage map line and folding its "checked rather than assumed" framing into `channel-fit`'s description (now: "whether this channel suits the subject's audience and sustainable capacity, checked rather than assumed, independent of which specific channel is under discussion"). Confirmed `audience-presence` was not referenced anywhere else in the file (Facilitator notes, Purpose) before removing it, so no dangling cross-reference was left behind. `channel-plan.md` now carries 5 lenses, back inside the established band.

### Finding 4 — `campaign-plan.md`'s capacity-cost-check paragraph doesn't name `cycle.yaml` / `capacity-envelope.md` by filename

Phase Q.3 expects both repeatable frameworks to name the envelope arithmetic against `cycle.yaml`'s capacity block and reference (not restate) the cost table in `capacity-envelope.md`. `channel-plan.md` already did this explicitly; `campaign-plan.md`'s equivalent passage referenced the envelope only conceptually. Fixed by editing the Facilitator notes sentence in `campaign-plan.md` from "Campaign activity costs count against the exact same capacity envelope everything else in the cycle draws on; when a proposed burst's activity…" to "Campaign activity costs count against the exact same capacity envelope everything else in the cycle draws on — the envelope recorded in the active cycle's `cycle.yaml`, using the per-activity cost table carried in full in `capacity-envelope.md` — reference that table rather than restating its figures here. When a proposed burst's activity…", mirroring `channel-plan.md`'s phrasing exactly (same filename citations, same "reference rather than restate" framing) without restating the cost table's figures.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/measurement-setup.md` | F1: Consumes entry gate posture `soft gate` → `hard gate` (1 line) |
| `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/channel-plan.md` | F3: Coverage map — removed `audience-presence` lens, folded its intent into `channel-fit`'s description (6 lenses → 5) |
| `/data/projects/wp-component-editor/.frameworks/marketing/templates/frameworks/campaign-plan.md` | F4: Facilitator notes — added explicit `cycle.yaml` / `capacity-envelope.md` filename references to the capacity-cost-check sentence, mirroring `channel-plan.md` |

No changes to `measurement.md` (Finding 2 — out of scope per evaluator's own recommendation; recorded as a coordination note below) or to any other file.

## No Changes to Other Files

The other five deliverable files — `pillar-cluster-architecture.md`, `repurposing-engine.md`, `production-workflow.md`, `editorial-calendar.md`, `reporting-rhythm.md` — are unchanged from `generator-result-1.md`'s deliverable; none of the four findings named them. `.frameworks/marketing/routes/init/SKILL.md` (File 1 registry) remains unedited — no id renames occurred in iter-1 or iter-2, so the registry-sync contract still required no backport. The full "Files changed" inventory, the id-keeping decision, and the Consumes-distribution judgment call are unchanged from `generator-result-1.md` lines 7–43.

## Deviations

None beyond the iter-1 deviations already recorded (`generator-result-1.md` lines 20–26: all eight proposed ids kept; the Consumes-distribution judgment call across the four Content System siblings). No new deviations introduced by the four fixes — each is a targeted, evaluator-directed correction inside an already-authored file, not a new design decision.

## Coordination notes

**Finding 2 carried forward as a coordination note (not fixed in this task):** `.frameworks/marketing/templates/categories/measurement.md` (authored by mf-1-2, outside mf-3-1's edit boundaries) states "Measurement's second framework reads `kpis.yaml`" — this is ordinally wrong against the final Category 3–6 registry and definition content: `measurement-setup` (registry position 6a, the FIRST Measurement framework) is the one that reads `kpis.yaml` ("Measurement Setup wires reporting infrastructure onto the KPI ids `kpi-definition` already wrote — it reads `kpis.yaml`," `measurement-setup.md` Purpose, line 5); `reporting-rhythm` (6b, second) never mentions `kpis.yaml` — its sole Consumes entry is `foundation-section: Brand purpose`. This needs a one-line fix in `measurement.md` (changing "second framework" to "first framework," or naming `measurement-setup` explicitly) via a follow-up task or phase-review backport with edit authority over the category guidance files. Not fixed here because mf-3-1's Boundaries section explicitly forbids edits to the category guidance files, and the evaluator's own suggestion classified this as a coordination-note item rather than a blocking in-scope fix.

No other coordination items. No cross-task file edits were required (no registry backport triggered by this iteration's fixes — none of the four findings involved an id rename). No new out-of-scope prerequisites surfaced.

## Acceptance Reasoning

The iter-1 Acceptance Reasoning section (`generator-result-1.md` lines 47–117) remains the base; the following re-verifies every claim it made that intersects the four fixes, plus a fresh full-registry sweep the evaluator's Finding 1 named explicitly.

**8-file inventory, 1/4/1/2 split; five-section spine.** Unchanged — `ls .frameworks/marketing/templates/frameworks/ | wc -l` still returns `17`. Re-ran `rg -c '^## '` against all eight files post-fix: all eight still return exactly `5`, confirming the Finding-3 lens edit (a Coverage map bullet-list change) did not disturb the five-section H2 spine.

**Finding 1 re-verification — full-registry hard-gate sweep.** Ran `rg -n "foundation-section:.*gate" .frameworks/marketing/templates/frameworks/*.md | rg -v "hard gate"` across the complete 17-file registry (both mf-2-1's nine and this task's eight) after the fix: zero output. Every `foundation-section:` citation in the entire registry now reads `hard gate`, with no exceptions — the isolated schema violation the evaluator surfaced is closed system-wide, not just locally patched.

**Finding 3 re-verification.** `rg -n "^- \`" .frameworks/marketing/templates/frameworks/channel-plan.md` (Coverage map bullets only) now lists exactly 5 lenses: `channel-fit`, `cadence-and-format`, `race-stage-tagging`, `capacity-cost-check`, `time-to-results-expectation`. `rg -n "audience-presence"` against the file returns zero hits, confirming no dangling reference to the folded lens survives in Facilitator notes or elsewhere. Note for mf-3-2 (downstream question-corpus authoring, not yet dispatched per the progress index): the lens inventory recorded in `generator-result-1.md`'s Coordination notes (lines 30–41) is now stale for `channel-plan` — its lens list there still shows 6 entries including `audience-presence`; the corrected 5-lens list is `channel-fit`, `cadence-and-format`, `race-stage-tagging`, `capacity-cost-check`, `time-to-results-expectation`, matching the on-disk file as of this iteration. Since mf-3-2 has not yet run (no session recorded past mf-2-review in the progress index), this correction lands before it is consumed, so no downstream drift occurred.

**Finding 4 re-verification.** `rg -n "cycle.yaml|capacity-envelope.md" .frameworks/marketing/templates/frameworks/campaign-plan.md` now returns one hit in the capacity-cost-check sentence naming both filenames, matching `channel-plan.md`'s equivalent sentence's citation shape (same two filenames, same "reference rather than restate" framing). Confirmed the cost table's figures (the specific per-activity numbers) are still not restated in `campaign-plan.md` — only the filenames and the referencing instruction were added, preserving the "reference, don't restate" discipline both files share.

**Registry-sync statement (unchanged).** All eight proposed ids remain kept; `.frameworks/marketing/routes/init/SKILL.md` was not edited in either iteration. Re-ran the per-id `rg -F "id: {id}"` sweep against the registry post-fix: all eight ids still match byte-for-byte. `rg -n 'repeatable: true'` still returns exactly two hits (`channel-plan`, `campaign-plan`).

**Portability and terminology sweeps (unchanged, re-run).** `rg -i -F 'sek|section-editor-kit|wp-component-editor|tom-hopkins|wce-config|npm run|docker|wordpress'` across all eight files: zero hits. `rg -i 'PRACE|five-stage'`: zero hits. Neither sweep's target strings were touched by the four fixes, but both were re-run post-edit to confirm the edits introduced no new violations.

**git status confirms scope.** Only the three fixed deliverable files plus this task's own handoff-folder bookkeeping are modified/new; no other file in the repository was touched by this iteration.

## Lessons applied

**`cross-category-schema-parity-via-predecessor-read`** (weight 4) — carried forward unchanged; see `generator-result-1.md` lines 121. Re-applied narrowly this iteration to confirm the Finding-3 lens-count fix restored `channel-plan.md` to the sibling 4–5 band (all nine mf-2-1 siblings plus the other seven Category 3–6 files) rather than introducing a new granularity mismatch in the other direction.

**`spec-assumption-verification`** (weight 3) — carried forward unchanged; see `generator-result-1.md` lines 123. No new upstream-artefact citations were introduced by these four fixes (all four edits were internal consistency corrections against already-verified schema/spec rules), so no new verification reads were required this iteration.

**`two-pass-acceptance-audit`** (weight 3) — applied fresh via the Acceptance Reasoning section above: each of the four findings gets its own re-verification grep run against the on-disk state after the fix, plus a registry-wide sweep for Finding 1 specifically (since the evaluator's own check was a full-registry grep, not a single-file check) — giving the evaluator's Phase A a replayable command for every claim.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` (overwriting the iter-1 reflection, since this iteration's execution shape — three surgical Edit calls against already-read files, no new Write calls — is materially different from iter-1's eight-file authoring pass) per the task prompt's Output Format instruction.
