# De-AI tell checklist

A standing reference for spotting the writing patterns that mark prose as machine-authored to an AI-skeptical developer audience. This file is self-contained: run it against a passage without opening any other document. It exists for the draft-de-AI co-authoring loop's drafter and its blank-context reviewer, and for the lighter pass a derivative-generation step runs later.

## Why this checklist exists

This is not a generic style guide. It targets one arena: writing aimed at AI-skeptical developers (the Roots/Sage WordPress developer world this content speaks to) who read for specificity and treat generic confidence as a red flag, plus the platforms and feeds that increasingly deprioritise machine-extruded prose. A passage that trips these tells pays a double cost: the reader's trust drops before they finish the paragraph, and the piece is more likely to get filtered downstream by the audience's own skepticism reflex. The checklist exists so that cost is caught before publish, not after.

Two provenance notes, so the claims below are traceable rather than asserted: the tell inventory is drawn from research into human-AI co-writing prior art (punctuation, lexicon, discourse, structural, and register tells, plus the developer-specific tell), and the punctuation/lexicon sections are reconciled against a brand voice system's hard punctuation rule and banned-terms list so the two do not contradict each other. See "Source caveats" at the end for how solid that research is.

## Read this one first: the developer tell

Before the five categories below, one tell gets its own section because the research names it as the highest-signal tell for this specific audience: **generic confidence with a low insight-to-word ratio reads as outsourced thinking**, and outsourced thinking is the credibility killer for a developer reader. A developer can forgive an em dash. A developer does not forgive a paragraph that sounds certain and says nothing they could not have guessed.

**How to check it.** For every paragraph in the passage, strip out the specific nouns: tool names, version numbers, command strings, error messages, file paths, dates, named decisions with a stated reason. Now reread what is left.

- If the paragraph still carries its full meaning, it was never doing any work. Flag it.
- If removing those nouns leaves an empty shell ("this approach offers significant benefits for your workflow"), the paragraph is confidence without insight. Flag it.
- A paragraph passes when its claims survive only because of the specifics it names, not despite their absence.

This is the override check: run it even when a passage clears every category below cleanly, and treat a hit here as more serious than any single lexicon or punctuation hit.

## The five tell categories

Each category below is checkable: a reader should be able to render a flag/no-flag verdict per sentence or paragraph, not just absorb a vibe.

### 1. Punctuation

- **Em dash.** No em dashes, ever. This is a hard rule, not a style preference: the em dash is one of the most-cited AI-writing tells for this audience, and the brand voice system this checklist reconciles against states it exactly this way: "no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses." Check: search the passage for the character itself. Any hit is a flag. Zero tolerance, not a frequency threshold.
- **Mid-clause semicolons stitching two independent clauses.** A semicolon joining "here is a claim; here is a second claim that restates or softly extends it" is a generated-prose tell when a full stop would read more like a human choosing where a thought ends. Check: find every semicolon outside code, then ask whether the clause after it could stand as its own sentence with nothing lost. If yes, flag the semicolon.
- **Colon-restatement.** A colon that introduces a restatement of the clause before it ("the tool is fast: in other words, it saves time") rather than a concrete instance, a list, or a specific consequence. Check: find every colon, then ask whether what follows names something specific (a value, an item, a mechanism) or just repeats the claim in different words. Flag the restatement case.

### 2. Lexicon

Flag these words on sight. They read as machine-authored because they are high-frequency in AI output and low-specificity in what they actually claim:

| Word | Why it is flagged |
|---|---|
| delve | Signals AI output at high frequency; near-zero information content |
| leverage | Vague-verb substitute for a concrete action verb (use, build, run) |
| robust | Unearned strength-claim with no stated mechanism |
| seamless | Unearned smoothness-claim with no stated mechanism |
| comprehensive | Scope-claim that substitutes for naming what is actually covered |
| tapestry | Ornamental abstraction with no concrete referent |
| landscape | Ornamental abstraction ("the landscape of X") standing in for a specific list |

Check: grep the passage, case-insensitive, for each word as a whole-word match. Any hit is a flag; there is no acceptable frequency for this list.

