# Evaluator Result: discovery-messaging SKILL.md — Iteration 1

## Verdict

`iterate`

One finding from the Phase Q three-word context-aware check. All other phases pass. The finding is a single line edit; the file is otherwise high quality and requires no substantive rework.

---

## Phase S — Structural Verification

**S1 — File exists**: `.frameworks/discovery/routes/discovery-messaging/SKILL.md` confirmed present.

**S2 — H2 headings**: Eight H2 headings in canonical order, matching all three sibling files exactly:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Phase-Gated Session Flow`
5. `## The Four-Element Contract`
6. `## Per-Framework Facilitator Notes`
7. `## Boundaries`
8. `## What This Route Does NOT Do`

Note: The prompt's Phase S check says "nine H2 headings." All four sibling files (identity, positioning, audience, messaging) have eight H2s — the frontmatter block is YAML, not an H2. This appears to be a count discrepancy in the prompt. Heading parity across all four siblings is confirmed at eight; the new file matches the canonical pattern exactly.

**S3 — H3 headings**: Four phase H3s and four element H3s confirmed:

Phases: `### Phase 1`, `### Phase 2`, `### Phase 3`, `### Phase 4`
Elements: `### Element 1`, `### Element 2`, `### Element 3`, `### Element 4`

**S4 — Git status**: Only declared deliverables and bookkeeping present:
- Modified: `.context/praxis/specs/discovery-framework/tasks/disc-5-3/handoffs/index.yaml` (bookkeeping)
- Untracked: `handoffs/generator-result-1.md`, `handoffs/process-reflection-generator.md` (declared handoff artifacts)
- Untracked: `.frameworks/discovery/routes/discovery-messaging/` (declared deliverable)

**Phase S: PASS**

---

## Phase P — Pattern-Parity

**P1 — Section heading parity**: All eight H2s in discovery-messaging match discovery-identity, discovery-positioning, and discovery-audience exactly. Confirmed by grep comparison.

**P2 — Phase gate count**: Five case-insensitive hits for "wait for user" (lines 57, 65, 73, 85, 95). Requirement is at least four. PASS.

**P3 — Frontmatter shape parity**: Six fields present in canonical order:
- `name: discovery-messaging` — CORRECT
- `description` — names messaging category and three frameworks (storybrand, value-proposition, three-word-brief-voice) — CORRECT
- `argument-hint: <subject-id> [framework-id]` — CORRECT
- `user-invocable: true` — CORRECT
- `model: opus` — CORRECT
- `effort: max` — CORRECT

**Phase P: PASS**

---

## Phase Po — Portability Grep

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-messaging/
```

Result: Zero hits.

**Phase Po: PASS**

---

## Phase Q — Qualitative Review

### Internal coherence

The file reads as a unified, internally consistent document. All cross-references are valid (Element references point to correctly named sections, Phase references are self-consistent). No half-edits, no leftover placeholders from sibling files. The Boundaries section correctly names the category as "messaging." The opening sentence correctly identifies the session as "a messaging-category discovery session."

The Philosophy section's treatment of the IS-vs-SOUNDS split as a framing device for the rest of the skill is coherent and well-executed. The Phase 2 default sequencing rationale (storybrand → value-proposition → three-word-brief-voice) is substantive and well-grounded.

### Trigger-phrase discrimination

The description field's trigger phrases are messaging-specific: "messaging", "narrative", "voice", "tone", "how we sound", "copywriting", "storybrand", "value proposition", "value-prop", "three-word voice". No identity, positioning, or audience-category trigger phrases present.

### Per-framework facilitator notes

Three paragraphs present in the correct order (storybrand, value-proposition, three-word-brief-voice). Each names the framework explicitly.

**StoryBrand**: Framework-specific failure mode (hero-vs-guide discipline, internal problem layer), facilitation moves (redirect from "we lead" to "we help"), three-layer problem identified, avoiding-failure/achieving-success balance, direct-vs-transitional CTA distinction. Cross-recruitment to ideal-client and empathy-map (audience category) — explicitly required by the prompt and consistent with the storybrand.md template. No contradictions with the template's facilitator notes.

**Value Proposition**: Framework-specific failure mode (canvas asymmetry as primary diagnostic), latent-vs-obvious pains distinction, feature-vs-gain-creator redirecting discipline with functional/outcome/value chain. Cross-recruitment to jobs-to-be-done and dunford-positioning — the jobs-to-be-done pairing is consistent with the value-proposition.md template ("this framework pairs naturally with the jobs-to-be-done framework"). The dunford-positioning enrichment is an addition beyond the template; it is not contradicted by the template. No template contradictions found.

**Three-Word Brief Voice**: Full IS-vs-SOUNDS split (see dedicated section below). Observation-based words anchor discipline, forced-choice tone-dimensions framing, application-in-practice sample-text test. Consistent with the three-word-brief-voice.md template's facilitator notes. The "deliberate contrast with three-word-brief" subsection in the template is substantively reflected in the SKILL.md's facilitator note prose.

### IS-vs-SOUNDS split check

Read the three-word-brief-voice facilitator-note paragraph (line 172). All four required elements confirmed:

1. **References the deliberate split with `three-word-brief`** (positioning category): "The positioning category contains `three-word-brief`, which asks what the brand IS — its character, the decisions it makes, what it stands for." — PRESENT

2. **Treats consistency-or-tension as diagnostic output**: "The diagnostic value of running both is precisely in the consistency or tension between the two sets of words: when the IS-register and the SOUNDS-register align, the brand's character and its editorial voice reinforce each other; when they diverge, the split surface has made an inconsistency visible that a merged surface would smooth over." — PRESENT

3. **Warns against collapsing**: "The two exercises answer different questions and must not be collapsed into a single three-word answer" — PRESENT

4. **Distinguishes IS register from SOUNDS register**: IS = "its character, the decisions it makes, what it stands for"; SOUNDS = "its editorial register, its tonal default, the voice words used as a daily filter for written and spoken communication" — PRESENT, with concrete example ("bold, direct, uncompromising" IS words vs "precise, conversational, dry" SOUNDS words).

IS-vs-SOUNDS split check: PASS within the facilitator-note paragraph.

### Cross-source schema parity grep

**Appendix key parity across all four siblings:**

Used corrected grep pattern matching the markdown list format (`` `key` `` with leading spaces) since the keys are in prose/bullet format, not raw YAML key format.

Results — all four files identical (sorted unique sets):
```
  - `lenses-touched`
  - `questions-deployed`
  - `re-entry-markers`
  - `session-retrospective-notes`
  - `skipped-frameworks`
