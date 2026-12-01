# Evaluator Prompt — bcf-6-1: Author synthesise-system SKILL with multi-file bundle output

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md file at `.frameworks/brand/routes/synthesise-system/SKILL.md` (the brand framework's multi-file bundle synthesis route). The task's `validations` array is empty (`[]`), so no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always. Phase Po is skipped with documented rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow — the eighteen-consecutive-precedent default-skip per templates/evaluator/prompt-markdown-only.md Phase Po codification applies). Phase R does not apply. Phase A (Two-Pass Acceptance Audit) runs because the generator prompt prescribes Acceptance Reasoning Enumeration.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> Literal-brace search: `rg "{ }"` fails — use `rg -F`. For PCRE look-around, use `--pcre2`.
>
> Drop the `-E` flag from regex-pattern verification commands.

## Context Loading

Before beginning, read:

1. The task's `index.yaml` at `.context/praxis/specs/brand-creation-framework/tasks/bcf-6-1/index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm the markdown-only evaluator variant is declared in `customisations`.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/brand/routes/synthesise-system/SKILL.md`.
5. The canonical pattern source `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` for Phase P (Pattern-Parity).
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (the `synthesise-system` description); Data Models / Bundle outputs (the canonical schema source for voice.yaml + rules.json + tokens.json + bundle file list); Architecture Overview (Dual-format synthesis paragraph); Acceptance Criteria (AC6, AC11).
7. The shipped Phase 5 SKILLs at `.frameworks/brand/routes/brand-framework/SKILL.md` (Element 3 session-artefact schema), `.frameworks/brand/routes/category-retrospective/SKILL.md` (Element 3 category-synthesis schema), and `.frameworks/brand/routes/brand/SKILL.md` (orchestrator lazy-walk priority).
8. The predecessor handoff at `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-2/handoffs/generator-result-*.md` and `.context/praxis/specs/brand-creation-framework/tasks/bcf-5-3/handoffs/generator-result-*.md` (highest-numbered iterations).

If `validations` is not empty, stop and flag — this prompt does not handle mechanical validations.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/synthesise-system/SKILL.md
```

The file must exist. Expect a file in the 280-380 line range. Discovery's synthesise-foundation is 209 lines; the brand synthesise-system adds five documented extensions (multi-file bundle output across nine files; three-branch refusal; Five-Element Contract; external-standard alignments; conditional theme.json).

A file under 250 lines is a finding (under-specified — likely missing one or more bundle files in Element 1 or missing Element 5). A file over 450 lines is a finding (scope drift — likely pulling in rendering-implementation content that belongs in implementation guides, not the route SKILL).

### S2 — Frontmatter shape

Read the first ~10 lines. Confirm the YAML frontmatter between `---` delimiters carries exactly:

- `name: synthesise-system`
- `description:` — non-empty string; should name the route's purpose AND at least two trigger phrases
- `argument-hint: <subject-id> [target=wp]` (the `[target=wp]` optional slot must be present)
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

Missing or mistyped fields are findings. Missing the `[target=wp]` optional slot in argument-hint is a High finding — the route's optional theme.json output depends on this flag.

### S3 — Required section H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Expect exactly seven H2 sections in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init / Insufficient-Syntheses Refusal`
4. `## Phase-Gated Synthesis Flow`
5. `## The Five-Element Contract`
6. `## Boundaries`
7. `## What This Route Does NOT Do`

Plus an opening role-statement paragraph between the frontmatter and the first H2 (no heading, prose only). Missing or reordered sections are findings. Extra H2 sections (e.g., a `## Per-File Drafting Notes` borrowed from synthesise-foundation but un-adapted) are observation-only unless they introduce confusion or duplicate content from Element 1.

### S4 — Phase-Gated Synthesis Flow three-phase shape

```
cd /data/projects/wp-component-editor/ && rg -n '^### Phase ' .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve moving forward' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Expect exactly three H3 sub-sections under `## Phase-Gated Synthesis Flow`:

1. `### Phase 1 — Load`
2. `### Phase 2 — Draft Bundle Proposal`
3. `### Phase 3 — Human Acceptance and Write`

Each phase MUST end with the canonical gate sentence containing "Wait for user to explicitly approve moving forward" (verbatim grep target). Expect at least one hit per phase — minimum three hits total. Fewer than three hits is a Critical finding — collapsing a phase gate breaks the human-acceptance-before-write discipline.

