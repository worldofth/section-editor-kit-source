# Evaluator: discovery-positioning SKILL.md

You are evaluating the generator's output for disc-5-1: the new `.frameworks/discovery/routes/discovery-positioning/SKILL.md`. The deliverable is markdown-only; the task's `validations` array is empty. This evaluator follows `.context/praxis/templates/evaluator/prompt-markdown-only.md` with task-specific tuning for the cross-source schema parity check and the stale-identity-reference grep.

## Working directory

Prefix all bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Phases to run

The task's `lessons` array is `[acceptance-criteria, two-pass-acceptance-audit, three-layered-portability-discipline]`. Run:

- **Phase S** — Structural Verification (always)
- **Phase P** — Pattern-Parity (always; pattern source is `.frameworks/discovery/routes/discovery-identity/SKILL.md`)
- **Phase Po** — Portability Grep (always; `three-layered-portability-discipline` is prescribed and the deliverable is under `.frameworks/`)
- **Phase Q** — Qualitative Review (always; includes task-specific cross-source schema parity grep and stale-identity-reference grep)
- **Phase A** — Two-Pass Acceptance Audit (run because `acceptance-criteria` and `two-pass-acceptance-audit` are prescribed and the deliverable has an enumerable contract)

Phase C does NOT run (`spec-assumption-verification` is not prescribed).

## Phase S — Structural Verification

1. `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/discovery-positioning/` — confirm `SKILL.md` exists and the directory contains no extra files.
2. `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/discovery-positioning/SKILL.md` — confirm exactly eight H2 headings in the canonical order: Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init Refusal, Phase-Gated Session Flow, The Four-Element Contract, Per-Framework Facilitator Notes, Boundaries, What This Route Does NOT Do. If the count differs, capture the diff and report.
3. `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/discovery-positioning/SKILL.md` — confirm four H3 subsections under Phase-Gated Session Flow (Phase 1 through Phase 4) and four H3 subsections under The Four-Element Contract (Element 1 through Element 4).
4. `cd /data/projects/wp-component-editor/ && git status` — only `.frameworks/discovery/routes/discovery-positioning/SKILL.md` and the task-folder bookkeeping artefacts (handoffs/process-reflections) should appear. No other source code files.

If structure fails, set verdict to `iterate` (or `fail` on iteration 3) and stop.

## Phase P — Pattern-Parity

The canonical pattern source is `.frameworks/discovery/routes/discovery-identity/SKILL.md`. The new file mirrors its nine-section structure, frontmatter shape, four phase gates, four elements, and Element 4 appendix schema.

1. Verify section-heading parity: the H2 headings (excluding the opening role statement) appear in the same order in both files.
2. Verify the four phase gates use the canonical praxis language. Run:
   ```
   cd /data/projects/wp-component-editor/ && rg -in "wait for user" .frameworks/discovery/routes/discovery-positioning/SKILL.md
   ```
   Expect at least four hits, one per phase gate. Each should match the pattern "Wait for user to explicitly approve moving forward[, then proceed to Phase N]." Phase 4's gate omits the forward pointer.
3. Verify frontmatter shape parity:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^(name|description|argument-hint|user-invocable|model|effort):" .frameworks/discovery/routes/discovery-positioning/SKILL.md
   ```
   Expect six hits in the frontmatter block. `name: discovery-positioning`. `argument-hint: <subject-id> [framework-id]`. `user-invocable: true`. `model: opus`. `effort: max`. The `description` line names the positioning category and the three frameworks.

If pattern parity is broken without a task-prompt justification, capture the diff and set verdict to `iterate`.

## Phase Po — Portability Grep

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-positioning/
```

Expected: zero hits. Any hit is a portability finding.

## Phase Q — Qualitative Review

1. Re-read the SKILL.md in full (use the `Read` tool against the path; iteration 1 will not show the new file in `git diff` because it is untracked).
2. Verify internal coherence:
   - Section cross-references resolve (Phase 3 references Element 3's coverage tracking; Element 1 references Phase 4's artefact close).
   - No half-edited paragraphs, no dangling `{placeholder}` strings (other than the documented schema placeholders like `{subject-id}`, `{framework-id}`, `{n}`).
   - Boundaries section names category scope as **positioning**, not as identity (a copy-paste leak risk).
3. Verify trigger-phrase discrimination: read the `description` field's trigger phrases. They should be specific to positioning (e.g., positioning, dunford, jobs-to-be-done, three-word brief) rather than generic enough to fire on unrelated prompts.
4. Verify per-framework facilitator notes are framework-specific:
   - Three paragraphs, one each for dunford-positioning, three-word-brief, jobs-to-be-done.
   - Each paragraph names the framework explicitly and surfaces a framework-specific failure mode + facilitation move.
   - Spot-check against the framework definition files at `.frameworks/discovery/templates/frameworks/{framework-id}.md` — the SKILL.md notes should not contradict the definition file's coverage map or facilitator notes.
   - Generic facilitation advice that could apply to any framework is a finding.

