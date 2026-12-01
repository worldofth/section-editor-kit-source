# Evaluator Result: cg-3-1

Markdown-only reference-asset task. `validations: []` confirmed directly from `tasks/index.yaml` (cg-3-1 entry, line 106) before beginning — no typecheck/lint/test/build/browser applies.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase Results

## Phase S — Structural Verification: PASS

```
$ ls .context/praxis/templates/generator/de-ai-checklist.md
.context/praxis/templates/generator/de-ai-checklist.md
```

`git status` confirms scope containment — only the deliverable plus this task's bookkeeping changed:

```
Changes not staged for commit:
	modified:   .context/praxis/specs/content-generation/tasks/cg-3-1/handoffs/index.yaml
Untracked files:
	.context/praxis/specs/content-generation/tasks/cg-3-1/handoffs/generator-result-1.md
	.context/praxis/specs/content-generation/tasks/cg-3-1/handoffs/process-reflection-generator.md
	.context/praxis/templates/generator/de-ai-checklist.md
```

The `handoffs/index.yaml` diff is a single bookkeeping entry registering the generator's iteration-1 result — no application source, no `./content/` tree, no `research-findings.md`/`voice.yaml`/`composition-diagram.md` edits.

Heading spine (`rg -n '^#{1,3} ' .context/praxis/templates/generator/de-ai-checklist.md`):

```
1:# De-AI tell checklist
5:## Why this checklist exists
11:## Read this one first: the developer tell
23:## The five tell categories
27:### 1. Punctuation
33:### 2. Lexicon
51:### 3. Discourse
59:### 4. Structural
64:### 5. Register
69:## How to run this checklist against a passage
77:## Source caveats
```

All five required categories are present as distinct H3 sections (Punctuation, Lexicon, Discourse, Structural, Register) under the "The five tell categories" H2, and the developer-specific "outsourced thinking" tell has its own H2 ("Read this one first: the developer tell") placed before the five categories — not a buried bullet. Each category's checks are phrased as renderable verdicts ("Check: ... Any hit is a flag" / "flag the passage" / "flag the restatement case"), satisfying the checkable-verdict requirement rather than reading as ambient style advice.

## Phase C — Source-Citation Spot-Check: PASS

**1. Tell inventory traces to the research.** `research-findings.md` Section 3 (line 23) reads:

```
De-AI tell checklist to encode: punctuation (em-dash, mid-clause semicolons, colon restatement); lexicon (delve, leverage, robust, seamless, comprehensive, tapestry, landscape); discourse (Furthermore/Moreover, "it's important to note", forced triads, "In conclusion", "not only X but Y"); structural (burstiness deficit — enforce sentence-length variance; specificity deficit — name tools/numbers/dates); register (RLHF politeness, "great question"). Developer-specific tell: generic confidence with low insight-to-word ratio reads as outsourced thinking — the credibility killer. Source caveats: several tell-frequency figures trace to practitioner blogs not controlled studies (credible as heuristics, not hard stats); the perception study (PMC11443540) is the strongest peer-reviewed anchor.
```

Every item named here (em-dash, mid-clause semicolons, colon-restatement; the seven lexicon words; the five discourse tells; burstiness + specificity; RLHF politeness + "great question"; the developer tell; the PMC11443540 anchor) appears in the checklist's corresponding section with no invented tells. The register section's added "reflexive hedging as filler" bullet is a sensible elaboration tied to the research's own co-writing-prior-art note about the blank-context reviewer "correcting" spiky voice choices (line 21) rather than an unsourced addition.

**2. Punctuation/lexicon reconcile with voice.yaml.** Exact-string match confirms the em-dash quote is verbatim, not a paraphrase presented as a quote:

```
$ rg -F "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses" \
    .context/brand/subjects/wp-component-editor/system/voice.yaml \
    .context/praxis/templates/generator/de-ai-checklist.md
.context/brand/subjects/wp-component-editor/system/voice.yaml:  punctuation: "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses"
.context/praxis/templates/generator/de-ai-checklist.md:- **Em dash.** No em dashes, ever. ... states it exactly this way: "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses." ...
```

