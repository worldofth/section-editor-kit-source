# Canonical Sources — bcf-5-2

This file is the **cross-source-schema-parity briefing**. It carries verbatim quotes of the load-bearing canonical sources Element 3 must mirror byte-for-byte. The generator reads this before authoring Element 3; the evaluator's Phase S6 cross-source schema parity audit greps against the same sources at evaluator-time.

The discipline applied here is the `cross-source-schema-parity` lesson (weight 5). The three-layer defence is:

1. **Prompt directive** (in `generator/prompt.md` Step 5) — explicit instruction to mirror Element 3 byte-for-byte against bcf-1-3 File 2's six keys and the nested subfield shapes.
2. **Static-context briefing with verbatim quote** (THIS FILE) — the verbatim quotes the generator reads as the authoritative source.
3. **Evaluator confirmatory grep** (in `evaluator/prompt.md` Phase S6) — paired-grep audit confirming each of the six keys appears in both Element 3 and bcf-1-3 File 2.

This is bcf-5-2's fifth brand-spec application of the lesson (after bcf-1-3 init-template alignment, bcf-2-2 / bcf-3-2 / bcf-4-2 corpus parity audits). The three sources Element 3 must align against are:

---

## Source 1 — bcf-1-3 File 2 (init's session template inline content)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 2 of 8, lines ~331-400.

The fenced YAML block carried in File 2 (verbatim quote of lines ~379-397):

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

The pin sentence immediately following the YAML block (verbatim quote of line ~400):

> This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding.

**Six top-level keys** (in this order):

1. `questions-deployed` — array of question deployment entries
2. `lenses-touched` — array of lens ids
3. `logic-treatment-tags` — array of `{artefact-name, tag, rationale}` entries **(brand-specific)**
4. `provenance-citations` — array of `{foundation-section}` entries **(brand-specific)**
5. `session-retrospective-notes` — string
6. `re-entry-markers` — null or `{predecessor, continuation-point}` object

**Nested subfield shapes**:

- `questions-deployed` entry: `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` — 5 subfields
- `logic-treatment-tags` entry: `{artefact-name, tag, rationale}` — 3 subfields; `tag` enum is `logic | treatment`
- `provenance-citations` entry: `{foundation-section}` — 1 subfield; the value is a foundation.md H2 section title string (e.g., "Brand purpose", "Audience")
- `re-entry-markers`: when populated, `{predecessor, continuation-point}` — 2 subfields

**Hyphenated keys** (NOT underscored). Element 3's YAML example block must use hyphens throughout — `questions-deployed` not `questions_deployed`; `logic-treatment-tags` not `logic_treatment_tags`; `provenance-citations` not `provenance_citations`; `session-retrospective-notes` not `session_retrospective_notes`; `re-entry-markers` not `re_entry_markers`; `artefact-name` not `artefact_name`; `user-depth-flag` not `user_depth_flag`; etc.

---

## Source 2 — spec.md Data Models / Session artefact section

Path: `.context/praxis/specs/brand-creation-framework/spec.md`, section "### Session artefact" under "## Data Models".

The fenced YAML block in the spec (verbatim quote):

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

The spec's schema and bcf-1-3 File 2's schema are **byte-identical** by construction (bcf-1-3's File 2 was authored against the spec). Element 3 mirrors both sources simultaneously by mirroring either one — they agree.

---

## Source 3 — Discovery's canonical runner Element 3 (for shape comparison only)

Path: `.frameworks/discovery/routes/discovery-framework/SKILL.md`, lines ~113-127.

Discovery's Element 3 has FOUR keys (not six): `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`. Discovery does NOT have `logic-treatment-tags` or `provenance-citations` — these are the brand-specific additions Element 3 must include.

**The brand runner's Element 3 schema is discovery's four-key schema PLUS two brand-specific keys** (`logic-treatment-tags`, `provenance-citations`) inserted between `lenses-touched` and `session-retrospective-notes` per Source 1's key order.

The discovery-framework SKILL Element 3 prose carries this pin sentence:

> The appendix shapes read here mirror the `discovery-framework` SKILL's Element 4 (the canonical source for per-framework session artefact format) and init's File 2 session template; any drift is a finding.

The brand runner's Element 3 prose carries the parallel pin sentence:

> This schema mirrors `.frameworks/brand/routes/init/SKILL.md` File 2 of 8 (the session template scaffolded by `/brand init`) and the spec's Data Models / Session artefact section; any drift is a finding.

---

## Cross-source parity audit table

The evaluator's Phase S6 runs paired-grep verification against the six keys. Element 3's YAML example block must produce hits for all six keys; bcf-1-3 File 2's inline YAML must produce the same six hits; the keys must appear in the same order in both sources. Drift is a Critical finding.

| Key | Source 1 (bcf-1-3 File 2) | Source 2 (spec.md Data Models) | Element 3 (deliverable) |
|---|---|---|---|
| `questions-deployed` | ✓ (line ~380) | ✓ | MUST be present (first) |
| `lenses-touched` | ✓ (line ~386) | ✓ | MUST be present (second) |
| `logic-treatment-tags` | ✓ (line ~388) | ✓ | MUST be present (third) |
| `provenance-citations` | ✓ (line ~392) | ✓ | MUST be present (fourth) |
| `session-retrospective-notes` | ✓ (line ~395) | ✓ | MUST be present (fifth) |
| `re-entry-markers` | ✓ (line ~396) | ✓ | MUST be present (sixth) |

| Nested subfield | Where | Required shape |
|---|---|---|
| `questions-deployed` entry | Sources 1 + 2 | `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` |
| `logic-treatment-tags` entry | Sources 1 + 2 | `{artefact-name, tag, rationale}`; `tag` enum `logic | treatment` |
| `provenance-citations` entry | Sources 1 + 2 | `{foundation-section}` |
| `re-entry-markers` populated | Sources 1 + 2 | `{predecessor, continuation-point}` |

## Live-files-win override

If the live `.frameworks/brand/routes/init/SKILL.md` File 2 schema disagrees with the verbatim quote above (e.g., because File 2 was edited between this briefing's authoring and bcf-5-2's runtime), the **live file wins**. Re-read File 2 at runtime via:

```
rg -n -A 30 'File 2 of 8' .frameworks/brand/routes/init/SKILL.md
```

If the live YAML appendix carries different keys, align Element 3 to the live shape and flag the divergence in your handoff as a deviation. The cross-source schema parity discipline applies at the live-file level, not at the briefing-quote level.
