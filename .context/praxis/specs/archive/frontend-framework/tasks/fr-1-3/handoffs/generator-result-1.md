## What was implemented

Authored the two remaining Phase 1 deliverables for the `frontend` framework: the sibling
context-consumption reference and the five design-artefact templates.

`.frameworks/frontend/references/context-consumption.md` documents how any `frontend` route resolves
sibling context by subject id. It resolves the general shape (`.context/{framework}/subjects/{subject}/…`)
once, then gives brand, discovery, and marketing each their own section naming the real paths a route
finds there — brand's `system/tokens.json` / `voice.yaml` / `rules.json` / `prompts/`, discovery's
`foundation.md`, and marketing's cycle-scoped `sessions/conversion-hub-v1.md` (with the cycle-resolution
mechanic: list `cycles/`, read each `cycle.yaml` for `status: active`) — and explains what a route
should ground from each artefact, not just where it lives. A "Runtime re-read instruction" section
closes the file with an explicit, addressed-to-the-executing-route instruction to re-read the live
sibling artefacts at run time rather than trust anything paraphrased here.

The five templates under `.frameworks/frontend/templates/` split into two groups with different
authoring latitude, per the task prompt's instruction to keep them clearly separated:

- **Three planning templates** (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`) — light
  Markdown with small embedded YAML blocks, at the spec's default weight assumption (the spec leaves
  this weight as an open question). Each is a section-repeating shape: a page/content-block/section
  gets a short prose description plus a small structured YAML block carrying the fields a downstream
  route consumes programmatically (purpose/intent/primary-cta/user-flow for sitemap; priority-ordered
  numbered content blocks for the priority guide; numbered layout sections with grouping + a
  structural-only layout note for the page scaffold). Each carries an inline HTML comment explaining
  the repeat pattern and the taste-free/structural-only guardrail where relevant.
- **Two pin templates** (`pin-meta.yaml`, `pin-rationale.md`) — byte-locked to the spec's Data Models
  pin schema, with zero latitude. Both open with a schema-anchor comment/paragraph naming spec.md
  Data Models as the canonical source and naming the `design`/`library` SKILLs (fr-6-1/fr-7-1) as the
  other two mirrors, so any future drift across the four sources is legible as a finding at the
  Phase 7 parity audit.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/frontend/references/context-consumption.md` —
  new. Sibling-context resolution reference (Purpose / Resolution by subject / Brand / Discovery /
  Marketing / Runtime re-read instruction / What this reference does NOT do).
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/sitemap.md` — new. Whole-site
  IA template: per-page prose + YAML block (page/purpose/intent/primary-cta/user-flow).
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/priority-guide.md` — new.
  Taste-free Priority-Guide content template: metadata YAML block + numbered content blocks in
  hierarchy order.
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/page-scaffold.md` — new.
  Layout/grouping scaffold template: metadata YAML block + numbered sections with grouping and a
  structural-only layout note.
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/pin-meta.yaml` — new. The
  `meta.yaml` template mirroring spec Data Models exactly: `page`, `altitude`, `variant-basis`
  (in-box/out-of-box), `interactivity-flags`, `provenance`.
- `/data/projects/wp-component-editor/.frameworks/frontend/templates/pin-rationale.md` — new. The
  durable `rationale.md` template: Why this one won / Tokens and decisions it embodies /
  Interactivity carried forward / Provenance, each in flowing prose per house communication style.

No existing files were edited — fr-1-1 and fr-1-2's deliverables (`routes.md`,
`references/communication-style.md`, `docs/README.md`, `.frameworks/README.md`,
`.claude/skills/frontend/SKILL.md`) were read for context and left untouched, per the task's "What
you do NOT do" boundary.

## Deviations

None against the task's hard requirements. One documented shape choice within the latitude the task
explicitly grants (see "Acceptance Reasoning" below for the parity side, and this paragraph for the
latitude side): the three planning templates were authored as light Markdown + small YAML blocks, the
default weight the spec assumes when it leaves "how heavy the sitemap and wireframe artefacts should
be" as an open question (spec.md "What We Don't Know"). Concretely: `sitemap.md` uses one YAML block
per page nested under a prose `##` heading rather than one large top-level YAML document, so the file
reads as Markdown-first with YAML as structured detail, not a YAML document with Markdown commentary.
`priority-guide.md` and `page-scaffold.md` both use numbered `##`/`###` headings for their repeating
units (content blocks; layout sections) rather than a YAML list, because the numbering itself carries
the hierarchy/order information the spec's own language calls for ("content sorted by hierarchy from
top to bottom") — a YAML list would work but reads less naturally as the artefact a human scans. This
is a design choice within the granted latitude, not a deviation from an instruction; recording it here
per the task's "why this task documents as a deviation" framing.

## Acceptance Reasoning

**Pin-schema parity points** (each `meta.yaml` key + the pin file set, located in both
`pin-meta.yaml`/`pin-rationale.md` and spec.md Data Models):

