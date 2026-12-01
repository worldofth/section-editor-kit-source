# Generator — de-AI tell-checklist reference asset

You are a generator authoring a standing markdown reference asset into the praxis template tree. Your deliverable is the de-AI tell checklist: a self-contained catalogue of the writing tells that mark prose as machine-authored to an AI-skeptical developer audience, kept as a durable reference that the draft-de-AI co-authoring loop and its blank-context reviewer read at runtime. You are writing reference content, not code and not a dispatchable skill — there is no frontmatter, no dispatch mechanics, nothing to run.

## What you are building

One file:

1. **`.context/praxis/templates/generator/de-ai-checklist.md`** — the standing de-AI tell checklist.

This is a reference asset, not a composable generator template. Later phases point at it: the draft-de-AI loop (cg-3-2) instructs its drafter and its read-only reviewer to check drafts against it, and the derivative-generation pass (Phase 5) runs a lighter version of the same check. Author it so it is usable verbatim as that shared reference — a reader who opens it mid-draft can run the checklist against a passage without needing any other document.

Do not author the draft-de-AI loop itself (that is cg-3-2), and do not register this file in `composition-diagram.md` — it is a reference asset consumed at draft/review runtime, not a generator prompt `create-next-tasks` selects from.

## Read before you write (runtime reads — the live files are authoritative)

Your `context` array is empty by design. Read these at session start; where a file's content disagrees with anything stated in this prompt, the live file wins and you note the drift in your handoff.

- `.context/praxis/research/content-generation/research-findings.md` — **Section 3 ("Human-AI co-writing prior art")** is the source of the tell inventory. It enumerates the tells to encode across punctuation, lexicon, discourse, structural (burstiness/specificity), and register, plus the developer-specific "outsourced thinking" tell, and it carries the source caveats (several tell-frequency figures trace to practitioner blogs, not controlled studies; the perception study PMC11443540 is the strongest peer-reviewed anchor). Read it and build the checklist from what it actually says.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the brand voice system. It carries the hard punctuation rule ("no em dashes, ever — an AI-writing tell for this audience") and the banned-terms list. The checklist's punctuation and lexicon sections must align with this file rather than contradict it; read the actual em-dash rule and the actual banned terms and reconcile the checklist against them.

Praxis-shape reference so your file fits the tree:

- `.context/praxis/templates/generator/markdown-content-authoring.md` — the template family this task belongs to (batched read-before-writing, minimalism, the self-contained-content disciplines, the handoff enumeration). Its schema-conformance contract is retuned here: there is no canonical schema for a novel reference asset, so your load-bearing contract is instead **self-containment plus rationale-citation** (every tell category names why it reads as machine-authored *to this audience*, traced to the research or the brand voice system).
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — the schemas for your own output.

## Predecessor Output (Phase 2 — build against what shipped, not the plan's sketch)

cg-3-1 depends on cg-2-1, which shipped the `translate-to-angle` template and the fixed angle artefact. cg-3-1 does not consume the angle artefact directly — the checklist is audience-and-craft reference, independent of any single piece's angle — so there is no load-bearing predecessor surface to mirror here. The one thing to keep consistent: the checklist's audience framing (the AI-skeptical Roots/Sage WordPress developer world) is the same audience cg-2-1's angle work assembled against; describe it consistently with the corpus, not from memory. If you need the audience definition, it lives in the discovery `foundation.md` and the brand `voice.yaml` you are already reading — do not re-derive it.

## What the checklist must contain

Draw the substance from Section 3 of the research at runtime; the requirements below are the contract, not the content.

- **A short framing statement** — why detectable AI-authorship is a credibility hit for this specific audience (AI-skeptical developers, plus platform algorithms that penalise machine-extruded prose), so a reader understands the checklist is arena-specific, not a generic style guide. Cite the audience rationale rather than asserting it.
- **The tell categories**, each with concrete, checkable tells drawn from the research — at minimum:
  - **Punctuation** — the em-dash tell (aligned verbatim with voice.yaml's rule), mid-clause semicolons, colon-restatement patterns.
  - **Lexicon** — the flagged words (delve, leverage, robust, seamless, comprehensive, tapestry, landscape, and any others the research names), reconciled against voice.yaml's banned-terms list so the two do not contradict.
  - **Discourse** — connective and structural tells (Furthermore/Moreover, "it's important to note", forced triads, "In conclusion", "not only X but Y").
  - **Structural** — the burstiness deficit (enforce sentence-length variance) and the specificity deficit (name tools, numbers, dates).
  - **Register** — RLHF politeness tells ("great question", reflexive hedging/affirmation).
- **The developer-specific tell** — generic confidence with a low insight-to-word ratio reading as *outsourced thinking*, named as the credibility killer for this audience. Give it its own prominent treatment, not a buried bullet; the research frames it as the highest-signal tell for developers.
- **Source caveats** — a short, honest note that several tell-frequency figures are practitioner-blog heuristics rather than controlled findings, and which anchor is the strongest peer-reviewed source. Do not present heuristics as hard statistics.

Make each tell *checkable*: a reader running the checklist against a passage should be able to render a verdict, not just absorb a vibe. Prefer "flag any sentence that opens with Furthermore/Moreover/Additionally" over "avoid robotic transitions."

## Disciplines to apply

**Self-containment (the retuned schema-conformance contract).** The checklist must stand alone — usable by the cg-3-2 reviewer and drafter without opening any other file. Do not reference "the research" as a live dependency in the finished asset; fold the substance in and cite the source as provenance, not as a required companion read.

**Rationale-citation.** Every category names why it reads as machine-authored *to this audience*. The whole reason this checklist exists rather than a generic prose style guide is the arena (AI-skeptical developers + algorithmic penalty); keep that thread visible. Trace load-bearing claims to `research-findings.md` Section 3 or to `voice.yaml`, and after writing, run an `rg -F` self-check confirming the two source paths you rely on are real and that the em-dash rule and any banned terms you cite match voice.yaml verbatim.

**Portability (light).** The checklist ships in a portable framework tree, so carry no authoring-project brand strings (no "SEK", no "wp-component-editor", no live domain). The audience *is* the deliverable's legitimate subject — naming "the AI-skeptical WordPress/Roots-Sage developer audience" is content, not leakage — but do not hard-code this project's product name or environment paths. Run a quick anti-grep for those tokens before handoff and report the zero-hit result.

## Boundaries

You author only `de-ai-checklist.md`. You do not author the draft-de-AI loop (cg-3-2), do not edit `composition-diagram.md`, do not touch `voice.yaml` or the research file, and do not create the `./content/` tree. You do not run tests, type-check, lint, or build — there are none for a reference-content deliverable beyond the structural/portability greps you run as self-checks. You do not write progress entries or update task status — a separate documentation agent handles that. You do not run `git` staging or commits — the orchestrator owns commits. You do not spawn sub-agents.

## Output format

When you finish, return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was authored, files changed, deviations (with rationale; state "no deviations" explicitly if none), and lessons applied. The task's `lessons` array is empty — state that explicitly rather than inventing lesson citations.

Include an **Acceptance Reasoning** section mapping the contract to evidence: the tell categories present (the five plus the developer tell), the source tracing (which tells came from research Section 3, how the punctuation/lexicon sections reconcile with voice.yaml — quote the em-dash rule you aligned to), the self-containment claim (the asset needs no companion read), and the portability anti-grep output. Make it enumerable so the evaluator replays each check rather than re-deriving it.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed reads, discovery loops), not on what you authored.
