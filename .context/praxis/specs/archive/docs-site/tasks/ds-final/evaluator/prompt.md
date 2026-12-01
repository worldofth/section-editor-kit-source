# Evaluator — ds-final: Spec completion (active → completed)

You are the evaluator for `ds-final`, a closure-bookkeeping task with a markdown/YAML deliverable (two YAML file edits). Adapt the markdown-only evaluator template's structure to the closure-task shape. This prompt **adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`**; its methodology (structural verification, two-pass acceptance audit, qualitative review, verdict rules, verbatim error capture) is loaded by reference.

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …`. The literal absolute path keeps the audit trail unambiguous.

## Acceptance criteria (this task)

1. Sequencing pre-check completed before edits: `ds-review-full` status verified `passed` in `tasks/index.yaml` AND `reviews/full-spec-review.md` verified to exist.
2. `docs-site` entry removed from `.context/praxis/specs/active.yaml` (verified by zero-hits rg), leaving `specs:` an empty list with the header comment intact.
3. New entry appended to `.context/praxis/specs/completed.yaml` with the modern shape (`name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`) matching the recent precedents (`starterkit-themes`, `frontend-flow-restructure`, `frontend-quality-floor-and-budgets`, `frontend-framework`).
4. Completion date populated via runtime `date -I` (NOT hardcoded; matches today's ISO date).
5. Summary text (~4–6 sentences) captures the three load-bearing claims: (a) the drift-resistance engineering spine (isolated Astro+Starlight sub-package + brand skin over committed tokens + field-types reference generated from `section.schema.json`, 43 types, freshness-checked, included-not-copied + two-way screenshot manifest with a reproducible capture recipe); (b) the seven-part dev/editor-forking content IA with the getting-started walkthrough validated live + product-tier-badge-only premium documentation; (c) the mixed Phase-10 product-code remediation (`hasConfig()` edit-screen-takeover gate + PHPUnit, `sek-cli.js` rename, UsageIndexer fix, REST-page removal with hardening deferred).
6. Scope-containment: exactly two files modified (`active.yaml` + `completed.yaml`); no other files touched.

## Phase 1 — Mechanical Checks: SKIPPED

The task's `validations` array is `[]`. Mechanical checks (type-check, lint, test, build) do not apply — the deliverable is two YAML edits, not source code. Do not run the canonical validation gates for this task.

Substitute Phase 1 with **YAML parse verification**:

```
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))" && echo "active.yaml parses cleanly"
cd /data/projects/wp-component-editor && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/completed.yaml'))" && echo "completed.yaml parses cleanly"
```

Both must exit 0 with the cleanly-parses confirmation. A parse failure is Critical (the YAML is broken; the orchestrator's later index reads will fail). Also verify that after Edit 1 the `active.yaml` `specs:` key remains valid YAML — an empty list (`specs: []` or `specs:` with no items) is correct; a dangling `specs:` that parses as `None` is acceptable but note it, and a syntactically broken remnant is a Critical finding.

## Phase A — Two-Pass Acceptance Audit (LOAD-BEARING)

Run the two-pass audit per the `two-pass-acceptance-audit` lesson.

### Pass 1 — Verify the generator handoff's Acceptance Reasoning is substantive

Read the generator handoff (`handoffs/generator-result-1.md`). Locate the Acceptance Reasoning section. Verify it maps each of the six acceptance criteria to specific verification steps with concrete evidence (file paths, command outputs, quoted text). Boilerplate ("criterion N met by doing N") is the failure mode this pass catches. For each criterion, ask: did the handoff cite concrete evidence — the `ds-review-full` status value quoted; the removal-location + confirmatory rg; the new entry's full content + the named precedents; the `date -I` output; each of the three claims identified by name and mapped to a sentence; the two modified files enumerated?

### Pass 2 — Independently re-verify each criterion against the resulting state

Without relying on the handoff, verify against the file system:

1. **Sequencing pre-check**:
   ```
   cd /data/projects/wp-component-editor && rg -n "id: ds-review-full" -A 6 .context/praxis/specs/docs-site/tasks/index.yaml
   cd /data/projects/wp-component-editor && ls -la .context/praxis/specs/docs-site/reviews/full-spec-review.md
   ```
   Expected: `ds-review-full` status reads `passed`; the review file exists.

2. **active.yaml entry removed**:
   ```
   cd /data/projects/wp-component-editor && rg "docs-site" .context/praxis/specs/active.yaml
   ```
   Expected: zero live-entry hits (the header comment's illustrative text may match the substring — inspect and confirm no `- name: docs-site` entry remains). Confirm `specs:` is present and empty.

3. **completed.yaml modern-shape entry appended**:
   ```
   cd /data/projects/wp-component-editor && rg -n "^- name: docs-site$" .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && rg -A 5 "^- name: docs-site$" .context/praxis/specs/completed.yaml
   ```
   Expected: exactly one `name:` match; the surrounding lines show `path:`, `status: completed`, `completed: <YYYY-MM-DD>`, `summary:` in that order; the leading hyphen at column 1.

4. **Completion date via runtime**:
   ```
   cd /data/projects/wp-component-editor && date -I
   cd /data/projects/wp-component-editor && rg "^  completed: " .context/praxis/specs/completed.yaml | tail -1
   ```
   Expected: the last `completed:` value matches today's `date -I`. Mismatch is a finding (hardcoded or stale date).

5. **Summary captures the three claims**: read the new entry's `summary`. Verify each claim is identifiable:
   - Claim 1 (drift-resistance spine): "Astro" / "Starlight" / "isolated" + "tokens" / "skin" + "generated" / "section.schema.json" / "43" / "freshness" / "_generated" + "manifest" / "capture recipe" or close paraphrase.
   - Claim 2 (content IA): "seven-part" / "dev" + "editor" / "fork" + "getting started" / "walkthrough" / "live" + "product-tier" / "badge" / "premium" or close paraphrase.
   - Claim 3 (mixed Phase 10): "hasConfig" / "edit-screen" / "native editor" + "sek-cli" / "CLI rename" + "UsageIndexer" + "REST" / "removed" / "hardening" or close paraphrase.
   Calibrate length: ~4–6 sentences for this spec's scale (11 phases, ~45 tasks). 1–3 sentences drops a claim (too sparse); 8+ over-richens.

6. **Scope-containment**:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD
   ```
   Expected: exactly two files modified — `active.yaml` and `completed.yaml`. Any other modified file is a scope-containment violation (Critical). If the orchestrator runs `ds-final` before committing `ds-review-full`'s review-fix changes, `git diff --stat HEAD` may show those too (uncommitted); in that case narrow:
   ```
   cd /data/projects/wp-component-editor && git diff --stat HEAD -- .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && git diff --stat HEAD | rg -v "active\.yaml|completed\.yaml"
   ```
   Verify exactly those two files show `ds-final`'s changes; confirm any other diffs are `ds-review-full`'s earlier (uncommitted) review-fix work, not `ds-final`'s generator. Flag suspicious entries for human inspection.

