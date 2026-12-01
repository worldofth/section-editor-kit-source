# Evaluator Result — bcf-5-1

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

No mechanical validations — `validations: []` confirmed in `index.yaml`. Manifest confirms the markdown-only evaluator variant. Phase Po skipped with documented rationale (praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow; eighteen-consecutive-precedent default-skip per `templates/evaluator/prompt-markdown-only.md` Phase Po codification applies).

---

## Phase S — Structural Verification

### S1 — File presence and length

File exists at `.frameworks/brand/routes/brand/SKILL.md`. Line count: **205 lines**. Within the 200–300 line target range. No finding.

### S2 — Frontmatter shape

First 8 lines (between `---` delimiters):

```
name: brand
description: Surface state-aware next-step options for the current subject's brand work — present a state summary plus content-surface excerpt plus suggested-next-framework in a single response, dispatching to `brand-framework`, `category-retrospective`, `synthesise-system`, `check`, or `foundation-impact` on user acceptance. Triggers on "run brand", "continue brand work", "what should I do next on brand", "open brand orchestrator".
argument-hint: [subject-id]
user-invocable: true
model: sonnet
effort: max
```

All six required fields present. Field set matches discovery's orchestrator exactly — no extra or missing fields. Description names the route's purpose AND four trigger phrases. No finding.

### S3 — Required section H2 spine

```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
47:## Pre-init Refusal
96:## Lazy-Walk Suggestion Flow
116:## The Three-Element Contract
163:## Boundaries
179:## What This Route Does NOT Do
```

Exactly seven H2 sections in the prescribed order. Opening role-statement paragraph present between frontmatter and first H2 (lines 10–11). No extra H2 sections (no `## Phase 1`, `## Phase 2`). No finding.

### S4 — Context Loading 11-step shape

Eleven numbered loads confirmed:

