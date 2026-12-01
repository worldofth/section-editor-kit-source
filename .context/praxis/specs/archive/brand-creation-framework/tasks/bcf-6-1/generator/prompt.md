# Generator Prompt — bcf-6-1: Author synthesise-system SKILL with multi-file bundle output

You are a generator authoring the `synthesise-system` route SKILL — the brand framework's multi-file bundle synthesis route. This is praxis-style framework infrastructure: the deliverable is one new file at `.frameworks/brand/routes/synthesise-system/SKILL.md` (plus creation of the parent directory if needed). After Phase 6 closes (with bcf-6-1, bcf-6-2, bcf-6-3 all passing), the brand orchestrator can dispatch to `/brand synthesise-system {subject-id}` when all three category syntheses are present, and the route produces the nine-file bundle at `.context/brand/subjects/{subject-id}/system/` that designers, copywriters, and AI agents consume.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `synthesise-system` description; Data Models / Bundle outputs (synthesise-system) section naming each bundle file's schema; Architecture Overview ("Dual-format synthesis" paragraph on transform-not-author discipline); Acceptance Criteria (AC6 bundle file completeness; AC10 visual artefact embedding carries through).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 6 / bcf-6-1 section names the nine bundle files explicitly + the Element Contract surfaces + the transform-not-author discipline + the Gotchas paragraph naming DTCG v1 / Zeroheight / llms.txt schema-drift risks.
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` — **canonical reference** for the synthesis-route shape. The brand synthesise-system mirrors this file's three-phase gated flow (Load → Draft Proposal → Human Acceptance + Write) and four-element contract structure, extending the contract to five elements and the single-file output to a nine-file bundle.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
- `.frameworks/brand/routes/init/SKILL.md` — bcf-1-3 output. Confirms the brand tree shape the route's pre-init refusal points at; confirms the session-template schema (File 2) the route's provenance citations consume.
- `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2 output. Confirms the runner's session-artefact YAML appendix schema (the substrate synthesise-system reads to produce voice.yaml, rules.json, tokens.json, etc.) and the provenance-citations field shape that links bundle outputs back to foundation.md sections.
- `.frameworks/brand/routes/category-retrospective/SKILL.md` — bcf-5-3 output. Confirms the category synthesis five-H2-section shape the route consumes (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations).
- `.frameworks/brand/routes/brand/SKILL.md` — bcf-5-1 output. Confirms the orchestrator's lazy-walk priority that surfaces synthesise-system when all three syntheses are present, the slash-command dispatch shape, and the between-framework handoff that reads `system/index.md`'s top paragraph after synthesise-system writes.
- The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-2/handoffs/generator-result-*.md` and `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-3/handoffs/generator-result-*.md` (highest-numbered iterations that passed). Confirm the actual session-artefact schema bcf-5-2 produces and the actual category-synthesis schema bcf-5-3 produces. **Live files win over briefing claims** — if the shipped SKILLs disagree with the briefing in `canonical-sources.md`, the live files are authoritative; flag the divergence in your handoff.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas your output must conform to.

Read the discovery synthesise-foundation SKILL in full — its shape is the canonical reference. The brand synthesise-system mirrors it with five documented brand-extensions:

1. **Multi-file bundle output**. discovery writes one file (`foundation.md`); synthesise-system writes nine files at `.context/brand/subjects/{subject-id}/system/`: `index.html`, `index.md`, `tokens.json`, `voice.yaml`, `rules.json`, `prompts/system-prompt.md` + `prompts/{content-type}.md` per content type, `llms.txt`, `llms-full.txt`, plus optional `theme.json` behind `target=wp` flag.
2. **Three-branch pre-init refusal**. discovery has two branches (tree absent; <4 syntheses present). Brand has three: foundation absent (Branch 1, takes precedence); brand tree absent (Branch 2); fewer than three category syntheses present (Branch 3).
3. **Five-Element Contract**. discovery's contract has four elements (Schema / Regeneration / Provenance / Commit). Brand adds Element 5 Transform-Not-Author — load-bearing because synthesise-system has more authoring latitude than synthesise-foundation, and the discipline that the route composes rather than authors is what keeps it idempotent under regeneration.
4. **Cross-source schema alignment with external standards**. tokens.json must follow DTCG v1 (W3C Design Tokens Format Module — stable Oct 2025); rules.json must follow the Zeroheight do/don't/caution structured-data pattern; llms.txt + llms-full.txt follow the emerging AI-crawler convention; voice.yaml schema mirrors spec.md Data Models / Bundle outputs section byte-for-byte.
5. **Optional theme.json behind target=wp flag**. When the user passes `target=wp` as a third positional argument, the bundle additionally emits `theme.json` aligned with WordPress block-theme conventions. When the flag is absent, `theme.json` is not produced.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/routes/brand/SKILL.md
ls .frameworks/brand/routes/brand-framework/SKILL.md
ls .frameworks/brand/routes/category-retrospective/SKILL.md
ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

If `.frameworks/brand/routes/brand-framework/SKILL.md` does not exist, bcf-5-2's authoring must have failed or deviated — read its handoff and reconcile. If `.frameworks/brand/routes/category-retrospective/SKILL.md` does not exist, bcf-5-3's authoring deviated — read its handoff. If the discovery synthesise-foundation SKILL is absent, the canonical reference is missing — stop and flag.

Cross-verify the session-artefact YAML appendix schema:

```
rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
```

The six keys (and the nested subfield shapes for `logic-treatment-tags` and `provenance-citations`) must appear in both files with byte-for-byte agreement. The synthesise-system route consumes this schema as its input — drift means broken consumption.

Cross-verify the category synthesis H2 section names:

```
rg -n '^## Tensions held|^## Cross-framework patterns|^## Weight-promotion candidates|^## Emerging questions|^## Session citations' .frameworks/brand/routes/category-retrospective/SKILL.md
```

The five H2 sections must be enumerated in the retrospective SKILL. synthesise-system reads each category synthesis (`syntheses/verbal.md`, `syntheses/visual.md`, `syntheses/system.md`) and extracts content from these sections to compose the bundle.

Create `.frameworks/brand/routes/synthesise-system/` if it does not exist (mirroring the pattern bcf-5-1/5-2/5-3 used for their respective route directories).

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/synthesise-system/SKILL.md`** — the brand framework's multi-file bundle synthesis SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: synthesise-system`
- `description:` — naming what the route does and the trigger phrases. Example: "Transform a populated subject's session artefacts and category syntheses into the multi-file bundle that designers, copywriters, and AI agents consume — index.html + index.md + tokens.json + voice.yaml + rules.json + prompts/ + llms.txt + llms-full.txt at `.context/brand/subjects/{subject-id}/system/`, plus optional theme.json behind target=wp flag. Triggers on 'synthesise system', 'generate brand bundle', 'produce design system', 'run synthesise-system', 'create the system bundle'."
- `argument-hint: <subject-id> [target=wp]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Mirror discovery's synthesise-foundation frontmatter shape; add the optional `[target=wp]` slot to argument-hint.

### Opening Role Statement

One-paragraph framing immediately after the frontmatter:

> You are facilitating a multi-file bundle synthesis for one brand subject — reading the subject's session artefacts and category syntheses, composing the nine-file bundle that designers, copywriters, and AI agents will consume, and writing the bundle under explicit human acceptance with regeneration preservation across runs.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose. Mirror discovery's Philosophy and Lifecycle Role section, varying for the brand bundle:

- The synthesise-system route sits at the terminal of the brand workflow for one round of brand work. Workshop sessions produce session artefacts, category retrospectives read those artefacts and produce category syntheses, and this route reads the three category syntheses (verbal, visual, system) plus the source session artefacts and produces the multi-file bundle that downstream consumers — designers in code, copywriters in workshops, AI agents producing brand-conformant content — will consume as their shared ground truth.
- The output is a portable bundle. The nine files are generic markdown / YAML / JSON / HTML, readable by any downstream consumer without brand-framework-tooling assumptions. The bundle does not embed references to the brand framework infrastructure that produced it; its provenance citations name the session artefacts and category syntheses it draws from, not the framework machinery.
- The synthesis is a TRANSFORM, not original authorship. It reads sources and composes outputs; it does not create new content. Markdown sources remain the source of truth; the bundle is derived. Drift between sources and bundle is corrected by re-running synthesise-system, not by hand-editing the bundle.
- Single-voice facilitation in the main conversation thread; no sub-agent dispatch.
- The prose-over-lists convention from `.frameworks/brand/references/communication-style.md` applies throughout the dialogue and the bundle prose it produces (index.md, prompts/, llms.txt, llms-full.txt).

#### `## Context Loading on Startup`

