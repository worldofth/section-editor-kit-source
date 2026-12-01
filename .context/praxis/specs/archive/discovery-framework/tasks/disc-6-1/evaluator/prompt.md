# Evaluator: category-retrospective SKILL.md

You are evaluating the generator's output for disc-6-1: `.frameworks/discovery/routes/category-retrospective/SKILL.md`. Markdown-only deliverable; `validations: []`. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` with task-specific tuning for cross-source schema parity (across discovery-identity, init's File 2, init's File 3), human-approval gate placement, write-scope discipline, tension-holding semantics, and three-phase structure.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

Task's `lessons` array is `[acceptance-criteria, two-pass-acceptance-audit, conversational-vs-autonomous]`. Run S, P, Po, Q, A. Skip C (no `spec-assumption-verification`).

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/category-retrospective/` — confirm SKILL.md exists.
2. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/category-retrospective/SKILL.md` — confirm exactly eight H2 headings in the canonical order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Retrospective Flow, The Three-Element Contract, Per-Category Facilitator Notes, Boundaries, What This Route Does NOT Do.
3. `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/category-retrospective/SKILL.md` — confirm three phase H3s (Phase 1, Phase 2, Phase 3) and three element H3s (Element 1, Element 2, Element 3). **Count is three-and-three, not four-and-four** — the retrospective deliberately has one fewer phase and one fewer element than the session skills.
4. `cd /data/projects/wp-component-editor/ && git status` — only declared deliverables and bookkeeping.

## Phase P — Pattern-Parity

The retrospective composes patterns from three praxis sources (pause, compact-lessons, create-spec) and consumes Element 4 schemas from four session skills plus init's templates. There is no single canonical sibling to diff against — parity is against multiple sources' individual patterns.

1. **Phase gate count**: at least three hits for `wait for user` (one per phase).
   ```
   cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect a count of at least 3.

2. **Frontmatter shape parity**: six fields. `name: category-retrospective`. `description` opens with the documented sentence and carries the retrospective-specific trigger phrases. `argument-hint: <subject-id> <category>`. `user-invocable: true`. `model: opus`. `effort: max`.

3. **Heading convention parity** with the session skills: H2 for top-level sections, H3 for Phase and Element subsections, prose-over-lists convention holds.

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/category-retrospective/
```

Zero hits expected.

## Phase Q — Qualitative Review

1. Re-read SKILL.md in full.
2. Internal coherence (cross-references between elements, no half-edits, no leftover placeholders, Boundaries names scope as **one subject and one category**).
3. Trigger-phrase discrimination: category-retrospective-specific cluster (retrospective, aggregate, synthesise category, mutate corpus) rather than generic.

### Cross-source schema parity grep (load-bearing)

The retrospective reads Element 4 of the four session skills and writes against init's File 3 category-synthesis template. Parity failure here corrupts every retrospective at runtime.

1. **Element 4 appendix-key parity** — the retrospective's Element 1 (Signal Aggregation) should reference the five hyphenated keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`) when documenting what it reads. Grep for each key in the new SKILL.md and in discovery-identity:

   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u > /tmp/disc-6-1-eval-keys-identity.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/category-retrospective/SKILL.md | sort -u > /tmp/disc-6-1-eval-keys-retrospective.txt
   diff /tmp/disc-6-1-eval-keys-identity.txt /tmp/disc-6-1-eval-keys-retrospective.txt
   ```

   The retrospective file must reference at minimum the subset of keys it explicitly reads during aggregation (at least `questions-deployed`, `lenses-touched`, and ideally `skipped-frameworks` and `session-retrospective-notes`). It is NOT required to mention every key if the aggregation logic does not consume it, but any key it does reference must use the hyphen form. The diff is surfacing whether retrospective references are a subset of discovery-identity's key set; the diff direction that matters is "retrospective has a key that discovery-identity does not" — that would be a drift finding. Missing keys in retrospective are not automatically a finding (depends on what it needs to read).

2. **Divergent-key grep** — zero hits expected for underscore-form variants:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Zero hits. Any underscore-form is a HIGH finding (same severity as Phase 4 review precedent).

3. **Canonical-source pin in Element 1**: confirm the pin sentence is present. Grep for the phrase "canonical source" or equivalent pointing at discovery-identity or init's File 2:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "canonical source|mirrors \`discovery-identity\`|init's File 2" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one hit in Element 1 (or nearby) with the canonical-source pin language.

4. **Synthesis-shape parity with init's File 3**: Element 3 (Category Synthesis Format) describes three sections: Tensions held, Cross-session patterns, Session citations. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Tensions held|Cross-session patterns|Session citations" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   All three phrases must appear. Missing any is a HIGH finding (synthesis schema drift from init's canonical template).

5. **Canonical-source pin in Element 3**: grep for a pin sentence referencing init's File 3:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "init's File 3|category-synthesis template" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one hit with the pin sentence.

### Human-approval gate placement check (load-bearing)

The Phase 2 → Phase 3 gate is the human-approval discipline's anchor. Verify placement:

1. The gate language must appear at the end of Phase 2 (dialogic review) and the Phase 3 (execution) section must follow it.
2. Read Phase 3's opening paragraphs. It must NOT describe autonomous mutation without reference to the approved proposal. Prose like "Apply the mutations" is fine; prose like "The skill autonomously applies weight changes based on signal" is a HIGH finding.
3. Element 2 (Human-Approval Gate) must document the gate as load-bearing, not as an optional step.

### Write-scope discipline check (load-bearing)

The retrospective writes to three paths and no others. Grep the Boundaries section for explicit write-path enumeration:

1. `cd /data/projects/wp-component-editor/ && rg -n "syntheses/|\\.context/discovery/questions/|\\.context/discovery/frameworks/" .frameworks/discovery/routes/category-retrospective/SKILL.md` — all three paths must appear in the Boundaries section's write-scope paragraph.

2. Session-artefact immutability: grep for the "does not mutate session artefacts" or "session artefacts are read-only" language:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "session artefacts.+(immutable|read-only)|does not (mutate|edit).+session" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one hit. Session-artefact mutation would corrupt the durable workshop record.

3. Cross-subject scope boundary: the retrospective runs against one subject. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "one subject.+one category|scope is.+one subject|per invocation" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one hit in Boundaries or in the Philosophy section.

### Tension-holding discipline check (load-bearing)

The synthesis holds tensions explicitly, does not resolve them. This is a spec-authority requirement.

1. Grep for the "hold, not resolve" semantic:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "hold.+not resolve|holding tensions|tensions.+(explicit|held)|leave.+open" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Expect at least one hit in Element 3 or in the Philosophy section.

2. Anti-grep for resolution-oriented prose:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "resolves tensions|reconcile.+framework|decide which framework|resolve.+difference" .frameworks/discovery/routes/category-retrospective/SKILL.md
   ```
   Zero hits expected. Any hit is a MEDIUM-HIGH finding — resolution-oriented prose partially undoes the spec's semantic.

