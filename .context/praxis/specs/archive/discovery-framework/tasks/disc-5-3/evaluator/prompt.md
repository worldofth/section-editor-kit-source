# Evaluator: discovery-messaging SKILL.md

You are evaluating the generator's output for disc-5-3: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`. Markdown-only deliverable; `validations: []`. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` with task-specific tuning for cross-source schema parity (across all four sibling files) and the IS-vs-SOUNDS-split check.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

`lessons` is `[acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline]`. Run S, P, Po, Q, A. Skip C.

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-messaging/` — confirm SKILL.md exists.
2. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/discovery-messaging/SKILL.md` — confirm exactly eight H2 headings in the canonical order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What This Route Does NOT Do.
3. `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/discovery-messaging/SKILL.md` — four phase H3s, four element H3s.
4. `cd /data/projects/wp-component-editor/ && git status` — only declared deliverables and bookkeeping.

## Phase P — Pattern-Parity

Canonical: discovery-identity. Secondary: discovery-positioning, discovery-audience.

1. Section heading parity across all four files.
2. Phase gate count: at least four hits for `wait for user`.
3. Frontmatter shape parity: six fields. `name: discovery-messaging`. `description` names messaging category and three frameworks. `argument-hint`, `user-invocable`, `model: opus`, `effort: max` unchanged.

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-messaging/
```

Zero hits.

## Phase Q — Qualitative Review

1. Re-read SKILL.md in full.
2. Internal coherence (cross-references, no half-edits, no leftover placeholders, Boundaries names category as **messaging**).
3. Trigger-phrase discrimination: messaging-specific cluster (storybrand, value-proposition, three-word voice, narrative, tone) rather than generic.
4. Per-framework facilitator notes:
   - Three paragraphs for storybrand, value-proposition, three-word-brief-voice.
   - Each names the framework explicitly with framework-specific failure-mode + facilitation move.
   - Spot-check against `.frameworks/discovery/templates/frameworks/{framework-id}.md` — no contradictions.

### IS-vs-SOUNDS split check (load-bearing for this task)

Read the three-word-brief-voice facilitator-note paragraph in the new SKILL.md. Verify it:

1. References the deliberate split with `three-word-brief` (positioning category)
2. Treats the consistency-or-tension between the two answers as a diagnostic output
3. Warns against collapsing the two surfaces into a single answer
4. Distinguishes the IS register (character) from the SOUNDS register (editorial)

A facilitator note that treats three-word-brief-voice as a standalone framework without referencing the split is a finding. The split is the framework's distinguishing affordance and must surface in the prose.

### Cross-source schema parity grep (load-bearing)

1. Appendix-key parity across all four files. The SKILL.md files present appendix keys in markdown prose-bullet format (`` - `key` — description ``), not as YAML block keys. The grep pattern must match the prose-bullet format — a `^\s*(key):` anchor returns silent empty output indistinguishable from parity confirmation and must not be used. Run all four greps and **diff the outputs to confirm the surfaced key set is identical** across all four siblings (same five keys per file, no extras, no omissions):
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u > /tmp/disc-5-3-eval-keys-identity.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-positioning/SKILL.md | sort -u > /tmp/disc-5-3-eval-keys-positioning.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-audience/SKILL.md | sort -u > /tmp/disc-5-3-eval-keys-audience.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-messaging/SKILL.md | sort -u > /tmp/disc-5-3-eval-keys-messaging.txt
   diff /tmp/disc-5-3-eval-keys-identity.txt /tmp/disc-5-3-eval-keys-positioning.txt
   diff /tmp/disc-5-3-eval-keys-identity.txt /tmp/disc-5-3-eval-keys-audience.txt
   diff /tmp/disc-5-3-eval-keys-identity.txt /tmp/disc-5-3-eval-keys-messaging.txt
   ```
   All three diffs should be empty. Any non-empty diff is a HIGH parity finding. Capture the diff verbatim if non-empty. Silent empty output is a pattern mismatch, not parity confirmation — each grep must surface all five keys; if any returns no output, the grep pattern is wrong, not the parity.

   The deduplicated `sort -u` step matters: a SKILL.md may legitimately mention `questions-deployed` more than once; the diff is over the unique key set, not over occurrence counts.
2. Divergent-key grep against the new file:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/discovery-messaging/SKILL.md
   ```
   Zero hits.
3. Confirm canonical-source pin in Element 4.

### Stale-reference grep (narrowed)

This grep is narrowed to framework ids only from sibling categories that discovery-messaging should not name. It is approach (b) from Phase 5 review L2: match only the sibling-category framework ids that should not appear, **excluding this category's own frameworks and any cross-recruitment targets**. Messaging legitimately cross-recruits positioning frameworks (value-proposition → jobs-to-be-done, dunford-positioning; three-word-brief-voice → three-word-brief via IS-vs-SOUNDS) and audience frameworks (storybrand → ideal-client, empathy-map), so `dunford-positioning`, `jobs-to-be-done`, `ideal-client`, `empathy-map`, and `cx-journey` are removed from the zero-hits guardrail — they appear in messaging's per-framework facilitator notes as intentional cross-recruitment references. The `three-word-brief` token is handled separately by the context-aware check below. It also excludes `identity` and `positioning` as barewords — they appear legitimately in the canonical-source pin and lifecycle-role prose.

```
cd /data/projects/wp-component-editor/ && rg -in "ikigai|dharma|golden-circle|archetypes" .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Zero hits. Any hit is an accidental copy-paste leak from the canonical sibling. Cross-recruitment references are intentional and are not caught by this narrowed pattern.

### `three-word-brief` context-aware check

```
cd /data/projects/wp-component-editor/ && rg -in "three-word" .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Run this grep separately because `three-word` is a legitimate token in this file (three-word-brief-voice is a messaging-category framework; three-word-brief is positioning-category but referenced legitimately in the IS-vs-SOUNDS-split prose). For each hit, classify:

- **Legitimate**: the hit names `three-word-brief-voice` (this category's framework) anywhere in the file.
- **Legitimate**: the hit names `three-word-brief` (positioning's framework) AND the hit appears inside the three-word-brief-voice facilitator-note paragraph in the context of the IS-vs-SOUNDS-split discussion.
- **Finding**: the hit names `three-word-brief` (positioning's framework) anywhere ELSE in the file — frontmatter, Boundaries, other facilitator-note paragraphs, Phase descriptions, Element prose, etc. A `three-word-brief` reference outside the IS-vs-SOUNDS-split paragraph is a stale-sibling-identifier leak even though the token overlaps with this category's legitimate framework name.

To classify, read the line context for each hit (the surrounding two or three lines). If the surrounding prose is the three-word-brief-voice facilitator-note paragraph and is explicitly contrasting the IS register (positioning) with the SOUNDS register (this category), the hit is legitimate. Anywhere else, flag.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Verify the Acceptance Reasoning section covers each enumerable item including the IS-vs-SOUNDS-split confirmation and schema parity with both prior Phase 5 siblings.

### Pass 2 — Independent verification

Re-verify each handoff claim against the SKILL.md and supporting greps.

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
