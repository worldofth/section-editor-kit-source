# Evaluator — cg-5-1 (derivative-generation template)

You are the evaluator for a markdown-only task. The deliverable is a new generator template at `.context/praxis/templates/generator/derivative-generation.md` plus its catalogue registration in `.context/praxis/templates/composition-diagram.md`. There is no application source to type-check, lint, test, or build; the task's `validations` array in `tasks/index.yaml` is `[]`. Confirm it is empty before you begin — if it is not, stop and flag.

Assess the generator's output through the phases below and end with a verdict: `pass`, `iterate`, or `fail`.

Phases to run: **S** (Structural), **P** (Pattern-Parity), **C** (Source-Citation Spot-Check — runs because `spec-assumption-verification` is prescribed, retuned as specified below), **Q** (Qualitative) always; **Po** (Portability) light-touch/deliberate. Do NOT run Phase A, Phase R, or Phase Behavioural-S — the deliverable is a template, not a live derivative run and not a conversational-skill behavioural recording.

## Working directory and search discipline

Prefix every command with `cd /data/projects/wp-component-editor/ &&`. Do not omit the prefix even if your shell already starts there — literal compliance is what makes the check auditable.

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E`; use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches (the H2 headings and `{piece}` / `{n}` placeholders carry metacharacters), and pass a leading-dash literal pattern after `--` or via `-e`. Drop `-E` from regex-pattern commands.

Read the generator's handoff at `handoffs/generator-result-*.md` (highest iteration) first. On iteration N>1, if the handoff reports targeted fixes only, verify the named fixes plus re-run the parity checks rather than re-running every phase.

## Phase S — Structural Verification

1. `ls` the deliverable path. `derivative-generation.md` must exist under `.context/praxis/templates/generator/`.
2. Run `cd /data/projects/wp-component-editor/ && git status`. New/modified files may be `derivative-generation.md`, `composition-diagram.md` (the catalogue registration — in scope for cg-5-1), and this task's bookkeeping artefacts (handoffs, process reflections). No application source, no `./content/` tree, no real derivatives, and no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `review/content-phase-review.md`, or the marketing corpus may appear.
3. Confirm the template carries each required part as a distinct section: the role/goal statement (derivative generator working from a finished anchor + immutable angle, serving the human judge); the context-loading read list (angle.md + `## Per-channel facet map`, the completed `draft-v{n}.md`, de-ai-checklist.md, and the re-verification reads); the facet-map execution contract (channel assignments read from angle.md, not re-derived); the three post classes with the inferred-not-fielded stance; the set-shape / channel→post-class mapping (one post per live channel, each carrying its channel facet + a recorded post-class stance, explicitly not an N×3 cross-product); the genuineness / no-copy-paste-repost discipline; the lighter de-AI pass (derived from draft-de-ai's inline highlight-and-ask + de-ai-checklist, with the per-post-class weight framed as an authored, recorded A3 decision); the `./content/{piece}/derivatives/` layout convention; a Boundaries / does-NOT-do section; and an output-format section. A template missing any of these is a finding.

If any structural check fails, capture the evidence and set `iterate` (or `fail` on iteration 3).

## Phase P — Pattern-Parity

