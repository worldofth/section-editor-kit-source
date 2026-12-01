# Research: AI in design workflows — grounding for the frontend-exploration framework

**Date:** 2026-07-12
**Trigger:** Phase 5 of `sek-brand-application` (the SEK retheme) passed every mechanical gate but was aesthetically rejected (too warm, lavender focus wrong, semantic tokens flattened to raw hex). Before redoing it, we want a framework that explores frontend *before* applying a theme. This document is the grounding research for that framework.

**Method:** deep-research harness — 5 search angles → 23 sources fetched → 115 claims extracted → 25 verified by 3-vote adversarial check. Result: **18 confirmed, 2 refuted, 5 left unverified** (session limit killed the final verification batch and the automated synthesis step; synthesis below was written by hand from the confirmed claims). Confidence tags: **[confirmed]** = 3-0 or 2-0 adversarial vote; **[refuted]** = verifiers killed it; **[unverified]** = ran out of budget, treat as lead not fact.

---

## 1. Why Phase 5 failed — the diagnosis

The failure was structural, not an execution slip. A written spec asked an agent to make a taste decision that can only be made by looking.

### The convergence trap (this is exactly what happened)
UC Berkeley's iSchool ran 13 observed sessions of designers using AI interface-generation tools (Lovable et al.) and named six recurring breakdown types. Three are our failure verbatim ([Berkeley iSchool, 2026](https://ischool.berkeley.edu/projects/2026/aesthetic-taste-and-its-limits-breakdowns-prompt-mediated-design-user-interfaces)):

- **Convergence trap [confirmed]** — "systems default to generic, 'polished' styles" rather than the designer's specific intent. Their line: *"polished is not the same as personal."* The SEK retheme passed all gates *because* it was competently generic.
- **Tacit ceiling [confirmed]** — "aesthetic judgment resists verbalization entirely… designers often know what they want before they can articulate it." The #F4F0E9 → #F7F5F2 correction was invisible until rendered.
- **Vocabulary gap [confirmed]** — designers lack precise language for their intent up front.

(The other three breakdowns: execution gap, authorship disconnect, risk-reward freeze.)

The study's framing of the core tension: **"taste has to fit inside a sentence"** when relying on prompt/spec-based generation. That is the flaw in praxis-applying-a-theme — it demands the taste decision be fully expressed *before* anything renders. It can't be.

