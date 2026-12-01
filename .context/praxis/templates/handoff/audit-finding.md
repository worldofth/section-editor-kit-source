# Audit Finding Handoff Format

This template defines the structured finding format produced by finder agents (Phase 3) and consumed by verifier agents (Phase 4). It mirrors `templates/handoff/generator-result.md`'s YAML-and-frontmatter shape so downstream parsers (verifier, synthesis agents) operate on a single homogeneous format across the pipeline.

---

## File Location

Write this file to:

```
audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md
```

The verifier agent for the same (area, category) pair reads this file at `audit/{date}-{n}/areas/{area}/handoffs/finder-{category}.md` and writes its output to `audit/{date}-{n}/areas/{area}/handoffs/verifier-{category}.md`.

---

## Frontmatter

```yaml
---
agent_id: finder-{area}-{category}
role: finder
area: {area}
category: {category}
status: complete
timestamp: ISO8601
pre_filter_result: executed | not-applicable | blocked
pre_filter_tool: ts-prune | rg | tsc | none
candidate_count: {N}
finding_count: {N}
---
```

Field notes:
- `pre_filter_result`: `executed` when the catalogue entry has a deterministic pre-filter command and it ran successfully; `not-applicable` when the pre-filter value is `none`; `blocked` when the tool was unavailable or exited non-zero before producing output.
- `pre_filter_tool`: the tool the pre-filter ran (or `none`).
- `candidate_count`: the number of candidates the pre-filter produced (or total source files if pre-filter is `not-applicable`).
- `finding_count`: the number of findings in the `findings:` list below (may be 0).

---

## Body — Findings List

```yaml
findings:
  - finding_id: "{area}-{category}-1"
    file: src/lib/example.ts
    line: 42                              # optional — may be "42-58" for range, or null for cross-file findings
    category: "{category}"
    severity: critical | high | medium | low
    confidence: high | medium | low
    evidence:
      deterministic:                      # present when category has a deterministic pre-filter result
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.json"
          result: "src/lib/example.ts:42:export const unused"
      cited_code: |
        export const unusedHelper = (x: number) => x * 2;
      references: []                      # callers/usages searched (file:line list); empty list when none searched
    what: "One sentence naming the finding — what the code does or has"
    why: "One sentence explaining why it matters — impact on correctness, maintainability, or conventions"
    suggested_direction: "One sentence hint for the downstream fix phase — not a runbook; no implementation recipe"
    tags: []                              # subset of: fix, lesson-candidate, template-candidate
    verifier_status:                      # BLANK in finder output — verifier populates this field
    verifier_notes:                       # BLANK in finder output — verifier populates this field
```

### Required fields

All fields except the following are required:

- `line` — optional; null for cross-file findings (e.g., a dead export with callers in another file, an inconsistent pattern spanning a directory)
- `evidence.deterministic` — present only when the catalogue category has a deterministic pre-filter; omit entirely if the category's pre-filter is `none` or `partial`
- `evidence.references` — required but may be an empty list `[]` when the finder searched no callers (e.g., the pre-filter is definitive)

### Fields the verifier populates

Leave `verifier_status` and `verifier_notes` blank in finder output. The verifier agent reads this file, re-evaluates each finding's evidence, and writes:

- `verifier_status: verified | contradicted | uncertain`
- `verifier_notes: "..."` — one sentence naming the verification rationale or contradiction evidence

Contradicted findings are dropped by the synthesis layer. Uncertain findings flow forward with reduced confidence.

---

## Empty-Result Case

When the pre-filter returns zero candidates and no judgement-pass findings survive:

```yaml
---
agent_id: finder-{area}-{category}
role: finder
area: {area}
category: {category}
status: complete
timestamp: ISO8601
pre_filter_result: executed
pre_filter_tool: rg
candidate_count: 0
finding_count: 0
---

findings: []
notes: "Pre-filter returned zero candidates. rg command: `rg -F 'console.log' src/`. Output: 0 matches."
```

Do NOT fabricate findings when the pre-filter is empty. Write `findings: []` with a `notes` entry naming the empty pre-filter result and quoting the tool output.

---

## Severity Guidance

| Severity | When to use |
|----------|-------------|
| `critical` | Security vulnerabilities, data loss risks, crashes, authentication/authorization issues |
| `high` | Type safety violations, missing error handling, logic errors, potential bugs |
| `medium` | Pattern inconsistencies with existing code, missing edge cases, suboptimal approaches |
| `low` | Style preferences, minor optimisations, documentation improvements |

Confidence reflects the finder's certainty before verifier review:
- `high` — pre-filter confirms + cited code confirms; verifier unlikely to contradict
- `medium` — judgement call with cited evidence; verifier may confirm or mark uncertain
- `low` — weak evidence or ambiguous context; verifier is load-bearing for this finding