1. Subject id from positional argument or directory listing
2. Probe `.context/brand/` → Branch 2 if absent
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` → Branch 1 if absent (**foundation-existence check at step 3**)
4. Read framework registry + run registry-shape validator
5. Glob sessions for artefacted-vs-pending per-category counts
6. List `syntheses/`
7. List `check/` **(brand extension)**
8. List `foundation-impact/` **(brand extension)**
9. Check `system/` existence
10. Multi-directory content-surface extraction across sessions/, syntheses/, check/, foundation-impact/ **(load-bearing brand extension)**
11. Optional `config/preferences.yaml` read

Foundation existence check is at step 3 (line 30), before registry read at step 4 (line 31) — ordering verified by sequential position. Multi-directory content-surface extension present with mtime tie-breaking rationale. check/ and foundation-impact/ listings present. No finding.

**Note on step ordering in Context Loading:** Steps 2 and 3 declare their routing destinations (Branch 2 and Branch 1 respectively). However, the Pre-init Refusal section (line 49) correctly states "Branch 1 takes precedence over Branch 2 — the foundation check fires before the brand-tree check." There is a minor ordering inversion between steps 2 and 3: step 2 probes brand tree (→ Branch 2) and step 3 probes foundation (→ Branch 1), but the section intro (line 24) says loads are ordered so pre-init refusal checks come first. In practice, if both conditions were true simultaneously (no brand tree AND no foundation), step 2 would route to Branch 2 before step 3 fires — yet Branch 1 is supposed to take precedence. The Pre-init Refusal section itself correctly states Branch 1 fires first; this is a minor prose inconsistency between the load ordering and the stated precedence rule. Classified as **Low** — the authoritative Branch 1 precedence statement is clear in the Pre-init Refusal section, but the step sequence could mislead an implementer into checking brand-tree absence (step 2) before foundation absence (step 3). No Critical or High finding.

### S5 — Pre-init Refusal two-branch shape

Two branches confirmed:

- **Branch 1 — Discovery foundation absent** (line 51): Names `.context/discovery/subjects/{subject-id}/foundation.md (absent)` as the missing path; recovery path includes `/discovery discovery {subject-id}` and `/discovery synthesise-foundation {subject-id}`; "No state was modified. The orchestrator does not write any file under any path." present.
- **Branch 2 — Brand tree absent** (line 73): Names `.context/brand/`, `.context/brand/frameworks/index.yaml`, `.context/brand/subjects/` as the missing paths; recovery path is `/brand init {subject-id}`; "No state was modified. The orchestrator does not write any file under any path." present.
- Branch 1 precedence over Branch 2 stated explicitly at line 49.

No finding.

### S6 — Three-Element Contract H3 spine

```
120:### Element 1 — Lazy-Walk Suggestion Priority
135:### Element 2 — Acceptance and Deviation Handling
145:### Element 3 — Between-Framework Handoff
```

Exactly three H3 sub-sections in the correct order.

**Element 1 — six priority steps confirmed** (lines 124–129):
1. Re-entry candidates
2. Next-pending framework in current category
3. First framework of next category (with conditional category-guidance read)
4. `category-retrospective` for just-completed category
5. `synthesise-system` when all three syntheses present
6. Three-options shape at full corpus close (24 + 3 + bundle)

**Anti-clause for check/foundation-impact present** (line 131): "The two brand-specific ad-hoc routes (`check` and `foundation-impact`) are NOT surfaced by the lazy-walk priority. They are user-initiated only... The lazy-walk's six priority steps do not include them." No finding.

**Element 3 — five sibling-SKILL artefact paths** (lines 151–155):
- `brand-framework` → `sessions/{framework-id}-v{n}.md`
- `category-retrospective` → `syntheses/{category}.md`
- `synthesise-system` → `system/index.md`
- `check` → `check/{date}-{slug}.md`
- `foundation-impact` → `foundation-impact/{date}.md`

All five paths present. No finding.

### S7 — Boundaries + What-Route-NOT-Do required statements

**Boundaries required statements — all present:**

- Runs in main conversation thread; does not spawn sub-agents: line 165 ✓
- Does not invoke siblings on inferred intent — explicit acceptance only: line 165 ✓
- Dispatch boundary is the slash-command surface: line 167 ✓
- Write-scope is zero (Boundaries, line 169): ✓
- Write-scope is zero (What-Route-NOT-Do, line 185): ✓ (asserted in both locations)
- Read-scope bounded with AC11 reference (line 171): "AC11 lazy context loading compliance: ≤ 3 framework definition reads per invocation" ✓
- No acknowledge-gate (line 173): ✓
- Scope is one subject per invocation (line 175): ✓
- Prose-over-lists communication style reference (line 177): ✓

**What-Route-NOT-Do — all required negative-scope statements present:**

- does-not-run-init: line 181 ✓
- does-not-run-workshop-or-other-routines-inline: line 183 ✓
- does-not-write: line 185 ✓
- does-not-modify-corpus-or-syntheses: line 187 ✓
- does-not-synthesise-across-subjects: line 189 ✓
- does-not-run-validation-or-tests: line 191 ✓
- does-not-guess-subject-id: line 193 ✓
- does-not-surface-menu: line 197 ✓
- does-not-pre-load-framework-definitions: line 171 (Boundaries) + line 43 (Context Loading) ✓
- does-not-filter-by-non-active-status: line 201 ✓
- does-not-spawn-sub-agents: line 203 ✓
- does-not-surface-check-or-foundation-impact-as-default: line 205 ✓

No conflicting statements between sections (both assert zero-write consistently). No finding.

---

## Phase P — Pattern-Parity

### P1 — Shape parity against discovery's orchestrator

Discovery H2/H3 spine:
```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
41:## Pre-init Refusal
66:## Lazy-Walk Suggestion Flow
78:## The Three-Element Contract
82:### Element 1 — Lazy-Walk Suggestion Priority
95:### Element 2 — Acceptance and Deviation Handling
109:### Element 3 — Between-Framework Handoff
121:## Boundaries
137:## What This Route Does NOT Do
```

Brand H2/H3 spine:
```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
47:## Pre-init Refusal
96:## Lazy-Walk Suggestion Flow
116:## The Three-Element Contract
120:### Element 1 — Lazy-Walk Suggestion Priority
135:### Element 2 — Acceptance and Deviation Handling
145:### Element 3 — Between-Framework Handoff
163:## Boundaries
179:## What This Route Does NOT Do
```

Structural shape is identical. Line-number differences are expected (longer content in brand extensions). All structural variance falls within the three documented brand-extension surfaces:

- Context Loading: 11 loads (vs 8 in discovery) — check/ + foundation-impact/ listings + multi-directory content-surface
- Pre-init Refusal: 2 branches (vs 1 in discovery)
- Element 3: 5 sibling-SKILL artefact paths (vs 3 in discovery — discovery's Element 3 only references sessions/)
- Element 1: check/foundation-impact anti-clause (brand extension)

No unexplained structural divergence. No finding.

### P2 — Frontmatter parity

Both orchestrators carry the same six-field set: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. No extra or missing fields in either file. No finding.

### P3 — Cross-source registry-schema parity

Init SKILL (`init/SKILL.md` line 146): `total_frameworks: 24`. Categories array (lines 148–151): `verbal`, `visual`, `system`. Framework counts: 9 verbal, 9 visual, 6 system (verified by init SKILL's File 1 registry content at lines 154–322). Per-entry schema in init: `{id, category, status, weight, summary, file}`.

Brand orchestrator registry-shape validator (line 45): expects `total_frameworks: 24`, `categories: [verbal, visual, system]` in that order, 9 verbal / 9 visual / 6 system, per-entry `{id, category, status, weight, summary, file}`.

Values match byte-for-byte. A fresh `/brand init` followed by `/brand` invocation would pass the validator. No finding.

---

## Phase Q — Qualitative Review

### Q1 — Lazy-context-loading discipline preservation

Context Loading section (lines 22–45) declares a bounded read scope: registry + per-subject state surface (sessions glob + directory listings for syntheses/, check/, foundation-impact/, system/) + foundation existence probe + single content-surface excerpt + optionally preferences + conditionally one category guidance file.

Explicit anti-pre-load statement at line 43: "The orchestrator must NOT pre-load any framework definition file at `.context/brand/frameworks/{framework-id}.md` and must NOT pre-load any question corpus at `.context/brand/questions/{framework-id}/`."

AC11 explicitly referenced in Boundaries (line 171): "AC11 lazy context loading compliance: ≤ 3 framework definition reads per invocation regardless of corpus size."

No framework definition reads, no question corpus reads, no multi-artefact content reads at startup. The single content-surface read is bounded to the most-recently-modified artefact's top prose paragraph. No Critical finding. No finding.

### Q2 — No-acknowledge-gate discipline

Lazy-Walk Suggestion Flow section (line 98): "The orchestrator's flow is suggestion-driven, not phase-gated. There are no phase gates numbered 1, 2, or 3."

Line 102: "There is no acknowledge-gate between the state summary and the suggestion."

Boundaries (line 173): "The no-acknowledge-gate-between-state-summary-and-suggestion discipline is load-bearing. State summary and suggestion arrive in the same orchestrator response."

No "ready to see suggestion?" or "wait for user approval" gate between state summary and suggestion. No phase-gated H3 within Lazy-Walk Suggestion Flow. Prose is unambiguous that state summary and suggestion arrive in one response. No finding.

### Q3 — Single-voice main-thread operation

Philosophy section (line 16): "The orchestrator is a single-voice main-thread orchestrator dialoguing directly with the user. It does not spawn sub-agents, does not delegate facilitation to autonomous workers, and does not run sessions inline."

Boundaries (line 165): "The orchestrator runs in the main conversation thread. It does not spawn sub-agents."

Dispatch boundary (line 167): "The orchestrator does not import, extend, or inline-call the framework SKILL's logic."

No Task tool invocation or sub-agent dispatch. No "imports", "extends", or "inline-call" patterns against sibling SKILLs. Dispatch boundary is consistently stated as the slash-command surface. No finding.

### Q4 — Brand-extension justification

All three brand extensions carry inline justification for a future maintainer:

- **Multi-directory content-surface** (line 37): "This is the load-bearing brand extension beyond discovery, whose content-surface read is workshop-sessions-only. The brand orchestrator's content-surface must reflect whichever artefact the user touched most recently regardless of which directory it lives under." Justification present. No finding.

- **Two-branch Pre-init Refusal** (line 30): "This check is a brand-specific extension beyond discovery's orchestrator: the brand framework consumes the discovery foundation as its upstream input, so the foundation must exist before brand work can proceed." Justification present. No finding.

- **Check/foundation-impact lazy-walk routing** (line 131): "They are user-initiated only — the orchestrator dispatches to them when the user explicitly names them (for example, 'I want to run check on this tagline' or 'run foundation-impact'), not as a default suggestion." The prose explains the user-initiated-only rationale. A full causal sentence explaining why they differ from the workshop loop (ad-hoc vs. systematic routing) would strengthen this justification, but the operational rule is clear and unambiguous. No finding at Medium threshold — the Q4 criteria require "brief inline justification," and this meets that bar.

### Q5 — Registry-shape validator defence-in-depth

The registry-shape validator is named (line 45: "**Registry-shape validator.**") and its expected checks are fully enumerated: (a) valid YAML; (b) `total_frameworks` integer present and equal to 24; (c) `frameworks` array length matches `total_frameworks`; (d) `categories` array contains exactly `verbal`, `visual`, `system` in that order; (e) each framework entry carries `{id, category, status, weight, summary, file}`; (f) per-category counts are 9 verbal, 9 visual, 6 system.

Refusal-on-failure path present: "If any check fails, refuse with a message that names the specific violation and points at re-running `/brand init` from a clean tree to correct the registry."

Validator is named, checks are specific (not vague), and refusal path is documented. No finding.

---

## Phase Po — Portability Grep

**Skipped.** The deliverable is praxis-/brand-framework infrastructure authored AT this project FOR this project's brand framework workflow. The eighteen-consecutive-precedent default-skip codified in `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Po applies. No project-portable assertions are required.

