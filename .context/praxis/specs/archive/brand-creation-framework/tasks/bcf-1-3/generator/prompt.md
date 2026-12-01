# Generator Prompt — bcf-1-3: Author init route SKILL

You are a generator authoring the `init` route SKILL for the brand framework. This is praxis-style framework infrastructure with substantial inline scaffold content — the deliverable is one new file at `.frameworks/brand/routes/init/SKILL.md` (plus creation of the parent directory if needed). After Phase 1 closes (with bcf-1-1, bcf-1-2, and this task all passing), `/brand init {subject-id}` is dispatchable through the `/brand` dispatch SKILL bcf-1-1 authored, and the init route scaffolds a fresh `.context/brand/` tree by writing eight inline files and running three recursive copies.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `init` description; Cross-cutting framework requirements (pre-init refusal); Data Models (Session artefact schema); Acceptance Criteria (AC3, AC9).
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 1 / bcf-1-3 section, including the Gotchas paragraph naming the foundation-check-first ordering.
- `.frameworks/discovery/routes/init/SKILL.md` — canonical reference for the 5-step init shape.
- `.frameworks/discovery/templates/categories/identity.md` — a discovery category template, to confirm the per-category shape bcf-1-2 mirrored.
- `.context/discovery/subjects/wp-component-editor/foundation.md` — the live foundation file the brand init's pre-init refusal checks for; reference for the expected file path.
- The predecessor handoffs at `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-1/handoffs/generator-result-*.md` (highest-numbered iteration) and `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-2/handoffs/generator-result-*.md` (highest-numbered iteration). Confirm the brand framework tree (bcf-1-1) and the category templates (bcf-1-2) landed at the planned paths. If either predecessor handoff records a deviation that changes a path, the predecessor's actual output wins; reflect the divergence in the init SKILL prose.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas.

Read the discovery init SKILL in full — its 5-step shape is the canonical reference. The brand init SKILL adds a foundation-refusal check as Step 1 (a brand-framework-specific extension), shifting discovery's idempotence check to Step 2 and renumbering the remaining steps accordingly.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/
ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md
```

If `.frameworks/brand/routes/` does not exist, bcf-1-1's tree creation must have failed or deviated. Read bcf-1-1's handoff and reconcile. If the three category templates do not exist, bcf-1-2's authoring must have failed or deviated. Read bcf-1-2's handoff and reconcile.

Create `.frameworks/brand/routes/init/` if it does not exist (mirroring the pattern bcf-1-1 used for the templates subdirectories).

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/init/SKILL.md`** — the brand init route SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

Between `---` delimiters at the top:

- `name: init`
- `description:` — naming what the route does, the discovery foundation as a prerequisite, and the two moments it serves (adoption and iteration). Example: "Scaffold a fresh `.context/brand/` directory for a project adopting the brand framework after running discovery to a foundation, or regenerate it during framework iteration. Refuses if `.context/discovery/subjects/{subject-id}/foundation.md` is absent."

Mirror discovery's init SKILL frontmatter shape (`name`, `description`); do not add or remove fields.

### Opening `## Lifecycle Role`

After the frontmatter, one or two paragraphs framing the route's two moments. Adoption: a project picks up the brand framework after discovery produces a foundation and needs an empty-but-correct context tree (registry, template placeholders, the 24-framework registry, the seeded question corpus, the three category templates) so the workshop skills (`brand` and `brand-framework`) have somewhere to read from and write to. Iteration: during active framework development, the user may wipe `.context/brand/` to test a clean regeneration and need to recreate the skeleton quickly. In both cases, `init` produces the same documented seed set — a minimal scaffold populated with the Phase 2–4 seed corpus and framework definitions (copied in via the three recursive copies, even though the source directories are empty at Phase 1 close and only become meaningful once Phase 2 through Phase 4 land).

`init` does not populate the scaffold with subject-specific content. Subjects are created per-session by the workshop skills, not by `init`.

### Body H2 Sections (in order)

#### `## Step 1 — Foundation Pre-init Refusal`

Before any other action, check whether `.context/discovery/subjects/{subject-id}/foundation.md` exists. This is the upstream prerequisite — the brand framework consumes the discovery foundation as its input. The check runs BEFORE the idempotence check because an uninitialised brand tree without a foundation should get the most actionable error (run discovery first), not the idempotence message.

The check command:

```
List the contents of .context/discovery/subjects/{subject-id}/ (if the directory exists) and confirm foundation.md is present.
```

Decision logic:

- If `.context/discovery/subjects/{subject-id}/foundation.md` exists and is non-empty: proceed to Step 2.
- If the file does not exist (the subject directory may or may not exist): refuse. Do not write or modify any file. Output a structured refusal message naming the expected file path and the recovery path.

Refusal message (the SKILL prose embeds the template verbatim):

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The brand
framework consumes the discovery foundation as its input; without it,
brand init has nothing to anchor against.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery init           # if .context/discovery/ does not exist
     /discovery                # to run a workshop session
     /discovery synthesise-foundation {subject-id}
                               # to produce foundation.md

2. Once foundation.md is in place, re-run /brand init {subject-id}.

No files were written or modified.
```

#### `## Step 2 — Pre-Flight Idempotence Check`

Mirror discovery's Step 1. Check `.context/brand/`:

- If `.context/brand/` does not exist, or exists but is empty: proceed to Step 3.
- If `.context/brand/` exists and contains one or more entries: refuse. Do not write or modify any file. Output a structured refusal message naming the directory contents and two safe paths (delete and re-init via `rm -rf .context/brand`; or hand-write specific missing files using this SKILL as the reference).

Mirror discovery's refusal-message shape — substitute the brand-specific directory name and the brand-init SKILL path in the second safe-path block.

#### `## Step 3 — Create Directories`

Create the seven `.context/brand/` directories. If a directory already exists (because a parent was scaffolded), that is fine — proceed.

1. `.context/brand/`
2. `.context/brand/categories/`
3. `.context/brand/config/`
4. `.context/brand/frameworks/`
5. `.context/brand/questions/`
6. `.context/brand/subjects/`
7. `.context/brand/templates/`

Note that `subjects/` is empty at scaffold time (subjects are created per-session by the workshop skills). The `questions/` and `frameworks/` directories are populated by the recursive copies in Step 4 (or remain empty at Phase 1 close if the source `.frameworks/brand/templates/questions/` and `.frameworks/brand/templates/frameworks/` are empty, which they are until Phases 2 through 4 author them).

#### `## Step 4 — Write Scaffold Files and Copy Seed Content`

Two parts. First, write the eight inline scaffold files with the exact content shown beneath each heading. Second, run three recursive copy operations.

The eight inline files. Each appears under its own H3 heading naming the destination path, followed by a code-fenced block carrying the literal file content the init route writes. Embed the content verbatim — the executing init runtime writes the content as-is.

##### File 1 of 8 — `.context/brand/frameworks/index.yaml`

The framework registry. Enumerates all 24 brand frameworks across the three closed categories (verbal × 9, visual × 9, system × 6). Coverage maps per framework live in the individual detail files (copied in by the recursive-copy step below), not in this registry.

The registry has:

- A header comment block explaining the registry's role, the `status` field values (`active` / `deprecated`), and the file-pointer convention (each entry names the framework's definition markdown file under `.context/brand/frameworks/{file}`).
- `total_frameworks: 24`.
- A `categories` array with three entries (verbal, visual, system) each with a one-line description comment naming the rough framework set.
- A `frameworks:` array with 24 entries. Each entry: `id`, `category`, `status: active`, `weight: 3` (a sensible default; the project's question-corpus retrospective will promote weights based on usage signal later), `summary` (one-line summary mirroring the spec's Requirements description), `file: {id}.md`.

The 24 entries in the spec's order:

- Verbal (9): `brand-architecture`, `naming`, `aaker-dimensions`, `archetype-expression`, `voice-system`, `terminology-bank`, `do-dont-pairs`, `messaging-hierarchy`, `ai-voice`.
- Visual (9): `semiotic-positioning`, `aaker-visual-bridge`, `visual-spectra`, `reference-gathering`, `pattern-surfacing`, `distilled-principles`, `fixed-vs-variable-decomposition`, `sensorial-coherence`, `inclusive-inputs`.
- System (6): `token-architecture`, `colour-system`, `typography-system`, `spacing-shape-motion`, `imagery-iconography`, `components-and-rules`.

##### File 2 of 8 — `.context/brand/templates/session.md`

The workshop session artefact template — prose narrative + structured YAML appendix. This file mirrors discovery's session template extended with brand-specific additions (Logic-vs-Treatment tags and provenance citations).

