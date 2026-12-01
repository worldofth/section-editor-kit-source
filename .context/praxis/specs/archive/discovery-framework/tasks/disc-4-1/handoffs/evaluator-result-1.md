# Evaluator Result: disc-4-1 (iteration 1)

## Mechanical Checks

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

No `validations` array entries — Phase 1 is skipped entirely per prompt specification.

---

## Phase S: Structural Verification

**Status: passed**

**File existence check.**
`cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/discovery-identity/` returned exactly one file: `SKILL.md` (27k). No extra files.

**Scope containment check.**
`git status` showed:

- Modified: `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/index.yaml` (task-folder bookkeeping)
- Untracked: `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/generator-result-1.md`, `.context/praxis/specs/discovery-framework/tasks/disc-4-1/handoffs/process-reflection-generator.md` (task-folder bookkeeping)
- Untracked: `.frameworks/discovery/routes/discovery-identity/` (the deliverable)

No modifications to `.frameworks/discovery/templates/`, `.frameworks/discovery/routes/init/`, `.frameworks/discovery/routes.md`, or `.context/discovery/`. Scope clean.

**Line count.**
`wc -l` returned 192 lines. The prompt describes "<200" as "suspicious (probably missing content)." At 192 the file is just inside the suspicious range. However, Phase A Pass 2 confirms all contract elements, all phases, all facilitator notes, Boundaries, and What This Route Does NOT Do are present and substantive. The low line count reflects high prose discipline (no padding, no redundant lists, no section headers present in a verbose style) rather than missing content. Flagged as observation only — not a finding.

---

## Phase P: Pattern-Parity

**Status: passed**

**Frontmatter.**
Lines 1–8 of the SKILL.md:

```
---
name: discovery-identity
description: Run a conversational discovery session across the identity-category frameworks (ikigai, dharma, golden-circle, archetypes) for a subject. Triggers on "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are", "run identity session", "continue identity", "run identity discovery", "start identity session", "discovery identity".
argument-hint: <subject-id> [framework-id]
user-invocable: true
model: opus
effort: max
---
```

All required fields present (`name`, single-line `description`, `argument-hint`, `user-invocable`, `model`, `effort`). No extra fields. The description does not contain internal line breaks.

**Four phase headings.**
`rg -n "^## Phase |^### Phase "` returned:

```
57:### Phase 1 — Subject Load and Re-entry Check
65:### Phase 2 — Framework Filter and Ordering
73:### Phase 3 — Per-Framework Session Loop
85:### Phase 4 — Artefact Close
```

Four phases in order, as H3 headings under the `## Phase-Gated Session Flow` H2. Structural requirement met.

**Phase gates.**
`rg -in "wait for user|user approval|before moving|before proceeding|confirm before"` returned nine matches. The relevant four are at lines 63, 71, 83, and 93 — one at the close of each phase. All use the praxis `create-spec` gating language verbatim. Gate requirement met.

**Four-element contract.**
`rg -n` for element-heading patterns returned:

```
99:### Element 1 — Re-entry Detection
113:### Element 2 — Skip-with-Reason Logging
134:### Element 3 — Coverage-Map Tracking (Manual, v1)
142:### Element 4 — Session-Artefact Format
```

All four elements present as H3 sections under the shared `## The Four-Element Contract` H2. Structural requirement met.

**Pre-init refusal.**
`rg -n "not yet been initialised|init route|/init|no session artefact was written"` returned matches at lines 38, 41, 44, and 46. The refusal block (lines 40–49) carries: explanation that `.context/discovery/` does not exist on disk, recovery path naming `/init`, explicit "No session artefact was written." assertion. All three required elements present.

**Boundaries and What This Route Does NOT Do.**
`rg -n "^## Boundaries|^## What This Route|Does NOT Do"` returned:

```
172:## Boundaries
184:## What This Route Does NOT Do
```

Both sections present.

---

## Phase Po: Portability Grep

**Status: passed**

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/routes/discovery-identity/SKILL.md
```

Result: zero matches. No portability violations.

---

## Phase A: Two-Pass Acceptance Audit

**Status: passed**

### Pass 1 — Handoff substantiveness

The generator's Acceptance Reasoning section in `handoffs/generator-result-1.md` is substantive. It enumerates each contract item with a specific structural reference rather than boilerplate prose:

- Frontmatter: names all six fields and notes the single-line constraint on `description`.
- Four-element contract: cites the exact H3 heading for each element and describes the structural content within it (probe path, field shape, v1 marker, appendix keys).
- Phase gates: cites the specific gate location by phase heading for all four gates, quoting the opening words of each gate line.
- Pre-init refusal: cites the structural location (between Context Loading and Phase-Gated Session Flow) and enumerates the three required elements with their locations in the fenced block.
- Per-framework facilitator notes: cites the H2 section and names content specific to each of the four frameworks.
- v1 coverage rule: quotes the exact phrasing of both the v1 statement and the CAT deferral statement.
- Boundaries section: enumerates all six explicit statements with quoted phrases.
- Portability layer 1: reports the confirmatory grep and the result.

Pass 1: accepted.

### Pass 2 — Independent verification

**1. Frontmatter.** Verified directly from file lines 1–8. `name: discovery-identity` present. Description is a single long line with no internal line breaks — confirmed. `argument-hint: <subject-id> [framework-id]` documents both arguments. `user-invocable: true`, `model: opus`, `effort: max` present. No extra fields. Handoff claim: confirmed.

**2. Four-element contract.**

*Element 1 — Re-entry Detection (lines 99–111).* Names the probe path glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md` (line 101). Describes the summary content (prior framework, lenses touched, questions deployed, closing annotations, follow-ups — line 103). Enumerates three routing outcomes at line 105: continue (appends to existing file, loads prior state), fresh v{n+1} (opens new file, no prior question replay), switch framework (re-runs probe against new framework). File-naming and state-loading implications are named for each outcome. Handoff claim: confirmed.