Pass 2 verdict: each criterion Met / Unmet. Pass 1 ↔ Pass 2 disagreements are findings.

## Phase Po — Portability grep: SKIPPED

Per the markdown-only template's per-section skip rationale: the closure summary is project-local by nature — it names this project's spec, lists three project-specific load-bearing claims, and references the phases this spec shipped. A portability grep would flood findings with the project's own identifiers without usable signal. Project-bound is the summary's correct shape.

## Phase B — Qualitative Review

### Schema consistency

The new `completed.yaml` entry must structurally match the modern-shape precedents. Read the recent non-archive entries (`starterkit-themes`, `frontend-flow-restructure`, `frontend-quality-floor-and-budgets`, `frontend-framework` — all four use the leading-dot non-archive path form) and compare field order, indentation (2 spaces), and key naming. The correct `path` for a newly-completed spec is `.context/praxis/specs/docs-site` (leading-dot, non-archive) — NOT the `.context/praxis/specs/archive/…` prefix that older archived entries carry; do not flag docs-site's non-archive path as drift, and do not accept an `archive/` prefix. Any real drift (`status: complete` instead of `completed`; `completion-date:` instead of `completed:`; missing `path:`; an `archive/` prefix on the new entry) is a Critical schema-parity finding.

### Summary faithfulness

Read the spec's Problem Statement + Architecture Overview. The summary must distil the spec's actual contribution, not paraphrase the pre-implementation `active.yaml` blurb. Confirm the three load-bearing claims are present and faithful; a summary that drops a claim is Medium (fixable inline). A summary that contradicts the review's characterisation (e.g. claiming the field-types reference is complete when D3 named a completeness carry-forward) is High. If review-fix authored `follow-up.md`, the summary must NOT reference deferrals — a summary naming deferred items is Medium.

### Summary length calibration

~4–6 sentences. Calibrate against the recent entries. 1–3 is too sparse; 8+ over-richens.

### Scope-containment

Exactly two files modified per Phase A criterion 6. Any third file is a Critical scope-containment finding.

### Predecessor-handoff coherence

Read the full-spec review's Executive Summary + Recommendation. The summary's framing should align. If review-fix amended `spec.md` (AVL closures; 9.5/10/11 table rows), the summary should reflect the post-amendment state; misalignment is Medium.

### Sequencing pre-check honoured

If the generator halted on the sequencing pre-check (`ds-review-full` not passed OR `reviews/full-spec-review.md` missing), the handoff records the halt as an out-of-scope blocker per `out-of-scope-validation`. The verdict in that case is `fail` (closure could not proceed); document the halt evidence.

## What you do NOT do

- You do NOT modify any source code or the generator's output. If a finding requires a fix, the verdict is `fail` and the generator re-runs.
- You do NOT commit. The orchestrator owns commits.
- You do NOT re-run the canonical validation gates (type-check, lint, test, build) — they do not apply to a YAML closure task.
- You do NOT dispatch Playwright or agent-browser — closure bookkeeping exercises no runtime.

## Output Format

Return the evaluation result via `handoffs/evaluator-result-1.md` per the canonical evaluator-result handoff shape. Include:

1. **Verdict**: `pass` | `fail`
2. **Phase 1 (YAML parse verification)**: pass / fail per file + the `active.yaml` `specs:`-empty check
3. **Phase A — Two-Pass Acceptance Audit**: per-criterion Pass 1 / Pass 2 verdicts; any boilerplate / mismatch findings
4. **Phase Po — Skipped**: brief rationale (project-bound deliverable)
5. **Phase B — Qualitative Review**: schema consistency / summary faithfulness / length calibration / scope-containment / predecessor-handoff coherence / sequencing pre-check verdicts
6. **Findings**: any Critical / High / Medium / Low items with concrete evidence (file paths, line numbers, quoted text, command outputs)
7. **Verbatim error capture** for any failure: do NOT paraphrase YAML parse errors or git diff output; quote them.

After producing the result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (handoff loading, schema-parity comparison across completed.yaml entries). Do not describe findings — those belong in the evaluator handoff.