**Reconciliation note.** This lexicon is checked against a brand voice system's banned-terms list, and the two do not contradict: the voice system independently bans `seamless` and `robust` as brand-inappropriate hype-claims, `frictionless` and `effortless` as the same shape, and `easy`/`simple` when used as a claim rather than a description. It also bans `powerful`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, and `clever` for the same reason: they assert a superlative rather than pointing at a specific mechanism. None of those brand-specific bans conflicts with anything on this checklist's AI-tell list; they overlap on `robust` and `seamless` and are additive everywhere else. When authoring against a different voice system, re-run this reconciliation rather than assuming it still holds: confirm the new system's banned list does not contradict (does not explicitly permit) any word flagged above.

### 3. Discourse

- **Furthermore / Moreover / Additionally as a sentence opener.** Check: flag any sentence that opens with one of these three words. A human writer varies connectives or drops them; an AI default is to chain paragraphs with one of these three.
- **"It's important to note (that)."** Check: flag the phrase verbatim, including close variants ("it's worth noting," "it should be noted that"). It never adds information; it only announces that information is coming.
- **Forced triads.** Check: flag any list of exactly three items, especially adjectives or short noun phrases, that appears to exist because three feels complete rather than because the passage has exactly three things to say ("fast, reliable, and scalable"). A genuine triad names three specific, unequal things; a forced one is interchangeable with a pair or a four.
- **"In conclusion" / "In summary" as a closing move.** Check: flag either phrase when used to close a section. Developer-facing writing earns its ending by finishing the point, not by announcing the ending.
- **"Not only X but (also) Y."** Check: flag the construction. It is a rhetorical amplifier that adds emphasis without adding a fact.

### 4. Structural

- **Burstiness deficit.** Human sentence length varies a lot, sentence to sentence, within a paragraph. Generated prose tends toward a narrow band. Check: count words per sentence across a paragraph. If every sentence in a passage falls within roughly the same 8-10 word band with no short punches or long build-ups, flag the passage for uniformity, not for any single sentence's length.
- **Specificity deficit.** Check: for each paragraph, ask whether it names at least one thing a reader could look up or verify (a tool, a version, a command, a file path, a number, a date, an error string). A paragraph with zero such anchors is a flag regardless of how confident it sounds; see "the developer tell" above, which this deficit feeds directly.

### 5. Register

- **RLHF politeness tells.** Check: flag "great question," "I hope this helps," "happy to help," and reflexive affirmations ("you're right to ask," "that's a great point") before answering. Developer-facing writing states the answer; it does not compliment the question first.
- **Reflexive hedging as filler.** Check: flag "generally speaking," "it's worth noting," and similar softeners when they are not flagging a genuine, named uncertainty (a version dependency, a platform difference, an edge case) but are instead just padding the sentence's confidence down by habit. A hedge that names the actual condition it hedges against is fine; a hedge that names nothing is a flag.

## How to run this checklist against a passage

1. Read the passage once, straight through, for feel.
2. Run the developer-tell strip-test on every paragraph.
3. Run the five categories' checks in order, marking each hit with its category and the exact span.
4. Render a verdict: **clean** (no hits), **flagged** (hits present, with the list), or **flagged, developer-tell** (the strip-test failed, which overrides a clean result on the five categories because the research names it as the strongest audience-specific signal).
5. A flagged passage gets hand-edited, not machine-rewritten. Delegating the fix back to an AI re-enters the same flattening pass that produced the tell in the first place; surgical human edits to the flagged span are the fix, and any edit that is delegated back should be re-inspected against this same checklist afterward.

## Source caveats

Treat the tells above as a checkable heuristic list, not as a set of hard statistics. Several of the frequency claims behind this list (how often a given word or construction appears in AI output relative to human writing) trace to practitioner blog posts and informal frequency counts, not controlled studies, and should be read as credible working heuristics rather than peer-reviewed findings. The strongest peer-reviewed anchor behind this checklist is a human perception study on detecting AI-authored text (indexed as PMC11443540 in the source research), which supports the general claim that readers can and do detect machine authorship and that detection erodes trust; it does not itself validate every individual tell's frequency figure. Use the checklist as a disciplined "does this read as machine-authored" pass, not as a scientifically-weighted score.

One further finding worth carrying into how this checklist gets used: reader skepticism about AI involvement collapses specifically when a piece reads as "the AI wrote the whole thing," and it largely disappears under a limited-involvement framing (a human author using AI as one tool among several, with the human's own voice dominating the result). That is the case for treating this checklist as a drafting and review aid inside a human-led process, not as a justification for full delegation.
