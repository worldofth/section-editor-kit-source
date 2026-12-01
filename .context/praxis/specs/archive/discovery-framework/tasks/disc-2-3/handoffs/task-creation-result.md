# Task Creation Result: disc-2-3

## Task overview

disc-2-3 is the third task of Phase 2 — seeding the question corpus for Category 3, Audience & Customer, which contains three frameworks: ideal-client, empathy-map, and cx-journey. For each, the generator produces an `index.yaml`, 5-10 question detail files (targets of 5-7, 6-10, and 6-8 respectively), and a framework-definition markdown file. Total new output is three framework-definition files, three `index.yaml` files, and between 16 and 30 question detail files under `.frameworks/discovery/templates/`.

The task depends on disc-2-1 and disc-2-2 for schema-consistency reasons. Phase 3's init route copies the entire templates tree; Phase 4's session loader reads framework files across categories. Schema drift compounds into those consumers, so disc-2-3 mirrors the shape both predecessors established rather than inventing anew. cx-journey additionally carries a facilitator-notes depth directive from the plan: the user's UX/CX background makes this framework a candidate for deeper facilitator guidance than the other Category 3 frameworks.

## Template catalogue patterns referenced

**Generator** — adapted from `generator/skill-implementation.md`, same shape as disc-2-1 and disc-2-2 with three specific additions:

- **Predecessor Output section extended to two predecessors**. The prompt directs the generator to read disc-2-1's AND disc-2-2's latest generator-result handoffs at runtime, and to read one index.yaml + detail file + framework-definition from each category as shape references. Three-way schema consistency is stronger signal than two-way; if the two predecessors already diverge structurally, the prompt explicitly says "disc-2-2's pattern wins as the more recent precedent, but flag the divergence in your handoff".

- **cx-journey facilitator-notes depth directive**. The prompt and specification file both name the depth directive explicitly — 2-3 paragraphs in `cx-journey.md`'s `## Facilitator notes` section (vs 1-2 for the other Category 3 frameworks), addressing service-blueprint depth, pairing with jobs-to-be-done, and stage-level fallback for non-CX/UX subjects. The evaluator has a dedicated depth check that confirms the directive was honoured without over-engineering.

- **Empathy-map six-quadrant structural expectation**. The coverage map names all six quadrants (think-feel, see, hear, say-and-do, pains, gains) and the prompt notes that every quadrant must have at least one question — the canvas is definitionally six-quadrant. The evaluator Phase A has an empty-quadrant check specifically for this framework.

**Evaluator** — adapted from `evaluator/prompt-markdown-only.md`, six-phase shape identical to disc-2-1 and disc-2-2 but with **three-way schema-parity** in Phase P: compare each Category 3 index.yaml against both ikigai (Category 1) and dunford-positioning (Category 2). If the two predecessors already diverge, the evaluator flags the pre-existing divergence and evaluates disc-2-3 against whichever reference the generator claims to have mirrored.

Phase Q (Qualitative Review) adds three framework-specific checks: empathy-map quadrant-coverage balance (flag questions bridging multiple quadrants); cx-journey stage-coverage balance (flag frameworks with lopsided stage representation like 5-of-7 on advocacy); ideal-client anti-client lens distinctness (flag anti-client questions that are just inverted ideal-client questions rather than genuinely exclusion-probing).

**Documentation** — `documentation/standard.md` adapted to record per-framework question counts, schema-parity outcome across both predecessors, cx-journey depth treatment, and any detected Category 1 / Category 2 schema divergence as a structured deviation entry.

**Pipeline base** — `base/standard-pipeline.yaml` (three-step).

## Validations rationale

`validations: []`. Same three reasons as disc-2-1 and disc-2-2: markdown/YAML only, no markdown linter configured, no browser flow. Verification burden on the evaluator.

## Prompt design choices

**Two-file context split preserved** — `generator/prompt.md` (discipline) + `generator/category-3-specification.md` (content). Same structure as disc-2-1 and disc-2-2 for cross-task consistency.

**Two predecessor handoffs at runtime** — the context-references file names both disc-2-1 and disc-2-2 handoff paths. If either is missing the generator is instructed to stop. This is the same predecessor-artefact existence check pattern the skill-implementation template encodes, extended to two predecessors.