### Three-phase structure check

The retrospective has three phases, not four. Confirm:

1. Phase H3 headings are exactly "Phase 1 — Analysis", "Phase 2 — Dialogic review", "Phase 3 — Execution" (or equivalent naming; the structure is what matters, not exact wording).
2. There is no Phase 4. A four-phase structure with a "Phase 4 — Close" would be a session-skill-contamination finding; the retrospective's Phase 3 closes itself.
3. Element count is three (Element 1 — Signal Aggregation, Element 2 — Human-Approval Gate, Element 3 — Category Synthesis Format). A four-element contract is a session-skill-contamination finding.

### History-field mandate check

Every mutation must record a history entry. Grep for the mandate's presence:

```
cd /data/projects/wp-component-editor/ && rg -in "history.+(field|entry|mandate)|every mutation.+record|no mutation.+without" .frameworks/discovery/routes/category-retrospective/SKILL.md
```

Expect at least two hits (the mandate should appear in Element 2 or Element 3 AND in Boundaries). Missing mandate is a MEDIUM finding.

### Per-category facilitator notes

Read the Per-Category Facilitator Notes section. Verify:

1. Four paragraphs — one per category (identity, positioning, audience, messaging).
2. Each paragraph names the category's frameworks OR their distinctive rhythm (depth gradient, tension-richness, consistency-or-tension signal).
3. The messaging paragraph references the IS-vs-SOUNDS signal between positioning's three-word-brief and messaging's three-word-brief-voice (this is category-specific signal the retrospective will see repeatedly and should surface in syntheses).
4. Prose is category-specific, not boilerplate. Would the paragraph still make sense if you replaced the category name? If yes, it is too generic — a finding.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's `handoffs/generator-result-N.md` Acceptance Reasoning section. Verify it maps each enumerable item:

- **Phase gates**: line numbers and verbatim sentences for three gates
- **Three-element contract**: each element with H3 citation and field-level claim
- **Boundaries**: each required statement enumerated
- **Pre-init refusal**: three required elements cited
- **Per-category facilitator notes**: each of four categories has a distinct paragraph
- **Cross-source schema parity**: canonical-source pins in Element 1 and Element 3 cited, hyphenated-keys parity confirmed
- **Write-scope narrowness**: three write paths cited, read-only discipline against every other path
- **History-field mandate**: location(s) cited
- **Tension-holding**: Element 3's "hold, not resolve" prose cited
- **Portability grep**: confirmed zero hits

Boilerplate ("all elements present, all gates present") is a finding regardless of whether the file is correct.

### Pass 2 — Independent verification

Re-read the SKILL.md and independently verify each handoff claim holds structurally against the file. A handoff that claims the canonical-source pin is in Element 1 while the pin is actually in Element 3 (or missing) is a discrepancy finding.

Re-run the parity greps and tension-holding greps independently; do not rely on the handoff's grep reports alone.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process reflection

Write to `handoffs/process-reflection-evaluator.md`. Tool-call friction: failed greps, pattern mismatches, handoff-vs-file drift that required repeated verification.

## Output format

Write to `handoffs/evaluator-result-{N}.md`.