Missing, renamed, or reordered phases are findings. Phase 3 must contain the human-acceptance gate before the bundle write; an autonomous Phase 2 → Phase 3 transition (no gate) is a Critical finding.

### S5 — Five-Element Contract H3 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Expect exactly five H3 sub-sections under `## The Five-Element Contract`:

1. `### Element 1 — Bundle Schema`
2. `### Element 2 — Regeneration Preservation`
3. `### Element 3 — Provenance Discipline`
4. `### Element 4 — Commit Discipline`
5. `### Element 5 — Transform-Not-Author`

Missing, renamed (losing semantic identity), reordered, or extra Element sub-sections are findings. Four-element contract (Element 5 absent or folded into Element 1) is a Critical finding — Element 5 Transform-Not-Author is the load-bearing brand-extension beyond discovery's four-element contract. Phrasing variance in subtitles is acceptable provided the semantic identity is unambiguous.

Within Element 1, confirm the nine required bundle files are enumerated (index.html, index.md, tokens.json, voice.yaml, rules.json, prompts/system-prompt.md + prompts/{content-type}.md, llms.txt, llms-full.txt) plus the conditional theme.json behind target=wp.

Within Element 5, confirm the four "does NOT" bullets operationalising transform-not-author (does not invent design tokens; does not author voice constraints; does not invent component rules; does not write per-content-type prompt examples beyond what sessions produced) are present.

### S6 — Cross-Source Schema Parity (load-bearing)

This is the brand-spec's sixth application of the cross-source-schema-parity lesson at weight 5. Run verbatim greps for each canonical-source identifier against the deliverable; each must return at least one hit.

```
cd /data/projects/wp-component-editor/ && rg -F "DTCG v1" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "Zeroheight" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "llms.txt" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "llms-full.txt" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "persona" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "voice-chart" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "tone-by-context" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "terminology-bank" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "do-dont-pairs" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "target=wp" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "theme.json" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "provenance-citations" .frameworks/brand/routes/synthesise-system/SKILL.md
cd /data/projects/wp-component-editor/ && rg -F "logic-treatment-tags" .frameworks/brand/routes/synthesise-system/SKILL.md
```

Each grep MUST return at least one hit. Absence is a Critical finding for the four external-standard identifiers (`DTCG v1`, `Zeroheight`, `llms.txt`, `llms-full.txt`) and the four-bundle-extension identifiers (`target=wp`, `theme.json`, `provenance-citations`, `logic-treatment-tags`). Absence is a High finding for the voice.yaml field-name identifiers (`persona`, `voice-chart`, `tone-by-context`, `terminology-bank`, `do-dont-pairs`).

Additionally, verify the voice.yaml schema enumeration in Element 1 matches `spec.md` Data Models verbatim. Read the spec's Data Models / Bundle outputs section and the SKILL's Element 1 voice.yaml description. The field set must agree byte-for-byte: persona, voice-chart (with five sub-fields: concepts, vocabulary, verbosity, grammar, punctuation), spectra, tone-by-context, terminology-bank (with three sub-fields: preferred, banned, synonyms), do-dont-pairs. Drift (a missing field; a renamed field; an added field beyond the canonical set) is a High finding.

Verify the rules.json schema in Element 1 matches the spec's shape: `{components: [{id, rules: [{type: do|dont|caution, statement, example}]}]}`. The `type` enum (do | dont | caution) is load-bearing — missing any of the three values is a High finding.

### S7 — Three-branch Pre-init / Insufficient-Syntheses Refusal

```
cd /data/projects/wp-component-editor/ && rg -n 'Branch 1|Branch 2|Branch 3|foundation absent|brand tree absent|insufficient' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Within the Pre-init / Insufficient-Syntheses Refusal section, expect:

- Three explicit branches named (Branch 1: foundation absent; Branch 2: brand tree absent; Branch 3: insufficient syntheses)
- Branch 1 takes precedence (the foundation check fires before the brand-tree check and the syntheses check)
- Branch 1's refusal message names `.context/discovery/subjects/{subject-id}/foundation.md` as the missing path and `/discovery discovery` + `/discovery synthesise-foundation` as the recovery path
- Branch 2's refusal message names `.context/brand/` as the missing tree and `/brand init {subject-id}` as the recovery path
- Branch 3's refusal message names the specific missing category synthesis files at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` and `/brand category-retrospective {subject-id} {category}` as the recovery path
- All three branches explicitly assert "no artefact was written" (or equivalent verbatim wording)