### It's the field's #1 open problem, not our outlier
- The most common challenge designers report with AI is **"unreliable output quality"** — the single most frequent answer in the [Designer Fund 2026 survey](https://designerfund.com/blog/ai-in-design-2026). **[confirmed]**
- The [State of AI Design 2026](https://stateofaidesign.com/) (900+ designers) names *"reliable output quality"* as the largest area for improvement. **[confirmed]**
- AI-generated output is **competent and on-brand but not novel** — it reproduces existing patterns rather than differentiating ([paddo.dev](https://paddo.dev/blog/claude-design-redesigned-itself/)). **[confirmed, 2-0]**

### The mechanism: no visual check in the agent loop
Anthropic's own agentic-coding guidance ([best practices](https://www.anthropic.com/engineering/claude-code-best-practices)): *"Claude stops when the work looks done. Without a check it can run, 'looks done' is the only signal available, and you become the verification loop."* **[confirmed]**

Phase 5 gave the agent type-check, lint, build, grep sweeps, PHPUnit — all machine-readable, all green, **none able to see colour.** The evaluator steps *did* screenshot the live site, but only to confirm "the spec was implemented" — there was no human-approved visual target to diff against. Screenshots as evidence-of-compliance, not screenshots as the gate.

Anthropic's prescribed loop: *"[paste screenshot] implement this design. take a screenshot of the result and compare it to the original. list differences and fix them."* **[confirmed]** The check that closes an *aesthetic* loop must be a visual diff against a reference the human already approved.

**The fix in one line:** the contract praxis pins against must be *a rendered artifact the human selected*, never prose. Prose can describe token *architecture*; it cannot carry token *values*.

---

## 2. Tooling worth adopting (that we're not using)

### Design-token architecture — validates the "flattened tokens" complaint
- **Semantic tokens must alias primitives, not restate raw values.** Nathan Curtis / EightShapes ([naming tokens](https://medium.com/eightshapes-llc/naming-tokens-in-design-systems-9e86c7444676)): aliasing localises change — a semantic token's value can be adjusted later without touching the base token's other uses. **[confirmed]** This is the canonical form of `--sek-color-surface: var(--sek-color-neutral-95)`.
- **Tokens Studio ships a working Style Dictionary → Tailwind v4 pipeline** ([sd-tailwindv4](https://github.com/tokens-studio/sd-tailwindv4/)): compiles JSON tokens into Tailwind `@theme` CSS. Explicit authoring rule: *"use token references `{path.to.token}`, not CSS variables."* **[confirmed]** Exists for exactly our React + Tailwind 4 stack.
- **Tailwind v4 requires `@theme inline` for semantic→primitive references** ([Tailwind docs](https://tailwindcss.com/docs/theme)): *"when defining theme variables that reference other variables, use the `inline` option"* — *"without `inline`, your utility classes might resolve to unexpected values."* **[confirmed]** We already switched to `@theme inline` in sba-5-1, so the mechanism is in place; what's missing is the authoring discipline (references not raw hex) at the `generate:tokens` layer — a **Phase 4** change, not Phase 5.

### Component workbench — Storybook MCP
- **Storybook ships an official React MCP server** ([blog](https://storybook.js.org/blog/storybook-mcp-for-react/)): `npx storybook add @storybook/addon-mcp` (Storybook 10.3+), serves at `http://localhost:6006/mcp`, connects to any MCP client incl. Claude Code — no Figma. Gives a coding agent structured access to component metadata (stories, API, docs) so it **reuses real components instead of inventing off-system ones.** **[confirmed]** Directly attacks design-system drift.
- **Caveat [refuted]:** the claim that this MCP implements a "test-and-escalate loop" (auto-fix mechanical failures, escalate judgement calls) was killed 0-3 as overstated. Storybook MCP gives the agent *eyes on the component library*, not a built-in human-judgement gate — we'd build that gate ourselves.

### Evaluation harness — the fidelity rubric
- EPAM's practitioner tool comparison ([here](https://www.epam.com/insights/ai/blogs/best-vibe-coding-tools-v0-lovable-bolt-replit-and-figma-make)) scored AI-generated UIs with a **binary checklist**: layout structure, spacing, typography, component presence, interaction states, data binding, visual hierarchy — each pass/fail, fidelity = % passed. **[confirmed, 2-0]** A ready-made evaluator rubric that decomposes "does it look right" into checkable sub-questions without pretending a grep can judge warmth.

---

## 3. Process patterns to encode

### Variant fan-out + human curation (the strongest validated pattern)
Anthropic's Claude design tool generates **three toggleable variants plus a README recommending which to ship** ([paddo.dev](https://paddo.dev/blog/claude-design-redesigned-itself/)). **[confirmed]** The shape to steal: generate N *real rendered* variants, human picks, the pick becomes the contract.

### Code/prototype-first over image-mockup-first
*"Prototypes are becoming a more central design output, and in some teams they're replacing mockups altogether"* ([Designer Fund](https://designerfund.com/blog/ai-in-design-2026)). **[confirmed]** This **demotes** the earlier "image-mockup-first exploration" idea to optional — rendered prototypes, not image-gen mockups, are where the field is landing.

### Studios keep humans at the end of the pipeline
Established studios use AI in early phases (discovery, ideation, prototyping) but exclude it from final deliverables ([House of GAI](https://www.houseofgai.com/blog/how-top-design-studios-use-ai)) — this claim was extracted but not in the verified top-25; treat as directional. Consistent with the overall picture: AI generates breadth early, humans hold judgement late.

### Half of designers ship AI-generated code to production
[State of AI Design 2026](https://stateofaidesign.com/): *"half of respondents have pushed AI-generated code to production."* **[confirmed]** AI-in-design has crossed from mockups into production code — a code-centric solo dev is on the mainline, not the fringe. (A stronger version — that the designer/engineer boundary has "collapsed" — was **refuted 1-2** as overclaimed.)

---

## 4. Implications for the framework (revised five-flow sketch)

| Flow | Verdict from research | Note |
|---|---|---|
| 1. Tokens as a reviewed deliverable (semantic→primitive aliasing) | **Strongly confirmed, canonical** | Fix belongs at Phase 4 `generate:tokens`, not Phase 5. Style Dictionary + `{ref}` syntax is the tool. |
| 2. Component workbench (atoms→organisms, hot token overrides) | **Confirmed** | Storybook MCP gives the agent structured eyes on the library. Build the human gate ourselves. |
| 3. Image-mockup divergence upstream of code | **Demoted to optional** | Field is prototype/code-first. Prefer rendered variants over image-gen mockups. |
| 4. UX ground truth pass, once | Weakly supported | Studios use AI early, humans late — consistent but no strong direct evidence. |
| 5. Capture-the-why loop | **Confirmed as the cure** | Directly addresses Berkeley's vocabulary gap + tacit ceiling — the accreting vocabulary is the framework's real long-term asset. |

**Net recommendation:** the load-bearing change is a **sequencing inversion**, not a new tool —

> render variants → human selects → the selection becomes the pinned contract → praxis applies against that rendered reference, with a screenshot-diff gate inside the agent loop.

Two tools worth adopting: **Storybook MCP** (agent-legible component library) and a **Style Dictionary token layer** (reference-based tokens). Two process patterns: **variant-fan-out + curation** and the **screenshot-diff loop**. One idea demoted: image-mockup-first.

---

## 5. Loose ends / follow-up research

Five claims were left **unverified** when the session limit hit — worth re-running the killed verification batch (resume run `wf_f35d176b-aa6` after a reset) if these become load-bearing:

- **Structured-data-beats-screenshot fidelity** — tools with direct access to structured design metadata (Replit 93%, Figma Make 92.5%, Bolt 88.5% avg fidelity) reportedly outperformed screenshot-only tools (Lovable 75%, v0 72%). If true, it argues Storybook MCP's structured access materially improves output. **[unverified — 2 votes errored]**
- **Iterative patching degrades code quality** — all five tools got ~80% of a design right easily, but the final 20% needed 3–10 refinement passes that eroded code quality through duplication/coupling. **[unverified — 3 votes errored]**
- **Design-tool-export → coding-agent selective-incorporation** as a viable solo-dev pipeline. **[unverified]**
- **Human-role-at-decision-points-only** (variant selection, scope approval) as the curation-gate pattern. **[unverified]**
- **Claude Design ingesting existing CSS** to ground output in the project's design system. **[unverified]**

## Source quality
Primary sources: stateofaidesign.com, designerfund.com/blog/ai-in-design-2026, Berkeley iSchool study, tokens-studio/sd-tailwindv4, tailwindcss.com/docs/theme, anthropic.com/engineering/claude-code-best-practices, storybook.js.org/blog/storybook-mcp-for-react, epam.com vibe-coding comparison. Supporting blogs listed inline above.
