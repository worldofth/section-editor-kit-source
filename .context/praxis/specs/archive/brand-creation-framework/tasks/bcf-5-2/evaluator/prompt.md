# Evaluator Prompt — bcf-5-2: Author shared brand-framework per-framework runner SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md file at `.frameworks/brand/routes/brand-framework/SKILL.md` (the brand framework's per-framework runner — the cornerstone Phase 5 task anchored on the discovery v1→v2 collapse lesson). The task's `validations` array is empty (`[]`); no `type-check`, `lint`, `test`, or `build` runs against this work.

You adapt `.context/praxis/templates/evaluator/prompt-markdown-only.md` — the markdown-only variant. Phases S, P, and Q run always. Phase Po is skipped with codified rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow). Phase R, A, C do not apply.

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

1. The task's `index.yaml` — confirm `validations: []`.
2. The task's `manifest.yaml` — confirm markdown-only evaluator variant + the eight S-sub-checks named in customisations.
3. The generator's latest handoff at `handoffs/generator-result-{N}.md` (highest-numbered iteration).
4. The deliverable at `.frameworks/brand/routes/brand-framework/SKILL.md`.
5. The canonical pattern source `.frameworks/discovery/routes/discovery-framework/SKILL.md` for Phase P.
6. The spec at `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements, Data Models / Session artefact section, Architecture Overview (NO-category-branching discipline), Acceptance Criteria (AC1 / AC4 / AC5 / AC10 / AC11).
7. The init SKILL at `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL**: read File 2 of 8 in full. Element 3's schema must mirror File 2's six-key YAML appendix byte-for-byte.
8. The static-context briefing at `tasks/bcf-5-2/generator/canonical-sources.md` — the verbatim quote of bcf-1-3 File 2 used as the schema-parity anchor.
9. The predecessor handoff at `tasks/bcf-1-3/handoffs/generator-result-*.md` (highest-numbered).

If `validations` is not empty, stop and flag.

---

## Phase S — Structural Verification

### S1 — File presence and length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/brand-framework/SKILL.md
```

The file must exist. Expect a file in the 250-400 line range. Discovery's runner is 169 lines; the brand runner adds three brand-extensions (Logic-Treatment + provenance-citations + visual-artefact authoring) plus a new Future-direction H2 plus extended Phase 2 and Phase 3 prose. A file under 200 lines is a finding (under-specified — likely missing brand-extensions); a file over 500 lines is a finding (scope drift).

### S2 — Frontmatter shape

Read first ~10 lines. Confirm:

- `name: brand-framework`
- `description:` — non-empty; names route purpose + trigger phrases
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Extra/missing/mistyped fields are findings.

### S3 — H2 section spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect exactly nine H2 sections in this order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Phase-Gated Session Flow`
5. `## The Four-Element Contract`
6. `## Future direction`
7. `## Boundaries`
8. `## What This Route Does NOT Do`

Plus an opening one-sentence role-statement between frontmatter and Philosophy. Missing or reordered sections are findings. Missing `## Future direction` is a High finding (the explicit Option C upgrade-target H2 is a documented brand-extension). Extra H2 sections beyond these eight (e.g., a `## Cross-Source Schema Parity` H2 hoisted into the body) are a finding — the parity discipline belongs inside Element 3's prose as the pin sentence, not as a separate top-level section.

### S4 — Phase-Gated Session Flow three-phase shape + verbatim phase gates

```
cd /data/projects/wp-component-editor/ && rg -n '^### Phase ' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect exactly three H3 phase sub-sections under `## Phase-Gated Session Flow`:

1. `### Phase 1 — Subject Load and Re-entry Check`
2. `### Phase 2 — Conversational Workshop Loop`
3. `### Phase 3 — Artefact Close`

Expect the canonical phase-gate sentence at least three times (one per phase): `Wait for user to explicitly approve moving forward, then proceed to Phase N.` (Phase 3 may end with the close-gate variant without the forward pointer.)

Missing or reordered phases are findings. Fewer than three phase-gate sentences is a Critical finding (the gates are load-bearing, not ceremonial — the SKILL must declare them).

### S5 — Four-Element Contract H3 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element ' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect exactly four H3 sub-sections under `## The Four-Element Contract`:

1. `### Element 1 — Re-entry Detection`
2. `### Element 2 — Coverage-Map Tracking` (or `Coverage-Map Tracking (Manual, v1)`)
3. `### Element 3 — Session-Artefact Format`
4. `### Element 4 — Commit Discipline`

Missing, renamed (semantic identity lost), or reordered Elements are findings.

### S6 — Cross-source schema parity audit (LOAD-BEARING)

This is the single most load-bearing audit for this task. Element 3's YAML appendix schema must mirror bcf-1-3 File 2's schema byte-for-byte on all six keys + nested subfield shapes.

**Paired-grep audit for the six keys.** Run these greps and confirm the SAME six keys appear in BOTH sources:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
```

Expect at least one hit per key per source. Element 3's YAML example block (a fenced ```yaml block within the Element 3 prose) must contain all six keys.

**Per-key audit table** — for each of the six keys, confirm the key name is hyphenated (NOT underscored) and confirm the nested subfield shapes match:

| Key | Element 3 hit | bcf-1-3 File 2 hit | Notes |
|---|---|---|---|
| `questions-deployed` | required | required | entry shape `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` |
| `lenses-touched` | required | required | array of lens id strings |
| `logic-treatment-tags` | required | required | entry shape `{artefact-name, tag, rationale}`; tag enum `logic | treatment` |
| `provenance-citations` | required | required | entry shape `{foundation-section}` |
| `session-retrospective-notes` | required | required | string |
| `re-entry-markers` | required | required | null OR `{predecessor, continuation-point}` |

For each key with a missing hit in Element 3, file a Critical finding (schema drift).

**Underscored variant audit** — confirm NO underscored variant appears in Element 3:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions_deployed|lenses_touched|logic_treatment_tags|provenance_citations|session_retrospective_notes|re_entry_markers|artefact_name|user_depth_flag|follow_up_emerged|confidence_on_answer|foundation_section|continuation_point' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect 0 hits. Any underscored variant is a Critical finding (hyphenation drift from bcf-1-3 File 2).

**Pin sentence audit** — confirm the canonical-source pin sentence appears in Element 3's prose:

```
cd /data/projects/wp-component-editor/ && rg -n 'mirrors.*init.*File 2|mirrors.*Data Models.*Session artefact|any drift is a finding' .frameworks/brand/routes/brand-framework/SKILL.md
```

Expect at least one hit naming the init File 2 source AND at least one hit with the "any drift is a finding" anchor. Missing pin sentence is a High finding.

### S7 — NO Category-Conditional Branching audit (LOAD-BEARING — the cornerstone discipline)

Run all three category-branching audit greps against the SKILL body:

```
cd /data/projects/wp-component-editor/ && rg -n 'if category' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'category ==' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'switch.*category' .frameworks/brand/routes/brand-framework/SKILL.md
```

All three MUST return 0 matches. ANY hit on ANY of the three is a Critical finding — this is the cornerstone discipline anchored on the discovery v1→v2 collapse lesson. The SKILL prose may name the category in factual descriptions (e.g., "when the framework's category is visual or system, the runner reads the framework definition's per-framework embedding-affordance description") but MUST NOT branch in pseudo-code or instructions.

If a Critical finding fires here, the verdict is Fail (regardless of other findings) and the generator must refactor the offending prose.

### S8 — Future-direction H2 + Boundaries + What-Route-NOT-Do

```
cd /data/projects/wp-component-editor/ && rg -n '^## Future direction' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Option C|in-composition|logic-treatment-prompt-style' .frameworks/brand/routes/brand-framework/SKILL.md
```

Confirm the `## Future direction` H2 is present (S3 already checked) and its prose names Option C as the v2 upgrade target. Missing Option C reference is a High finding.

For Boundaries, confirm each required statement appears (verbatim or close paraphrase):

- Runs in main conversation thread; single-voice; no sub-agents
- Three phase gates required for re-entry
- Scope is one framework per invocation (lazy context loading per AC11)
- NO category-conditional branching in SKILL body (asserted explicitly + named as auditable via `rg`)
- Does not run init (Pre-init Refusal handles missing-tree branches)
- Does not mutate question corpus or framework definitions
- Writes only the single artefact + standalone visual artefacts under `assets/working/{session-id}/` (Visual + System only)
- Commits per Element 4

For What-Route-NOT-Do, confirm each required negative-scope statement appears:

- Does not modify `.claude/` or `.frameworks/`
- Does not auto-dispatch to sibling routes
- Does not run validation commands beyond per-artefact `git add` / `git commit`
- Does not skip the commit step
- Does not synthesise across sessions
- Does not write coverage gaps to external ledger
- Does not branch on category

Missing required statements are findings (Medium for individual omissions; High for omitting multiple).

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's runner

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/discovery/routes/discovery-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/brand-framework/SKILL.md
```

Diff structure. Variance expected ONLY at the brand-extension surfaces:

- Context Loading: 9 loads in brand vs 7 in discovery (foundation existence check at step 4 + preferences read at step 9)
- Pre-init Refusal: 2 branches in brand vs 1 in discovery
- Phase 2 prose extended with visual-artefact authoring permission
- Phase 3 prose extended with Logic-Treatment tagging prompt + provenance-citations capture
- Element 3 YAML appendix extended with two new keys (`logic-treatment-tags`, `provenance-citations`) + canonical-source pin sentence
- New `## Future direction` H2 (between The Four-Element Contract and Boundaries)

Any other structural divergence is a finding without explicit brand-extension justification.

### P2 — Frontmatter parity

Confirm same field set (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`). Extra/missing fields are findings.

### P3 — Cross-source pattern parity for the YAML appendix shape

The Element 3 YAML example block's KEY ORDER must match bcf-1-3 File 2's key order. Read both and confirm the six keys appear in the same sequence: questions-deployed → lenses-touched → logic-treatment-tags → provenance-citations → session-retrospective-notes → re-entry-markers. Reordered keys are a finding.

---

## Phase Q — Qualitative Review

Read the deliverable end-to-end and assess against this task's domain:

### Q1 — Cross-source schema parity discipline (load-bearing)

Element 3's YAML appendix must mirror bcf-1-3 File 2 byte-for-byte. Beyond the structural S6 audit, qualitatively assess whether the Element 3 prose properly anchors the parity:

- Pin sentence naming both the init File 2 source AND the spec Data Models source
- Pin sentence carries the "any drift is a finding" anchor
- The nested subfield shapes match (e.g., `logic-treatment-tags` entry has `artefact-name` + `tag` + `rationale`; the `tag` enum is `logic | treatment`; `provenance-citations` entry has `foundation-section`)

Findings:

- Critical: any of the six required keys missing; any underscored variant; any extra key beyond the six; the pin sentence absent
- High: pin sentence present but anchors only one source (init OR spec, not both)
- Medium: nested subfield shape drift (e.g., `tag` enum has `hard | soft` instead of `logic | treatment`)

### Q2 — NO category-conditional branching discipline (load-bearing)

Beyond the S7 grep audit, qualitatively assess Phase 2's visual-artefact authoring permission prose. The prose MUST be authored as runtime-read-from-framework-definition guidance, not as `if category == visual` branching. The framework definition's Facilitator notes describe per-framework embedding affordances; the runner reads them verbatim and surfaces them in Phase 2.

Findings:

- Critical: any pseudo-code branching on category (matched by S7 greps)
- High: Phase 2 prose names per-framework affordances inline (e.g., enumerating "for semiotic-positioning use four-corner mermaid; for aaker-visual-bridge use HTML swatches; ..."). This is hardcoded category-aware variance — it should instead read "the framework definition's Facilitator notes describe per-framework embedding affordances; the runner reads them verbatim and surfaces them in Phase 2."
- Medium: ambiguous prose that could be read as either "runtime-read from framework definition" or "inline hardcoded per category"

### Q3 — Logic-Treatment Option A tagging discipline

Read Phase 3's Logic-Treatment tagging prompt. It must:

- Prompt the user with the canonical Option A wording (or close paraphrase) at session close
- Capture responses into the `logic-treatment-tags` YAML appendix array
- Reference the `logic-treatment-prompt-style: in-composition` preference as the gate for Option C alternative behaviour
- The Future-direction H2 names Option C as the v2 upgrade target

Findings:

- High: Logic-Treatment tagging prompt absent from Phase 3
- High: prompt present but does not capture `{artefact-name, tag, rationale}` subfields
- Medium: prompt doesn't reference the preference key or Option C upgrade target
- Medium: Future-direction H2 absent (caught by S8)

### Q4 — Provenance-citations capture discipline

Read Phase 3's provenance-citations prompt. It must:

- Prompt the user to name foundation.md H2 section titles the session drew from
- Capture into the `provenance-citations` YAML appendix array
- Reference the `foundation-impact` route as the downstream consumer of this data

Findings:

- High: provenance-citations prompt absent from Phase 3
- High: prompt present but doesn't capture `foundation-section` strings
- Medium: prompt doesn't reference the foundation-impact downstream consumer (would surface the rationale for the discipline)

### Q5 — Visual-artefact authoring permission (Visual + System)

Read Phase 2's visual-artefact authoring permission prose. It must:

- Name the permission applies when the loaded framework's `category` is `visual` OR `system`
- Reference the framework definition's Facilitator notes as the source of per-framework embedding-affordance descriptions
- Name inline-embedded affordances (mermaid blocks, HTML swatches, SVG, image references) landing in the session artefact's prose section
- Name standalone working artefacts landing at `.context/brand/subjects/{subject-id}/assets/working/{session-id}/`
- The `{session-id}` is the artefact filename without `.md`
- AC10 referenced explicitly (visual artefacts in Visual+System session artefacts)

Findings:

- High: Phase 2 prose lacks the visual-artefact authoring permission entirely
- High: prose names the permission but does not reference the framework definition's Facilitator notes as the affordance source (would couple the runner to per-framework variance, breaking the NO-branching discipline)
- Medium: standalone working artefact path not named (`assets/working/{session-id}/` is the prescribed location)
- Medium: AC10 not referenced explicitly

### Q6 — Per-framework commit discipline (Element 4)

Element 4 must enumerate the four commit-discipline steps and name the subject-line shape `{framework-id} session for {subject-id} (v{n})` (or `{framework-id} session update for {subject-id} (v{n})` for continue-routing).

Findings:

- High: any of the four steps missing
- High: staging uses `git add .` or `git add -A` instead of per-file `git add`
- Medium: when Logic/Treatment tags captured, commit body should name the count (not load-bearing but reflects the prescribed enhancement)

---

## Phase Po — Portability Grep

**Skipped.** Praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. Default-skip per `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po codification applies. Document the skip in your verdict.

---

## Phase R — Acceptance Reasoning Audit

Read the generator's `handoffs/generator-result-{N}.md` Acceptance Reasoning section. Run the two-pass audit:

**Pass 1 — Enumeration check.** Confirm each enumerable claim is present:

- Frontmatter: line numbers cited per field; `model: opus` confirmed
- Philosophy: section heading line cited; three-readers framing named
- Context Loading: 9 loads enumerated; foundation check at step 4 confirmed
- Pre-init Refusal: both branch headings cited; Branch 1 precedence confirmed
- Phase-Gated Session Flow: each Phase H3 heading cited; verbatim phase-gate sentence per phase cited
- Four-Element Contract: each H3 heading cited; **for Element 3 the six YAML appendix keys enumerated verbatim with subfield shapes; pin sentence cited**; for Element 4 the four commit-discipline steps enumerated
- Future-direction H2: heading line cited; Option C named
- Boundaries + What-Route-NOT-Do: each required statement cited
- **Cross-source schema parity verification**: explicit statement that Element 3 mirrors bcf-1-3 File 2 byte-for-byte; grep output confirming six keys present in both sources
- **NO-category-branching audit**: verbatim output of three rg commands, all returning 0 matches

Missing or boilerplate items are findings.

**Pass 2 — Verification check.** Independently re-read the relevant sections of `.frameworks/brand/routes/brand-framework/SKILL.md` and confirm Pass 1 claims hold. Discrepancies are findings.

---

## Verdict

Produce a structured verdict per `.context/praxis/templates/handoff/evaluator-result.md`:

- Pass / Fail / Retry
- Findings (per phase, with severity)
- Verbatim-output capture for any failing command (NEVER summarise; capture full output — especially load-bearing for S6 cross-source schema parity audit failures and S7 NO-category-branching audit failures)
- Recommended next steps if Fail or Retry

A Critical finding produces Fail. The two highest-stakes Critical-finding surfaces are S6 (cross-source schema parity drift) and S7 (NO-category-branching violation). Two or more High findings produces Retry. A single High plus multiple Medium findings produces Retry.

After completing evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not edit the deliverable.
You do not run `git commit`. The orchestrator owns git operations.
