# Evaluator Result: cg-5-1

Task's `validations` array confirmed `[]` in `tasks/index.yaml` (line 157) before beginning — a markdown-only deliverable, no typecheck/lint/test/build/browser surface. Phases run per the evaluator prompt: S, P, C (retuned two-level spec-assumption-verification), Q always; Po light-touch/deliberate. Phase A, R, and Behavioural-S were explicitly out of scope for this task per the prompt and were not run.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase Results

## Phase S — Structural Verification

- `ls .context/praxis/templates/generator/derivative-generation.md` confirms the file exists.
- `git status` confirms the changed-file set is exactly: `derivative-generation.md` (untracked, new), `composition-diagram.md` (modified), plus this task's own bookkeeping (`handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md`, `handoffs/index.yaml`).
  ```
  Changes not staged for commit:
  	modified:   .context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/index.yaml
  	modified:   .context/praxis/templates/composition-diagram.md

  Untracked files:
  	.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/generator-result-1.md
  	.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/process-reflection-generator.md
  	.context/praxis/templates/generator/derivative-generation.md
  ```
  No application source, no `./content/` tree, no real derivatives, and no edits to `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`, `review/content-phase-review.md`, or the marketing corpus.
- Full read of `derivative-generation.md` confirms every required part is present as a distinct section: role/goal statement (opening paragraph, lines 1–3, AI-as-tool-and-critic, human-as-author-and-judge, serving the human's approval before shipping); context-loading read list (`## Context loading on startup`, lines 12–22, naming `angle.md` + `## Per-channel facet map`, `draft-v{n}.md`, `de-ai-checklist.md` as execution reads and the two marketing sessions + `research-findings.md` §5 as re-verification-only reads); the facet-map execution contract (`## The facet-map execution contract (load-bearing)`, lines 24–28); the three post classes with inferred-not-fielded stance (`## The three post classes and their inference`, lines 30–38); the set-shape / channel→post-class mapping (`## The set shape`, lines 40–44, explicitly not an N×channels×3-classes cross-product); the genuineness / no-copy-paste-repost discipline (`## Facet-differentiation and the no-copy-paste-repost discipline`, lines 46–56); the lighter de-AI pass (`## The lighter de-AI pass`, lines 58–64, derived from `draft-de-ai.md` D2 with the per-post-class weight framed as an authored A3 decision); the `./content/{piece}/derivatives/` layout convention (`## The ./content/{piece}/derivatives/ convention`, lines 66–84, with a worked frontmatter example); a Boundaries section (lines 86–96) and a `## What this step does NOT do` section (lines 98–110); and an output-format section (`## Output format`, lines 112–116). No required part is missing.

**Result: pass.**

## Phase P — Pattern-Parity

1. **Generator-template family parity.** Read `draft-de-ai.md` and `translate-to-angle.md` in full and compared directly against `derivative-generation.md`. All three share the same shape: a `# {template-name} — {Title}` H1; a role/goal opening paragraph naming AI-as-tool-and-critic / human-as-judge; a `## What this step is — and is not` (or equivalent "Is/Is not" bullets) opener; an ordered context-loading table; a set of working `##` sections specific to the step; a `## Boundaries` section paired with a `## What this step/loop does NOT do` section; and a closing `## Output format` section that folds the process-reflection instruction in rather than giving it its own heading (`derivative-generation.md` lines 112–116, matching `draft-de-ai.md:125–129` and `translate-to-angle.md:135–139` exactly). Prose density and heading granularity (10 `##` headings in `derivative-generation.md` vs. 11 in `draft-de-ai.md` and 9 in `translate-to-angle.md`) are comparable. It reads as instructions for a future executing agent throughout — no review-verdict language, no conversational-skill dispatch/frontmatter mechanics.
2. **Catalogue-registration shape parity.**
   ```
   $ rg -c '^### .generator/derivative-generation' .context/praxis/templates/composition-diagram.md
   1
   ```
   The backtick-aware H3 exists at line 783 (`### \`generator/derivative-generation.md\``). Read the full subsection (lines 783–798): it carries a "what it is" paragraph (785), a "What it contains" paragraph (787), a "Suited for" bullet list (789–792), an "Examples" bullet list (794–796), and a closing "Selection guidance" paragraph (798) — matching the catalogue's own `## How to add a new entry` preamble (line 20: "a one-paragraph 'what it is', a 'What it contains' paragraph..., a 'Suited for' bullet list, and an 'Examples' bullet list") and the identical shape both sibling subsections (`translate-to-angle.md` at 749, `draft-de-ai.md` at 766) use. The matching `## Template Reference` → Generator Templates one-line entry is confirmed at line 1155, inserted immediately after the `generator/draft-de-ai.md` line (1154) and before `generator/mechanical-sweep.md` (1156) — exactly where the generator's handoff claims. Both surfaces name `generator/derivative-generation.md` and agree on its shape and role.

**Result: pass.**

## Phase C — Source-Citation Spot-Check (two-level spec-assumption-verification)

**Level 1 — artefact/source-citation parity.** Independently re-ran the cited self-check greps against the live predecessor and corpus files:

```
$ rg -F -- '## Per-channel facet map' .context/praxis/templates/generator/translate-to-angle.md
## Per-channel facet map
$ rg -F -- 'is what Phase 5 derivative generation executes' .context/praxis/templates/generator/translate-to-angle.md
This map is set once, here, and is what Phase 5 derivative generation executes
$ rg -Fi -- 'inline highlight-and-ask' .context/praxis/templates/generator/draft-de-ai.md
- **Lighter — inline highlight-and-ask.** Ask (or let the human ask) a targeted question about one specific span...
- the critique point it resolves (quoted or closely paraphrased, with its source — heavy reviewer or inline highlight-and-ask — named)
$ ls .context/praxis/templates/generator/de-ai-checklist.md
.context/praxis/templates/generator/de-ai-checklist.md
$ rg -F -- 'derivative-of' .context/praxis/research/content-generation/research-findings.md
...Post class is inferred, not fielded: drive-to-article sets `derivative-of` to the anchor; native-value and probe omit it....
$ rg -F -- 'Post class is inferred, not fielded' .context/praxis/research/content-generation/research-findings.md
...(same line, exact match)
```

The `## Per-channel facet map` section is confirmed real in `translate-to-angle.md`, and its schema comment states verbatim that the map "is what Phase 5 derivative generation executes / against without re-deriving it" (the sentence wraps across a markdown line break — confirmed by direct read of lines 93–98, matching the generator's own note). The lighter review mode's actual heading in `draft-de-ai.md` is `**Lighter — inline highlight-and-ask.**` — the template names this mode correctly, not an invented name. `de-ai-checklist.md` exists at the cited path. The three post classes and the `derivative-of`-presence inference trace exactly to `research-findings.md` §5 (lines 33–39, the only occurrence in the whole research file) — read §5 in full and confirmed it contains nothing else beyond the emit-shape/inference material the template cites; §3 (lines 19–23, the de-AI research) was also read in full and confirmed flat across all content, not post-class-keyed, supporting the template's claim that no source supplies a per-post-class de-AI weight.

Also independently verified the genuineness quotes against the live marketing sessions:
```
$ rg -F -- 'never a teaser or a paraphrase' .../repurposing-engine-v1.md   → 1 hit, exact
$ rg -F -- 'not the same sentence reworded' .../repurposing-engine-v1.md   → 1 hit, exact
$ rg -F -- 'A post that only shrinks the article to fit is a repost, not a derivative' .../pillar-cluster-architecture-v1.md   → 1 hit, exact
```
Both block-quotes in the template (lines 50, 52) match the live sessions verbatim.

One minor, non-blocking observation (not a finding against the deliverable): the generator's "Lessons applied" narrative states "neither marketing session uses the terms 'drive-to-article,' 'native-value,' or 'probe' at all." A word-boundary check (`rg -ni '\bprobe\b' .../repurposing-engine-v1.md`) does return one hit — the compound "fit-probe" ("Bluesky and Mastodon were run as a near-free shared cross-post fit-probe"), a different usage unrelated to the three-post-class taxonomy. This is an overclaim in the handoff's background narrative, not in the template itself (`derivative-generation.md` never asserts session-absence of the word "probe" — it only correctly attributes the three-class taxonomy and the `derivative-of` inference to §5, which is independently confirmed true). No template correction is needed; noted for the record only.

**Level 2 — runtime re-verification instruction present.** Confirmed load-bearing. `derivative-generation.md`, "Context loading on startup" (lines 12–14): *"Read every source below live, at the start of your session — not from any paraphrase carried over in this template, a dispatching task, or a prior turn's memory. The corpus and the predecessor artefacts are the ground truth; if any of them disagrees with what this template says about it, the live file wins and you note the drift in your handoff."* This is reinforced per-section, each independently confirmed present: facet-map contract (line 26, "confirm that sentence still reads that way in the live `translate-to-angle.md` before you proceed"); post-class section (line 32, "re-read it live and confirm the wording below still holds"); genuineness section (line 54, "Re-read both sessions live and confirm this wording still holds before you rely on it"); de-AI pass section (line 60, "Confirm that heading still reads that way in the live `draft-de-ai.md` before you rely on it"). The template does not bake the corpus assumptions in as frozen fact — it carries the runtime re-read instruction at both the global and per-section level.

**Level 3 — per-post-class weight framed as authored, not read.** Confirmed at line 64: *"This is a design decision you make and record per piece, not a value you look up."* Independently verified §5 (lines 33–39) carries no de-AI material and §3 (lines 19–23) is flat/not post-class-keyed — the template's premise for treating the weight as authored rather than sourced holds.

**Result: pass.**

## Phase Q — Qualitative Review

Full `Read` of `derivative-generation.md` performed (untracked file, not visible in `git diff`).

- **Facet-map execution contract encoded** — stated as an auditable instruction at lines 8, 18 ("Execute against it; never edit it, never re-derive its assignments"), and 24–28 (load-bearing section, bold-flagged). No path re-derives channel assignments from the marketing corpus anywhere in the template.
- **Genuineness discipline load-bearing** — an entire dedicated section (lines 46–56), not an aside: both corpus quotes block-quoted and attributed, plus an operational strip-to-the-difference test with a worked failure description ("a repost wearing a derivative's clothes").
- **Lighter-pass correctly scoped** — defined by explicit contrast with the full blank-context `Explore` loop (line 58–60: "there is no sub-agent spawn here, no fresh-context critique pass"), derives from D2's actual heading, includes bias-to-hand-edit and re-inspect-delegated-fixes language mirroring `draft-de-ai.md`'s D4 discipline (line 62), and the per-post-class weight is explicitly an authored, recorded A3 decision (line 64).
- **Three post classes coherent** — drive-to-article (carries `derivative-of`, routes to anchor), native-value (self-contained facet, omits it), probe (tests an angle, omits it) all correctly defined (lines 34–36); `derivative-of` emission is correctly located downstream at log-emit — line 38: "that emission is log-emit's job (Phase 6), downstream of this step. What you own is the stance."
- **Set-shape / cardinality explicit** — lines 40–44 state the two axes are independent, the shape is one post per channel (not N×channels×3-classes), and channel→post-class assignment is "a per-piece judgement you make, not a fixed rule this template hardcodes," with a worked example and an instruction to record the choice.
- **Boundaries honest** — Boundaries section (lines 86–96) explicitly states: never edits the angle (88); never re-derives channel assignments (90); never produces a repost/teaser (92); never emits into the marketing tree (94); never consumes the change-rationale trail (96).
- **Style adherence** — flowing prose throughout; markdown reserved for inline code, one context-loading table (an established convention already used identically in `translate-to-angle.md`'s "Runtime corpus read-bundle" and `draft-de-ai.md`'s "Context loading on startup"), one worked YAML-frontmatter code block, and simple headings. No deviation from the family's established style.

**Acceptance-Reasoning cross-check.** All 11 enumerated items in the generator handoff's Acceptance Reasoning section were independently re-verified against `derivative-generation.md` directly (and, for item 11, against `composition-diagram.md`): role/goal statement, context-loading table with the execute-not-derive discipline, the facet-map execution contract's exact quoted language, the three post classes + inferred-not-fielded quote, the set-shape section's exact language, the genuineness section's block-quotes, the lighter de-AI pass's D2 citation and A3 framing, the `derivatives/` convention and its non-collision check, the runtime-reverification sentence (quoted verbatim in the handoff and confirmed to match the template exactly), the self-check grep outputs (re-run independently above, all matched), and the catalogue-registration confirmation (re-run independently above, both surfaces confirmed). No item was vacuous or contradicted by the deliverable.

**Scope containment**: confirmed under Phase S — only the declared deliverables (`derivative-generation.md`, `composition-diagram.md`'s registration) plus task bookkeeping were touched.

No issues found.

**Result: pass.**

## Phase Po — Portability (light-touch, deliberate)

```
$ rg -F -e 'SEK' -e 'tom-hopkins' -e 'sek.dev' .context/praxis/templates/generator/derivative-generation.md
(no output — 0 matches, exit code 1)
```

Zero hits. Ran deliberately per the prompt's instruction rather than default-skipping it. No brand/product/domain leak found beyond the framework's own established structure (the `.context/marketing/subjects/wp-component-editor/…` corpus paths and sibling-template references), which the prompt explicitly carves out as expected, not leakage.

**Result: pass.**

# Verdict
verdict: pass
iteration: 1
