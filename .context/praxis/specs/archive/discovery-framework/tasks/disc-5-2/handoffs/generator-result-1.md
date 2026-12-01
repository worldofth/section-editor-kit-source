# Generator Result: disc-5-2 — discovery-audience SKILL.md

## What Was Implemented

Authored `.frameworks/discovery/routes/discovery-audience/SKILL.md` (194 lines) — the third category-session skill in the discovery framework. The file follows the nine-section structure from discovery-identity (the canonical sibling) and mirrors discovery-positioning (the disc-5-1 sibling) in all structural respects. The audience-specific substitutions are: three frameworks (ideal-client, empathy-map, cx-journey), the default sequence rationale (ideal-client → empathy-map → cx-journey), the per-framework facilitator notes, and the category-specific facilitation posture in Philosophy and Lifecycle Role.

## Files Changed

- **Created**: `.frameworks/discovery/routes/discovery-audience/SKILL.md` (194 lines)

No other files were modified.

## Deviations

**Stale-reference grep: four hits, all intentional and required — not leaks.**

The stale-reference grep pattern (`identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word`) returned hits on four lines. Each is accounted for:

1. **Line 146** — `discovery-identity's Element 4 (the canonical source...)` — the canonical-source pin required explicitly by the prompt.
2. **Line 168** — `the positioning bet` (generic use) + `dunford-positioning` cross-recruitment — required by the prompt's per-framework facilitator notes spec: "ideal-client recruits dunford-positioning".
3. **Line 170** — `jobs-to-be-done` cross-recruitment — required by the prompt's per-framework facilitator notes spec: "empathy-map recruits jobs-to-be-done".
4. **Line 178** — `identity, positioning` in the Boundaries scope statement — required by the prompt: "The other three categories (identity, positioning, messaging) are handled by their own category-session skills."

None of the four hits are inadvertent leaks from the canonical (identity) or prior sibling (positioning) sources. All were introduced by content requirements in the task prompt itself.

**Schema parity with disc-5-1 (discovery-positioning): confirmed clean.**

discovery-positioning's Element 4 (lines 144–162) carries the canonical-source pin ("This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding.") and its five keys match discovery-identity's exactly: `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers` — in the same order, with the same field shapes and enum values. No deviation found. discovery-audience's Element 4 mirrors both.

**No other deviations.**

## Lessons Applied

- `cross-source-schema-parity` — Element 4 mirrors discovery-identity's canonical schema verbatim; discovery-positioning's schema was runtime-read and confirmed to match before drafting.
- `cross-category-schema-parity-via-predecessor-read` — disc-5-1's discovery-positioning SKILL.md was read in full as a secondary structural reference before authoring.
- `three-layered-portability-discipline` — portability grep returned zero hits; no project-specific identifiers appear in the file.

---

## Acceptance Reasoning

### Phase Gates

Four gates present. Verbatim sentences and line numbers:

1. **Phase 1 gate** (line 75): *"Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
2. **Phase 2 gate** (line 87): *"Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
3. **Phase 3 gate** (line 101): *"Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."*
4. **Phase 4 gate** (line 113): *"Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."*

The phase-gated session flow preamble (line 55–57) contains the required anti-collapse sentence: "Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction."

### Four-Element Contract