---

## Phase R — Acceptance Reasoning Audit

### Pass 1 — Enumeration check

The generator's Acceptance Reasoning section (`handoffs/generator-result-1.md`) covers:

- **Frontmatter**: Lines 1–8 cited; all six fields enumerated with line numbers. ✓
- **Lifecycle Role**: Line 12 heading cited; three required framings named (work-next analogue; single-voice no-subagent; suggestion-then-dispatch). ✓
- **Context Loading**: Line 22 heading cited; eleven loads enumerated; foundation-check-at-step-3 confirmed with explicit statement "Foundation-existence check at step 3 (line ~30) fires before the registry read at step 4 (line ~35) — verified by sequential position." ✓
- **Pre-init Refusal**: Both branch headings cited; three elements per branch named (path-absence explanation, recovery path, no-write assertion); Branch 1 precedence confirmed. ✓
- **Three-Element Contract**: Line 116 heading cited; each H3 heading cited. Element 1's six priority steps enumerated. Element 1's check/foundation-impact anti-clause cited. Element 2's anti-patterns cited (dispatcher + friction). Element 3's five sibling artefact paths enumerated. ✓
- **Boundaries**: Each required statement cited (zero-write, no-acknowledge-gate, single-voice, dispatch-boundary-is-slash-command, lazy-context-loading-AC11, one-subject-per-invocation). ✓
- **What-Route-NOT-Do**: Each negative-scope statement enumerated. ✓
- **Cross-source discipline**: Foundation path confirmed, categories enumeration confirmed (9/9/6), category template filenames confirmed. ✓