Two-branch Refusal (Branch 3 absent or folded into Branch 2) is a Critical finding — the three-branch shape is one of the five named brand-extensions. Missing any branch's verbatim recovery-path strings is a High finding.

### S8 — Boundaries + What-Route-NOT-Do required statements

```
cd /data/projects/wp-component-editor/ && rg -n 'lazy context loading|lazy-context-loading|AC11|≤ ?3|<= ?3|main conversation thread|main[- ]thread|transform[- ]not[- ]author|read-only|one subject' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Within Boundaries, confirm each required statement appears (in prose, not bullet form):

- Runs in main conversation thread; does not spawn sub-agents
- Three phase gates are required; Phase 2 → Phase 3 gate is the human-acceptance-before-write anchor
- Scope is one subject per invocation
- Write-scope is the bundle subdirectory only (`.context/brand/subjects/{subject-id}/system/`)
- Read-scope is bounded (three syntheses + foundation + registry + up to 24 session artefacts + optional preferences + optional existing bundle); does not pre-load all 24 framework definitions or full question corpus (AC11 lazy-context-loading)
- Commit-step is part of Phase 3's responsibility; one synthesise-system run = N bundle files = one commit
- Transform-not-author cross-reference to Element 5
- Prose-over-lists communication style reference

Within What-Route-NOT-Do, confirm at minimum these negative-scope statements: does-not-modify-sources, does-not-synthesise-across-subjects, does-not-auto-propagate, does-not-invent-content, does-not-pre-load, does-not-skip-commit, does-not-embed-brand-tooling-assumptions, does-not-produce-theme.json-without-target=wp, does-not-handle-unknown-target-values, does-not-run-validation-or-tests.

Missing any required statement in either section is a finding. Conflicting statements between sections (e.g., Boundaries claims one-subject-per-invocation but What-Route-NOT-Do says multi-subject allowed) are a Critical finding.

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's synthesise-foundation

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/discovery/routes/synthesise-foundation/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Diff the H2 / H3 structure. Variance is expected ONLY at the brand-extension surfaces:

- Context Loading: 9 loads in brand vs 5 in discovery (4 extra: target-flag parsing at step 2; sessions glob at step 7; existing-bundle read at step 8; lazy-context-loading bound declared at end)
- Refusal: 3 branches in brand vs 2 in discovery (the additional Branch 1 foundation absent)
- Element Contract: 5 elements in brand vs 4 in discovery (Element 5 Transform-Not-Author)
- Element 1: nine-file bundle schema in brand vs single-file foundation schema in discovery
- (Optional) Per-File Drafting Notes section may be omitted in brand or replaced by Element 1's inline schema enumeration

ANY other structural divergence is a finding. Phrasing variance within sections is acceptable; structural variance is not (without explicit brand-extension justification).

### P2 — Frontmatter parity

```
cd /data/projects/wp-component-editor/ && head -10 .frameworks/discovery/routes/synthesise-foundation/SKILL.md
cd /data/projects/wp-component-editor/ && head -10 .frameworks/brand/routes/synthesise-system/SKILL.md
```

Both should carry the same field set (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`). The brand SKILL's `argument-hint` additionally carries the `[target=wp]` optional slot — this is the documented brand-extension. Extra or missing fields beyond this expected variance are findings.

### P3 — Cross-source schema parity (deliverable ↔ spec.md Data Models)

```
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs|tokens.json|rules.json' .context/praxis/specs/brand-creation-framework/spec.md
cd /data/projects/wp-component-editor/ && rg -n 'persona|voice-chart|spectra|tone-by-context|terminology-bank|do-dont-pairs|tokens.json|rules.json' .frameworks/brand/routes/synthesise-system/SKILL.md
```

Compare the spec's Data Models / Bundle outputs section enumeration against the SKILL's Element 1 enumeration. Field-by-field byte-for-byte agreement is required. Drift on any voice.yaml sub-field, rules.json shape element, or bundle file name is a High finding.