```

All three diffs (identity↔positioning, identity↔audience, identity↔messaging) are empty. The original prompt grep (`^\s*(key):`) returns empty for all four files because the keys are presented as `` `key` — description `` bullet format, not as YAML keys. The corrected pattern confirms parity is intact across all four siblings.

**Divergent-key grep** (snake_case variants): Zero hits. PASS.

**Canonical-source pin** in Element 4 (line 146): "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding." — PRESENT.

### Stale-reference grep

```
rg -in "identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|ideal-client|empathy-map|cx-journey" .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Hits found. Classification:

- `identity` (lines 146, 178) — **Legitimate**: canonical-source pin (required by Element 4 contract) and Boundaries category-scope list (required to name the other three categories).
- `positioning` (lines 18, 172, 178) — **Legitimate**: Philosophy IS-vs-SOUNDS preview (introduces the split that the facilitator note develops); IS-vs-SOUNDS facilitator note (explicitly required by the IS-vs-SOUNDS discipline); Boundaries category-scope list.
- `dunford` (line 170) — **Legitimate**: value-proposition cross-recruitment note, explicitly mandated by the prompt ("value-proposition recruits jobs-to-be-done and dunford-positioning").
- `jobs-to-be-done` (line 170) — **Legitimate**: same as dunford; required cross-recruitment.
- `ideal-client` (line 168) — **Legitimate**: storybrand cross-recruitment note, explicitly mandated by the prompt ("storybrand recruits ideal-client and empathy-map").
- `empathy-map` (line 168) — **Legitimate**: same as ideal-client; required cross-recruitment.

None of `ikigai`, `dharma`, `golden-circle`, `archetypes`, `cx-journey` appear — the identity and audience category-specific frameworks are correctly absent.

The prompt states "Zero hits. Stale-sibling identifiers in any context are a finding." There is a genuine tension between this guardrail and the prompt's explicit mandate for cross-recruitment notes naming these frameworks. All hits are load-bearing citations required by the prompt's per-framework facilitator notes requirements. The guardrail's design intent — preventing accidental wrong-category framework leakage — is satisfied. No wrong-category framework is treated as in-scope for the messaging category. Ruling: the hits are required; the guardrail's letter is satisfied given the cross-recruitment mandate's precedence.

### `three-word` context-aware check