No boilerplate. All enumeration items substantively specific. Pass 1: no finding.

### Pass 2 — Verification check

Independent re-read of deliverable against handoff claims:

- **Frontmatter line citations (1–8)**: Verified. Fields at lines 2–7 match claims exactly. ✓
- **Lifecycle Role framings**: All three framings confirmed at lines 14–18. "Work-next analogue" at line 14; "single-voice main-thread orchestrator" at line 16; "recommendation arrives in the same response" at line 16. ✓
- **Context Loading 11 loads with foundation at step 3**: Step 3 at line 30, step 4 at line 31. Foundation fires first. ✓
- **Pre-init Refusal Branch 1**: Path `.context/discovery/subjects/{subject-id}/foundation.md (absent)` at line 57. Recovery paths `/discovery discovery {subject-id}` and `/discovery synthesise-foundation {subject-id}` at lines 63–64. No-write assertion at lines 69–70. ✓
- **Pre-init Refusal Branch 2**: Paths at lines 79–81. Recovery path `/brand init {subject-id}` at line 85. No-write assertion at lines 90–91. ✓
- **Branch 1 precedence**: Stated at line 49 ("Branch 1 takes precedence over Branch 2"). ✓
- **Element 1 six steps**: Confirmed at lines 124–129. ✓
- **Check/foundation-impact anti-clause**: Line 131 exactly matches handoff claim. ✓
- **Element 2 anti-patterns**: Dispatcher anti-pattern at line 143; friction anti-pattern at line 143. ✓
- **Element 3 five artefact paths**: Lines 151–155, all five confirmed. ✓
- **Boundaries statements**: Zero-write at line 169; no-acknowledge-gate at line 173; single-voice at line 165; dispatch-boundary at line 167; AC11 at line 171; one-subject at line 175. ✓
- **What-Route-NOT-Do statements**: Lines 181–205 confirm all enumerated items. ✓
- **Cross-source discipline**: Foundation path `.context/discovery/subjects/{subject-id}/foundation.md` at step 3 (line 30) — verified against bcf-1-3 generator-result-1.md which confirms "Step 1... checks whether `.context/discovery/subjects/{subject-id}/foundation.md` exists." Categories `[verbal, visual, system]` at line 31 confirmed against init SKILL lines 148–151. 9/9/6 counts at line 45 confirmed against init SKILL lines 704–705. ✓