### P4 — Session-artefact schema parity (deliverable ↔ bcf-5-2 runner)

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/synthesise-system/SKILL.md
```

The synthesise-system route reads the runner's session-artefact YAML appendix as its primary input. The six keys (and nested subfield shapes for `logic-treatment-tags` and `provenance-citations`) must appear in the synthesise-system SKILL where the route describes its source-artefact consumption. Drift means broken consumption at runtime. Cite the keys that mismatch; missing reference to the schema is a Medium finding (the SKILL should name the consumed schema explicitly, not just refer to "session artefacts").

### P5 — Category-synthesis schema parity (deliverable ↔ bcf-5-3 retrospective)

```
cd /data/projects/wp-component-editor/ && rg -n '^## Tensions held|^## Cross-framework patterns|^## Weight-promotion candidates|^## Emerging questions|^## Session citations' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/synthesise-system/SKILL.md
```

The synthesise-system route reads the three category syntheses. The five H2 section names must appear in the synthesise-system SKILL where the route describes its synthesis-file consumption (Phase 1 Load step or Element 3 Provenance Discipline). Drift means the route reads from sections that don't exist; missing reference is a Medium finding.

---

## Phase Q — Qualitative Review

Read the deliverable end-to-end and assess against this task's domain.

### Q1 — Bundle file completeness

Read Element 1 (Bundle Schema). Confirm the nine required bundle files are enumerated AND each carries a brief schema description that aligns with `spec.md` Data Models. The optional theme.json must be named with its conditionality on `target=wp` explicit.

Findings (Critical):

- Any required bundle file missing from Element 1's enumeration (index.html, index.md, tokens.json, voice.yaml, rules.json, prompts/system-prompt.md, prompts/{content-type}.md, llms.txt, llms-full.txt)
- The optional theme.json missing OR enabled unconditionally (without the `target=wp` flag dependency)

Findings (High):

- Per-file schema descriptions absent (the file is named but its shape is not described)
- Required content-types for `prompts/{content-type}.md` not enumerated (hero-headline, button, error-message, onboarding, social-post, blog-opener — the six the plan names)

### Q2 — Transform-not-author discipline operationalised

Read Element 5 (Transform-Not-Author). Confirm the four "does NOT" bullets are present (does not invent design tokens; does not author voice constraints; does not invent component rules; does not write per-content-type prompt examples beyond what sessions produced) AND each is accompanied by concrete rationale (why the discipline matters: idempotency under regeneration, audit trail, regeneration-preservation coherence).

Findings (Critical):

- Element 5 absent or folded into Element 1
- Transform-not-author phrasing present but unprincipled (no "does NOT" enumeration; no rationale)

Findings (High):

- Element 5 present but the rationale paragraph is boilerplate (does not name the three load-bearing reasons: idempotency, audit trail, regeneration-preservation coherence)
- The recovery shape (route names the gap and recommends the workshop-rerun route) absent — the discipline should be matched by a concrete recovery path when the workshop is incomplete

### Q3 — Regeneration-preservation discipline

Read Element 2 (Regeneration Preservation). Confirm the three rules are present (changes-only-on-update; preserve-human-edited-content; pause-on-conflict) AND the first-run-mode trivialisation paragraph closes the section.

Findings:

- Critical: Pause-on-conflict rule absent OR replaced with silent-overwrite or heuristic-reconcile behaviour
- High: Changes-only-on-update absent OR scoped to a single bundle file rather than per-file
- High: Preserve-human-edited-content absent OR weakened (e.g., "preserve unless preferred" rather than "preserve unless source has demonstrably moved")
- Medium: First-run-mode trivialisation not stated explicitly

### Q4 — Provenance discipline (citations walkability)

Read Element 3 (Provenance Discipline). Confirm: (a) every bundle file carries provenance citations in a comment / metadata block at the top; (b) citations are walkable (bundle file → session artefact → question / lens); (c) the citation format is specified (HTML comments for index.html; markdown comments or YAML/JSON metadata for the others); (d) free-floating bundle content without citations is named as a finding.

Findings:

- Critical: Citations absent from any bundle file (the provenance chain breaks at the omitted file)
- High: Citation format unspecified (the SKILL says "include provenance" without saying how — comment block, metadata field, etc.)
- High: Walkability claim absent (the SKILL doesn't say a reader can trace from bundle → session → question)
- Medium: Inline provenance parentheticals in bundle body prose not mentioned (only the top-of-file citation block is named)

### Q5 — Schema parity with external standards

Read Element 1's enumeration of DTCG v1, Zeroheight, llms.txt, and the voice.yaml schema. Verify each external standard is named verbatim AND its alignment is described concretely (not just "tokens.json follows DTCG v1" without naming the three-tier model, lifecycle metadata extensions, etc.).

Findings:

- High: DTCG v1 named but the three-tier model (primitive / semantic / component) not described
- High: Zeroheight named but the do/don't/caution structured-data shape not described (the JSON shape `{components: [{id, rules: [{type, statement, example}]}]}` is the load-bearing description)
- High: llms.txt named but the convention's purpose (AI-crawler index; under-5K-token target) not described
- Medium: voice.yaml schema enumerated but sub-field shapes (voice-chart's five sub-fields; terminology-bank's three sub-fields) not specified

### Q6 — Lazy-context-loading discipline preservation

Read the Context Loading section's closing paragraph and the Boundaries section. Confirm the route declares and honours a bounded read scope: three syntheses + foundation + registry + up to 24 session artefacts (highest version per framework) + optional preferences + optional existing bundle. Confirm the route does NOT pre-load all 24 framework definition files or the question corpus.

Findings (Critical):

- Route reads any framework definition file at `.context/brand/frameworks/{framework-id}.md` (pre-load violation; the runner's concern)
- Route reads any question corpus at `.context/brand/questions/{framework-id}/` (pre-load violation; the runner's / review-questions' concern)
- AC11 not referenced explicitly in Boundaries

### Q7 — Single-voice main-thread operation

Read the Philosophy section and Boundaries. Confirm the synthesise-system route is single-voice main-thread; does NOT spawn sub-agents; the commit step is the route's own version-control discipline, not invocation of another skill.

Findings:

- Critical: Any Task tool invocation or sub-agent dispatch described (the route must run in main thread)
- High: Any "imports", "extends", or "inline-call" pattern against a sibling SKILL — the dispatch boundary is the slash-command surface
- Medium: Ambiguous prose about whether the route runs siblings inline vs dispatches via slash command (synthesise-system itself is not a dispatcher — it has no dispatch surface — but the boundary discipline should still be named)

### Q8 — Visual-rich HTML rendering description

Read the Element 1 description of `index.html`. Confirm the rendering discipline is named: inline colour swatches, type samples, simple diagrams (mermaid or inline SVG), no external script dependencies, CSS inline or in a single embedded `<style>` block, opens in a browser without setup.

Findings (Medium):

- HTML rendering specifications absent (the file is named but its rendering shape is not described)
- External dependency mention (the file requires `<script src="...">` or `<link rel="stylesheet" href="...">` to render) — this breaks the portable-bundle discipline

---

## Phase Po — Portability Grep

**Skipped.** The deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. The eighteen-consecutive-precedent default-skip codified in `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po applies. Document the skip in your verdict.