`voice.yaml`'s full `terminology-bank.banned` list is: solution, page builder, component, block, custom, content type, seamless, frictionless, effortless, easy (as a claim), simple (as a claim), powerful, robust, disrupt, revolutionary, game-changing, innovative, smart, clever. The checklist's lexicon list (delve, leverage, robust, seamless, comprehensive, tapestry, landscape) overlaps on `robust` and `seamless` only — both banned by voice.yaml too, so no contradiction (the checklist never blesses a term voice.yaml bans; it flags all seven as bad, a strict superset relationship on the overlap). The checklist's own "Reconciliation note" states this overlap explicitly and correctly.

**3. Source caveats present.** The checklist's "Source caveats" section states plainly: "Several of the frequency claims behind this list ... trace to practitioner blog posts and informal frequency counts, not controlled studies, and should be read as credible working heuristics rather than peer-reviewed findings," and names PMC11443540 (matching the research's own citation) as "the strongest peer-reviewed anchor," explicitly scoping what it does and does not validate ("it does not itself validate every individual tell's frequency figure"). Heuristics are not presented as hard statistics anywhere in the file.

Additional verification: the checklist commits no em-dash violations itself —

```
$ rg -F "—" .context/praxis/templates/generator/de-ai-checklist.md
(exit 1 — zero hits)
```

## Phase Po — Portability (light-touch): PASS

```
$ rg -F -e 'SEK' -e 'wp-component-editor' -e 'tom-hopkins' .context/praxis/templates/generator/de-ai-checklist.md
(exit 1 — zero hits)
```

Also re-ran the generator's broader case-insensitive sweep (`SEK|wp-component-editor|wpce|section editor kit`) — zero hits, confirmed independently. The file names "an AI-skeptical developer audience" and "the Roots/Sage WordPress developer world" generically as its legitimate subject; it does not leak this project's brand, product name, or paths.

## Phase Q — Qualitative Review: PASS

Read the full deliverable (untracked file, `Read` used rather than `git diff`).

- **Self-containment**: confirmed. Every substantive claim (em-dash rule, lexicon table, discourse/structural/register tells, developer-tell strip-test, source caveats) is stated as content inside the file. `research-findings.md` and `voice.yaml` are named only in the opening provenance paragraph and cross-referenced from "Source caveats," never as a required companion read.
- **Rationale visible**: each category and the top-level framing ties back to the AI-skeptical-developer arena ("who read for specificity and treat generic confidence as a red flag") and the algorithmic-penalty thread ("platforms and feeds that increasingly deprioritise machine-extruded prose"). The lexicon table's "why flagged" column and the discourse/register bullets each state a reason tied to how a human developer reader would read the tell, not just a bare rule.
- **Checkability**: every bullet is phrased as a "Check: ... flag" test; the closing "How to run this checklist" section renders an explicit clean/flagged/flagged-developer-tell verdict procedure.
- **Scope containment**: verified via Phase S's `git status` — only the checklist file plus this task's own handoff bookkeeping changed.
- **Style adherence**: flowing prose throughout; markdown is used for headings, inline bold key-terms, and one genuinely tabular data structure (the lexicon table), consistent with the communication-style convention that reserves structure for actual structured data.

No qualitative issues found.

## Acceptance-Reasoning cross-check (folded into Phases C and Q): PASS

Independently re-verified each claim in the generator handoff's Acceptance Reasoning section against the deliverable and source files (not merely re-quoting the handoff):

- Tell-category heading spine: independently re-ran and matches the handoff's claimed spine exactly.
- Em-dash quote: independently re-ran the `rg -F` verbatim match; both lines carry the identical string, confirming the handoff's "no drift" claim.
- Lexicon reconciliation: independently read voice.yaml's full banned list and confirmed the handoff's characterization (overlap on robust/seamless, additive elsewhere, no contradiction) is accurate.
- Self-containment claim: independently read the full file end-to-end and confirmed no external read is required to apply any check.
- Portability anti-grep: independently re-ran both the task-prescribed sweep and the generator's broader sweep; both exit 1 with zero hits, matching the handoff's claim.

No handoff claim was contradicted by the deliverable.

# Verdict
verdict: pass
iteration: 1