**Element 1 — Re-entry Detection** (H3, line 119):
- Re-entry probe glob: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`
- Sort by numeric suffix `{n}` to identify latest version
- Summary content: prior framework id and version, lenses-touched, questions-deployed (ids + depth flags), session-retrospective-notes, follow-up-emerged strings
- Three routing outcomes documented: Continue (append to existing file, load prior state), Fresh v{n+1} (open new file, no replay), Switch framework (re-probe with new id, no prior state carried)
- re-entry-markers population rule specified for Continue path

**Element 2 — Skip-with-Reason Logging** (H3, line 135):
- Prompted decline at Phase 2 ordering step or mid-sequence
- Skip-log entry shape: `{subject, timestamp, reason, session-phase}` with `session-phase: "pre-session" | "mid-session"`
- Registry append semantics: create key if absent, otherwise append to existing array
- Mirror entry in every artefact written (skipped-frameworks appendix array)
- No artefact written for the skipped framework

**Element 3 — Coverage-Map Tracking (Manual, v1)** (H3, line 147):
- Running coverage vector of lens ids from framework's `coverage_lenses`
- Lens counted as touched on first deployment-and-answer, not re-counted
- Natural-break-point surfacing discipline with example phrasing (anti-client lens named)
- v1 manual-tracking declaration
- CAT-style algorithmic selection documented as future direction, explicitly NOT implemented

**Element 4 — Session-Artefact Format** (H3, line 155):
- Canonical-source pin: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding." (line 146 — placed near top of Element 4 per prompt requirement)
- Filename convention: `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`
- H1 shape: `# Session: {framework-id} — {subject-id} — v{n}`
- Prose section: flowing paragraphs; H2 sub-headings only when prose naturally groups under sub-lenses; not a transcript
- Separator: literal `---` horizontal rule
- YAML appendix keys (five, hyphenated, in order):
  1. `questions-deployed` — array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`; field shapes fully documented (`user-depth-flag` boolean; `confidence-on-answer` enum `high | medium | low`; `follow-up-emerged` string or null)
  2. `lenses-touched` — array of lens ids
  3. `skipped-frameworks` — array of `{framework-id, reason}`
  4. `session-retrospective-notes` — string; empty string for no-add or disabled prompt
  5. `re-entry-markers` — null or `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}`
- Multi-framework clause: one artefact per framework; prose per-file covers only that framework; retrospective-notes may repeat; skipped frameworks recorded in registry and sibling artefacts only

### Boundaries Section

H2 heading "## Boundaries" (line 180). All required statements confirmed:

- **Main-thread operation**: "Runs in the main conversation thread."
- **No sub-agent spawning**: "Does not spawn sub-agents."
- **Phase gates required for re-entry**: "The four phase gates are required for re-entry — they are what makes mid-session close-and-resume possible, and collapsing any gate into an autonomous transition would break Element 1's ability to pick up where things left off."
- **Category scope only**: "Scope is the audience category only. The other three categories (identity, positioning, messaging) are handled by their own category-session skills."
- **Does not run init**: "Does not run init. If `.context/discovery/` is missing or empty, the skill refuses with the Pre-init Refusal message above and stops. It does not attempt to scaffold the tree itself."
- **Narrow write scope**: "Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective."

### Pre-init Refusal

Section "## Pre-init Refusal" (line 44). Three required elements confirmed:

1. **Tree-does-not-exist explanation**: "The .context/discovery/ tree does not exist on disk."
2. **Concrete recovery path naming the init route**: "Run the init route (the discovery framework's /init) to scaffold the tree with the seeded question corpus and framework definitions, then re-invoke /discovery-audience {subject-id}."
3. **No-artefact-written assertion**: "No session artefact was written."

Section intro also specifies: "Do not create any directory, do not touch the registry, do not write a stub artefact." The refusal runs before Phase 1's gate is confirmed in the narrative after the message block.

### Per-Framework Facilitator Notes

Three paragraphs under "## Per-Framework Facilitator Notes" (line 165 onward). Each has a framework-specific rhythm signal:

**Ideal Client** (line 168):
- Characteristic failure mode: `psychographic-profile` lens attracts demographic answers; named explicitly.
- Facilitation move: redirect to worldview/values/decision-making style; anchor in real best-ever clients.
- Anti-client lens: concrete exclusion via real failed-relationship example.
- Cross-recruitment note: recruits dunford-positioning at `target-customers` lens.

**Empathy Map** (line 170):
- Characteristic failure mode: `think-feel` lens skipped in favour of observable `say-and-do`; named explicitly.
- Facilitation move: slow down and stay in think-feel; anchor in specific conversation or private-journal projection.
- Gap signal: think-feel vs say-and-do divergence named as richest diagnostic.
- Pains/gains: push toward specific concrete moments, not abstract categories.
- Cross-recruitment note: recruits jobs-to-be-done from the positioning category at pains/gains moments.

**CX Journey** (line 172):
- User's UX/CX background named as licence for deeper facilitation moves: granular phase decomposition, channel-specific friction analysis, moment-of-truth identification.
- Characteristic failure mode: mapping hoped-for journey vs actual journey; named at awareness/consideration lenses explicitly.
- Facilitation move: anchor each stage in a specific account or customer story.
- Service-blueprint depth (backstage actors, handoff points) at decision and onboarding stages encouraged for CX-fluent subjects.
- `advocacy` stage underweight in default maps; named explicitly with probe direction.
- Cross-recruitment notes: recruits storybrand (narrative arc over stage structure) and ideal-client (segmentation-by-journey-pattern).

### Cross-Source Schema Parity

Element 4 mirrors discovery-identity's Element 4 as the canonical source. The canonical-source pin appears at the top of Element 4 (line 146):

> "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

**Confirmatory verification**: discovery-identity's Element 4 (lines 142–158 of that file) uses these keys in order: `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`. discovery-audience's Element 4 uses the same five keys in the same order with the same field shapes. Field-level match:

| Key | discovery-identity | discovery-audience |
|---|---|---|
| `questions-deployed` | array, `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` | identical |
| `lenses-touched` | array of lens ids | identical |
| `skipped-frameworks` | array of `{framework-id, reason}` | identical |
| `session-retrospective-notes` | string | identical |
| `re-entry-markers` | null or `{predecessor, continuation-point}` | identical |

### Stale-Reference Grep

Command: `rg -i "identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word" .frameworks/discovery/routes/discovery-audience/SKILL.md`

Four hits, all intentional and required (detailed under Deviations above). Zero inadvertent leaks. Hits from: canonical-source pin (required), dunford-positioning cross-recruitment (required), jobs-to-be-done cross-recruitment (required), and Boundaries scope listing (required). The pattern `ikigai|dharma|golden-circle|archetypes|three-word` — which would represent inadvertent identity or positioning framework name leaks — produced zero hits.

### Portability Grep

Command: `rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-audience/SKILL.md`

Zero hits.

### Schema Parity with disc-5-1

discovery-positioning's Element 4 (lines 144–162 of that file) matches discovery-identity's Element 4 exactly. It carries the same canonical-source pin. The five keys appear in the same order with the same field shapes. No deviation found. discovery-audience's Element 4 is therefore consistent with both siblings and with the canonical source. The Phase 5 batch is internally consistent on this dimension.