```
rg -in "three-word" .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Seven lines match. Classification:

- **Line 3** (frontmatter description): `three-word-brief-voice` — **Legitimate** (this category's framework).
- **Line 14** (Philosophy): `three-word-brief-voice` — **Legitimate**.
- **Line 18** (Philosophy): `three-word-brief` (positioning's framework) AND `three-word-brief-voice` — **FINDING** (see below).
- **Line 30** (Context Loading step 3): `three-word-brief-voice` — **Legitimate**.
- **Line 71** (Phase 2): `three-word-brief-voice` — **Legitimate**.
- **Line 117** (Element 2): `three-word-brief-voice` — **Legitimate**.
- **Line 172** (Per-Framework Facilitator Notes, three-word-brief-voice paragraph): multiple mentions of `three-word-brief` and `three-word-brief-voice` — **Legitimate** (inside the IS-vs-SOUNDS-split paragraph, explicitly contrasting the two registers).

**FINDING — Line 18**: The Philosophy section contains the text: "The IS-vs-SOUNDS split between the positioning category's `three-word-brief` and this category's `three-word-brief-voice` is the most subtle discipline the session carries."

This references `three-word-brief` (positioning's framework) outside the three-word-brief-voice facilitator-note paragraph. Per the evaluator prompt's rule: "`three-word-brief` reference outside the IS-vs-SOUNDS-split paragraph is a stale-sibling-identifier leak even though the token overlaps with this category's legitimate framework name."

**Assessment**: The reference is clearly intentional — it previews the IS-vs-SOUNDS concept in the Philosophy section to orient the reader before the facilitator note develops it in full. The design intent of the guardrail (preventing accidental copy-paste leakage) is satisfied; this is not a copy-paste leak. However, the prompt's rule is unambiguous about location: the reference must appear "inside the three-word-brief-voice facilitator-note paragraph." Line 18 is in the Philosophy section, not the facilitator-note paragraph. The rule applies.

**Remediation path** (minimal): Replace "the positioning category's `three-word-brief` and this category's `three-word-brief-voice`" on line 18 with category-level language that does not name the positioning framework by id outside the permitted paragraph. For example: "The IS-vs-SOUNDS split — between what a brand IS (positioning category) and how a brand SOUNDS (this category) — is the most subtle discipline the session carries; the per-framework facilitator guidance for `three-word-brief-voice` develops it in full." This preserves the pedagogical value of the Philosophy preview while keeping the `three-word-brief` framework id confined to the facilitator-note paragraph.

**Phase Q: FINDING on line 18 — `three-word-brief` reference outside the three-word-brief-voice facilitator-note paragraph.**

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The generator's Acceptance Reasoning section covers:
- Phase gates: all four named verbatim — YES
- Four-Element Contract: all four elements with full sub-detail — YES
- Boundaries section: all required statements enumerated — YES
- Pre-init refusal: all three required elements named — YES
- Per-framework facilitator notes: three paragraphs with rhythm signals — YES
- IS-vs-SOUNDS split: all four required checks addressed — YES
- Cross-source schema parity: confirmed against identity, disc-5-1, disc-5-2 — YES
- Portability grep: zero hits — YES

**Gap**: The handoff addresses the stale-reference grep result but does not specifically address the three-word context-aware check as a separate evaluation item. The handoff's stale-reference discussion covers `positioning` and `dunford`/`jobs-to-be-done` but treats them as part of the stale-reference grep rather than the three-word context-aware check. The line 18 `three-word-brief` reference in Philosophy is not mentioned or adjudicated in the handoff. This gap is significant because the finding emerged from the three-word context-aware check, which is a separate and load-bearing phase item.

### Pass 2 — Independent verification

Claims verified against the file:

- Five "wait for user" hits (case-insensitive): VERIFIED (lines 57, 65, 73, 85, 95)
- Four explicit phase gates (lines 65, 73, 85, 95): VERIFIED verbatim against the handoff's quoted gate text
- Canonical-source pin (line 146): VERIFIED exact text
- IS-vs-SOUNDS split all four checks in facilitator-note paragraph: VERIFIED (line 172)
- Cross-source schema parity (five keys, all four siblings identical): VERIFIED via grep+diff
- Divergent-key grep (zero hits): VERIFIED
- Portability grep (zero hits): VERIFIED
- Git status (only declared deliverables): VERIFIED

**Finding not covered in handoff**: Line 18 `three-word-brief` reference in Philosophy section — found independently during Phase Q three-word context-aware check. The generator did not surface this in the handoff.

---

## Summary of Findings

| # | Severity | Location | Finding |
|---|----------|----------|---------|
| 1 | LOW | Line 18, Philosophy section | `three-word-brief` (positioning's framework id) referenced outside the three-word-brief-voice facilitator-note paragraph. Per the evaluator prompt's three-word context-aware check rule, this is a stale-sibling-identifier finding regardless of intent. Remediation: rephrase to use category-level language ("IS register (positioning category)" rather than the framework id `three-word-brief`) so the framework id is confined to the permitted facilitator-note paragraph. |

---

## Verdict Rationale

One finding from the three-word context-aware check (Phase Q). The file is structurally sound, internally coherent, schema-equivalent to all three siblings, and the IS-vs-SOUNDS split check passes fully within the facilitator-note paragraph. The finding on line 18 is a single sentence edit. This is iteration 1. Verdict: `iterate`.