| Parity point | Location in `pin-meta.yaml` / `pin-rationale.md` | Location in spec.md Data Models |
|---|---|---|
| `page` | `pin-meta.yaml` line 8 | "(`page`, `altitude`, `variant-basis` in-box/out-of-box, `interactivity-flags` …" |
| `altitude` | `pin-meta.yaml` line 9 | same sentence, second key |
| `variant-basis` (in-box/out-of-box) | `pin-meta.yaml` line 10-11; referenced narratively in `pin-rationale.md` "Tokens and decisions it embodies" | same sentence, third key, "in-box/out-of-box" qualifier present verbatim |
| `interactivity-flags` | `pin-meta.yaml` lines 12-16; referenced narratively in `pin-rationale.md` "Interactivity carried forward" | same sentence, "naming any JS behaviour to re-author downstream" — mirrored verbatim in `pin-meta.yaml`'s inline comment |
| `provenance` | `pin-meta.yaml` lines 17-19; referenced narratively in `pin-rationale.md` "Provenance" | same sentence, "citing the sibling-context artefacts that grounded it" — mirrored verbatim in `pin-meta.yaml`'s inline comment |
| Pin file set: `index.html`, `rationale.md`, `content.md`, `meta.yaml` | `pin-rationale.md` opening paragraph names all four; `pin-meta.yaml`'s header comment names the schema anchor | "`library/{pin-id}/` … `index.html` (…), `rationale.md` (…), `content.md` (…), and `meta.yaml` (…)" |

Verified mechanically: `rg -F` for each bare key name (`page`, `altitude`, `variant-basis`,
`interactivity-flags`, `provenance`) against `pin-meta.yaml`, `pin-rationale.md`, and `spec.md`
confirmed every key appears in the template and in spec.md's Data Models sentence (spec.md wraps keys
in backticks with no trailing colon, so the grep target was the bare key name, not `key:`). No key
was added, dropped, or renamed relative to Data Models; spelling matches exactly, including the
hyphenation of `variant-basis` and `interactivity-flags` (no underscore drift).

**Portability grep** (zero-hit confirmation, per the task's explicit instruction): ran
`rg -i "wp-component-editor" .frameworks/frontend/references/context-consumption.md .frameworks/frontend/templates/*.md .frameworks/frontend/templates/*.yaml` — zero hits, confirmed. Every subject reference in
both deliverables uses the `{subject}` placeholder form (or `{page}`/`{target}`/`{pin-id}`/`{variant-id}`
parameters), including in the marketing cycle-resolution mechanic and the pin `provenance` field's
inline guidance, which explicitly instructs a route to substitute the resolved subject at write time
rather than carry a literal.

**Two-level spec-assumption-verification** on the sibling paths named in `context-consumption.md`:
at author time, verified every path named in the reference resolves against the real
`wp-component-editor` trees — `ls .context/brand/subjects/wp-component-editor/system/` confirmed
`tokens.json`, `voice.yaml`, `rules.json`, `prompts/`; `ls .context/discovery/subjects/wp-component-editor/`
confirmed `foundation.md` at the top level (not nested under `system/` or `sessions/`);
`find .context/marketing/subjects/wp-component-editor/cycles -iname "*conversion-hub*"` confirmed
`cycles/2026-h2/sessions/conversion-hub-v1.md`; and `head cycles/2026-h2/cycle.yaml` confirmed the
`status: active` field the reference's cycle-resolution instruction relies on. The reference itself
then embeds the runtime-level instruction (see "Runtime re-read instruction" section) so each future
executing route re-verifies rather than trusting this session's snapshot.

## Lessons applied

- **`three-layered-portability-discipline`** (weight 3): applied all three layers. (1) Prompt
  directive — the task prompt's Portability section and the project-plan's Phase 1 gotcha both state
  the requirement; I treated it as load-bearing throughout drafting, using `{subject}`/`{target}`/
  `{page}`/`{pin-id}`/`{variant-id}` placeholders everywhere a concrete identifier would otherwise
  appear. (2) Canonical placeholder content via static context — the research doc's real paths
  grounded what the reference names, but I translated every occurrence of the literal subject into
  the `{subject}` parameter form before it reached the deliverable; the research doc's own naming of
  the real subject was read as author-time grounding only, never copied forward. (3) Evaluator
  confirmatory grep — ran the exact grep the task prescribes (`rg -i "wp-component-editor"` across
  both deliverable paths) myself before handoff and got zero hits, the same check the evaluator will
  re-run independently.
- **`cross-source-schema-parity`** (weight 5): this task is source 1 of 4 for the pin schema. Applied
  by drafting `pin-meta.yaml` and `pin-rationale.md` directly against the spec Data Models sentence
  (read verbatim, not re-derived from memory of the spec's earlier prose or the project-plan's
  paraphrase of it), pinning the canonical source in both templates' opening comment/paragraph so
  fr-6-1 (`design`) and fr-7-1 (`library`) inherit the same anchor language, and running the `rg -F`
  key-by-key confirmation documented in Acceptance Reasoning above. The parity table in that section
  is the artefact a Phase 7 auditor (or a reviewing evaluator now) can check without re-deriving the
  field set from the spec prose.
- **`agent-git-discipline`** (weight 3, universal): no `git add`, `git commit`, or other
  state-changing git command was run. Only `git status --short` and `git diff --stat` were used to
  confirm the working tree contains exactly the two new deliverable paths and nothing else.

## Coordination notes

None — this task has no in-phase sibling dependents that were touched (fr-1-1 and fr-1-2's
deliverables were read-only context, not edited), and no cross-task prerequisite was discovered during
implementation. The forward-looking coordination this task sets up (fr-6-1 and fr-7-1 must mirror the
pin schema authored here) is already the subject of the Acceptance Reasoning parity table and the
`cross-source-schema-parity` lessons-applied entry above, rather than a separate open item.