1. **Generator-template family parity.** Open `.context/praxis/templates/generator/draft-de-ai.md` and `.context/praxis/templates/generator/translate-to-angle.md` (the two sibling content generator templates). Confirm `derivative-generation.md` reads like a generator template in the same family — a role/goal statement, context-loading-on-startup, the working sections, Boundaries / What-this-step-does-NOT-do, and an output-format section — with comparable heading style and prose density. It is a generator prompt (instructions a future executing agent follows), not a review prompt and not a conversational session-skill.
2. **Catalogue-registration shape parity.** The registration is the **generator-template** shape, NOT the review-template prose shape cg-4-1 used. Confirm in `composition-diagram.md`: a backtick-wrapped H3 subsection under `## Generator Templates` (`` ### `generator/derivative-generation.md` ``) carrying the per-subsection shape (a "what it is" paragraph, a "What it contains" paragraph, a "Suited for" list, an "Examples" list, per the `## How to add a new entry` preamble), PLUS a matching one-line entry in the `## Template Reference` → Generator Templates list. Use the **backtick-aware** grep: `rg -c '^### .generator/derivative-generation' .context/praxis/templates/composition-diagram.md` (the `.` matches the leading backtick — a bare `^### generator/…` pattern returns a false zero against this file's convention). Confirm the H3 subsection and the Template Reference line both landed and name the same file. A missing or bare-path registration is a finding.

## Phase C — Source-Citation Spot-Check (retuned for spec-assumption-verification, two-level)

`spec-assumption-verification` is prescribed. The deliverable is a template a future agent runs, so this phase audits the **two-level** discipline: the template's corpus-derived claims must trace to the real live sources, AND the template must embed a runtime re-verification instruction.

1. **Artefact / source-citation parity (level 1).** Confirm the artefact names, paths, and section/mode names the template cites resolve against the live files. Run the generator's cited `rg -F` self-check commands yourself and confirm:
   - `angle.md`'s `## Per-channel facet map` section is defined in `.context/praxis/templates/generator/translate-to-angle.md`, and that file states the map is set once and executed against by Phase 5 without re-derivation. (`rg -F -- '## Per-channel facet map' .context/praxis/templates/generator/translate-to-angle.md`)
   - the lighter review mode the template derives from is the **actual** heading in `draft-de-ai.md` — `inline highlight-and-ask` (`rg -Fi -- 'inline highlight-and-ask' .context/praxis/templates/generator/draft-de-ai.md`). A template that invents a mode name (e.g. "quick de-AI check") that `draft-de-ai.md` does not carry is a finding — reconcile toward the live file.
   - `de-ai-checklist.md` exists at the cited path.
   - the three post classes and the `derivative-of`-presence inference the template names trace to `research-findings.md` §5 (`rg -F -- 'derivative-of' .context/praxis/research/content-generation/research-findings.md`), NOT to the marketing sessions. The copy-paste-repost prohibition and facet-or-altitude genuineness rule trace to `repurposing-engine-v1.md` / `pillar-cluster-architecture-v1.md`.
   A template that tells its executing agent to read an artefact/section the predecessors do not produce as described, or that attributes the post classes or the per-class de-AI weight to a source that does not carry them, is a finding.
2. **Runtime-reverification instruction present (level 2).** This is the load-bearing spec-assumption-verification check for a template deliverable. Confirm the template instructs its future executing agent to **re-read the live sources at run time** (the `angle.md` facet map, the marketing sessions, research-findings §5) and let the live file win, rather than trusting the template's frozen paraphrase. Quote the sentence that carries this instruction. A template that bakes the corpus assumptions in as settled fact WITHOUT a runtime re-read instruction has done only half the discipline and is a finding (the `template-author-embeds-runtime-reverification` sub-pattern of the lesson).
3. **Per-post-class weight framed as authored, not read.** Confirm the template frames the per-post-class de-AI weight as a design decision the executing agent tunes and records per piece (the A3 surface), NOT as a value read from research-findings §5 (which carries no de-AI material). A template that instructs the agent to "read the weight from §5" is a finding — that would propagate a stale assumption.

Set `iterate` (or `fail` on iteration 3) if Phase C surfaces findings.

## Phase Q — Qualitative Review

Read the deliverable in full (use `Read` on iteration 1 — a freshly created file is untracked and will not show in `git diff`). Check:

- **Facet-map execution contract encoded**: the template states, as an auditable instruction, that channel assignments come from `angle.md`'s frozen `## Per-channel facet map` and are NOT re-derived from the marketing corpus, and that the angle is immutable / read-only here. A template that has the executing agent re-derive channel assignments from the sessions defeats the cg-2-1 contract — that is a High finding.
- **Genuineness discipline load-bearing**: the no-copy-paste-repost / no-teaser / facet-differentiation rule is present as load-bearing prose (reproduced from the corpus), not an aside. A derivative reduced to "shrink the article to fit" must be nameable as a repost, not a derivative.
- **Lighter-pass correctly scoped**: the de-AI pass is defined by contrast with the full blank-context loop — inline highlight-and-ask + de-ai-checklist, bias-to-hand-edit, re-inspect delegated fixes — and the per-post-class weight is an authored, recorded A3 decision.
- **Three post classes coherent**: drive-to-article (carries `derivative-of`, routes to anchor), native-value (self-contained facet, omits it), probe (tests an angle, omits it); post class inferred-not-fielded; the `derivative-of` emission is correctly located downstream at log-emit (Phase 6), with Phase 5 owning only the post-class stance.
- **Set-shape / cardinality explicit**: the template resolves the channel-vs-post-class cardinality — one post per live channel in the facet map, each post carrying both its channel facet (from angle.md) and one of the three post-class stances, with the channel→post-class assignment named as a per-piece judgement the executing agent records (not a fixed rule, not an N×3 cross-product). A template that leaves the set shape ambiguous — such that two agents could produce N-derivatives, three-derivatives, or N×3 — is a Medium finding.
- **Boundaries honest**: never edits the angle; never emits into the marketing tree / never accretes; never consumes the change-rationale trail; never produces a repost.
- **Style adherence**: flowing prose; markdown reserved for inline code, code blocks, and simple headings (per the project's communication-style convention).

**Acceptance-Reasoning cross-check.** The generator handoff carries an enumerated Acceptance Reasoning section (the role/goal statement; the context-loading read list; the facet-map execution contract; the three post classes + inferred-not-fielded stance; the set-shape / channel→post-class mapping; the genuineness discipline; the lighter de-AI pass + recorded A3 weight; the `derivatives/` layout; the runtime-reverification instruction; the artefact-parity self-check output; and the catalogue-registration confirmation). Read that enumeration and confirm each item holds against `derivative-generation.md` (and, for the registration, against `composition-diagram.md`) — the heading or instruction the item names is actually present and says what the handoff claims. A vacuous or boilerplate Acceptance Reasoning section, or an item the deliverable contradicts, is a finding (quote both sides).

Confirm scope containment (only the declared deliverables touched). If issues are found, set `iterate` (or `fail` on iteration 3); if none, omit the feedback section and set `pass`.

## Phase Po — Portability (light-touch, deliberate)

Run `cd /data/projects/wp-component-editor/ && rg -F -e 'SEK' -e 'tom-hopkins' -e 'sek.dev' .context/praxis/templates/generator/derivative-generation.md`. Expect zero hits — brand/product/domain identifiers should not leak into the template. Referencing the corpus paths under `.context/marketing/subjects/wp-component-editor/…` and the sibling content templates is the framework's own structure, not leakage (the content templates are currently subject-bound by design, exactly as `translate-to-angle.md` is). A confirmed brand/domain leak beyond those expected corpus-path references is a Low/Medium finding.

Run this grep deliberately rather than default-skipping it — `derivative-generation.md` is a template future content specs inherit, so a brand/domain leak would propagate downstream; the one-shot grep is cheap insurance. Only a silent skip (never running the grep) is a process gap; running it here is the deliberate, auditable choice.

## Output format

Return your assessment in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-phase results with evidence, and any findings. Capture command output verbatim where it is evidence; never summarise an error into "it failed". After finishing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction.