### Cross-source schema parity grep (task-specific, load-bearing)

This task's primary risk is replication-debt: the new SKILL.md's Element 4 must mirror discovery-identity's Element 4 verbatim. Verify:

1. Run an appendix-key parity grep against both files and diff the result. The SKILL.md files present appendix keys in markdown prose-bullet format (`` - `key` — description ``), not as YAML block keys. The grep pattern must match the prose-bullet format — a `^\s*(key):` anchor returns silent empty output indistinguishable from parity confirmation and must not be used:
   ```
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-identity/SKILL.md | sort -u
   cd /data/projects/wp-component-editor/ && rg -o "\`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`" .frameworks/discovery/routes/discovery-positioning/SKILL.md | sort -u
   ```
   Both files should surface the same five keys. Their ordering in Element 4's documentation must match. Silent empty output is a pattern mismatch, not parity confirmation — if either command returns no output, the grep pattern is wrong, not the parity.
2. Run a divergent-key grep against the new file:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched" .frameworks/discovery/routes/discovery-positioning/SKILL.md
   ```
   Expected: zero hits. Any underscore-form variant is a parity finding.
3. Confirm the new Element 4 contains a one-line canonical-source pin (a sentence near the top of Element 4 stating that the schema mirrors discovery-identity's Element 4). The presence of this pin is itself an enumerable contract item.

### Stale-identity-reference grep (task-specific, narrowed)

This grep is narrowed to framework ids only from sibling categories that discovery-positioning should not name. It does not include `identity` as a bareword — that token appears legitimately in Element 4's canonical-source pin sentence ("mirrors discovery-identity's Element 4") and in the lifecycle-role prose. The narrowing is approach (b) from Phase 5 review L2: match only the sibling-category framework ids that should not appear, excluding this category's own frameworks and any cross-recruitment targets. For discovery-positioning, the only sibling category is identity, and positioning does not cross-recruit any identity frameworks:

```
cd /data/projects/wp-component-editor/ && rg -in "ikigai|dharma|golden-circle|archetypes" .frameworks/discovery/routes/discovery-positioning/SKILL.md
```

Expected: zero hits. Any hit is an accidental copy-paste leak from the canonical sibling. Legitimate `discovery-identity` mentions (in the canonical-source pin or lifecycle-role prose) are not caught by this narrowed pattern.

If Phase Q surfaces findings, set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

The deliverable's enumerable contract is documented in `generator/prompt.md`'s Acceptance Reasoning enumeration list. The handoff at `handoffs/generator-result-{N}.md` should carry an Acceptance Reasoning section covering each item.

### Pass 1 — Handoff substantiveness

Read the generator's handoff. Find the Acceptance Reasoning section. Verify it covers:

- Phase gates (with line numbers and verbatim sentences for all four)
- Four-element contract (each element, with H3 heading citation and field-level claim)
- Boundaries section (with each required statement enumerated)
- Pre-init refusal (with the three required elements named)
- Per-framework facilitator notes (each of the three frameworks has its rhythm signal named)
- Cross-source schema parity (canonical-source statement + parity verification)
- Stale-reference grep (zero hits or hit list)
- Portability grep (zero hits or hit list)

A boilerplate or short Acceptance Reasoning section is a finding even if the underlying file is correct. Each item must be substantive (a claim that Pass 2 can verify against the file).

### Pass 2 — Independent verification

For each Acceptance Reasoning claim, verify against the SKILL.md:

- For phase gates: re-run the `wait for user` rg and count hits; confirm the cited line numbers match the actual file.
- For each element: read the H3 subsection and confirm the handoff's field-level claims match the prose.
- For Boundaries: read the H2 section and confirm each required statement is present.
- For Pre-init refusal: read the section and confirm the three required elements are present.
- For per-framework facilitator notes: read each paragraph and confirm the rhythm signal the handoff names is actually in the prose.
- For cross-source schema parity: re-run the appendix-key parity grep against both files and confirm; read the canonical-source pin sentence in Element 4.
- For stale-reference and portability grep: re-run both greps and confirm the handoff's claim.

Contradictions between handoff claims and file evidence are findings — quote both.

If Phase A surfaces findings, set verdict to `iterate`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, ambiguous rg patterns, working-directory prefix omissions, parity-grep diff friction.

## What you do NOT do

- Do not modify the SKILL.md or any other deliverable file.
- Do not interpret findings as ignorable. Report what you observed.
- Do not run git mutations (no add/commit/push). `git diff` and `git status` are fine.
- Do not summarise error output — paste verbatim.
- Do not skip Phase A on the grounds that the file "looks fine" — Phase A is the prescribed audit; skipping it is a process failure.

## Output format

Write the evaluator result to `handoffs/evaluator-result-{N}.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