*Element 2 — Skip-with-Reason Logging (lines 113–132).* Names registry path `.context/discovery/frameworks/index.yaml` (line 117). Fenced YAML block at lines 119–126 documents the entry shape: `subject`, `timestamp`, `reason`, `session-phase` with values `"pre-session" | "mid-session"`. YAML parses cleanly (confirmed with `python3 yaml.safe_load`). Artefact appendix mirror named at line 130: "Also append an entry to the skipped-frameworks appendix array of every artefact that does get written in this session." No-artefact-for-skipped-framework rule stated at line 132. Handoff claim: confirmed.

*Element 3 — Coverage-Map Tracking (Manual, v1) (lines 134–141).* Line 140 explicitly states "This is v1 behaviour." Same line states "A CAT-style (computerised adaptive testing) algorithmic question-selection approach is documented here as future direction and is explicitly NOT implemented in v1." The rationale (corpus too small, five to ten questions per framework) and deferral condition (until usage data accumulates) are both in the same paragraph. Handoff claim: confirmed.

*Element 4 — Session-Artefact Format (lines 142–158).* Filename convention `{framework-id}-v{n}.md` named at line 144. H1 title shape `# Session: {framework-id} — {subject-id} — v{n}` at line 148. Prose section described at line 149. `---` separator named at line 151. YAML appendix with all five keys at lines 152–156:
- `questions-deployed` — field shape `{id, user-depth-flag, confidence-on-answer, follow-up-emerged}` named.
- `lenses-touched` — array of lens ids.
- `skipped-frameworks` — array of shape `{framework-id, reason}`.
- `session-retrospective-notes` — string.
- `re-entry-markers` — null or object `{predecessor, continuation-point}`.
Multi-framework one-file-per-framework clause at lines 158. Handoff claim: confirmed.

**3. Phase gates.** All four gates verified by direct file read:
- Phase 1 gate (line 63): `Gate: *"Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*`
- Phase 2 gate (line 71): `Gate: *"Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*`
- Phase 3 gate (line 83): `Gate: *"Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."*`
- Phase 4 gate (line 93): `Gate: *"Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."*`

All four gates present with explicit approval language. Handoff claim: confirmed.

**4. Pre-init refusal.** Lines 38–51. Fenced code block (lines 40–49) contains: (1) "This project has not yet been initialised for discovery. The .context/discovery/ tree does not exist on disk." — explanation present. (2) "Run the init route (the discovery framework's /init) to scaffold the tree with the seeded question corpus and framework definitions, then re-invoke /discovery-identity {subject-id}." — recovery path naming the init route present. (3) "No session artefact was written." — explicit no-files-written assertion present. Surrounding prose (line 51) confirms the refusal runs before Phase 1's gate. Handoff claim: confirmed.

**5. Per-framework facilitator notes.** Lines 160–170. Four paragraphs, one each for ikigai, dharma, golden-circle, archetypes, each introduced with bolded framework name. Content:
- Ikigai: oscillation pattern between circles, integration-lens-lands-last, bypass rehearsed answers via small-things approach — framework-specific, not generic.
- Dharma: softer register, values-ranked as emotionally resonant, dharma-statement as closing target named early — framework-specific.
- Golden-circle: inside-out inversion, what-dressed-as-why failure mode, hold why space open, WHY statement test — framework-specific.
- Archetypes: primary-emerges-through-story discipline, hold-lightly-for-three-questions, aspired-vs-inhabited mismatch — framework-specific.
Handoff claim: confirmed.

**6. v1 coverage rule.** Line 140 carries both required statements. Handoff claim: confirmed.

**7. Boundaries section.** Lines 172–182:
- Main-thread operation: "Runs in the main conversation thread." (line 174) — present.
- No sub-agent spawning: "Does not spawn sub-agents." (line 174) — present.
- Phase gates required for re-entry: "The four phase gates are required for re-entry..." (line 174) — present.
- Scope limited to identity category: "Scope is the identity category only." (line 176) — present.
- Read-only against corpus: "Does not mutate the question corpus... Sessions are read-only against the corpus." (line 180) — present.
- Does not run init: "Does not run init." (line 178) — present.
All six statements present. Handoff claim: confirmed.