**cx-journey depth directive separation** — the depth instruction lives in `category-3-specification.md` (under the cx-journey framework's section) AND in `generator/prompt.md` (under Authoring Discipline). Duplication is deliberate — the specification file carries the content detail (what topics to address); the prompt carries the discipline (how much depth is appropriate). Separating them means a future modification to one does not silently affect the other.

**Research-first sequencing unchanged** — one framework at a time, ideal-client → empathy-map → cx-journey. Same rationale: batched research encourages general-knowledge fallback.

**Self-directed portability grep scoped narrowly** — the grep command targets only Category 3 paths, not the whole `.frameworks/discovery/templates/` tree. Scope narrowing reduces false positives and keeps the grep output interpretable.

**Context files included**:

- `generator/context-references.md` — runtime reads including both predecessor handoffs, shape references from Categories 1 and 2, spec/plan/research, four lessons, handoff templates.
- `generator/category-3-specification.md` — per-framework coverage maps, primary sources (Harris / Barnes / Murphy / Ulwick / Revella for ideal-client; Gray / Brown / Macanufo for empathy-map; Richardson / Bodine & Manning / Kalbach / Kaplan for cx-journey), file schemas, filename conventions, cx-journey depth directive, what-you-do-not-produce boundaries.

Context files considered but excluded:

- A Dave Gray empathy-map canvas image as static context — excluded because the canvas's structure (six quadrants with labels) is fully specified in the coverage-map text, and image attachment adds no signal beyond what the prose carries.
- A cx-journey six-stage diagram as static context — excluded for the same reason; the stages are named and ordered in the coverage-map prose.

## Concerns and risks

**Ideal-client source citation discipline.** Bryan Harris / Adrienne Barnes ICP-interview methodology is primarily documented on Growth Tools' own site and in Harris's podcasts, not in a paywalled book. This is healthier than disc-2-2's Dunford situation (paywall) but carries a different risk: self-published methodology can drift across versions, and citations pointing to "Harris's 2019 essay" may not match Harris's 2023 methodology. The prompt's adaptation-with-attribution discipline handles this — the generator can cite the dated source explicitly. But the risk remains that a generator citing Harris without specifying which version ends up citing an assembled-from-memory methodology.

**Empathy-map canvas attribution.** The canvas is widely attributed to Dave Gray, but it evolved — early XPLANE versions (pre-Gamestorming) differ slightly from the 2010 book's canonical six-quadrant version, and Gray has published a "v2" empathy-map canvas more recently. The generator should cite the specific version whose structure the question draws from. The canonical v1 (Gamestorming 2010) is the default; if the generator cites v2, the history entry should say so.

**cx-journey depth directive risk**. The plan's guidance is clear, but "deeper facilitator notes" is a judgment call. The directive names three topics to address (service-blueprint depth, JTBD pairing, six-stage fallback), but the generator could write 2-3 paragraphs that hit all three topics at surface level, satisfying the letter while missing the spirit. The evaluator Phase P depth check confirms the three topics are named; a less mechanical depth signal — whether the notes feel usable by a UX/CX practitioner — is harder to verify at evaluator time. This is acceptable for Phase 2; the Phase 4 dry-run (disc-4-2) will expose whether the facilitator-notes actually work in session, and remedial edits can land there.

**Anti-client lens novelty**. The anti-client lens is less commonly named in the ICP literature than the psychographic-profile and jobs-context lenses. Harris and Murphy treat ideal-client primarily positively; the anti-client framing is more prominent in positioning literature (Dunford, Trout & Ries). The generator may struggle to cite anti-client questions to ICP sources specifically; adaptation from positioning-adjacent sources (with attribution in the history entry) is acceptable and the prompt permits it implicitly.

**Three-way schema parity cost**. Phase P is the longest phase across the evaluator prompts in Phase 2 tasks because it does three-way comparison. If the generator skips one of the predecessor reads (reads only disc-2-1's ikigai, not disc-2-2's dunford-positioning), schema drift toward Category 1 is possible while Category 2 silently carries a different shape. The evaluator's Phase P catches this, but the generator's own self-check is where the drift should be caught — the prompt explicitly names both predecessor index.yamls as required reads.

**Cumulative complexity**. Phase 2's tasks are accumulating structural expectations: disc-2-1 established the shape, disc-2-2 mirrored it and added a three-word-brief risk treatment, disc-2-3 mirrors both AND adds cx-journey depth directive. If the plan's assumptions about the seed-question corpus prove wrong (e.g., the session loader needs a different index shape than the seed corpus provides), each additional task makes the remediation more expensive. This is baked into the spec's "first session run as reality test" review trigger — the Phase 2 output is deliberately provisional, and the Phase 4 / 6 / 7 integration tests will surface what needs to change.
