# Evaluator: review-questions SKILL.md

You are evaluating the generator's output for disc-6-2: `.frameworks/discovery/routes/review-questions/SKILL.md`. Markdown-only deliverable; `validations: []`. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` with task-specific tuning for cross-source schema parity (against init Files 6/7/8), three-operation contract, per-operation human-approval gate placement, shared-vs-subject write-scope discipline, and history-field mandate.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

Task's `lessons` array is `[acceptance-criteria, two-pass-acceptance-audit, conversational-vs-autonomous]`. Run S, P, Po, Q, A. Skip C.

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/review-questions/` — confirm SKILL.md exists.
2. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/review-questions/SKILL.md` — confirm exactly eight H2 headings in the canonical order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, The Three Operations, The Three-Element Contract, Per-Operation Facilitator Notes, Boundaries, What This Route Does NOT Do.
3. `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/review-questions/SKILL.md` — confirm three operation H3s (Operation 1 — Add new question, Operation 2 — Update existing question, Operation 3 — Retire or merge question(s); or equivalent naming) and three element H3s (Element 1 — Operation Scoping, Element 2 — Human-Approval Gate Per Operation, Element 3 — Mutation Schemas and History Mandate; or equivalent). The count is three-and-three.
4. `cd /data/projects/wp-component-editor/ && git status` — only declared deliverables and bookkeeping.

## Phase P — Pattern-Parity

Primary pattern source: praxis compact-lessons. Secondary canonical reference: disc-6-1's category-retrospective SKILL.md (sibling Phase 6 skill mutating the same shared corpus).

1. **Phase gate count**: review-questions has four phases per operation × three operations. The approval-gate count depends on how the generator structured the closing gates (whether each operation gets its own closing gate or a shared form is used). Minimum expected count:
   ```
   cd /data/projects/wp-component-editor/ && rg -ci "wait for user to explicitly approve" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect at least **9 hits** (three operations × three between-phase gates; the closing gate may be shared). Hitting 12 (three ops × four gates each) is also acceptable.

2. **Frontmatter shape parity**: six fields. `name: review-questions`. `description` opens with the documented sentence and carries the review-questions-specific trigger phrases. `argument-hint: <operation> [framework-id] [question-id]` (or `<operation> <framework-id> [question-id]` — the generator may tighten the framework-id to required given Phase 1 loading). `user-invocable: true`. `model: sonnet`. `effort: max`.

3. **Heading convention parity**: H2 for top-level sections, H3 for operation and element subsections. Prose-over-lists convention holds. The "The Three Operations" H2 replaces the session-skill template's "Phase-Gated Session Flow" — this departure is intentional (review-questions is operation-scoped, not phase-scoped at the top level).

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/review-questions/
```

Zero hits expected.

## Phase Q — Qualitative Review

1. Re-read SKILL.md in full.
2. Internal coherence (cross-references, no half-edits, no leftover placeholders, Boundaries names scope as **one operation per invocation, no subject**).
3. Trigger-phrase discrimination: review-questions-specific cluster (add question, update question, retire, merge, deliberate corpus work) rather than generic.

### Cross-source schema parity grep (load-bearing)

review-questions mutates files defined by init Files 6-8. Parity failure here corrupts corpus at runtime.

1. **Questions-index key names** (File 6) — confirm the new SKILL.md uses the exact key names from init's File 6. Grep for each key:
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(total_questions|weight_scale|framework_id|framework_category|coverage_lenses|questions|status|summary|file|weight|lens)\`" .frameworks/discovery/routes/review-questions/SKILL.md | sort -u
   ```
   The SKILL.md references most of these directly (at minimum `questions`, `status`, `weight`, `lens`, and the four index-level keys). Underscore-form is the correct form here (these are YAML keys in an init-scaffolded file, using snake_case, NOT the hyphenated-keys convention of Element 4 session appendices). Do not flag underscore-form as a drift — the mutation-target is snake_case by design.

2. **Status enum values** — `active | draft | retired | merged-into`. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "retired|merged-into|status: active|status: draft" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect `retired` and `merged-into` to appear (the retire/merge operation targets). `active` and `draft` may appear contextually.

3. **Question-detail section names** (File 7) — confirm section names match init's File 7. The H2 section names in a question-detail file are `## Purpose`, `## Expectation`, `## Deployment hints`, `## History`. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "## Purpose|## Expectation|## Deployment hints|## History" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect `Purpose`, `Expectation`, and `History` to appear as the SKILL.md references these sections when describing what each mutation touches. `Deployment hints` may or may not appear (it is optional per init's template).

4. **Framework-detail section names** (File 8) — the framework-detail H2 sections are `## Purpose`, `## Coverage map`, `## Facilitator notes`. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Coverage map|Facilitator notes" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect `Coverage map` to appear at minimum (the skill discusses coverage-map mutations explicitly).

5. **Canonical-source pin in Element 3**: grep for the pin sentence referencing init Files 6/7/8:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "init's File 6|init's File 7|init's File 8|init File 6|init File 7|init File 8" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect the pin sentence referencing the three files. Missing pin is a HIGH finding.

### Three-operation contract check (load-bearing)

review-questions has three operations documented as distinct H3 subsections under the "The Three Operations" H2. Verify:

1. Three H3 subsections under "The Three Operations". Operations named: add (or "Add new question"), update (or "Update existing question"), retire/merge (or "Retire or merge question(s)").