The session-artefact prose section names: H1 title `# Session: {framework-id} — {subject-id} — v{n}`; an opening paragraph framing the session artefact as a durable record (prose reasoning trail plus structured appendix; the prose is for future human readers, the appendix is for retrospective extraction); a `## Narrative` section instructing the user/runtime to write the session's reasoning trail as prose; a `## Coverage` section noting lenses touched; a `## Logic-vs-Treatment` section instructing the user/runtime to tag each principle/asset/rule with `logic` (invariant, AI-enforceable hard constraint) or `treatment` (variable, AI-enforceable soft preference), with rationale; a separator (`---`); and a YAML appendix.

The YAML appendix schema MUST match the spec's Data Models / Session artefact section byte-for-byte. The keys, in order:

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

After the appendix, embed a one-line pin sentence: "This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding." This is the cross-source schema parity anchor — the brand-framework runner (bcf-5-2) reads this template and the spec; both must say the same thing.

The outer fence on this scaffold block uses four backticks so the inner triple-backtick YAML block nests cleanly (discovery's File 2 uses the same pattern).

##### File 3 of 8 — `.context/brand/templates/category-synthesis.md`

The category-synthesis template — prose-primary markdown that `category-retrospective` writes when aggregating across a category's sessions. Section shape: H1 title `# Synthesis: {category} — {subject-id}`; opening paragraph framing the synthesis as a cross-session pattern capture; `## Tensions held` (prose); `## Cross-framework patterns` (prose); `## Weight-promotion candidates` (prose or list); `## Emerging questions` (prose or list); `## Session citations` (list of `{framework-id}-v{n}.md` filenames).

##### File 4 of 8 — `.context/brand/templates/brand-system.md`

The final synthesis bundle markdown shape — `synthesise-system` writes this. Section shape: H1 title `# Brand System: {subject-id}`; `## At a glance` (one-paragraph overview); `## Verbal identity` (compiled from verbal session artefacts); `## Visual logic` (compiled from visual session artefacts); `## Design system` (compiled from system session artefacts); `## Next steps` (open questions and recommended follow-ups); `## Provenance` (citations naming session artefacts and foundation sections that the bundle draws from).

##### File 5 of 8 — `.context/brand/templates/questions-index.yaml`

The per-framework question-index schema. Top-level keys: `framework_id`, `framework_category`, `coverage_lenses` (array of lens ids), `questions:` (array of `{id, weight, lens, status: active|retired, summary, file: {id}.md}`).

##### File 6 of 8 — `.context/brand/templates/question-detail.md`

The per-question detail schema. H1 question text; `## Purpose` (why this question exists in the framework); `## Expectation` (what kind of answer the facilitator is listening for); `## Deployment hints` (when in the session this question opens depth, and what follow-ups it suggests); `## History` (citation of the primary source — author + work — and a brief note on how the question came into the corpus).

##### File 7 of 8 — `.context/brand/templates/framework-detail.md`

The per-framework definition schema. H1 framework name; `## Purpose` (paragraph naming what the framework does, when it surfaces depth, what evidence supports it); `## Coverage map` (lens entries with one-line descriptions); `## Facilitator notes` (paragraph of tactical guidance, where this framework recruits sibling frameworks); `## Primary sources` (citations).

##### File 8 of 8 — `.context/brand/config/preferences.yaml`

The preferences stub. Top-level keys with sensible defaults or `null`:

```yaml
facilitator-tone: warm-direct      # warm-direct | clinical | playful
question-weight-bump-increment: 1  # how much category-retrospective bumps weights
prompt-for-session-notes-at-close: true
logic-treatment-prompt-style: at-close   # at-close | in-composition
```

The pattern mirrors discovery's File 8 — sensible defaults the user can edit, key names hyphenated for prose readability.

The three recursive copy operations. After the eight inline files, document three `cp -r` operations and the conditions under which they do meaningful work:

```
cp -r .frameworks/brand/templates/categories/* .context/brand/categories/
cp -r .frameworks/brand/templates/frameworks/* .context/brand/frameworks/
cp -r .frameworks/brand/templates/questions/* .context/brand/questions/
```

The first copy is meaningful at Phase 1 close (bcf-1-2 populated `.frameworks/brand/templates/categories/` with three files). The second and third copies are documented but their source directories are empty until Phases 2 through 4 author the framework definitions and question corpora; an empty source means an empty destination, which is the correct intermediate state. After Phases 2–4 land, re-running `init` would copy the populated sources in. Embed a one-line note in the SKILL prose explaining this intermediate-state expectation so a user invoking init at Phase 1 close is not surprised by the empty `frameworks/` and `questions/` destinations.

#### `## Step 5 — Verification and Success Report`

After Step 4 completes, the init runtime verifies the scaffold landed correctly. Embed a verification table in the SKILL prose:

| Check | Expected |
|---|---|
| Directory presence | All seven `.context/brand/` directories exist. |
| File 1 — `frameworks/index.yaml` | Present, parses as valid YAML, `total_frameworks: 24`, 24 entries in `frameworks:`. |
| Files 2–7 — six templates under `templates/` | All six present and non-empty. |
| File 8 — `config/preferences.yaml` | Present, parses as valid YAML, four top-level keys present. |
| Categories copy | `.context/brand/categories/` contains `verbal.md`, `visual.md`, `system.md` (one per brand category). |
| Frameworks copy | `.context/brand/frameworks/` may be empty or contain framework definition files (depending on whether Phases 2–4 have run yet); no error if empty at Phase 1 close. |
| Questions copy | `.context/brand/questions/` may be empty or contain framework-id subdirectories (depending on whether Phases 2–4 have run yet); no error if empty at Phase 1 close. |

On any structural failure, refuse to declare success: name the failed check, the actual state, and the recovery path (re-run init from a clean tree). On all checks passing, output the success summary report — a brief paragraph naming what was created, the framework count, the category count, and a pointer at the next step (run `/brand <subject-id>` to enter the workshop, or the orchestrator to get suggested-next guidance).

## Step 5 — Apply the Prescribed Lessons

The task's `lessons` array prescribes two lessons:

- **`conversational-vs-autonomous`** (weight 4, platform)
- **`cross-source-schema-parity`** (weight 5, process)

Apply each by embedding the discipline into the deliverable structure (do not quote lesson text):

### `conversational-vs-autonomous`

The init route is **mechanical** — it scaffolds files; it does not dialogue with the user. Apply the lesson by making the SKILL prose read as deterministic scaffolding instructions: numbered steps, file-by-file inline content, verification table. No "ask the user", no "if the user wants X", no "depending on user choice" branches. The only user-facing surfaces are the foundation refusal (Step 1), the idempotence refusal (Step 2), and the success report (Step 5) — each is a printed message, not a dialogue prompt. The init route's runtime takes the `{subject-id}` positional argument and either scaffolds or refuses; there is no Q&A in between.

### `cross-source-schema-parity`

The inline session template (File 2 of 8) documents the YAML appendix schema that Phase 5's brand-framework runner (bcf-5-2, authored later) will write. The schema MUST mirror the spec's Data Models / Session artefact section byte-for-byte — same keys, same key names (hyphen-vs-underscore matters), same value types, same ordering.

Apply the discipline by:

1. Reading the spec's Data Models / Session artefact section before writing File 2.
2. Authoring File 2's YAML appendix block with the spec's keys in the spec's order, verbatim.
3. Embedding the one-line pin sentence after the appendix block: "This schema mirrors the spec's Data Models / Session artefact section; any drift is a finding."
4. Pre-publish, running `rg -F` against the spec's section for each key name (`questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`, plus the nested subfields `artefact-name`, `tag`, `rationale`, `foundation-section`, `predecessor`, `continuation-point`) and confirming each appears in both the spec and your inline template.

The same discipline applies to the other inline templates that overlap with documented shapes — File 7 (framework-detail.md) overlaps with the spec's Data Models / Framework definition section; File 5 (questions-index.yaml) overlaps with the spec's Data Models / Question corpus section. Mirror each section byte-for-byte and embed a pin sentence where the overlap is non-trivial.

In your handoff's "Lessons applied" section (the `lessons_applied:` field in the generator-result handoff schema at `.context/praxis/templates/handoff/generator-result.md`), enumerate each lesson by id verbatim (`conversational-vs-autonomous`, `cross-source-schema-parity`) and cite the specific sections of the SKILL where the discipline is embedded. Per the enumeration discipline in the handoff template, do NOT open the section with "No lessons were prescribed" — the `lessons` array is non-empty, so the section must enumerate both ids explicitly.

## Step 6 — Style and Self-Containment

- Honour the prose-over-lists convention from `.frameworks/brand/references/communication-style.md` (which is itself the discovery byte-identical copy). The opening Lifecycle Role section, the per-step framing prose, and the verification-table narrative are flowing sentences. The numbered directory list, the eight inline-file content blocks, the three copy commands, and the verification table itself are genuinely enumerable surfaces and are acceptable as lists / code blocks / tables.
- The SKILL is self-contained: the init runtime reads no external SKILL files at execution time; the eight inline files plus three copies are everything the scaffold needs.
- After writing, re-read the SKILL and confirm Step 1 (foundation refusal) runs before Step 2 (idempotence check). The ordering is load-bearing per the project plan Gotchas.

## Step 7 — Verify Before Handing Off

Before writing your handoff, run the following structural greps against your deliverable and confirm the expected counts.

1. File presence and length:
   ```
   ls .frameworks/brand/routes/init/SKILL.md
   wc -l .frameworks/brand/routes/init/SKILL.md
   ```
   Expect a substantial file (roughly 400 to 700 lines, comparable to discovery's init SKILL at ~670 lines).

2. Frontmatter and Lifecycle Role:
   ```
   rg -n '^name:|^description:' .frameworks/brand/routes/init/SKILL.md
   rg -n '^## Lifecycle Role' .frameworks/brand/routes/init/SKILL.md
   ```
   `name:` and `description:` must each appear once in the frontmatter; `## Lifecycle Role` appears once.

3. Five-step H2 spine:
   ```
   rg -n '^## Step ' .frameworks/brand/routes/init/SKILL.md
   ```
   Expect exactly five hits in this order: Step 1 (Foundation Pre-init Refusal), Step 2 (Pre-Flight Idempotence Check), Step 3 (Create Directories), Step 4 (Write Scaffold Files and Copy Seed Content), Step 5 (Verification and Success Report).

4. Foundation refusal ordering (verbatim grep — absence is a finding):
   ```
   rg -n 'foundation.md' .frameworks/brand/routes/init/SKILL.md
   rg -n '## Step 1' .frameworks/brand/routes/init/SKILL.md
   rg -n '## Step 2' .frameworks/brand/routes/init/SKILL.md
   ```
   Confirm the first `foundation.md` hit is between `## Step 1` and `## Step 2`. If `foundation.md` appears for the first time at or after `## Step 2`, the ordering rule is broken.

5. Eight inline-file headers:
   ```
   rg -n '^### File [0-9]+ of 8' .frameworks/brand/routes/init/SKILL.md
   ```
   Expect exactly eight H3 hits, numbered File 1 of 8 through File 8 of 8.

6. Three recursive copy operations:
   ```
   rg -n 'cp -r .frameworks/brand/templates/' .frameworks/brand/routes/init/SKILL.md
   ```
   Expect exactly three hits.

7. 24-framework registry in File 1 (verbatim grep — each framework id must appear once in the embedded `frameworks/index.yaml` block):
   ```
   rg -F 'brand-architecture' .frameworks/brand/routes/init/SKILL.md
   rg -F 'naming' .frameworks/brand/routes/init/SKILL.md
   rg -F 'aaker-dimensions' .frameworks/brand/routes/init/SKILL.md
   rg -F 'archetype-expression' .frameworks/brand/routes/init/SKILL.md
   rg -F 'voice-system' .frameworks/brand/routes/init/SKILL.md
   rg -F 'terminology-bank' .frameworks/brand/routes/init/SKILL.md
   rg -F 'do-dont-pairs' .frameworks/brand/routes/init/SKILL.md
   rg -F 'messaging-hierarchy' .frameworks/brand/routes/init/SKILL.md
   rg -F 'ai-voice' .frameworks/brand/routes/init/SKILL.md
   rg -F 'semiotic-positioning' .frameworks/brand/routes/init/SKILL.md
   rg -F 'aaker-visual-bridge' .frameworks/brand/routes/init/SKILL.md
   rg -F 'visual-spectra' .frameworks/brand/routes/init/SKILL.md
   rg -F 'reference-gathering' .frameworks/brand/routes/init/SKILL.md
   rg -F 'pattern-surfacing' .frameworks/brand/routes/init/SKILL.md
   rg -F 'distilled-principles' .frameworks/brand/routes/init/SKILL.md
   rg -F 'fixed-vs-variable-decomposition' .frameworks/brand/routes/init/SKILL.md
   rg -F 'sensorial-coherence' .frameworks/brand/routes/init/SKILL.md
   rg -F 'inclusive-inputs' .frameworks/brand/routes/init/SKILL.md
   rg -F 'token-architecture' .frameworks/brand/routes/init/SKILL.md
   rg -F 'colour-system' .frameworks/brand/routes/init/SKILL.md
   rg -F 'typography-system' .frameworks/brand/routes/init/SKILL.md
   rg -F 'spacing-shape-motion' .frameworks/brand/routes/init/SKILL.md
   rg -F 'imagery-iconography' .frameworks/brand/routes/init/SKILL.md
   rg -F 'components-and-rules' .frameworks/brand/routes/init/SKILL.md
   ```
   Each grep must return at least one hit. Missing any framework id is a structural failure (the registry is incomplete).

8. Cross-source schema parity — File 2's YAML appendix keys (verbatim grep against both the SKILL and the spec):
   ```
   rg -F 'questions-deployed' .frameworks/brand/routes/init/SKILL.md
   rg -F 'lenses-touched' .frameworks/brand/routes/init/SKILL.md
   rg -F 'logic-treatment-tags' .frameworks/brand/routes/init/SKILL.md
   rg -F 'provenance-citations' .frameworks/brand/routes/init/SKILL.md
   rg -F 'session-retrospective-notes' .frameworks/brand/routes/init/SKILL.md
   rg -F 're-entry-markers' .frameworks/brand/routes/init/SKILL.md

   rg -F 'questions-deployed' .context/praxis/specs/brand-creation-framework/spec.md
   rg -F 'lenses-touched' .context/praxis/specs/brand-creation-framework/spec.md
   rg -F 'logic-treatment-tags' .context/praxis/specs/brand-creation-framework/spec.md
   rg -F 'provenance-citations' .context/praxis/specs/brand-creation-framework/spec.md
   rg -F 'session-retrospective-notes' .context/praxis/specs/brand-creation-framework/spec.md
   rg -F 're-entry-markers' .context/praxis/specs/brand-creation-framework/spec.md
   ```
   Each pair of greps must return at least one hit in both the SKILL and the spec. A key present in one but absent in the other is a cross-source schema parity finding — fix the divergence before publishing.

9. Cross-source pin sentence (verbatim grep):
   ```
   rg -F 'This schema mirrors' .frameworks/brand/routes/init/SKILL.md
   ```
   Expect at least one hit.

10. Anti-pattern grep — no `skipped-frameworks` field (this is the v1 discovery field; the brand framework does not carry it):
    ```
    rg -F 'skipped-frameworks' .frameworks/brand/routes/init/SKILL.md
    ```
    Expect zero hits.

11. Predecessor-artefact existence:
    ```
    ls .frameworks/brand/templates/categories/verbal.md .frameworks/brand/templates/categories/visual.md .frameworks/brand/templates/categories/system.md .frameworks/discovery/routes/init/SKILL.md
    ```
    The three category templates (bcf-1-2's output) and the discovery init SKILL (reference) must exist.

If any verification fails, fix the cause before publishing the handoff.

## Step 8 — Write Generator-Result Handoff

Write your handoff to `handoffs/generator-result-{N}.md` (the orchestrator supplies `{N}`) following the schema at `.context/praxis/templates/handoff/generator-result.md`. Required content:

1. **What was implemented** — the new init SKILL file path, the five-step structure, the eight inline files, the three copy operations, the cross-source schema parity discipline applied to File 2.
2. **Files changed** — one entry: `.frameworks/brand/routes/init/SKILL.md` (new file), plus the directory creation if applicable.
3. **Deviations** — any deviation from this prompt's structure, with rationale.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim (`conversational-vs-autonomous`, `cross-source-schema-parity`) and cite the specific SKILL sections where the discipline is embedded.
5. **Acceptance Reasoning** (enumerable) — for each Acceptance Criterion this task advances: AC3 (pre-init refusal on missing foundation, with the refusal message naming the recovery path), AC9 (question corpus seeded with `total_frameworks: 24` and 24 entries in the registry). For each criterion, name the specific section of the SKILL that satisfies it and the verification grep that confirms it. Pre-publish: run `rg -c` against each numeric claim (five steps, eight inline files, three copy operations, 24 framework ids, six session-appendix keys) and confirm the file's actual count matches your prose.

After completing the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed Edit/Read/Bash calls, retries, paths that were hard to locate. Do not describe what you implemented.

## Boundaries

You do not run tests or validation checks beyond the per-deliverable greps named in Step 7. A separate evaluator handles structural assessment.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, or `git log` to understand state.

You do not execute the init route. The SKILL prose documents what the runtime does; you do not actually scaffold `.context/brand/` as part of this task. Phase 1 closes when this SKILL exists and is dispatchable; the runtime scaffolding happens when a user (or a later task) invokes `/brand init {subject-id}`.

You do not modify any file other than the new SKILL. Phases 2 through 6 of this spec author the framework definitions, the question corpora, the orchestrator, the per-framework runner, and the synthesis route; none of those surfaces are in scope for this task.

You do not spawn sub-agents. This is a leaf-level generator dispatch.
