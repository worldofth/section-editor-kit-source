# Evaluator Result: bcf-6-3

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

No mechanical checks run. `validations: []` confirmed in `index.yaml`. Deliverable is a markdown-only SKILL file; Phase Po skipped per codified default-skip rationale in `manifest.yaml`.

---

## Phase S — Structural Verification

### S1 — File presence and length

File present at `.frameworks/brand/routes/foundation-impact/SKILL.md`. Line count: **288 lines**.

The prescriptive range is 200–280; the finding threshold is under 180 (under-specified) or over 320 (scope drift). At 288 lines the file sits 8 lines above the expected upper end of the stated range but well below the 320 finding threshold. No finding.

### S2 — Frontmatter shape

All six required fields present and correct:
- `name: foundation-impact` — present
- `description:` — non-empty; names route purpose and all four trigger phrases ("run foundation-impact", "/brand foundation-impact", "check brand against current foundation", "foundation changed — what brand work needs updating")
- `argument-hint: <subject-id>` — correct single positional (no `<idea>` slot)
- `user-invocable: true` — present
- `model: opus` — correct (not sonnet; comparison logic + verdict reasoning is opus-grade work)
- `effort: max` — present

No findings.

### S3 — Required section H2 spine

Seven structural H2 headings present in correct order:
1. `## Philosophy and Lifecycle Role` (line 12)
2. `## Context Loading on Startup` (line 26)
3. `## Pre-init Refusal` (line 43)
4. `## Analysis Flow` (line 88)
5. `## The Four-Element Contract` (line 128)
6. `## Boundaries` (line 248)
7. `## What This Route Does NOT Do` (line 268)

Note: `rg -n '^## '` also returns four H2-looking lines (187, 194, 224, 228) from inside the fenced ` ```markdown ``` ` report-format template block in Element 3. These are template content inside a code fence, not structural section headings. Verified by reading lines 178–233. Opening role-statement paragraph present between frontmatter and first H2 (line 10). No findings.

### S4 — Analysis Flow three-phase shape WITHOUT phase gates

Three H3 sub-sections under `## Analysis Flow`:
- `### Phase 1 — Load` (line 92)
- `### Phase 2 — Compare` (line 100)
- `### Phase 3 — Write Report` (line 118)

Gate-sentence grep for "Wait for user to explicitly approve moving forward": two hits returned — both are in declaration sentences ("There are no 'Wait for user to explicitly approve moving forward' gate sentences between phases") at lines 90 and 254, not as actual gate instructions. Zero actual gate instructions present. No findings.

The single optional mid-flow clarification for ambiguous comparisons is present in Phase 2's prose (line 116) — described as the only mid-flow user-input, not a structural gate. Correct.

### S5 — Pre-init Refusal two-branch shape

Two branches present. Branch 1 takes precedence (stated at line 45).

**Branch 1 — Discovery foundation absent:** names `.context/discovery/subjects/{subject-id}/foundation.md (absent)` as the missing path; names `/discovery discovery {subject-id}` + `/discovery synthesise-foundation {subject-id}` as the recovery path; closes with "No artefact was written."

**Branch 2 — Brand tree absent:** names `.context/brand/` as the missing tree; names `/brand init {subject-id}` as the recovery path; closes with "No artefact was written."

Both branches follow the three-element framing discipline (path absence + recovery path + no-write assertion). No findings.

### S6 — Four-Element Contract H3 spine + cross-source schema parity

Four H3 sub-sections in correct order:
- `### Element 1 — Cited-Section Comparison Logic` (line 132)
- `### Element 2 — Three-Verdict Per-Artefact Shape` (line 158)
- `### Element 3 — Analysis Report Format` (line 174)
- `### Element 4 — Commit Discipline` (line 235)

Cross-source schema parity:
- `rg -F "provenance-citations"` in foundation-impact SKILL: **19 hits** — field name is explicit and pervasive
- `rg -F "foundation-section"` in foundation-impact SKILL: **4 hits**
- `rg -F "provenance-citations"` in brand-framework SKILL: **7 hits** — producer confirmed
- `rg -F "foundation-section"` in brand-framework SKILL: **4 hits** — field name confirmed in producer