2. Each operation documents a four-phase structure (Phase 1 Load and propose → Phase 2 Refine/Dialogue → Phase 3 Execute → Phase 4 Close, or equivalent naming). Grep each operation subsection for phase-count:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "Phase 1|Phase 2|Phase 3|Phase 4" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect phase-structure references across all three operations.

3. **One-operation-per-invocation discipline**: grep for the discipline statement:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "one operation.+(per|each).+invocation|does not bundle|one invocation.+one operation" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect at least one hit (usually in Element 1 or Boundaries). The discipline keeps each operation's history entry unambiguous.

### Human-approval gate per operation (load-bearing)

Each operation's Phase 3 (Execute) must be preceded by an explicit gate sentence. Verify:

1. Per-operation gate placement: read each operation's H3 subsection. The Phase 2 → Phase 3 transition in each operation must carry the "Wait for user to explicitly approve moving forward, then proceed to Phase 3" gate language (or closely equivalent). Missing gate before any operation's Phase 3 is a HIGH finding — autonomous corpus mutation based on preliminary proposal is the load-bearing risk the gate exists to prevent.

2. Read Phase 3's opening paragraphs in each operation. Prose must NOT describe autonomous mutation without reference to the approved proposal. Prose like "Apply the {mutation}" is fine; prose like "The skill automatically writes the detail file" without an approval-gate reference is a HIGH finding.

3. Element 2 documents the gate as load-bearing, not optional. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "load-bearing|anti-pattern|no auto-apply" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect at least one hit in or near Element 2.

### Shared-vs-subject write-scope discipline (load-bearing)

review-questions has NO subject scope — it operates on the shared corpus. Confusion between shared and per-subject state would corrupt the framework's semantics.

1. **No subject argument**: the argument-hint frontmatter field does NOT include subject-id. Grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "argument-hint:" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Confirm the argument-hint does not include `subject-id` or `<subject-id>`. Any inclusion is a HIGH finding.

2. **`.context/discovery/subjects/` excluded from writes**: grep for the explicit exclusion in Boundaries:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "subjects/|no subject|shared corpus|across all subjects" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Expect at least one hit explicitly naming `subjects/` as out of scope OR "no subject" scope language.

3. **Two write-paths only**: grep for explicit enumeration of the two write paths in Boundaries:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "\\.context/discovery/questions/|\\.context/discovery/frameworks/" .frameworks/discovery/routes/review-questions/SKILL.md
   ```
   Both paths must appear in the Boundaries section's write-scope paragraph.

4. **Anti-check for subject-path writes**: grep the Boundaries write-scope paragraph for any path that includes `subjects/`. Zero expected. Any hit with `subjects/` in a write-target context is a HIGH finding.

### History-field mandate check

Every mutation records a history entry. Grep for the mandate's presence:

```
cd /data/projects/wp-component-editor/ && rg -in "history.+(field|entry|mandate)|every mutation.+record|no mutation.+without|records a history" .frameworks/discovery/routes/review-questions/SKILL.md
```

Expect at least two hits (the mandate should appear in Element 3 AND in Boundaries). Missing mandate is a MEDIUM finding.

### Provenance marker check

review-questions mutations carry the "deliberate corpus work by user via review-questions" provenance marker — distinguishing them from category-retrospective's "retrospective session for subject X, category Y" marker. Grep for the provenance marker in history-entry examples:

```
cd /data/projects/wp-component-editor/ && rg -in "deliberate corpus work|via review-questions" .frameworks/discovery/routes/review-questions/SKILL.md
```

Expect at least one hit. Missing provenance language is a MEDIUM finding — it means future retrospectives reading mutation history cannot tell which route applied a given change.

### Per-operation facilitator notes

Read the Per-Operation Facilitator Notes section. Verify:

1. Three paragraphs — one per operation (add, update, retire/merge).
2. Each paragraph names a distinctive rhythm: add → read-aloud discipline; update → clarification-vs-drift; retire/merge → history preservation.
3. Prose is operation-specific, not boilerplate. Would the paragraph still make sense if you swapped operation names? If yes, it is too generic — a finding.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's `handoffs/generator-result-N.md` Acceptance Reasoning section. Verify it maps each enumerable item:

- **Phase gates per operation**: line numbers and verbatim sentences for each operation's gates (minimum 9 gates total, maximum 12)
- **Three-element contract**: each element with H3 citation and field-level claim
- **Three operations documented as distinct flows**: each operation's H3 heading cited with its four-phase structure
- **Boundaries**: each required statement enumerated (main-thread, per-operation gates, one-op-per-invocation, no-subject scope, does-not-run-init, does-not-read-sessions, two-path-write-scope, history-field mandate)
- **Pre-init refusal**: three required elements cited
- **Per-operation facilitator notes**: each of three operations has a distinct paragraph
- **Cross-source schema parity**: canonical-source pin cited in Element 3; key names match init Files 6/7/8
- **Write-scope narrowness**: two write paths cited, no-subject-scope language cited
- **History-field mandate**: locations cited with provenance marker
- **Portability grep**: confirmed zero hits

Boilerplate is a finding.

### Pass 2 — Independent verification

Re-read the SKILL.md and independently verify each handoff claim holds structurally against the file. Re-run the parity greps, shared-vs-subject-scope greps, and history-mandate greps independently.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process reflection

Write to `handoffs/process-reflection-evaluator.md`. Tool-call friction.

## Output format

Write to `handoffs/evaluator-result-{N}.md`.