No discrepancies between Pass 1 enumeration and Pass 2 verification. Phase R: no finding.

---

## Findings Summary

| Phase | Check | Severity | Finding |
|-------|-------|----------|---------|
| S4 | Step ordering minor inconsistency | Low | Steps 2 and 3 probe brand-tree before foundation, but the precedence rule states Branch 1 (foundation) fires before Branch 2 (brand tree). Both checks run before any other load; the Pre-init Refusal section correctly states Branch 1 precedence. A future implementer reading only the load sequence could misinterpret the ordering — the authoritative statement is in the Pre-init Refusal section intro. |

No Critical findings. No High findings. One Low finding only.

---

## Verdict

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

feedback:
  - issue: "Context Loading step ordering creates a minor precedence ambiguity"
    why: "Steps 2 (brand-tree probe → Branch 2) and 3 (foundation probe → Branch 1) run in an order that does not match the stated Branch 1 > Branch 2 precedence rule. If an implementer reads only the numbered load sequence, they may evaluate brand-tree absence (step 2) before foundation absence (step 3), which would cause Branch 2 to fire when Branch 1 should. The Pre-init Refusal section correctly states Branch 1 takes precedence, but the load sequence alone does not reflect this."
    suggestion: "Swap steps 2 and 3 so that the foundation existence probe (→ Branch 1) is step 2 and the brand-tree probe (→ Branch 2) is step 3. Alternatively, add a clarifying sentence after step 2 noting 'Both checks run; step 3 (Branch 1) is evaluated first in the Pre-init Refusal section regardless of order here.' The Pre-init Refusal section prose is authoritative and clear; the low-severity classification reflects that the correct behaviour is documented unambiguously there."
    files: [".frameworks/brand/routes/brand/SKILL.md"]

verdict: pass
iteration: 1
```

**Pass.** The deliverable is structurally sound, pattern-parched against the discovery orchestrator, qualitatively well-specified, and acceptance-reasoning is fully substantiated. The single Low finding (step ordering ambiguity in Context Loading) does not block pass — the authoritative Branch 1 precedence rule is stated correctly and unambiguously in the Pre-init Refusal section. All three brand extensions are present and justified. The registry-shape validator is named, specific, and has a refusal path. The zero-write, no-acknowledge-gate, and single-voice main-thread disciplines are all explicitly stated and consistent across sections.
