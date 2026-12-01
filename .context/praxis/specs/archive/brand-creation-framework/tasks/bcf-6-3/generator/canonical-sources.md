# Canonical Sources — bcf-6-3

This file quotes verbatim text from the canonical schema sources. The foundation-impact SKILL's Element 1 (Cited-Section Comparison Logic) must mirror these sources byte-for-byte. The three-layer cross-source-schema-parity defence operates by: (1) the generator prompt naming the parity contract, (2) this file quoting the canonical text, (3) the evaluator running confirmatory `rg -F` checks.

**Live files win.** If a quoted block disagrees with the live file when you read it, the live file is authoritative and this briefing has drifted. Note the divergence in your handoff.

---

## Source 1 — bcf-5-2 runner Element 3 / provenance-citations field schema

Quoted from `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (Session-Artefact Format). This is the schema foundation-impact's Element 1 consumes verbatim.

The relevant lines from the shipped runner SKILL:

```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

And the surrounding context (the field's description in Element 3):

```
provenance-citations — an array. Each entry has the shape {foundation-section: "..."} naming a foundation.md H2 section title string (e.g., "Brand purpose", "Audience"). Populated at Phase 3 close per Phase 3's provenance-citations prompt. This is the substrate the foundation-impact route reads to scope its per-artefact analysis. Brand-specific addition beyond discovery's schema.
```

**Load-bearing schema invariants:**

- Field name: `provenance-citations` (hyphen, not underscore; lowercase).
- Field type: array of entries.
- Each entry has exactly one field: `foundation-section` (hyphen, not underscore; lowercase).
- The `foundation-section` value is a string naming a foundation.md H2 section title (e.g., "Brand purpose", "Audience", "Core message" — the eight foundation sections discovery's synthesise-foundation produces).
- The array may be empty (when no foundation sections were cited) or absent (when the user declined to populate at Phase 3 close).

foundation-impact's Element 1 must:

1. Parse the YAML appendix of each session artefact.
2. Extract the `provenance-citations` array (handle absent/empty gracefully — flag the artefact as uncitable).
3. For each entry, read the `foundation-section` value as the H2 section title to look up in the foundation.

Drift on either field name (`provenance_citations` with underscore; `foundation_section` with underscore; `cited-section` with different key) means broken parsing at runtime.

---

## Source 2 — brand session-artefact YAML appendix full schema (bcf-1-3 + bcf-5-2)

Quoted from `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (Session-Artefact Format) and cross-confirmed against `.frameworks/brand/routes/init/SKILL.md` File 2 (init's session-template scaffold).

The full YAML appendix schema (six required keys in order):

```yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
logic-treatment-tags:
  - artefact-name: "{name of principle/asset/rule}"
    tag: logic            # logic | treatment
    rationale: "{string}"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null    # or {predecessor: "...", continuation-point: "..."}
```

foundation-impact's Context Loading step 5 parses the appendix and extracts `provenance-citations` specifically. The other five keys are not consumed by foundation-impact (they're consumed by synthesise-system / category-retrospective for different purposes); foundation-impact's parsing logic only needs to navigate the YAML appendix to find `provenance-citations`, not read the other fields.

---

## Source 3 — spec.md Routes 8 / foundation-impact description

Quoted from `.context/praxis/specs/brand-creation-framework/spec.md` Requirements section, Routes (8 total) subsection, Route 8 `foundation-impact`:

```
8. `foundation-impact {subject-id}` — on-demand discovery-foundation-change analysis. Reads current `foundation.md`, compares against each brand artefact's provenance citations (recorded in YAML appendix), surfaces per-artefact suggested action (accept-as-is / light edit / full workshop rerun). Commits the analysis report when produced.
```

**Load-bearing invariants for foundation-impact's contract:**

- Argument shape: `<subject-id>` (single positional). The spec uses this signature; the SKILL's frontmatter `argument-hint` mirrors it.
- Comparison substrate: provenance citations recorded in YAML appendix (by the brand-framework runner at session close).
- Three-verdict shape: `accept-as-is`, `light edit`, `full workshop rerun`. The spec uses hyphens for `accept-as-is` and spaces for `light edit` / `full workshop rerun`. The SKILL's Element 2 uses hyphens throughout for consistency (`accept-as-is`, `light-edit`, `full-workshop-rerun`) — this is a minor normalisation, not a deviation; both forms refer to the same three verdicts.
- Commits the analysis report when produced — the route's write triggers a commit.

---

## Source 4 — Foundation.md H2 section names (discovery's synthesise-foundation File 4)

Quoted from `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` Element 1 (Foundation Schema):

> The foundation document has eight H2 sections in this order: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance. Under "The three words", there are two H3 subsections in this order: Positioning, Voice.

**The eight canonical foundation H2 section titles** (which `provenance-citations` arrays point at):

1. `Brand purpose`
2. `Positioning statement`
3. `Audience`
4. `Core message`
5. `Brand narrative`
6. `The three words`
7. `Next steps`
8. `Provenance`

foundation-impact's Element 1 comparison logic reads each `provenance-citations` entry's `foundation-section` value and looks it up in the current foundation's H2 section structure. The eight canonical titles are the expected lookup targets. The SKILL prose may use one or two of these titles as concrete examples (e.g., "the artefact cited 'Brand purpose' and 'Audience'") to ground the abstract description.

If a `provenance-citations` entry names a section that doesn't exist in the current foundation (the section was removed; the user mistyped it; a foundation extension is in play), the comparison surfaces the absence — classify the cited section as "Substantively changed (removed)" and flag in the artefact's reasoning.

---

## Source 5 — Architecture Overview / Provenance discipline (substrate framing)

Quoted from `.context/praxis/specs/brand-creation-framework/spec.md` Architecture Overview:

```
**Provenance discipline** — every workshop artefact's YAML appendix records which `foundation.md` sections it cited. This is the substrate `foundation-impact` reads to scope its analysis. Citations are explicit, not implied.
```

**Load-bearing invariants for foundation-impact's Philosophy section:**

- The route is a provenance-citations consumer (explicit, not implied).
- The substrate is the YAML appendix the runner records at session close.
- Citations are explicit — the route does not infer citations from artefact prose; it reads only the recorded array. Artefacts without recorded citations are uncitable.

foundation-impact's Philosophy section's "provenance-citations consumer" framing operationalises this Architecture Overview paragraph.

---

## Verbatim grep self-check (run after authoring Element 1)

After drafting Element 1 (Cited-Section Comparison Logic), run these `rg -F` greps against the deliverable. Each must return at least one hit; absence is a finding to fix before publishing.

```
rg -F "provenance-citations" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "foundation-section" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "accept-as-is" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "light-edit" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "full-workshop-rerun" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "user-initiated" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "git log" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "git show" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "uncitable" .frameworks/brand/routes/foundation-impact/SKILL.md
rg -F "Brand purpose" .frameworks/brand/routes/foundation-impact/SKILL.md
```

Each must return at least one hit. Absence is a finding:

- `provenance-citations` and `foundation-section`: the schema parity contract is broken at the prompt level.
- `accept-as-is`, `light-edit`, `full-workshop-rerun`: the three-verdict shape is missing or mis-named.
- `user-initiated`: the user-initiated-only nature is not declared.
- `git log` and `git show`: the comparison-logic methodology is vague.
- `uncitable`: the absent-citations handling is missing.
- `Brand purpose`: the SKILL prose lacks the concrete example grounding the abstract description.

---

## Live-files-win override (repeated for emphasis)

The quotes above are from the briefing-write-time state of the canonical sources. If, at generator-runtime, the live files have drifted (the spec has been edited; the shipped Phase 5 SKILLs have been edited; the discovery synthesise-foundation has been edited), the live files are authoritative. Note the divergence in your handoff under the Deviations section.

The specific live-files this briefing pins:

- `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 — the provenance-citations field schema
- `.frameworks/brand/routes/init/SKILL.md` File 2 — the init session-template scaffold (cross-confirms the schema)
- `.context/praxis/specs/brand-creation-framework/spec.md` Requirements / Routes 8 — the contract
- `.context/praxis/specs/brand-creation-framework/spec.md` Architecture Overview — the substrate framing
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` Element 1 — the eight foundation H2 section names
