# Generator Result: discovery-messaging SKILL.md

## What Was Implemented

Authored `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — the fourth and final category-session skill in the discovery framework, following the canonical pattern from `discovery-identity` (Phase 4) and mirroring the structural shape of `discovery-positioning` (disc-5-1) and `discovery-audience` (disc-5-2).

## Files Changed

- **Created**: `.frameworks/discovery/routes/discovery-messaging/SKILL.md`

## Deviations

None from the canonical nine-section structure. One guardrail result requires explanation (see Acceptance Reasoning below).

## Lessons Applied

- `cross-source-schema-parity` — Element 4 schema checked verbatim against discovery-identity before writing; canonical-source pin inserted.
- `cross-category-schema-parity-via-predecessor-read` — Both prior Phase 5 siblings read at runtime and confirmed schema-equivalent.
- `three-layered-portability-discipline` — Portability grep run; zero hits.
- `acceptance-criteria` — Acceptance Reasoning section below enumerates every required contract element.
- `two-pass-acceptance-audit` — Claims below are independently verifiable against the file.

---

## Acceptance Reasoning

### Phase Gates

Four gates present. Verbatim sentences:

1. **Phase 1 gate** — "Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."
2. **Phase 2 gate** — "Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."
3. **Phase 3 gate** — "Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."
4. **Phase 4 gate** — "Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."

Each gate closes its phase section; no gate is collapsed into an autonomous transition. The preamble to the phase-gated section states: "Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction."

### Four-Element Contract

**Element 1 — Re-entry Detection** (`### Element 1 — Re-entry Detection`): Documents the probe glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`, sort-by-numeric-suffix logic, YAML appendix read with summary fields named (`lenses-touched`, `questions-deployed` with ids and depth flags, `session-retrospective-notes`, `follow-up-emerged`), three routing outcomes (Continue / Fresh v{n+1} / Switch framework), and state-loading implications for each outcome. Re-entry-markers population rule for the Continue branch is documented.

**Element 2 — Skip-with-Reason Logging** (`### Element 2 — Skip-with-Reason Logging`): Documents the prompt for a one-sentence reason, the skip-log entry shape appended to `.context/discovery/frameworks/index.yaml` under the framework's entry, the five YAML keys (`subject`, `timestamp`, `reason`, `session-phase` with enum values `"pre-session" | "mid-session"`), the create-or-append semantics, the mirror into the `skipped-frameworks` appendix array of written artefacts, and the no-artefact-for-skipped-framework rule.

**Element 3 — Coverage-Map Tracking (Manual, v1)** (`### Element 3 — Coverage-Map Tracking (Manual, v1)`): Documents the running coverage vector (set of lens ids from `coverage_lenses`), the first-touch counting rule, natural-break-point surfacing with example phrasing using a messaging-category lens (`gain-creators` on value-proposition), the `lenses-touched` array landing in the appendix at Phase 4 close, and the v1-manual / CAT-future-direction declaration.

**Element 4 — Session-Artefact Format** (`### Element 4 — Session-Artefact Format`): Documents the canonical-source pin (see below), filename convention (`.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`), H1 title shape (`# Session: {framework-id} — {subject-id} — v{n}`), prose-section discipline (flowing paragraphs, H2 sub-headings only for coverage-map sub-lenses), `---` separator, and the five YAML appendix keys with field-level documentation:
- `questions-deployed` — `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` with types and sources documented per field
- `lenses-touched` — array of lens ids
- `skipped-frameworks` — `{framework-id, reason}` array
- `session-retrospective-notes` — string (with preferences-disable path)
- `re-entry-markers` — null or `{predecessor, continuation-point}` object

Multi-framework one-file-per-framework rule is stated and explained.

### Boundaries Section

Section heading: `## Boundaries`. All required statements present:

- "Runs in the main conversation thread. Does not spawn sub-agents."
- "The four phase gates are required for re-entry — they are what makes mid-session close-and-resume possible, and collapsing any gate into an autonomous transition would break Element 1's ability to pick up where things left off."
- "Scope is the messaging category only. The other three categories (identity, positioning, audience) are handled by their own category-session skills; this route does not read or authorise questions from their corpora."
- "Does not run init. If `.context/discovery/` is missing or empty, the skill refuses with the Pre-init Refusal message above and stops. It does not attempt to scaffold the tree itself."
- "Does not mutate the question corpus."
- "Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective."

### Pre-init Refusal

Section heading: `## Pre-init Refusal`. Three required elements present:

1. **Tree does not exist explanation**: "The `.context/discovery/` tree does not exist on disk."
2. **Concrete recovery path**: "Run the init route (the discovery framework's /init) to scaffold the tree with the seeded question corpus and framework definitions, then re-invoke /discovery-messaging {subject-id}."
3. **No-artefact-written assertion**: "No session artefact was written." (in the refusal message block) and "Do not create any directory, do not touch the registry, do not write a stub artefact." (in the section prose).

The section also states: "The refusal runs before Phase 1's user approval gate so the skill never consumes a gate to deliver it."

### Per-Framework Facilitator Notes

Three paragraphs in order: storybrand, value-proposition, three-word-brief-voice. Each has a distinct rhythm signal:

**StoryBrand** — Rhythm signal: hero-vs-guide discipline with redirect move ("we lead the industry" → "we help leaders navigate the industry"), three-layer problem with named failure at the internal layer, two-CTA distinction (direct vs transitional), and cross-recruitment to ideal-client and empathy-map for customer-as-hero characterisation.

**Value Proposition** — Rhythm signal: canvas-symmetry diagnostic as the primary check, latent-vs-obvious pains distinction with articulated-but-unspoken prompt, feature-vs-gain-creator redirecting discipline with the functional/outcome/value chain, and cross-recruitment to jobs-to-be-done (customer-profile side) and dunford-positioning (value-map side).

**Three-Word Brief Voice** — Rhythm signal: IS-vs-SOUNDS split named up front and held through close, observation-based words anchored in existing communication before naming, forced-choice tone-dimension framing to prevent evasion, application-in-practice sample-text exercise to test operationality. (Full IS-vs-SOUNDS confirmation in dedicated section below.)

### Cross-Source Schema Parity

**Canonical-source pin** in Element 4: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

**Schema parity with discovery-identity**: Element 4's five YAML appendix keys match discovery-identity's verbatim — `questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers` — in the same order with the same field shapes. The `questions-deployed` entry shape is `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`, matching identity's schema exactly.

**Schema parity with disc-5-1 (discovery-positioning)**: Discovery-positioning's Element 4 opens with the same canonical-source pin. Its five YAML keys and field shapes are identical to discovery-identity's. No divergence found.

**Schema parity with disc-5-2 (discovery-audience)**: Discovery-audience's Element 4 opens with the same canonical-source pin. Its five YAML keys and field shapes are identical to discovery-identity's. No divergence found.

All four siblings (identity, positioning, audience, messaging) carry Element 4 schemas that are byte-equivalent in key names, key order, and field-level documentation. Cross-source parity confirmed.

### IS-vs-SOUNDS Split

The three-word-brief-voice paragraph in Per-Framework Facilitator Notes:

1. **References the deliberate split explicitly**: "The positioning category contains `three-word-brief`, which asks what the brand IS — its character, the decisions it makes, what it stands for. This category contains `three-word-brief-voice`, which asks how the brand SOUNDS — its editorial register, its tonal default, the voice words used as a daily filter for written and spoken communication."

2. **Treats consistency-or-tension as diagnostic**: "The diagnostic value of running both is precisely in the consistency or tension between the two sets of words: when the IS-register and the SOUNDS-register align, the brand's character and its editorial voice reinforce each other; when they diverge, the split surface has made an inconsistency visible that a merged surface would smooth over."

3. **Warns against collapsing**: "The two exercises answer different questions and must not be collapsed into a single three-word answer" and "The facilitator's job is to surface both registers with equal rigour and to treat the consistency-or-tension between the two answers as a discovery output rather than a clean-up problem to resolve."

4. **Distinguishes IS register from SOUNDS register**: "a brand whose IS-words are 'bold, direct, uncompromising' may have SOUNDS-words of 'precise, conversational, dry' — the character informs the voice but one does not automatically imply the other." IS register = "character, decisions, what it stands for"; SOUNDS register = "editorial character, tonal default, voice words."

### Stale-Reference Grep

**Result**: Hits returned. This requires explanation.

The grep pattern `identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|ideal-client|empathy-map|cx-journey` produced hits on the following terms:

- `identity` — Two legitimate citations: (1) the required canonical-source pin "This schema mirrors discovery-identity's Element 4" and (2) the Boundaries category-scope list "The other three categories (identity, positioning, audience)."
- `positioning` — The IS-vs-SOUNDS split prose and Boundaries reference the positioning category by name; this is required by the prompt's IS-vs-SOUNDS discipline.
- `dunford` — The value-proposition cross-recruitment note names dunford-positioning. This cross-recruitment is explicitly required by the prompt: "A cross-recruitment note (storybrand recruits ideal-client and empathy-map; value-proposition recruits jobs-to-be-done and dunford-positioning; three-word-brief-voice contrasts with three-word-brief)."
- `jobs-to-be-done` — Same as dunford; required by the cross-recruitment note mandate.
- `ideal-client` — The storybrand cross-recruitment note. Required by the prompt.
- `empathy-map` — The storybrand cross-recruitment note. Required by the prompt.

**Ruling**: All hits are intentional, load-bearing citations required by the prompt's per-framework facilitator notes mandate (cross-recruitment notes) and the canonical-source pin requirement. None represent accidental copy-paste leakage from a wrong category. The guardrail's zero-hits expectation is in tension with the per-framework facilitator notes' explicit cross-recruitment requirements. The conflict is flagged here for the Phase 5 review to adjudicate. The design intent of the guardrail — preventing accidental framework-category leakage — is satisfied: no wrong-category framework is treated as in-scope for this category.

### Portability Grep

**Result**: Zero hits. The file contains no references to `wp-component-editor`, `wce-config`, `wordpress`, `wp-admin`, `npm run`, `make up`, `make down`, `make ps`, `docker`, or `site/web/app`.
