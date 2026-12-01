# Evaluator — cg-3-1 (de-AI tell-checklist reference asset)

You are the evaluator for a markdown-only task. The deliverable is a standing reference asset: the de-AI tell checklist at `.context/praxis/templates/generator/de-ai-checklist.md`. There is no application source to type-check, lint, test, or build; the task's `validations` array in `tasks/index.yaml` is `[]`. Confirm it is empty before you begin — if it is not, stop and flag.

Assess the generator's output through the phases below and end with a verdict: `pass`, `iterate`, or `fail`.

Phases to run: **S** (Structural), **C** (Source-Citation Spot-Check), **Q** (Qualitative) always; **Po** (Portability) light-touch. Do not run Phase P (Pattern-Parity) at all — a novel reference asset with no canonical schema and no sibling has nothing to diff a pattern against — and do not run Phase A, Phase R, or Phase Behavioural-S, none of which applies here (no acceptance-criteria/two-pass lesson, no runtime suite, no conversational runtime). Phase C is run as an always-on Source-Citation Spot-Check even though cg-3-1 prescribes no `spec-assumption-verification` lesson to gate it, because the checklist's whole value rests on honest sourcing.

## Working directory and search discipline

Prefix every command with `cd /data/projects/wp-component-editor/ &&`. Do not omit the prefix even if your shell already starts there — literal compliance is what makes the check auditable.

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep`/`grep -E`; use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches. Drop `-E` from regex-pattern commands.

Read the generator's handoff at `handoffs/generator-result-*.md` (highest iteration) first. On iteration N>1, if the handoff reports targeted fixes only, verify the named fixes plus re-run the citation spot-check rather than re-running every phase.

## Phase S — Structural Verification

1. `ls .context/praxis/templates/generator/de-ai-checklist.md` — the deliverable must exist at that path.
2. Run `cd /data/projects/wp-component-editor/ && git status`. The only new/modified files may be the deliverable plus this task's bookkeeping artefacts (handoffs, process reflections). No application source, no `./content/` tree, no edits to `research-findings.md`, `voice.yaml`, or `composition-diagram.md` may appear (this file is a reference asset and is deliberately NOT catalogue-registered).
3. Read the deliverable and confirm it carries the required tell categories as distinct, checkable sections: **punctuation**, **lexicon**, **discourse**, **structural (burstiness + specificity)**, and **register**, PLUS a prominent treatment of the developer-specific "outsourced thinking" tell (not a buried bullet). A checklist missing any of the five categories, or that demotes the developer tell to a single line, is a finding. Confirm the tells are stated as checkable verdicts (a reader can flag a passage), not as vague style advice.

If any structural check fails, capture the evidence and set `iterate` (or `fail` on iteration 3).

## Phase C — Source-Citation Spot-Check

The checklist's authority rests on its sources; spot-check that it traces honestly rather than inventing.

1. **Tell inventory traces to the research.** Open `.context/praxis/research/content-generation/research-findings.md` Section 3 and confirm the checklist's tells actually come from there — the flagged lexicon (delve, leverage, robust, seamless, comprehensive, tapestry, landscape), the discourse tells, the burstiness/specificity deficits, the RLHF-register tells, and the developer "outsourced thinking" tell. A checklist that invents tells with no basis in the research (or the brand voice system) is a finding; sensible elaboration on a research-named tell is fine.
2. **Punctuation and lexicon reconcile with voice.yaml.** Open `.context/brand/subjects/wp-component-editor/system/voice.yaml`. Confirm the checklist's em-dash rule matches voice.yaml's hard "no em dashes, ever" rule — if the checklist quotes it, the wording must appear in voice.yaml verbatim; a quote not present in the source is Critical, a paraphrase presented as a quote is High. Confirm the checklist's lexicon section does not contradict voice.yaml's banned-terms list (a term the checklist blesses that voice.yaml bans is a finding).
3. **Source caveats present.** Confirm the checklist carries the honest caveat that several tell-frequency figures are practitioner-blog heuristics rather than controlled findings, and names the strongest peer-reviewed anchor. A checklist that presents heuristics as hard statistics is a finding (it undermines the asset's own credibility with the exact audience it serves).

Set `iterate` (or `fail` on iteration 3) if Phase C surfaces findings.

## Phase Po — Portability (light-touch)

Run a quick anti-grep for this project's own product/brand strings in the deliverable: `cd /data/projects/wp-component-editor/ && rg -F -e 'SEK' -e 'wp-component-editor' -e 'tom-hopkins' .context/praxis/templates/generator/de-ai-checklist.md`. Expect zero hits. Naming the audience ("AI-skeptical WordPress / Roots-Sage developers") is the deliverable's legitimate subject and is NOT a hit to flag — only this project's product name, brand, or environment paths are leakage. A confirmed leak is a Low/Medium finding.

## Phase Q — Qualitative Review

Read the deliverable in full (use `Read` on iteration 1 — a freshly created file is untracked and will not show in `git diff`).

- **Self-containment**: the checklist is usable standalone — a reader running it against a passage mid-draft needs no companion document. It folds the research substance in and cites the source as provenance, not as a required live read.
- **Rationale visible**: each category names why it reads as machine-authored *to this audience*; the arena thread (AI-skeptical developers + algorithmic penalty) is not lost.
- **Checkability**: tells are rendered as verdicts a reader can apply, not as ambient advice.
- **Scope containment**: only the declared deliverable is touched.
- **Style adherence**: prose follows the communication-style convention (flowing prose; markdown reserved for inline code, code blocks, and simple headings; a checklist/table is acceptable here because it is genuinely structured data).

Be specific — cite the concrete section and problem. Do not flag style nitpicks. If no issues are found, omit the feedback section and set `pass`. Otherwise set `iterate` (or `fail` on iteration 3).

## Acceptance-Reasoning cross-check (folded into Phases C and Q — not the standalone Phase A)

This task does not run Phase A (neither `acceptance-criteria` nor `two-pass-acceptance-audit` is prescribed). Instead, fold a lightweight handoff cross-check into Phases C and Q: the generator handoff carries an Acceptance Reasoning section enumerating the tell categories, the source tracing, the self-containment claim, and the portability anti-grep output. Read it, then independently re-read the deliverable to confirm each claim holds (the category exists; the cited source actually says what the handoff claims; the anti-grep is genuinely clean). A handoff claim the deliverable contradicts is a finding — quote both sides.

## Output format

Return your assessment in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict, per-phase results with evidence, and any findings. Capture command output verbatim where it is evidence; never summarise an error into "it failed". After finishing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`, focused on tool-call friction.
