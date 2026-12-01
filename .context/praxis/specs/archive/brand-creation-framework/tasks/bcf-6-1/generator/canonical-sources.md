# Canonical Sources — bcf-6-1

This file quotes verbatim text from the canonical schema sources. The synthesise-system SKILL's Element 1 (Bundle Schema), Element 3 (Provenance Discipline), and Element 5 (Transform-Not-Author) must mirror these sources byte-for-byte. The three-layer cross-source-schema-parity defence operates by: (1) the generator prompt naming the parity contract, (2) this file quoting the canonical text, (3) the evaluator running confirmatory `rg -F` checks.

**Live files win.** If a quoted block disagrees with the live file when you read it, the live file is authoritative and this briefing has drifted. Note the divergence in your handoff.

---

## Source 1 — spec.md Data Models / Session artefact

Quoted from `.context/praxis/specs/brand-creation-framework/spec.md` Data Models section, "Session artefact" subsection. This is the schema synthesise-system's Element 3 (Provenance Discipline) consumes via the YAML appendix's `provenance-citations` array.

```markdown
### Session artefact

`.context/brand/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`:

\`\`\`markdown
# Session: {framework-id} — {subject-id} — v{n}

{prose reasoning trail as flowing paragraphs; optional H2 sub-lens groupings}

---

\`\`\`yaml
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
\`\`\`
\`\`\`
```

**Load-bearing schema invariants:**

- Six top-level keys in this order: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Hyphens, not underscores.
- `logic-treatment-tags` entries carry exactly three fields: `artefact-name`, `tag` (enum: `logic` | `treatment`), `rationale`.
- `provenance-citations` entries carry exactly one field: `foundation-section` (string naming a foundation.md H2 section title).
- `re-entry-markers` is `null` or an object with `predecessor` + `continuation-point` keys.

The synthesise-system route reads this schema from every workshop session artefact to (a) compose `voice.yaml` (drawing from logic-tagged entries in voice-system sessions), (b) compose `rules.json` (drawing from logic-tagged entries in components-and-rules + do-dont-pairs sessions), (c) compose `tokens.json` (drawing from logic-tagged entries in token-architecture + colour-system sessions), and (d) write provenance back-citations in every bundle file naming the session artefacts each bundle entry traces from.

---

## Source 2 — spec.md Data Models / Bundle outputs (synthesise-system)

Quoted from `.context/praxis/specs/brand-creation-framework/spec.md` Data Models section, "Bundle outputs (synthesise-system)" subsection. This is the canonical schema source for synthesise-system's Element 1 (Bundle Schema).

```markdown
### Bundle outputs (synthesise-system)

- `system/index.html` — rendered visual-rich HTML; embeds swatches, type samples, diagrams
- `system/index.md` — markdown mirror; AI-consumable source
- `system/tokens.json` — DTCG v1 format
- `system/voice.yaml` — `{persona, voice-chart: {concepts, vocabulary, verbosity, grammar, punctuation}, spectra: {...}, tone-by-context: {...}, terminology-bank: {preferred, banned, synonyms}, do-dont-pairs: [...]}`
- `system/rules.json` — `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`
- `system/prompts/system-prompt.md`, `system/prompts/{content-type}.md` (one per content type)
- `system/llms.txt`, `system/llms-full.txt`
- `system/theme.json` (optional, target=WP)
```

**Load-bearing schema invariants for the synthesise-system Element 1:**

- Nine required bundle files. The optional `theme.json` is the tenth, conditional on `target=wp`.
- `tokens.json` MUST follow DTCG v1 format. The spec names this explicitly; Element 1 must name DTCG v1 explicitly too (verbatim grep target).
- `voice.yaml` has six required top-level fields: `persona`, `voice-chart` (with five sub-fields: `concepts`, `vocabulary`, `verbosity`, `grammar`, `punctuation`), `spectra`, `tone-by-context`, `terminology-bank` (with three sub-fields: `preferred`, `banned`, `synonyms`), `do-dont-pairs`.
- `rules.json` has the shape `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`. The `type` field is an enum of three values.
- `prompts/` is a subdirectory. Required prompt files: `system-prompt.md` plus one `{content-type}.md` per content type. The plan names six required content types: `hero-headline`, `button`, `error-message`, `onboarding`, `social-post`, `blog-opener`.
- `llms.txt` and `llms-full.txt` are both required (not one or the other).

Drift between Element 1's enumeration of these schemas and the spec's Data Models section is a finding. Resolve by mirroring the spec verbatim.

---

## Source 3 — spec.md Architecture Overview / Dual-format synthesis

Quoted from `.context/praxis/specs/brand-creation-framework/spec.md` Architecture Overview section, "Dual-format synthesis" paragraph. This is the canonical text for synthesise-system's Element 5 (Transform-Not-Author).

```markdown
**Dual-format synthesis** — `synthesise-system` is a transform: it does not author original content. It reads session artefacts + syntheses + foundation, emits the bundle. Markdown source remains the source of truth; bundle is derived. Drift between sources and bundle is corrected by re-running `synthesise-system`.
```