Schema block in Element 1 (foundation-impact SKILL, lines 136–140):
```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

Schema block in brand-framework SKILL Element 3 (lines 185–187):
```yaml
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
```

Byte-for-byte identical. Both use hyphens (not underscores). No drift. No findings.

Three-verdict verbatim presence: `accept-as-is` (12 hits), `light-edit` (12 hits), `full-workshop-rerun` (12 hits). All present in multiple locations: Element 2, Element 3 report format, Boundaries/What-NOT-Do sections. No findings.

Report file path `foundation-impact/{date}.md`: **6 hits** — present in Element 3, Element 4, Phase 3, closing line. No findings.

### S7 — Boundaries + What-Route-NOT-Do required statements

**Boundaries:** All required statements verified present:
- Runs in main conversation thread; no sub-agents — line 250
- User-initiated only; orchestrator does not surface as default — lines 252, 282
- Analysis Flow is prose-structured, NOT session-skill-gated — line 254
- Scope is one subject per invocation — line 256
- Lazy-context-loading bound (AC11 named explicitly) — lines 258, 280
- Write-scope is one file (the analysis report) — line 260
- Commit step is part of the route; one analysis = one report = one commit — line 262
- Prose-over-lists communication style reference — line 266

**What-Route-NOT-Do:** All required negative-scope statements present:
- Does not modify foundation or session artefacts (line 270) ✓
- Does not propagate verdicts back (line 272) ✓
- Does not auto-dispatch to brand-framework (line 274) ✓
- Does not produce a fourth verdict (line 276) ✓
- Does not assign verdict to uncitable artefacts (line 278) ✓
- Does not pre-load (lines 280) ✓
- Does not surface as default suggestion (line 282) ✓
- Does not run validation commands/tests/tooling (line 284) ✓
- Does not skip commit step (line 286) ✓
- Does not embed tooling assumptions in report (line 288) ✓

No findings.

---

## Phase P — Pattern-Parity

### P1 — Frontmatter parity against bcf-6-2 check

Both routes carry the same field set: `name`, `description`, `argument-hint`, `user-invocable`, `effort`.

Expected deliberate differences verified:
- foundation-impact `argument-hint: <subject-id>` (single positional) — correct; check has `<subject-id> <idea>` (two positionals)
- foundation-impact `model: opus` — correct; check has `model: sonnet`
- Both have `user-invocable: true` and `effort: max` ✓

No extra or missing fields beyond expected variance. No findings.

### P2 — Cross-source schema parity (deliverable ↔ bcf-5-2 runner)

Runner SKILL (brand-framework) Element 3 emits `provenance-citations` as an array of `{foundation-section: "H2-title-string"}` entries. foundation-impact's Element 1 consumes exactly this shape — same field name with hyphen, same entry shape with single `foundation-section` key.

Comparison confirmed via:
- `rg -n -A 5 'provenance-citations'` on both files — schemas are identical
- No underscore variants, no alternate key names, no extra fields per entry

No findings.

### P3 — User-initiated-only anti-clause mirroring

Orchestrator SKILL (brand/SKILL.md) line 131: "The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority."
Orchestrator SKILL line 205: "Does not surface `check` or `foundation-impact` as default suggestions from the lazy-walk priority."

foundation-impact Philosophy (line 16): "The route is user-initiated only. The brand orchestrator does not surface `foundation-impact` as a default suggestion in its lazy-walk priority... The orchestrator's Element 1 names this anti-clause alongside `check`." — mirror is explicit and names both the anti-clause and the orchestrator element.

No findings.

### P4 — Pre-init Refusal shape parity (deliverable ↔ bcf-6-2 check)

Both routes have the same two-branch refusal shape. Branch 1 takes precedence in both. The three-element framing discipline (path absence + recovery path + no-write assertion) is followed in both. The text framings are parallel — foundation-impact adapts check's framing appropriately to its subject ("no artefact was written" in both). No findings.

---

## Phase Q — Qualitative Review

### Q1 — Cited-section comparison logic concreteness

Element 1 names the comparison method concretely:
- `git log --format='%H %ai' -- .context/discovery/subjects/{subject-id}/foundation.md` for foundation history
- `git log --format='%H %ai' -- {artefact-path}` (head) for artefact timestamp
- `git show {foundation-commit-hash}:.context/discovery/subjects/{subject-id}/foundation.md` for historical content
- Cross-referencing approach (foundation's latest commit at or before artefact commit) specified

Classification rubric is concrete:
- **Unchanged**: byte-identical or whitespace-only-different
- **Cosmetically edited**: minor edits, no semantic change
- **Substantively changed**: different claim or shifted framing

Fallback for git-history-unavailable: "assuming Unchanged unless the user has explicit signal of recent foundation changes" — surfaced in the report per-artefact.

Cross-source schema parity claim named explicitly with both field names (`provenance-citations`, `foundation-section`) and verification method.

Missing-section handling (cited section absent from current foundation): classified as "Substantively changed (removed)" — present at line 156.

No findings.

### Q2 — Three-verdict shape with concrete delta naming

Three verdicts named verbatim: `accept-as-is`, `light-edit`, `full-workshop-rerun` — present in Element 2 heading and body.

Each verdict has criteria:
- `accept-as-is`: all cited sections Unchanged or Cosmetically edited
- `light-edit`: one Substantively changed section, local change
- `full-workshop-rerun`: multiple Substantively changed sections or single deep change

Concrete-delta-naming discipline explicitly named (line 164): "Vague reasoning ('the foundation has changed; consider revisiting') is not acceptable — the user reading the report needs to know exactly which section changed and how."

No-fourth-verdict assertion present: "The route does NOT produce a fourth verdict ('uncertain', 'borderline', 'skipped')." (line 168)

Uncitable artefacts listed separately, NOT assigned a verdict (line 170). No findings.

### Q3 — Analysis report format

Report path: `.context/brand/subjects/{subject-id}/foundation-impact/{date}.md` — specified at line 176.
`{date}` is YYYY-MM-DD — specified at line 176.

Required report sections all present in the format block:
- H1 with subject + date ✓
- Summary section with four verdict-count bullets ✓
- Per-artefact verdicts section with one H3 per artefact ✓
- Uncitable artefacts section ✓
- Comparison method note ✓

Per-artefact entries include: Verdict, Cited sections, Reasoning, Suggested edit (for light-edit), Recovery (for full-workshop-rerun) — all present.

Report described as "generic markdown readable by a user not familiar with the brand framework internals" (line 233). No findings.

### Q4 — Commit-when-report-produced discipline

Commit step fires always — the route closes only after the report has been committed (lines 124, 237). No conditional; unlike check's commit-when-artefact-produced (check writes are optional), foundation-impact ALWAYS produces a report and ALWAYS commits.

Narrow staging: `git add .context/brand/subjects/{subject-id}/foundation-impact/{date}.md` — specified at line 241.

Commit message shape: subject line `foundation-impact analysis for {subject-id} — {date}` + body with verdict counts + foundation commit (lines 242–243).

Commit hash captured and surfaced in route's closing line (line 244). No findings.

### Q5 — User-initiated-only nature

Named in Philosophy (line 16), Boundaries (line 252), and What-NOT-Do (line 282). Orchestrator's anti-clause mirrored explicitly. `/brand foundation-impact {subject-id}` named as the invocation form. No findings.

### Q6 — Lazy-context-loading at the route level

Route reads:
- Foundation (full) ✓
- Each session artefact's YAML appendix (`provenance-citations` array only, not full prose) ✓
- Git history for cited sections ✓
- Optional prior reports ✓
- Optional preferences ✓

Route does NOT pre-load:
- All 24 framework definitions — explicitly named (lines 22, 41, 258, 280)
- Question corpus — explicitly named (lines 22, 41, 258, 280)
- Full session artefact prose by default (lines 22, 41, 258, 280)

AC11 referenced explicitly in Boundaries (lines 258, 280) and in Context Loading (line 41). "Up to 24 artefacts" bound named at line 258. No findings.

---

## Phase Po — Portability Grep

Skipped. Deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. Default-skip rationale documented in `manifest.yaml` — twenty-consecutive-precedent default-skip applies.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

Generator's `handoffs/generator-result-1.md` Acceptance Reasoning section is substantive and specific:

- Frontmatter: all six fields named with line numbers; `model: opus` verified as correct with rationale
- Philosophy section: all six required framings enumerated with verbatim excerpts from the SKILL
- Context Loading: eight numbered loads described with specific content of each
- Pre-init Refusal: both branches described, Branch 1 precedence confirmed, three-element framing confirmed, "No artefact was written" confirmed for both
- Analysis Flow: three H3 phases named; no-gate confirmation via `rg -F "Wait for user to explicitly approve moving forward"` described (phrase appears only in declaration sentences)
- Four-Element Contract: each element described with specific content (schema block verbatim, git-history method, classification rubric, fallback, no-fourth-verdict, no-uncitable-verdict, report structure with all sections, commit steps)
- Cross-source schema parity: schema block quoted verbatim from both runner SKILL and foundation-impact SKILL; `rg -F` verification counts reported; no drift found

Coverage matches the generator prompt's Step 6 list. Not boilerplate.

### Pass 2 — Independent verification

All enumerated claims verified:

- Three verdicts verbatim: `accept-as-is` (12 hits), `light-edit` (12 hits), `full-workshop-rerun` (12 hits) — confirmed
- Cross-source schema parity: `provenance-citations` and `foundation-section` both match runner byte-for-byte — confirmed
- User-initiated-only mirror: lines 16, 252, 282 in foundation-impact; lines 131, 205 in orchestrator — confirmed
- No-phase-gate discipline: "Wait for user to explicitly approve moving forward" appears only in declaration sentences (lines 90, 254), zero actual gate instructions — confirmed
- `git log` method: 2 hits in foundation-impact SKILL (lines 35, 148) — confirmed
- `git show` method: 2 hits in foundation-impact SKILL (lines 35, 148) — confirmed

No contradictions between Pass 1 enumeration and Pass 2 verification.

---

## Findings Summary

| Phase | Finding | Severity |
|-------|---------|----------|
| S1    | Line count 288 slightly above stated 200–280 range (below 320 finding threshold) | Informational — no finding per criteria |
| All others | None | — |

No Critical findings. No High findings. No Medium findings. No Low findings.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

The deliverable passes all structural, pattern-parity, qualitative, and two-pass acceptance phases. The foundation-impact SKILL is well-formed: frontmatter is correct (model: opus, six fields), H2 spine is complete (7 sections in order), Analysis Flow has three phases with no gate instructions, Pre-init Refusal has two branches with the correct precedence and three-element framing, Four-Element Contract has all four elements with correct names, cross-source schema parity with the runner SKILL is byte-for-byte verified, all three verdicts are present verbatim in multiple locations, the report path and format are correct, commit discipline is always-fires with narrow staging, lazy-context-loading is correctly bounded, and the user-initiated-only contract is mirrored from the orchestrator's anti-clause.
