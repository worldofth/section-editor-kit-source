## What was implemented

Authored the standing de-AI tell-checklist reference asset at `.context/praxis/templates/generator/de-ai-checklist.md`. This is a pure content deliverable (no frontmatter, no dispatch mechanics) meant to be read verbatim at runtime by the draft-de-AI co-authoring loop (cg-3-2, not yet authored) and its blank-context reviewer, plus a lighter pass in the Phase 5 derivative-generation step.

The file opens with a framing statement grounding why detectable AI-authorship costs credibility specifically for an AI-skeptical developer audience plus algorithmically-penalised distribution, then gives the developer-specific "outsourced thinking" tell its own prominent section (placed first, before the five categories, per the task's instruction that it get "prominent treatment, not a buried bullet"), then the five tell categories (punctuation, lexicon, discourse, structural, register) each with concrete checkable tests, then a short "how to run this checklist" verdict procedure, then the source caveats distinguishing practitioner-blog heuristics from the one peer-reviewed anchor (PMC11443540).

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/templates/generator/de-ai-checklist.md` — new file. The standing de-AI tell checklist: framing, developer tell (prominent), five tell categories with checkable tests, run-procedure, source caveats.
- `/data/projects/wp-component-editor/.context/praxis/specs/content-generation/tasks/cg-3-1/handoffs/process-reflection-generator.md` — new file. Process reflection per the task's required output.

No registry or index was backported; the task prompt is explicit that this asset is not registered in `composition-diagram.md` (it is a reference asset, not a generator-prompt template `create-next-tasks` selects from), and I did not touch that file. Confirmed via `git status` at the end of the session: only the checklist file and this handoff tree are new; no other file in the repo changed.

## Deviations

None. The task prompt's contract was followed as specified: one file authored, self-containment plus rationale-citation as the retuned schema-conformance contract (there being no canonical schema for this novel asset type), portability sweep run, `composition-diagram.md` untouched, no progress-index or task-status writes, no git staging/commits.

One judgment call worth naming (not a deviation from instructions, but a design decision the prompt left open): where to place the developer-tell section for maximum prominence. I placed it as its own H2 section immediately after the framing statement and before the five tell categories, rather than as a closing "meta-tell" or a call-out box within the register category. Rationale: research findings name it as "the highest-signal tell for developers" and "the credibility killer," so leading with it (right after the reader is told why the checklist exists, before any of the five categories) gives it top billing and frames it as the override check the five categories feed into, which the "How to run this checklist" section makes explicit (step 4: "flagged, developer-tell" overrides a clean five-category result).

## Acceptance Reasoning

**Tell categories present.** All five plus the developer tell are present as distinct, named sections in the file: "Read this one first: the developer tell" (H2), then "1. Punctuation," "2. Lexicon," "3. Discourse," "4. Structural," "5. Register" (H3s under "The five tell categories" H2). Structural grep confirms the exact heading spine:

```
$ rg -n '^#{1,3} ' .context/praxis/templates/generator/de-ai-checklist.md
1:# De-AI tell checklist
5:## Why this checklist exists
9:## Read this one first: the developer tell
16:## The five tell categories
18:### 1. Punctuation
23:### 2. Lexicon
32:### 3. Discourse
39:### 4. Structural
43:### 5. Register
47:## How to run this checklist against a passage
54:## Source caveats
```

Six substantive content sections (developer tell + five categories) sit between the framing and the caveats, matching the task's "at minimum" list plus the developer tell's own prominent placement.

**Source tracing.**
- Punctuation: em-dash tell, mid-clause semicolons, colon-restatement — all three named in research-findings.md Section 3's tell inventory ("punctuation (em-dash, mid-clause semicolons, colon restatement)"). The em-dash rule is quoted verbatim against the live voice.yaml file, confirmed by direct string match:
  ```
  $ rg -F "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses" \
      .context/brand/subjects/wp-component-editor/system/voice.yaml \
      .context/praxis/templates/generator/de-ai-checklist.md
  .context/brand/subjects/wp-component-editor/system/voice.yaml:  punctuation: "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses"
  .context/praxis/templates/generator/de-ai-checklist.md:- **Em dash.** No em dashes, ever. ... states it exactly this way: "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses." ...
  ```
  Both lines carry the identical rule string; no drift.
- Lexicon: delve, leverage, robust, seamless, comprehensive, tapestry, landscape — all seven are the exact set research-findings.md Section 3 names ("lexicon (delve, leverage, robust, seamless, comprehensive, tapestry, landscape)"). Reconciled against voice.yaml's `terminology-bank.banned` list (solution, page builder, component, block, custom, content type, seamless, frictionless, effortless, easy, simple, powerful, robust, disrupt, revolutionary, game-changing, innovative, smart, clever): `robust` and `seamless` are the overlap (doubly flagged, no contradiction), and none of voice.yaml's other banned terms conflicts with (explicitly permits) any word on the AI-tell lexicon. The checklist's Reconciliation note states this explicitly and instructs a re-check when the checklist is applied against a different brand voice system in a future project.
- Discourse: Furthermore/Moreover, "it's important to note," forced triads, "In conclusion," "not only X but Y" — all five named verbatim in research-findings.md Section 3 ("discourse (Furthermore/Moreover, 'it's important to note', forced triads, 'In conclusion', 'not only X but Y')").
- Structural: burstiness deficit (sentence-length variance) and specificity deficit (name tools/numbers/dates) — both named in research-findings.md Section 3 ("structural (burstiness deficit ... specificity deficit ...)").
- Register: RLHF politeness, "great question" — named in research-findings.md Section 3 ("register (RLHF politeness, 'great question')"); I added the closely-related reflexive-hedging/affirmation tell research names in its Section 3 co-writing-prior-art paragraph ("the blank-context reviewer ... will tend to 'correct' deliberately spiky voice choices").
- Developer tell: "generic confidence with low insight-to-word ratio reads as outsourced thinking" is quoted near-verbatim from research-findings.md Section 3 ("Developer-specific tell: generic confidence with low insight-to-word ratio reads as outsourced thinking - the credibility killer"), given its own H2 and an explicit strip-test procedure, and named as the override in the run-procedure's step 4.

**Self-containment claim.** The finished file needs no companion read: every substantive claim (the em-dash rule, the lexicon table, the discourse/structural/register tells, the developer-tell strip-test, the source caveats) is stated as content inside the file itself. The two source files (research-findings.md, voice.yaml) are named only in the "Why this checklist exists" provenance paragraph and the caveats section as *provenance*, not as required companion reads — the file states "See 'Source caveats' at the end for how solid that research is," which points to the caveats section within the same file, not to an external document. A reader opening the checklist mid-draft can run every check without opening research-findings.md or voice.yaml.

**Portability anti-grep.** Ran a case-insensitive sweep for the authoring project's brand/product strings:
```
$ rg -in "SEK|wp-component-editor|wpce|section editor kit" .context/praxis/templates/generator/de-ai-checklist.md
(exit 1 — zero hits)
```
Zero hits confirmed. The file references "an AI-skeptical developer audience," "the Roots/Sage WordPress developer world," and "a brand voice system" / "a brand voice system's banned-terms list" generically, without naming the authoring project, its brand name, or any live domain, consistent with the task's framing that the audience description is legitimate content while the project identifier is not.

**Structural/self-check commands run (full list, for evaluator replay):**
```
rg -F "—" .context/praxis/templates/generator/de-ai-checklist.md            # 0 hits: the file itself commits no em-dash violations
test -f .context/praxis/research/content-generation/research-findings.md    # exists
test -f .context/brand/subjects/wp-component-editor/system/voice.yaml       # exists
rg -F "<em-dash rule verbatim>" voice.yaml de-ai-checklist.md               # both lines match, quoted above
rg -in "SEK|wp-component-editor|wpce|section editor kit" de-ai-checklist.md # 0 hits
rg -n '^#{1,3} ' de-ai-checklist.md                                        # heading spine, quoted above
git status --porcelain                                                     # only the new checklist file (plus this handoff tree)
```

## Lessons applied

The task's `lessons` array for cg-3-1 is empty (confirmed by direct read of `tasks/index.yaml`'s `cg-3-1` entry: `lessons: []`). No lessons were prescribed to apply.