**Load-bearing invariants for Element 5:**

- "Transform, not author" is the discipline. The route reads sources; composes outputs; does NOT create new content.
- Markdown sources are the source of truth. Bundle files are derived.
- Drift between sources and bundle is corrected by re-running synthesise-system, NOT by hand-editing the bundle.

Element 5's prose must operationalise these three claims with concrete "does NOT" examples (does not invent design tokens; does not author voice constraints; does not invent component rules; does not write per-content-type prompt examples beyond what sessions produced).

---

## Source 4 — Category synthesis five H2 sections (bcf-5-3, shipped)

Quoted from `.frameworks/brand/routes/category-retrospective/SKILL.md` Element 3 (the canonical synthesis-file shape). The synthesise-system route reads each category synthesis (`.context/brand/subjects/{subject-id}/syntheses/{category}.md` for category in `verbal`, `visual`, `system`) and extracts content from these sections to compose the bundle.

Required H2 sections per synthesis file (in this order):

1. `## Tensions held` — unresolved tensions between frameworks, including Logic-Treatment tag inconsistencies
2. `## Cross-framework patterns` — recurrent language, lenses that deepened, lenses that fell flat, follow-ups that emerged multiple times, Logic-Treatment patterns, provenance-citation coverage patterns
3. `## Weight-promotion candidates` — questions/lenses whose usage signal warrants weight increase (question id, current weight, proposed weight, usage signal supporting change)
4. `## Emerging questions` — questions surfaced in session dialogue but not yet in corpus (draft text, target lens, session evidence)
5. `## Session citations` — every session artefact this synthesis draws from with one-line contribution note

**Load-bearing invariant:** synthesise-system's Phase 1 Load step reads each of the three category syntheses verbatim. The Tensions held section informs the bundle's `do-dont-pairs` (where conflicting on-brand-vs-off-brand prescriptions surface as cautions); the Cross-framework patterns section informs the bundle's voice spectra and component rules; the Weight-promotion candidates section informs token deprecation chains; the Emerging questions section informs the `llms-full.txt`'s "known gaps" notes; the Session citations section informs the bundle's provenance back-citations.

---

## Source 5 — DTCG v1 alignment for tokens.json

Quoted from `.context/praxis/specs/brand-creation-framework/project-plan.md` Phase 6 / bcf-6-1 section, Gotchas paragraph:

```markdown
`synthesise-system`'s bundle output is the framework's distinctive contribution to AI consumption. Each output file's schema must be testable for an AI agent reading it. `voice.yaml` follows the schema documented in spec.md Data Models; `tokens.json` follows DTCG v1 (https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/); `rules.json` follows the Zeroheight do/don't structured-data pattern. Don't ship schema drift.
```

**Load-bearing invariants for the three external-standard alignments:**

- `tokens.json` MUST follow DTCG v1. The route prose names "DTCG v1" verbatim. The three-tier token model (primitive / semantic / component) is the canonical DTCG shape; the lifecycle metadata (`$extensions.brand.status: active | deprecated | sunset` + `$extensions.brand.replacedBy`) is a brand-specific extension layered on top.
- `voice.yaml` MUST follow the schema documented in `spec.md` Data Models. The route prose mirrors the schema (persona / voice-chart with five sub-fields / spectra / tone-by-context / terminology-bank with three sub-fields / do-dont-pairs).
- `rules.json` MUST follow the Zeroheight do/don't structured-data pattern. The route prose names "Zeroheight" verbatim. The shape `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}` is the canonical Zeroheight pattern from the design-system rules-as-data conversation.

---

## Verbatim grep self-check (run after authoring Element 1)

After drafting Element 1 (Bundle Schema), run these `rg -F` greps against the deliverable. Each must return at least one hit; absence is a finding to fix before publishing.

```
rg -F "DTCG v1" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "Zeroheight" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "llms.txt" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "llms-full.txt" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "persona" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "voice-chart" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "tone-by-context" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "terminology-bank" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "do-dont-pairs" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "target=wp" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "theme.json" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "Transform-Not-Author" .frameworks/brand/routes/synthesise-system/SKILL.md
rg -F "provenance-citations" .frameworks/brand/routes/synthesise-system/SKILL.md
```

If any returns zero hits, the schema parity contract is broken at the prompt level — re-read this canonical-sources briefing and update Element 1 before publishing the SKILL.

---

## Live-files-win override (repeated for emphasis)

The quotes above are from the briefing-write-time state of the canonical sources. If, at generator-runtime, the live files have drifted (the spec has been edited; the shipped Phase 5 SKILLs have been edited; the discovery synthesise-foundation has been edited), the live files are authoritative. Note the divergence in your handoff under the Deviations section.

The specific live-files this briefing pins:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Data Models section
- `.frameworks/brand/routes/brand-framework/SKILL.md` — Element 3 (session-artefact schema)
- `.frameworks/brand/routes/category-retrospective/SKILL.md` — Element 3 (category-synthesis schema)
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — the canonical pattern source
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-1 section