---

## Phase A — Two-Pass Acceptance Audit

The generator prompt prescribes Acceptance Reasoning Enumeration in Step 6. Run the two-pass audit.

### Pass 1 — Handoff substantiveness

Read the generator's `handoffs/generator-result-{N}.md` Acceptance Reasoning section. Confirm:

- **Not boilerplate.** A section that summarises ("all gates present, all elements structural") without naming the specific contract elements is a finding.
- **Maps each prescribed contract element to a verifiable file location.** The section must enumerate: phase gates (line numbers cited per gate), frontmatter (line numbers per field), Philosophy framings, Context Loading 9 loads, three-branch Refusal, Five-Element Contract elements + per-element content, cross-source schema parity claims, Boundaries statements, What-Route-NOT-Do statements.
- **Covers every required element.** Cross-reference the generator prompt's Step 6 list; a handoff that names half the elements is a finding.

### Pass 2 — Independent verification

For each enumerated claim, independently re-read the relevant section of `.frameworks/brand/routes/synthesise-system/SKILL.md` and confirm the handoff's claim holds. Specifically verify:

- The three phase gates' verbatim sentences match the handoff's citations
- Element 1's nine-file enumeration matches `spec.md` Data Models / Bundle outputs (run `rg -F` for each file name)
- Element 5's four "does NOT" bullets are present with rationale
- The three Refusal branches are present with verbatim recovery-path strings

Contradictions between Pass 1 enumeration and Pass 2 verification are findings. Quote both the handoff's claim and the contradicting file evidence.

---

## Verdict

Produce a structured verdict per `.context/praxis/templates/handoff/evaluator-result.md`:

- Pass / Fail / Retry
- Findings (per phase, with severity)
- Verbatim-output capture for any failing command (NEVER summarise; capture full output)
- Recommended next steps if Fail or Retry

A Critical finding produces Fail. Two or more High findings produces Retry. A single High plus multiple Medium findings produces Retry. All-Medium-or-Low produces Pass with findings recorded.

After completing all evaluation work, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not edit the deliverable. You do not write the SKILL.md. You report findings; the generator (on Retry) or the orchestrator (on Pass) decides what happens next.

You do not run `git commit`. The orchestrator owns git operations.
