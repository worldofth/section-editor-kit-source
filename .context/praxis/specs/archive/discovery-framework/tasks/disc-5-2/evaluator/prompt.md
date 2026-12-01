# Evaluator: discovery-audience SKILL.md

You are evaluating the generator's output for disc-5-2: the new `.frameworks/discovery/routes/discovery-audience/SKILL.md`. The deliverable is markdown-only; the task's `validations` array is empty. This evaluator follows `.context/praxis/templates/evaluator/prompt-markdown-only.md` with task-specific tuning for the cross-source schema parity check (against both discovery-identity and the prior Phase 5 sibling discovery-positioning) and the stale-reference grep.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

Task `lessons` array is `[acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline]`. Run S, P, Po, Q always; A because acceptance-criteria + two-pass-acceptance-audit are prescribed. Phase C does NOT run.

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-audience/` — confirm `SKILL.md` exists.
2. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/discovery-audience/SKILL.md` — confirm exactly eight H2 headings in the canonical order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What This Route Does NOT Do.
3. `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/discovery-audience/SKILL.md` — four phase H3s and four element H3s.
4. `cd /data/projects/wp-component-editor/ && git status` — only declared deliverables and task-folder bookkeeping.

If structure fails, set `iterate` and stop.

## Phase P — Pattern-Parity

Canonical pattern source: `.frameworks/discovery/routes/discovery-identity/SKILL.md`. Secondary pattern reference: `.frameworks/discovery/routes/discovery-positioning/SKILL.md`.

1. Verify section-heading parity: H2 headings in the same order across all three files.
2. Phase gate count:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "wait for user" .frameworks/discovery/routes/discovery-audience/SKILL.md
   ```
   At least four hits, one per phase gate.
3. Frontmatter shape parity:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^(name|description|argument-hint|user-invocable|model|effort):" .frameworks/discovery/routes/discovery-audience/SKILL.md
   ```
   Six hits. `name: discovery-audience`, `argument-hint: <subject-id> [framework-id]`, `user-invocable: true`, `model: opus`, `effort: max`. The `description` line names the audience category and the three frameworks.

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-audience/
```

Expected: zero hits.

## Phase Q — Qualitative Review

1. Re-read the SKILL.md in full.
2. Internal coherence checks (cross-references resolve, no half-edited paragraphs, no leftover placeholders, Boundaries names category scope as **audience**).
3. Trigger-phrase discrimination: read the description's trigger phrases. They should be specific to audience (ideal-client, empathy map, customer journey, cx) rather than generic.
4. Per-framework facilitator notes:
   - Three paragraphs for ideal-client, empathy-map, cx-journey.
   - Each names the framework explicitly and surfaces a framework-specific failure mode + facilitation move.
   - Spot-check against `.frameworks/discovery/templates/frameworks/{framework-id}.md` — no contradictions with definition files.
   - The cx-journey paragraph references the user's UX/CX background as licence for deeper facilitation moves (this is a documented category-specific affordance).
   - Generic facilitation advice that could apply to any framework is a finding.

### Cross-source schema parity grep (load-bearing)

1. Appendix-key parity across all three files. The SKILL.md files present appendix keys in markdown prose-bullet format (`` - `key` — description ``), not as YAML block keys. The grep pattern must match the prose-bullet format — a `^\s*(key):` anchor returns silent empty output indistinguishable from parity confirmation and must not be used. Run all three greps and **diff the outputs to confirm the surfaced key set is identical** (same five keys per file, no extras, no omissions):
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u > /tmp/disc-5-2-eval-keys-identity.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-positioning/SKILL.md | sort -u > /tmp/disc-5-2-eval-keys-positioning.txt
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-audience/SKILL.md | sort -u > /tmp/disc-5-2-eval-keys-audience.txt
   diff /tmp/disc-5-2-eval-keys-identity.txt /tmp/disc-5-2-eval-keys-positioning.txt
   diff /tmp/disc-5-2-eval-keys-identity.txt /tmp/disc-5-2-eval-keys-audience.txt
   ```
   Both diffs should be empty. Any non-empty diff is a HIGH parity finding (the discovered key set diverges across siblings). Capture the diff verbatim if non-empty. Silent empty output is a pattern mismatch, not parity confirmation — each grep must surface all five keys; if any returns no output, the grep pattern is wrong, not the parity.

   The deduplicated `sort -u` step matters: a SKILL.md may legitimately mention `questions-deployed` more than once (in Element 4's prose AND in an example block); the diff is over the unique key set, not over occurrence counts.
2. Divergent-key grep:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/discovery-audience/SKILL.md
   ```
   Zero hits.
3. Confirm Element 4 contains a one-line canonical-source pin naming discovery-identity as the canonical source.

### Stale-reference grep (load-bearing for sibling 2, narrowed)

This grep is narrowed to framework ids only from sibling categories that discovery-audience should not name. It is approach (b) from Phase 5 review L2: match only the sibling-category framework ids that should not appear, **excluding this category's own frameworks and any cross-recruitment targets**. Audience legitimately cross-recruits positioning frameworks (ideal-client → dunford-positioning; empathy-map → jobs-to-be-done), so `dunford-positioning`, `jobs-to-be-done`, and `three-word-brief` are removed from the zero-hits guardrail — they appear in audience's per-framework facilitator notes as intentional cross-recruitment references. It also excludes `identity` and `positioning` as barewords — these appear legitimately in the canonical-source pin and lifecycle-role prose.

```
cd /data/projects/wp-component-editor/ && rg -in "ikigai|dharma|golden-circle|archetypes" .frameworks/discovery/routes/discovery-audience/SKILL.md
```

Expected: zero hits. Any hit is an accidental copy-paste leak from the canonical sibling. Cross-recruitment references to positioning frameworks (dunford, jobs-to-be-done, three-word-brief) are intentional and are not caught by this narrowed pattern.

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Read the generator's handoff. Verify the Acceptance Reasoning section covers each enumerable item (phase gates, four elements, Boundaries, Pre-init refusal, per-framework facilitator notes, cross-source schema parity, stale-reference grep, portability grep, schema parity with disc-5-1) substantively.

### Pass 2 — Independent verification

Re-verify each handoff claim against the SKILL.md and the supporting greps. Contradictions are findings — quote both.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process reflection

Write to `handoffs/process-reflection-evaluator.md` per the standard format. Focus on tool-call friction.

## Output format

Write to `handoffs/evaluator-result-{N}.md`.