A numbered list, ordered so the pre-init / insufficient-syntheses refusal checks fire first. The loads:

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. The optional `target` flag from any subsequent positional argument. Parse as `target=wp` → `target = "wp"`; otherwise `target = null`. This flag controls whether `theme.json` is produced in Phase 3. Document any unrecognised target value (`target=foo`) by stopping and asking the user to clarify rather than silently dropping the flag.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init / Insufficient-Syntheses Refusal Branch 1 (foundation absent) and stop without writing.
4. Probe `.context/brand/` for existence. If absent or empty, route immediately to Pre-init / Insufficient-Syntheses Refusal Branch 2 (brand tree absent) and stop without writing.
5. Read each of the three category syntheses at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` for `category` in `verbal`, `visual`, `system`. If fewer than three of the files are present, route immediately to Pre-init / Insufficient-Syntheses Refusal Branch 3 (insufficient syntheses) and stop without writing. The branch names which files are present and which are missing so the user has a concrete recovery target.
6. Read the framework registry at `.context/brand/frameworks/index.yaml` to enumerate the 24 active frameworks (per category — 9 verbal / 9 visual / 6 system). The synthesise-system route uses the registry to validate that the workshop-session corpus is complete enough for synthesis and to enumerate per-framework provenance citations.
7. Glob all workshop session artefacts at `.context/brand/subjects/{subject-id}/sessions/*-v*.md`. For each, parse the framework-id prefix and the highest version number. The synthesis reads the highest-version artefact for each framework as the canonical session input. Note any framework lacking a session artefact — its contributions to the bundle are limited.
8. Read the existing bundle at `.context/brand/subjects/{subject-id}/system/` if the directory is present. Presence signals update mode: Phase 2's proposal shifts from a first-run draft to a per-file diff against the existing bundle (see Element 2 — Regeneration Preservation below). Absence signals first-run mode: Phase 2 produces a full draft proposal.
9. Optionally read `.context/brand/config/preferences.yaml` if present. Honour facilitator preferences for tone, bundle-rendering options, and presentation. Absence is not an error; all preferences have documented defaults.

The pre-init and insufficient-syntheses checks (steps 3, 4, 5) run before Phase 1's user-approval gate so the skill never consumes a gate to deliver a refusal.

**Lazy-context-loading bound.** The route reads three category-synthesis files, one foundation.md (read for cross-section content during bundle composition), the framework registry, the highest-version session artefact per framework where present, and optionally the existing bundle directory. The route does NOT pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md` and does NOT pre-load the question corpus at `.context/brand/questions/{framework-id}/` — those are the per-framework runner's concern. The bound is: three syntheses + one foundation + one registry + up to 24 session artefacts (one per framework that produced one) + optional preferences + optional existing bundle. Per AC11 lazy-context-loading discipline.

#### `## Pre-init / Insufficient-Syntheses Refusal`

Three branches. Each carries a structurally equivalent message preserving three elements: an explanation of what is missing on disk with specific paths named, a concrete recovery path, and an explicit assertion that no artefact was written.

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing. Takes precedence over Branches 2 and 3 (the foundation check fires before the brand-tree check and the syntheses check). Embed the verbatim refusal message:

```
Brand bundle synthesis for subject `{subject-id}` cannot start: the
discovery foundation is missing.

  .context/discovery/subjects/{subject-id}/foundation.md (absent)

The brand framework consumes the discovery foundation as its upstream
input. Run discovery first and produce a foundation before invoking
synthesise-system:

  /discovery discovery {subject-id}
  /discovery synthesise-foundation {subject-id}

Once `.context/discovery/subjects/{subject-id}/foundation.md` exists,
re-invoke /brand synthesise-system {subject-id}.

No artefact was written.
```

**Branch 2 — Brand tree absent.** Fires when `.context/brand/` is missing or empty (and the foundation IS present — Branch 1 takes precedence). Embed the verbatim refusal message:

```
This project has not yet been initialised for brand work. The
.context/brand/ tree does not exist on disk.

Run the brand init route first to scaffold the brand context tree:

  /brand init {subject-id}

Once the tree is in place and at least one subject directory exists
under .context/brand/subjects/, run workshop sessions and category
retrospectives, then re-invoke /brand synthesise-system {subject-id}.

No artefact was written.
```

**Branch 3 — Insufficient category syntheses.** Fires when the brand tree exists, the foundation exists, but fewer than three of the category syntheses (verbal, visual, system) are present at `.context/brand/subjects/{subject-id}/syntheses/`. Embed the refusal message:

```
The brand tree exists but the following category syntheses are
missing for subject {subject-id}:

  {list of missing files: .context/brand/subjects/{subject-id}/syntheses/{category}.md}

The synthesise-system route requires all three category syntheses
(verbal, visual, system) before it can produce the bundle. Run a
category retrospective for each missing category to produce the
synthesis:

  /brand category-retrospective {subject-id} {category}

Once all three syntheses are present, re-invoke /brand synthesise-system {subject-id}.

No artefact was written.
```

The refusal runs before Phase 1's user-approval gate so the skill never consumes a gate to deliver it.

#### `## Phase-Gated Synthesis Flow`

The synthesis runs in three phases. Each phase ends with the explicit "wait for user approval" gate using the canonical praxis gating language: *"Wait for user to explicitly approve moving forward..."*. The gates are load-bearing, not decorative. The Phase 2 → Phase 3 gate in particular is the human-acceptance-before-write discipline's structural anchor — it ensures no bundle is written without the user's explicit acceptance of the proposed content. Do not collapse any gate into an autonomous transition, even when the proposal feels ready or the conversation is flowing in one direction.

##### `### Phase 1 — Load`

Read all three category syntheses in full plus the foundation. For each synthesis, build an in-memory provenance index: which workshop sessions it cited (from its Session citations H2), which lenses landed deepest (from Cross-framework patterns), which tensions remain unresolved (from Tensions held), and which Logic-Treatment tag patterns surfaced.

For each workshop session artefact at the highest version per framework, parse the YAML appendix and extract the `logic-treatment-tags`, `provenance-citations`, `lenses-touched`, and `session-retrospective-notes`. Build per-framework summaries: what principles / assets / rules the framework produced, tagged as logic vs treatment, with rationale.

If the existing bundle is present (update mode), read each bundle file and record the provenance back-citations it carries (the comments / metadata blocks naming which session or synthesis produced each section). The Phase 2 proposal uses these citations to scope its update — which files need updating because their source moved, which can be preserved.

Surface any cross-source tensions to the user as part of the Phase 1 close. Tensions worth surfacing include: Logic-Treatment tag conflicts (the same artefact-name tagged logic in one session and treatment in another), provenance-citation gaps (foundation H2 sections that no session cited), or category-synthesis tensions (an "unresolved tension" from Tensions held that affects bundle composition).

Gate: *"Loaded {N} session artefacts across {M} frameworks, three category syntheses, and the foundation. Ready to draft the bundle proposal, or do you want to review the loaded inputs first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

##### `### Phase 2 — Draft Bundle Proposal`

Produce the bundle draft as a proposal to the user. Follow Element 1 (Bundle Schema) for each file's required shape and Element 3 (Provenance Discipline) for the citation discipline.

**First-run mode** (no existing bundle at `.context/brand/subjects/{subject-id}/system/`): produce a per-file draft of all nine bundle files (plus the optional `theme.json` when `target=wp`). Identify the primary source synthesis and source session artefacts for each bundle file and mark them in line with provenance parentheticals (e.g., "← voice-system-v2.md + ai-voice-v1.md") so the user can see the citation chain while reviewing. Present the bundle file by file, not as a wall of content, to give the user room to react to each piece.

**Update mode** (existing bundle present): present a per-file diff against the existing bundle rather than a full replacement. For each bundle file, state: (a) what the existing file contains, (b) what the current source artefacts / syntheses say, (c) whether the sources have moved since the existing file was written, and (d) the proposed new content if change is warranted. Files whose source artefacts are unchanged and which appear to carry human-edited prose (the `index.md` opening paragraph; per-content-type `prompts/{content-type}.md` headers) are presented as "no change proposed" — see Element 2 for the preservation discipline.

In both modes, the per-content-type `prompts/` files are explicitly integrative: they compose the brand's voice from voice-system + ai-voice sessions, the brand's positioning from messaging-hierarchy + archetype-expression sessions, and the brand's visual sensibility from distilled-principles + sensorial-coherence sessions. Cross-category tensions held in the individual sessions surface in the prompts as productive constraint, not as resolved smoothness.

Gate: *"Ready to proceed to human acceptance and write all nine bundle files, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

##### `### Phase 3 — Human Acceptance and Write`

The user accepts, revises, or rejects per-file content from Phase 2. Work through the bundle file by file. When the user accepts a file, mark it as accepted. When the user edits a file, record the human-edited content. When the user rejects a file and proposes alternative content, record the replacement.

When the proposed regenerated content for a file conflicts with prior human-edited content from an existing bundle — meaning the source artefacts have demonstrably moved AND the user previously edited the file — surface both versions side by side and ask the user to choose, edit, or defer. Do not silently overwrite the human-edited version. Do not heuristically reconcile the two. The pause is the regeneration-preservation discipline's structural anchor (see Element 2).

Once the user has accepted all files (with any edits), write the bundle to `.context/brand/subjects/{subject-id}/system/`. Follow the schema in Element 1 exactly: the nine required files plus the conditional `theme.json` when `target=wp`. Create the `system/prompts/` subdirectory if it does not exist. Validate per Element 1: every required file is present and well-formed; voice.yaml is valid YAML; tokens.json is valid JSON conforming to DTCG v1; rules.json is valid JSON; index.html is well-formed HTML; index.md is valid markdown.

After the bundle write completes, commit per Element 4's commit discipline. The commit step is a required part of Phase 3, not a downstream user task — leaving the bundle uncommitted exposes it to loss and breaks the audit trail for the Provenance section (which cites the syntheses and session artefacts as they stood at the moment the bundle was produced; uncommitted state can drift before the next read). The bundle commit is one commit covering all nine (or ten with `theme.json`) bundle files.

Gate: *"Bundle written and committed: {commit hash}. Bundle is at `.context/brand/subjects/{subject-id}/system/`. Review the files, or continue? Wait for user to explicitly approve moving forward."*

#### `## The Five-Element Contract`

The five elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

##### `### Element 1 — Bundle Schema`

The bundle synthesise-system writes is a multi-file output at `.context/brand/subjects/{subject-id}/system/`. The bundle's purpose is dual: it serves humans (designers reading `index.html`, copywriters reading the per-content-type `prompts/`) and AI agents (consuming `tokens.json`, `voice.yaml`, `rules.json`, `llms.txt`, `llms-full.txt`). Each file has a specific schema; drift is a finding.

**Required bundle files (nine):**

- **`index.html`** — Rendered, visual-rich HTML. Embeds inline colour swatches (background-coloured divs or SVG), type samples (rendered text in each typeface and weight), simple diagrams (mermaid where appropriate, inline SVG otherwise). Sections mirror the markdown mirror but render the visual content. The HTML is standalone — no external script dependencies; CSS inline or in a single embedded `<style>` block. Opens in a browser without setup.
- **`index.md`** — Markdown mirror of `index.html`. Same section structure; same content; embedded media references rather than rendered visuals (e.g., a colour swatch is rendered HTML in `index.html` and a colour hex code with a swatch-link reference in `index.md`). This is the AI-consumable source — the markdown is the canonical form, the HTML is the rendered presentation.
- **`tokens.json`** — DTCG v1 format (W3C Design Tokens Format Module, stable Oct 2025). Three-tier model: primitive tokens (raw values — `{ "value": "#FF0000", "type": "color" }`); semantic tokens (named purposes — `{ "value": "{color.primitive.red.500}", "type": "color" }`); component tokens (per-component aliasing — `{ "value": "{color.semantic.accent}", "type": "color" }`). Lifecycle metadata per token: `$extensions.brand.status: active | deprecated | sunset` and `$extensions.brand.replacedBy` for deprecation chains. The token set is sourced primarily from the System category's `token-architecture` and `colour-system` workshop sessions.
- **`voice.yaml`** — YAML with the schema documented in `spec.md` Data Models / Bundle outputs: `persona` (one-paragraph brand persona statement), `voice-chart` (the merged Podmajersky 5-row chart with concepts / vocabulary / verbosity / grammar / punctuation), `spectra` (NN/G 4-dim spectra with % positions), `tone-by-context` (per-channel tone map), `terminology-bank` (preferred / banned / synonyms / disambiguation), `do-dont-pairs` (minimum 10 on-brand-vs-off-brand pairs as structured entries). The voice is sourced primarily from the Verbal category's `voice-system`, `terminology-bank`, `do-dont-pairs`, and `archetype-expression` workshop sessions.
- **`rules.json`** — JSON with the Zeroheight do/don't/caution structured-data pattern. Top-level shape: `{ "components": [ { "id": "button", "rules": [ { "type": "do" | "dont" | "caution", "statement": "...", "example": "..." }, ... ] }, ... ] }`. One entry per component covered by the `components-and-rules` System session. Sourced primarily from `components-and-rules` and `do-dont-pairs` workshop sessions.
- **`prompts/system-prompt.md`** — Compiled brand voice as a Claude system prompt. Names the brand persona, the voice chart, the must-do and must-not-do constraints, and the terminology bank. Used as the system prompt for AI agents producing brand-conformant content.
- **`prompts/{content-type}.md`** — One file per content type. Required content types: `hero-headline`, `button`, `error-message`, `onboarding`, `social-post`, `blog-opener`. Each file carries: a brand-voice context paragraph, the must-do / must-not-do constraints for this content type, three to five example outputs (on-brand), three to five anti-examples (off-brand with what to avoid), and the system prompt that primes a Claude generation call to produce this content type on-brand.
- **`llms.txt`** — AI crawler index. The emerging llms.txt convention: a short markdown file (target under 5,000 tokens) that orients an AI crawler to the brand bundle's structure. Names the bundle's purpose, the files available (with one-line descriptions and paths), and the recommended consumption order for an AI agent. Mirrors the convention at https://llmstxt.org/ (not pre-fetched — referenced as the convention).
- **`llms-full.txt`** — Complete implementation context. The full bundle prose concatenated into one file an AI agent can read end-to-end: the brand foundation, the three category syntheses, the per-framework session-prose summaries, the voice chart, the rules, the prompts. Verbose but complete; the "give the agent everything" file.

**Optional bundle file (one, conditional on `target=wp`):**

- **`theme.json`** — WordPress block-theme alignment file. Maps brand tokens to the WordPress `theme.json` schema's `settings.color.palette`, `settings.typography.fontFamilies`, `settings.typography.fontSizes`, and `styles.color.*`. Only produced when the route is invoked with `target=wp` as a third argument. When the flag is absent, this file is not produced and its absence is not a finding.

**Schema parity with spec.md Data Models.** The Bundle outputs section in `spec.md` Data Models is the canonical schema source for `voice.yaml`, `rules.json`, and `tokens.json`. Any divergence between this route's Element 1 schema enumeration and `spec.md`'s Data Models / Bundle outputs section is a finding; resolve by aligning Element 1 with `spec.md` (live files win; spec drift is a separate concern flagged in your handoff).

##### `### Element 2 — Regeneration Preservation`

When a bundle already exists for the subject at `.context/brand/subjects/{subject-id}/system/`, the synthesis shifts to update mode and the following three rules govern how the proposal is constructed and executed.

First, propose changes-only against the existing bundle rather than full replacement. The Phase 2 proposal is a per-file diff: for each bundle file, compare the existing file against the current content of its source artefacts and syntheses, determine whether the sources have moved, and propose a revision only if they have. Files whose sources are unchanged are not re-proposed.

Second, preserve any bundle file content the user has edited unless the source artefacts have demonstrably moved. "Demonstrably moved" means the source artefact files have changed since the bundle's last write — not just their modification time. The Phase 1 load reads each source artefact and the existing bundle. The Phase 2 proposal compares source content against the file's prior provenance citation. If the source is unchanged but the bundle file carries content that differs from the source (indicating human editing), the file stays as the user edited it.

Third, pause for explicit human adjudication on conflict. When the proposed regenerated content for a file conflicts with prior human-edited content — the source has moved AND the user previously edited the file — the skill surfaces both versions side by side and asks the user to choose, edit, or defer. The skill does not silently overwrite. The skill does not heuristically reconcile. This pause is the anchor of the regeneration-preservation discipline.

The first-run case (no existing bundle) is simpler: Phase 2 produces a full draft proposal across all nine files, Phase 3 captures the user's acceptance / edits / rejection per file, and the bundle is written. The three rules above reduce to first-run trivialities when no prior bundle exists.

This discipline mirrors discovery's synthesise-foundation Element 2 verbatim at the structural level, scaled from one file to nine files.

##### `### Element 3 — Provenance Discipline`

Every bundle file carries provenance back-citations to the session artefacts, category syntheses, and foundation sections it draws from. The citations are explicit, not implied.

For markdown / YAML / JSON files (`index.md`, `voice.yaml`, `tokens.json`, `rules.json`, `prompts/*.md`, `llms.txt`, `llms-full.txt`), provenance citations appear in a comment block or metadata field at the top of the file. The convention:

```
<!-- Provenance:
  - .context/brand/subjects/{subject-id}/sessions/voice-system-v2.md (primary source)
  - .context/brand/subjects/{subject-id}/sessions/ai-voice-v1.md (secondary source)
  - .context/brand/subjects/{subject-id}/syntheses/verbal.md (category-level synthesis)
  - .context/discovery/subjects/{subject-id}/foundation.md (foundation grounding)
-->
```

(For YAML/JSON files, use `#` or `$schema.metadata.provenance` field appropriately.) For HTML files (`index.html`), use HTML comments. For the optional `theme.json`, use a `$schema.metadata.provenance` field.

Citations are walkable: bundle file → session artefact → workshop session's questions-deployed array → original question text. A downstream AI agent reading `voice.yaml` and wanting to know why the persona is what it is can follow the citation chain from `voice.yaml` to the `voice-system-v2.md` session, read the session's prose, and see the framework definition + question corpus the session ran against.

Free-floating bundle content without provenance citations is a finding. Every substantive bundle entry (a token in `tokens.json`, a do-dont pair in `voice.yaml`, a component rule in `rules.json`) should be traceable to its source session. Where a bundle entry integrates across two or more sessions (the per-content-type prompts are the primary case), the comment block names all contributing sessions.

The bundle's provenance discipline is the substrate the `foundation-impact` route reads to scope its per-artefact analysis (foundation-impact compares current foundation against each session's `provenance-citations` array). The bundle's own back-citations supplement this chain — they answer "which bundle files would this foundation change affect?" by tracing forward from session artefacts to bundle files.

##### `### Element 4 — Commit Discipline`

Every bundle write is committed before the Phase 3 close gate fires. The commit step is a required part of Phase 3, not a downstream user task — leaving the bundle uncommitted exposes it to loss and decouples the bundle from the syntheses-and-sessions-as-they-stood that the Provenance citations name. The route's write-scope is the bundle subdirectory (`.context/brand/subjects/{subject-id}/system/`); the commit scope matches.

The commit step:

1. **Stages only the bundle subdirectory** — `git add .context/brand/subjects/{subject-id}/system/`. Do not use `git add .` or `git add -A`; the bundle subdirectory is the only path this route writes and the commit should reflect that.
2. **Composes a commit message** of the shape `synthesise-system bundle for {subject-id}` as the subject line on first-run, or `synthesise-system bundle update for {subject-id}` on regeneration. The body summarises which bundle files were produced (with one-line file descriptions), which were preserved verbatim if this is an update (per Element 2), which the user edited rather than accepted as proposed, and any regeneration-preservation conflicts the user resolved. For the optional `theme.json`, note its presence (or absence) and the `target=wp` flag's role in the decision.
3. **Runs `git commit`** with the composed message via heredoc. Include the standard `Co-Authored-By` trailer per the project's commit conventions.
4. **Captures the commit hash** and surfaces it to the user in the Phase 3 close gate.

The structural validations from Phase 3 (all nine required bundle files present and well-formed; voice.yaml valid YAML; tokens.json valid JSON conforming to DTCG v1; rules.json valid JSON; index.html well-formed; provenance citations present on every file) run *before* the commit step. A commit of a broken bundle is harder to recover from than no commit at all; the validation gate prevents broken state from being preserved as a commit. If validation fails, hold the gate open per the existing Phase 3 discipline; do not commit.

On regeneration (the bundle already existed and the route updated it), the commit subject line uses "update" and the body's regeneration-preservation summary becomes load-bearing — it is the audit trail for which prior human-edited bundle prose was preserved and which was changed against the user's explicit approval at the conflict-resolution step.

##### `### Element 5 — Transform-Not-Author`

Synthesise-system is a TRANSFORM. It reads source artefacts (session artefacts, category syntheses, foundation) and composes outputs (the nine bundle files). It does not create new content.

Specifically, the route does NOT:

- Invent design tokens that the workshop sessions did not produce. If `token-architecture` and `colour-system` sessions did not produce a token, the bundle's `tokens.json` does not include it; the absence is a signal that the workshop is incomplete, not a gap for synthesise-system to fill.
- Author voice constraints, do-dont pairs, or terminology entries that the workshop sessions did not produce. The `voice.yaml` content is composed verbatim from `voice-system`, `terminology-bank`, and `do-dont-pairs` sessions.
- Invent component rules or do-dont examples that the workshop sessions did not produce. The `rules.json` content is composed verbatim from `components-and-rules` and `do-dont-pairs` sessions.
- Write per-content-type prompt examples that the workshop sessions did not produce. The prompt example outputs are composed verbatim from session prose where the workshop produced them; where the workshop did not produce examples, the prompt file names the gap and points the user at running the relevant workshop session.

The transform composes, paraphrases, and re-renders source content into the target bundle format. It does not author original brand content. The discipline matters because: (1) it keeps the bundle idempotent under regeneration — re-running synthesise-system after fixing a typo in a source session produces a bundle that reflects the typo fix without re-authoring; (2) it preserves the audit trail — every bundle entry is traceable to a workshop session that produced it under human acceptance; (3) it makes the regeneration-preservation discipline (Element 2) coherent — if the route were free to invent content, the "did the source move?" check would be ill-defined.

When the user requests content the workshop sessions did not produce, the route names the gap and offers a recovery: "I don't see a `voice-system` session for this subject. The `voice.yaml` will be partial without it. Should I produce a partial bundle and note the gap in `llms.txt`, or pause here and recommend running `/brand brand-framework {subject-id} voice-system` first?"

Drift between the bundle and its sources is corrected by re-running synthesise-system after updating the sources, not by hand-editing the bundle. Hand-editing a bundle file is captured by Element 2's regeneration-preservation discipline at the next synthesise-system run — but the hand-edit itself does not constitute authoring by the route.

#### `## Boundaries`

Runs in the main conversation thread. Does not spawn sub-agents. Single-voice facilitation across all three phases.

The three phase gates are required. Collapsing the Phase 2 → Phase 3 gate in particular would break the human-acceptance-before-write discipline — the bundle must never be written without the user's explicit acceptance of the proposed content. The Phase 1 → Phase 2 gate and the Phase 3 closing gate scaffold close-and-resume across long-arc synthesis sessions where the user may need to step away mid-dialogue; they are required for that reason.

Scope is one subject per invocation. The route reads the three category syntheses + session artefacts + foundation for one subject and writes one bundle for that subject. Cross-subject synthesis is out of scope for every route in v1.

Writes under one subdirectory only: `.context/brand/subjects/{subject-id}/system/`. The bundle subdirectory contains the nine required files plus the conditional `theme.json` and the `prompts/` subdirectory. Every other file in `.context/brand/` is read-only from the synthesis's perspective. The three category syntheses are immutable inputs; the synthesis does not propose changes to them, does not annotate them, and does not write back to them. The session artefacts are read-only. The framework registry is read-only. The question corpus is read-only. `.context/brand/config/preferences.yaml` is read-only.

The route commits its own write per Element 4's commit discipline. One synthesise-system run = N bundle files = one commit. Staging is scoped to the bundle subdirectory only — never `git add .` or `-A`. The commit step is part of the route's responsibility, not a downstream user task.

The route does not pre-load all 24 framework definition files at `.context/brand/frameworks/{framework-id}.md` and does not pre-load the question corpus at `.context/brand/questions/{framework-id}/`. Per AC11 lazy-context-loading discipline.

Does not run init. Does not invoke any other skill (except `git add` / `git commit` for Element 4's commit step, which is the route's own version-control discipline, not an invocation of another skill). Does not spawn sub-agents. Does not write to `.frameworks/` or `.claude/`.

Communication style follows the prose-over-lists convention at `.frameworks/brand/references/communication-style.md`.

#### `## What This Route Does NOT Do`

Does not modify session artefacts, category syntheses, the foundation, the question corpus, the framework registry, or any other brand or discovery file except the bundle subdirectory it writes. The session artefacts and category syntheses are the input authority; the bundle is the downstream consumer. Changes to session artefacts belong to `brand-framework`; changes to category syntheses belong to `category-retrospective`; changes to the question corpus belong to `review-questions`; changes to the foundation belong to `synthesise-foundation` in the discovery framework.

Does not synthesise across subjects. One invocation produces the bundle for one subject. Cross-subject bundle composition is out of scope in v1.

Does not auto-propagate bundle changes back into source artefacts. The source artefacts are the input authority; the bundle is downstream. If the user's editing of a bundle file reveals a gap or error in a source session, that is a signal to run `/brand brand-framework {subject-id} {framework-id}` (deepen the framework via fresh v{n+1}) or `/brand category-retrospective {subject-id} {category}` separately — the synthesise-system route does not write back to source artefacts.

Does not invent content the source artefacts did not produce. Per Element 5 (Transform-Not-Author). When the workshop is incomplete, the bundle names the gap and points the user at the recovery route.

Does not pre-load all 24 framework definition files or the full question corpus. Lazy-context-loading discipline (AC11). The route reads the three category syntheses, the foundation, the framework registry, and the highest-version session artefacts where present.

Does not run validation commands, tests, or project tooling. No build commands, no linters, no project validation pipelines. The route is a conversational facilitator and a multi-file writer of bundle state, not an executor of project-level tooling. The `git add` / `git commit` invocations in Phase 3's commit step are not "project tooling" — they are the route's own version-control-of-its-own-writes discipline (Element 4).

Does not skip the commit step. Phase 3 closes only after the bundle has been committed per Element 4. A bundle that was written but not committed is not a closed bundle — it is unfinished work hanging in the working tree, with the Provenance citations broken because the bundle is no longer locked to the sources-as-they-stood. The user can review and amend the commit after Phase 3 closes if they want a different message; the route's job is to ensure the work is durably captured before close.

Does not embed brand-framework-tooling assumptions in the bundle files. The bundle must be readable as generic markdown / YAML / JSON / HTML by downstream consumers (designers, copywriters, AI agents) that do not depend on the brand framework's own infrastructure. The provenance citations in the bundle name session-artefact and synthesis files by path; they do not name brand-framework internals, route names, or question corpus machinery. A reader who has never seen the brand framework should be able to read `index.md`, `voice.yaml`, and `tokens.json` and understand the brand without needing any brand-framework context.

Does not produce `theme.json` unless the user explicitly passes `target=wp`. The WordPress alignment is a deliberate opt-in, not a default; the bundle is portable across consumption surfaces and tying it to a single platform's schema by default would reduce portability.

Does not act on `target=` values other than `wp` (e.g., `target=react-native`, `target=ios`). Unrecognised target values trigger a pause-and-clarify response rather than silent ignore — if the user wants a non-wp target, that is a v2 extension and the user should know the route does not handle it yet.

## Step 5 — Cross-Source Schema Parity Discipline

The Bundle Schema (Element 1) carries identifiers and shapes that also appear elsewhere. Apply the `cross-source-schema-parity` lesson at authoring time, not at audit time.

Before finalising Element 1:

1. Read `spec.md` Data Models / Bundle outputs section (the canonical schema source). Note every key name and field name for `voice.yaml`, `rules.json`, `tokens.json`, and the file list.
2. Read `spec.md` Data Models / Session artefact section. Note the YAML appendix's six keys and nested subfield shapes. The bundle's provenance citations consume this schema — drift means broken consumption.
3. Read the shipped `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the runner's session-artefact schema). Note its keys and shapes; verify byte-for-byte parity with `spec.md`.
4. Read the shipped `.frameworks/brand/routes/category-retrospective/SKILL.md` Element 3 (the retrospective's category-synthesis schema). Note its five H2 section names; the bundle reads these sections to compose `voice.yaml` (Tensions held → terminology disambiguation; Cross-framework patterns → voice spectra), `rules.json` (Cross-framework patterns → component rules; Weight-promotion candidates → token deprecation candidates), and so on.
5. Verify the bundle's voice.yaml, rules.json, and tokens.json schemas in Element 1 match `spec.md` Data Models byte-for-byte. Any divergence is a finding — resolve at authoring time by aligning Element 1 with `spec.md`.

When the route prose names DTCG v1, the Zeroheight do/don't/caution pattern, or the llms.txt convention, the naming must be explicit (the external standards are named verbatim) so the schema-parity contract is auditable.

After authoring Element 1, run a quick `rg -F` pass against the deliverable for each load-bearing identifier: `persona`, `voice-chart`, `spectra`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`, `DTCG v1`, `Zeroheight`, `llms.txt`. Each must appear at least once — a generator-side self-check that pre-empts an evaluator iterate round.

## Step 6 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally (boilerplate is a finding). At minimum, include:

- **Phase gates**: cite the line number and verbatim sentence of each of the three phase gates. The evaluator will grep for "Wait for user to explicitly approve moving forward" and expects at least one hit per phase.
- **Frontmatter**: cite the line numbers for `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. Confirm `argument-hint` includes the `[target=wp]` optional slot.
- **Philosophy section**: cite the heading line and confirm the four required framings (transform-not-author; portable bundle; multi-consumer audiences — designers, copywriters, AI agents; single-voice no-subagent).
- **Context Loading**: cite the section heading line and enumerate the 9 numbered loads. Confirm the foundation-check appears at step 3 (before brand-tree check at step 4 and syntheses check at step 5). Confirm the `target=wp` flag parsing appears at step 2.
- **Three-branch refusal**: cite each branch heading; confirm each carries the three required elements (path absence explanation + recovery path + no-write assertion); confirm Branch 1 (foundation) takes precedence over Branches 2 and 3.
- **Five-Element Contract**: cite each H3 heading; for Element 1 enumerate the nine required bundle files + the optional theme.json + the schema-parity-with-spec assertion; for Element 2 cite the three regeneration-preservation rules; for Element 3 cite the citation format and the walkability claim; for Element 4 enumerate the four commit-step actions; for Element 5 cite the four "does NOT" bullets that operationalise transform-not-author.
- **Cross-source schema parity**: confirm voice.yaml schema in Element 1 matches `spec.md` Data Models byte-for-byte; confirm rules.json schema matches the Zeroheight pattern named in `spec.md`; confirm tokens.json names DTCG v1 explicitly; confirm the session-artefact YAML appendix schema (referenced for provenance citations) matches `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3.
- **Boundaries**: cite each required statement (write-scope-is-bundle-only, lazy-context-loading-AC11, one-subject-per-invocation, transform-not-author cross-reference to Element 5).
- **What-Route-NOT-Do**: enumerate each required negative-scope statement (does-not-modify-sources, does-not-synthesise-across-subjects, does-not-auto-propagate, does-not-invent-content, does-not-pre-load, does-not-skip-commit, does-not-embed-brand-tooling-assumptions, does-not-produce-theme.json-without-target=wp).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md` — the standard four-section structure (what was implemented, files changed, deviations, lessons applied) plus the Acceptance Reasoning section.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (repeated reads of synthesise-foundation as canonical reference; heredoc workarounds for the Write tool when authoring large SKILL prose; cross-source schema-parity verification overhead) and any pattern-source reading overhead that future bundle-synthesis-route authors could avoid.

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents. You author SKILL.md content in the main conversation thread.