**8. Portability layer 1.** Re-read of role statement (line 10), Philosophy section (lines 12–18), all phase paragraphs, facilitator notes (lines 160–170), and Boundaries section (lines 172–182) found no authoring-project admin URLs, build commands, project-specific slugs, or domain references. All concrete paths are discovery-framework-internal (`.context/discovery/...`, `.frameworks/discovery/...`) or praxis-layer pattern references. Handoff claim: confirmed.

Phase A Pass 2: all claims verified against file evidence. No contradictions found.

---

## Phase Q: Qualitative Review

**Status: passed**

**Scope containment.** Confirmed in Phase S; no drift detected.

**Internal coherence.** Phase numbering progresses 1–2–3–4 without gaps. Cross-references within the SKILL.md resolve consistently: Phase 3 invokes "Element 2's skip-with-reason flow" (line 79) which resolves to the Element 2 H3 section; Phase 4 references "Element 4" for the artefact format; the filename convention `{framework-id}-v{n}.md` appears consistently in Element 1 (line 101), Element 4 (line 144), and Phase 4 (line 91). The `questions-deployed` entry shape named in Phase 3 (line 77: `{id, user-depth-flag, confidence-on-answer, follow-up-emerged}`) matches the shape specified in Element 4 (line 152).

**Conversational-vs-autonomous embedding.** Boundaries section names main-thread operation and no sub-agent spawning (line 174). Philosophy section (line 14) reinforces this: "You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, not a dispatcher orchestrating sub-agents." No autonomous-pipeline phrasing ("dispatch", "spawn", "subagent") appears anywhere in the phase descriptions or elsewhere in the file. The prescribed lesson is well-embedded.

**Framework-detail consistency.**

Spot-check 1: golden-circle. The SKILL.md's golden-circle paragraph (line 168) says "works Sinek's inside-out inversion explicitly: the `why` is the hardest lens," names the "what-dressed-as-why" failure mode, mentions working backward from `how` to locate the `why`, and cites the WHY statement format. The golden-circle definition file's Facilitator Notes section confirms all four of these: the inside-out concept, the what-dressed-as-why example (with the identical wording), the how-to-why backward move (with a similar worked example), and the WHY statement closing integration. The SKILL.md elaborates the why-holding move ("Hold the why space open longer than feels comfortable") beyond the definition file's prose — this is elaboration, not contradiction. No contradictions found.

Spot-check 2: ikigai. The SKILL.md's ikigai paragraph (line 164) names "four-circle exploration (what you love, what you're good at, what the world needs, what you can be paid for) plus the integration lens that Mogi emphasises." The definition file's Coverage map lists exactly five lenses: `what-you-love`, `what-you-are-good-at`, `what-the-world-needs`, `what-you-can-be-paid-for`, `integration`. The SKILL.md's "integration lens tends to land last" elaborates the Facilitator notes' observation about grounding the integration lens in "a specific recent day or ritual." The bypass-rehearsed-answers move ("starting with the integration lens... can bypass the rehearsal") aligns with and elaborates the definition file's parallel move (starting with "Mogi's small-things lens"). No contradictions found.

**Registry schema consistency.** The init SKILL.md's File 1 of 9 defines `frameworks/index.yaml` entries with fields `id`, `category`, `status`, `file`. The discovery-identity SKILL.md's Element 2 adds a `skip-log` array to a framework's registry entry. YAML maps accept new keys without breaking existing readers; the `skip-log` key does not conflict with any existing field. The fenced YAML block (lines 119–126) parses cleanly as valid YAML. No schema incompatibility.

**Inline YAML validity.** The skip-log entry shape block (lines 119–126) was piped through `python3 yaml.safe_load` — result: VALID.

**Prose-over-lists convention.** Phase paragraphs are flowing prose throughout. Facilitator notes are each a single continuous paragraph. The Context Loading on Startup section uses a numbered ordered list (items 1–7) for the loading steps — this is enumerable structural content (ordered steps that must be followed in sequence), which the communication-style reference permits ("structured data"). No phase or facilitator-notes paragraph is written as a bulleted list. Convention observed.

**Trigger phrases consistency.** The description carries category-scoped phrases: "identity", "purpose", "ikigai", "dharma", "golden circle", "why", "archetype", "who we are" plus the explicit session-invocation phrases. These are appropriately specific to the identity category and would not collide with a generic "discovery" orchestrator invocation path.

No qualitative findings.

---

## Observations (non-findings)

**Line count at 192.** The file falls just inside the "<200 is suspicious" boundary. The content is confirmed complete by Phase A Pass 2 (all contract elements, all phases, all facilitator notes, Boundaries, and What This Route Does NOT Do are present and substantive). The low count reflects disciplined, non-padded prose rather than missing content. No remediation required.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All phases passed. No findings requiring remediation. The SKILL.md is structurally correct, pattern-consistent, portability-clean, internally coherent, and fully satisfies the four-element contract and phase-gate requirements. The handoff's acceptance reasoning was substantive and all claims were verified against file evidence.
