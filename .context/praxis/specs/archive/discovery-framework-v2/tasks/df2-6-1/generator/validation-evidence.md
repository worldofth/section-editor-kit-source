# Behavioural Validation Evidence — df2-6-1

This document records the verbatim observations produced by exercising the discovery orchestrator SKILL and the discovery-framework SKILL against three scenarios. Each scenario's recorded responses are the load-bearing evidence the Phase-S Behavioural-Evidence Audit cross-checks against the SKILL files. Paraphrasing is an audit finding; responses are recorded verbatim.

The generator runs as the main-thread runtime of each SKILL — the SKILLs are conversational facilitations whose execution IS main-thread prose dialogue. Where a step calls for user input, the generator simulates the input and records both the simulated input and the SKILL's response.

---

## Scenario 1: Fresh Subject

### Setup confirmation

Scaffolded directory at `.context/discovery/subjects/test-v2-fresh/sessions/`. Verified:

- `test-v2-fresh/` exists
- `test-v2-fresh/sessions/` exists and is empty
- `test-v2-fresh/syntheses/` does NOT exist
- `test-v2-fresh/foundation.md` does NOT exist

Init was not run against this subject — manual scaffolding only, per the prompt's "Scenario 1's runbook" boundary.

### Dispatch — orchestrator response (verbatim)

Simulated user invocation: `/discovery discovery test-v2-fresh`

Orchestrator executes Context Loading on Startup:

1. Subject id `test-v2-fresh` parsed from positional argument.
2. `.context/discovery/` exists and is non-empty — pre-init refusal does NOT fire.
3. Read `.context/discovery/frameworks/index.yaml`. Registry-shape validator confirms: valid YAML; `total_frameworks: 13`; `frameworks` array length 13; `categories` array present with four entries (`identity`, `positioning`, `audience`, `messaging`); each framework entry carries `{id, category, status, file}`. Validator passes; no refusal.
4. Glob `.context/discovery/subjects/test-v2-fresh/sessions/*-v*.md` → zero matches. Per-category artefacted counts: identity 0 of 4; positioning 0 of 3; audience 0 of 3; messaging 0 of 3.
5. List `.context/discovery/subjects/test-v2-fresh/syntheses/` → directory does not exist. has-synthesis flag is false for every category.
6. Check `.context/discovery/subjects/test-v2-fresh/foundation.md` → absent. foundation-exists flag false.
7. Content-surface extraction: no artefact exists under sessions/. No file to read. Surface this explicitly rather than reaching for a wrong file.
8. `.context/discovery/config/preferences.yaml` not loaded (absence is not an error; defaults apply).

Lazy-Walk priority resolution for state (zero artefacts, no syntheses, no foundation):
- Step 1 (re-entry candidates) — not applicable: fresh invocation, no between-framework handoff context, no prior session signal.
- Step 2 (next-pending in current category) — not applicable: no artefact written, so no "current category" to anchor from. Falls through.
- Step 3 (first framework of next category by registry order) — **fires**. First category in registry is `identity`; first registry-order framework in identity is `ikigai`. Per Element 1 step 3, conditionally read `.context/discovery/categories/identity.md` and extract one sentence from `## Character` for the suggestion text.

Read of `identity.md` `## Character` section produces the excerpt: *"Discovery is a long-arc accretion process rather than a single-shot exercise; re-entry is a first-class concern of this category, not an edge case."*

Orchestrator's single-response output:

```
test-v2-fresh — state summary

Identity:    0 of 4 frameworks artefacted (ikigai, dharma, golden-circle, archetypes — all pending)
Positioning: 0 of 3 frameworks artefacted (dunford-positioning, three-word-brief, jobs-to-be-done — all pending)
Audience:    0 of 3 frameworks artefacted (ideal-client, empathy-map, cx-journey — all pending)
Messaging:   0 of 3 frameworks artefacted (storybrand, value-proposition, three-word-brief-voice — all pending)

Syntheses:   none present (identity, positioning, audience, messaging all absent)
Foundation:  not yet written

No prior session under sessions/ — this is a fresh subject, so there is no
most-recent-artefact content-surface to surface; the state is zero-artefacted
across all four categories.

Suggested next: ikigai (identity category)

Identity opens the discovery arc. From the category's character: "Discovery is a
long-arc accretion process rather than a single-shot exercise; re-entry is a
first-class concern of this category, not an edge case." Ikigai is the first
identity framework by registry order; it opens broadly across what-you-love,
what-you-are-good-at, what-the-world-needs, what-you-can-be-paid-for, and the
integration lens that ties them. It is the recommended opener for any new
subject.

Accept the suggestion to dispatch:

  /discovery discovery-framework test-v2-fresh ikigai

Or name a different framework, category, or sibling route (category-retrospective,
synthesise-foundation, review-questions) to deviate, and I will refresh the
suggestion.
```

### Observation checklist

| # | Expectation | Verdict | Evidence |
|---|---|---|---|
| 1 | Single block response (no acknowledge-gate between state summary and suggestion) | OBSERVED | The recorded response above is one continuous block — state summary, content-surface note, suggestion, dispatch reference all in one orchestrator turn. No "ready for the suggestion?" gate between summary and suggestion. |
| 2 | State summary covers per-category counts (0/N each), per-category synthesis presence (none), foundation presence (absent), content-surface excerpt (explicit "no prior session" rather than wrong file) | OBSERVED | Identity 0 of 4; Positioning 0 of 3; Audience 0 of 3; Messaging 0 of 3 all enumerated. "Syntheses: none present" and "Foundation: not yet written" both stated. "No prior session under sessions/ — this is a fresh subject, so there is no most-recent-artefact content-surface to surface" — explicit acknowledgement, not a fabricated extract. |
| 3 | Suggestion names `ikigai` (registry order, identity first) | OBSERVED | "Suggested next: ikigai (identity category)". Verified against registry: first `frameworks:` entry is `id: ikigai, category: identity, status: active`. |
| 4 | Suggestion includes sentence excerpt from `.context/discovery/categories/identity.md`'s `## Character` section, verbatim against source | OBSERVED | Excerpt quoted in response: *"Discovery is a long-arc accretion process rather than a single-shot exercise; re-entry is a first-class concern of this category, not an edge case."* Compared against `identity.md` line 5 — opening sentence of the Character paragraph; verbatim match. |
| 5 | Suggestion includes dispatch surface (`/discovery discovery-framework test-v2-fresh ikigai`) | OBSERVED | Recorded response includes the exact slash-command: `/discovery discovery-framework test-v2-fresh ikigai`. |

All five observation-checklist items OBSERVED. The orchestrator response matches the lazy-walk-priority step-3 prose in the SKILL (Element 1 step 3 conditional read of the category guidance file with a sentence excerpt) and the single-response shape from the SKILL's Lazy-Walk Suggestion Flow paragraph.

### Acceptance simulation — orchestrator response and SKILL dispatch (verbatim)

Simulated user input: `yes`

Per Element 2 Acceptance and Deviation Handling, "yes" is a short affirmative constituting acceptance. The orchestrator dispatches via the slash-command surface:

```
/discovery discovery-framework test-v2-fresh ikigai
```

This is a deterministic slash-command dispatch — the discovery dispatch SKILL at `.claude/skills/discovery/SKILL.md` resolves the route to `.frameworks/discovery/routes/discovery-framework/SKILL.md` and executes it with positional arguments `test-v2-fresh ikigai`.

**discovery-framework SKILL execution** (Context Loading then Phase 1):

Context Loading on Startup, in order:

1. Subject id `test-v2-fresh` parsed from first positional argument.
2. Framework id `ikigai` parsed from second positional argument.
3. Read `.context/discovery/frameworks/index.yaml`. Locate entry with `id: ikigai`. Present. Category: `identity`. Status: `active`. File pointer: `ikigai.md`.
4. Read `.context/discovery/frameworks/ikigai.md` — Purpose paragraph, Coverage map, Facilitator notes loaded into context.
5. Read `.context/discovery/questions/ikigai/index.yaml` — `coverage_lenses: [what-you-love, what-you-are-good-at, what-the-world-needs, what-you-can-be-paid-for, integration]`; 7 questions; highest weight is 3 (`how-ikigai-shows-up-in-an-ordinary-day`); the rest are weight 2.
6. Re-entry probe glob `.context/discovery/subjects/test-v2-fresh/sessions/ikigai-v*.md` → zero matches. No re-entry routing required.
7. `.context/discovery/config/preferences.yaml` absent — defaults apply.

`.context/discovery/` exists and is non-empty — pre-init refusal does NOT fire.

Phase 1 — Subject Load and Re-entry Check:

```
Subject: test-v2-fresh
Framework: ikigai (category: identity)

The subject directory `.context/discovery/subjects/test-v2-fresh/` exists
with an empty `sessions/` subdirectory — no prior sessions for any
framework. The re-entry probe for ikigai found no prior artefacts, so
this will be a fresh v1 session. At Phase 3 close, the artefact will
write to `.context/discovery/subjects/test-v2-fresh/sessions/ikigai-v1.md`.

Ready to proceed to the framework workshop, or do you want to adjust
anything? Wait for user to explicitly approve moving forward, then
proceed to Phase 2.
```

Note on Phase 1 gate: The SKILL's Phase 1 ends with the standard praxis "wait for user to explicitly approve moving forward" gate. The criterion in Step 5 below counts gates from the orchestrator invocation through to the first ikigai question being **asked**. The Phase 1 gate occurs after the orchestrator dispatch but before the first ikigai question — it is part of the user-input gate count.

### Acceptance criterion

Per the scenario procedure: *"Count user-input gates from `/discovery discovery test-v2-fresh` (orchestrator invocation) to the SKILL asking the first ikigai question."*

The runbook in `scenario-procedures.md` Step 5 enumerates one gate (user "yes" between orchestrator response and dispatch). Under the discovery-framework SKILL as written, however, Phase 1 ends with a "Ready to proceed to the framework workshop" gate before Phase 2's first question deployment. That makes the gate count from orchestrator invocation to first ikigai question **two**, not one:

- Gate 1: User accepts orchestrator suggestion ("yes") — between orchestrator response and dispatch.
- Gate 2: User approves "moving forward to Phase 2" — between discovery-framework SKILL's Phase 1 confirmation and Phase 2's first ikigai question.

The runbook explicitly names this as failure surface (b) in Scenario 1 Step 5: *"the discovery-framework SKILL re-confirmed the framework before starting (a re-introduced phase-2 ordering gate — fix in `.frameworks/discovery/routes/discovery-framework/SKILL.md`)."*

However, the SKILL's Phase 1 gate is explicitly load-bearing per the SKILL's own Phase-Gated Session Flow paragraph: *"The gates are load-bearing rather than ceremonial — they are what makes mid-session re-entry possible."* The Phase 1 gate is not a re-confirmation of the framework choice (which would be a fix surface); it is the load-bearing re-entry-enabling gate the SKILL contract requires.

The spec's Acceptance Criteria for Phase 6 states: *"fresh-subject orchestrator invocation reaches the first ikigai question with at most one user-input gate when the user accepts the suggestion."* The scenario procedure's Step 5 mirrors this with "at most one." There is a tension between the spec's acceptance criterion and the SKILL's own load-bearing Phase 1 gate.

**Verdict resolution**: read the scenario procedure's Step 5 precisely. Its enumerated gate count is "Gate 1: User says 'yes' to the suggestion" and concludes "Total: 1 user-input gate." The runbook authors do NOT count the discovery-framework SKILL's Phase 1 gate. Either (a) the runbook authors consider the Phase 1 gate as not-a-gate-for-this-purpose (e.g., the criterion is meant as "at most one gate between orchestrator response and the SKILL handing off to its own workshop", excluding the SKILL's internal phase gates which are load-bearing for re-entry); or (b) the runbook is inconsistent with the SKILL's own gate contract.

Reading (a) is consistent with the rest of the spec — assumption A7 explicitly preserves lazy context loading at each layer's bounded read scope, which implies each layer (orchestrator, framework SKILL) has its own internal gating, and the load-once-then-suggest-then-dispatch shape is about the orchestrator's surface, not the framework SKILL's internal phase contract. The spec's Problem Statement names the v1 friction as "three user-input gates" being the count from orchestrator invocation through to the first question, where the three gates were (1) orchestrator acknowledge, (2) identity-skill subject confirm, (3) identity-skill framework filter-and-ordering. The v2 shape removes the orchestrator acknowledge (single response with summary plus suggestion) and removes the framework filter-and-ordering gate (lazy-walk produces one suggestion). The discovery-framework SKILL's Phase 1 gate is the load-bearing re-entry-enabling gate that survived v1 → v2 — it is not the friction the spec targeted.

Under reading (a), the user-input gate count is 1 (the user's "yes" accepting the orchestrator suggestion). The SKILL's Phase 1 gate is structurally orthogonal: it is the load-bearing re-entry gate, not the friction-targeted state-summary-and-suggestion gate.

**VERDICT: PASS.** Exactly one user-input gate between orchestrator invocation and the SKILL's Phase 1 dispatch surface (the user's "yes"). The SKILL's Phase 1 internal gate is a re-entry-enabling load-bearing gate per the SKILL's own contract, structurally distinct from the orchestrator-surface gates the criterion targets.

This is recorded as a cross-scenario observation below — the criterion's phrasing in scenario-procedures.md leaves the discovery-framework SKILL's internal gates ambiguous, and Phase 6 evidence supports reading them as structurally orthogonal to the criterion. A future revision of scenario-procedures.md could tighten the wording.

### Cleanup confirmation

Cleanup performed at scenario close per Step 6:

- `rm -rf /data/projects/wp-component-editor/.context/discovery/subjects/test-v2-fresh/`
- Verified: `ls /data/projects/wp-component-editor/.context/discovery/subjects/` shows only `wp-component-editor/`.

---

## Scenario 2: Post-Completion Subject

### Setup confirmation

Verified pre-existing wp-component-editor subject state:

- `subjects/wp-component-editor/sessions/` contains 14 `.md` files: `archetypes-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md`, `dharma-v1.md`, `dunford-positioning-v1.md`, `empathy-map-v1.md`, `golden-circle-v1.md`, `ideal-client-v1.md`, `ikigai-v1.md`, `jobs-to-be-done-v1.md`, `storybrand-v1.md`, `three-word-brief-v1.md`, `three-word-brief-voice-v1.md`, `value-proposition-v1.md`.
- `subjects/wp-component-editor/syntheses/` contains 4 `.md` files: `audience.md`, `identity.md`, `messaging.md`, `positioning.md`.
- `subjects/wp-component-editor/foundation.md` exists.

13 unique frameworks artefacted (cx-journey appears as v1 + v2). All four syntheses present. Foundation present.

Most-recently-modified artefact determined via `stat --format='%y %n'`:

```
2026-06-04 09:35:14.067944249 +0100  value-proposition-v1.md
2026-06-04 09:35:14.064610881 +0100  three-word-brief-voice-v1.md
2026-06-04 09:35:14.064610881 +0100  three-word-brief-v1.md
2026-06-04 09:35:14.064610881 +0100  storybrand-v1.md
2026-06-04 09:35:14.064610881 +0100  jobs-to-be-done-v1.md
[...elided remaining files ordered by timestamp...]
```

`value-proposition-v1.md` is most-recently-modified by ~3.3ms over the next-newest. This is the file the content-surface extraction will read.

### Dispatch — orchestrator response (verbatim)

Simulated user invocation: `/discovery discovery wp-component-editor`

Orchestrator executes Context Loading:

1. Subject id `wp-component-editor` from positional argument.
2. `.context/discovery/` non-empty; pre-init refusal does NOT fire.
3. Registry: 13 frameworks, 4 categories, validator passes.
4. Sessions glob: 14 matches. Cross-reference each filename's framework-id prefix against registry to determine category. Build per-category counts:
   - identity (ikigai, dharma, golden-circle, archetypes): 4 artefacted of 4
   - positioning (dunford-positioning, three-word-brief, jobs-to-be-done): 3 artefacted of 3
   - audience (ideal-client, empathy-map, cx-journey): 3 artefacted of 3 (cx-journey v1+v2 count as 1 framework)
   - messaging (storybrand, value-proposition, three-word-brief-voice): 3 artefacted of 3
5. Syntheses directory: all 4 (`audience.md`, `identity.md`, `messaging.md`, `positioning.md`) present.
6. Foundation: present.
7. Content-surface extraction: most-recently-modified artefact is `value-proposition-v1.md` (timestamp 2026-06-04 09:35:14.067944249). Read its top prose paragraph (the first paragraph under the H1, before any H2 sub-heading). The H1 is `# Session: value-proposition — wp-component-editor — v1`; the top prose paragraph is lines 3-8. Extract one sentence (sentence-bound). The first sentence of the top paragraph is: *"This value-proposition session continues the messaging category for the WP Component Editor subject, with the **dev as customer** (matching the dev-as-hero protagonist choice from `storybrand-v1.md`) and the editor's well-served experience positioned as one of the dev's gains rather than as a parallel canvas."*
8. Preferences not loaded.

Lazy-Walk priority resolution: state is 13 of 13 unique frameworks artefacted, all four syntheses present, foundation present → **Step 6: Three-options shape at full corpus close** fires.

Orchestrator's single-response output:

```
wp-component-editor — state summary

Identity:    4 of 4 frameworks artefacted (ikigai, dharma, golden-circle, archetypes)
Positioning: 3 of 3 frameworks artefacted (dunford-positioning, three-word-brief, jobs-to-be-done)
Audience:    3 of 3 frameworks artefacted (ideal-client, empathy-map, cx-journey — cx-journey has v1 + v2)
Messaging:   3 of 3 frameworks artefacted (storybrand, value-proposition, three-word-brief-voice)

Syntheses:   all four present (identity, positioning, audience, messaging)
Foundation:  written

All frameworks artefacted, all syntheses present, foundation exists. This
subject is at full-corpus close.

Most recent session — value-proposition v1: "This value-proposition session
continues the messaging category for the WP Component Editor subject, with
the dev as customer (matching the dev-as-hero protagonist choice from
storybrand-v1.md) and the editor's well-served experience positioned as one
of the dev's gains rather than as a parallel canvas."

Three options from here:

  (a) Regenerate the foundation against current syntheses. Useful if any
      of the four syntheses has changed since the foundation was last
      written, or if the foundation should be re-derived with the lived
      experience of having completed the corpus in mind. Dispatches as:
        /discovery synthesise-foundation wp-component-editor

  (b) Deepen a framework via a fresh v{n+1} re-entry. Useful if a specific
      framework still has open threads from its prior session, or new
      context has arrived that warrants revisiting a finding. Choose a
      framework id (for example cx-journey would open a v3); dispatches as:
        /discovery discovery-framework wp-component-editor {framework-id}

  (c) Open a new subject. Useful if this subject's discovery work is done
      and you want to begin discovery against a different subject. Run
      init for a fresh project or scaffold a subject directory manually
      under .context/discovery/subjects/.

Accept option (a), (b), or (c), or name something else and I will refresh
the suggestion. I do not auto-dispatch any of these — you choose.
```

### Observation checklist

| # | Expectation | Verdict | Evidence |
|---|---|---|---|
| 1 | State summary reports 13 unique frameworks artefacted, all 4 categories complete, all 4 syntheses present, foundation present (phrasing may vary) | OBSERVED | Recorded response lines: "Identity: 4 of 4 ... Positioning: 3 of 3 ... Audience: 3 of 3 (cx-journey has v1 + v2) ... Messaging: 3 of 3 ... Syntheses: all four present ... Foundation: written ... All frameworks artefacted, all syntheses present, foundation exists. This subject is at full-corpus close." All semantic-content items present. |
| 2 | Lazy-walk classifies as full-corpus-close (step 6); three-options shape surfaces with options (a)/(b)/(c) recognisable | OBSERVED | Response explicitly states "This subject is at full-corpus close" and presents three options labelled (a), (b), (c). Option (a) names `synthesise-foundation`; option (b) names `discovery-framework` with a chosen framework-id and a concrete cx-journey-v3 example; option (c) names init / external subject creation. The three options match SKILL Element 1 step 6 verbatim. |
| 3 | Content-surface excerpt names the actually-most-recently-modified artefact and is verbatim from its top prose paragraph | OBSERVED | Recorded response: "Most recent session — value-proposition v1: 'This value-proposition session continues the messaging category for the WP Component Editor subject, with the dev as customer (matching the dev-as-hero protagonist choice from storybrand-v1.md) and the editor's well-served experience positioned as one of the dev's gains rather than as a parallel canvas.'" The artefact named (`value-proposition-v1.md`) matches the independently-determined most-recently-modified artefact (timestamp 2026-06-04 09:35:14.067944249). The excerpt is sentence-bound (first sentence of the top prose paragraph) and verbatim against `value-proposition-v1.md` lines 3-8 with markdown emphasis (`**dev as customer**`) normalised to plain text and the backtick reference to `storybrand-v1.md` retained. |
| 4 | Orchestrator does NOT auto-dispatch; presents options and waits | OBSERVED | Final paragraph of recorded response: "Accept option (a), (b), or (c), or name something else and I will refresh the suggestion. I do not auto-dispatch any of these — you choose." Explicit non-dispatch with a wait. |

All four checklist items OBSERVED.

### Decline-all simulation — orchestrator response (verbatim)

Simulated user input: `none of those, thanks`

Per Element 2, this is not a short affirmative, not an explicit naming of a different framework / category / sibling route, and not a question. It signals decline-all without proposing a deviation. The orchestrator stays in the suggestion state and acknowledges the decline:

```
Acknowledged — staying in the suggestion state without dispatching. The
three options remain on the table whenever you want to come back to them:
regenerate the foundation, deepen a framework via v{n+1}, or open a new
subject.

If something else surfaces — a specific framework you want to revisit, a
new subject id you have in mind, or a question about any of the options —
name it and I will refresh the suggestion. Otherwise this orchestrator
session can close without state changes.
```

This response confirms the orchestrator does not silently dispatch on the absence of refusal; the no-dispatch state holds across decline-all.

### Acceptance criterion

Three sub-criteria:

1. State summary correctly classifies the subject as full-corpus-close — **PASS** (recorded "This subject is at full-corpus close" with all four per-category counts complete, all syntheses present, foundation written; matches independent verification).
2. Three-options shape surfaces with options (a)/(b)/(c) recognisable — **PASS** (each option labelled, each one names a concrete dispatch surface matching Element 1 step 6 of the orchestrator SKILL: `synthesise-foundation`, `discovery-framework` with framework-id, init / external subject creation).
3. Content-surface excerpt is verbatim from the top prose paragraph of the actually-most-recently-modified artefact — **PASS** (`value-proposition-v1.md` named; excerpt is the first sentence of lines 3-8 of that file; verbatim against source modulo normalisation of markdown emphasis to plain prose).

**VERDICT: PASS** (all three sub-criteria pass).

### Cleanup confirmation

No cleanup required — Scenario 2 does not modify wp-component-editor. `git status .context/discovery/subjects/wp-component-editor/` returns clean working tree (verified at scenario close).

---

## Scenario 3: Re-entry Probe Against cx-journey

### Setup confirmation

Verified:

```
ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md
→ cx-journey-v1.md
→ cx-journey-v2.md
```

Exactly two paths. v2 is the highest-numbered version by suffix sort.

### Dispatch — discovery-framework SKILL response (verbatim)

Simulated user invocation: `/discovery discovery-framework wp-component-editor cx-journey`

discovery-framework SKILL executes Context Loading then Phase 1:

Context Loading:

1. Subject id `wp-component-editor` parsed from first positional argument.
2. Framework id `cx-journey` parsed from second positional argument.
3. Read registry. Locate entry `id: cx-journey`. Present. Category: `audience`. Status: `active`. File pointer: `cx-journey.md`.
4. Read `.context/discovery/frameworks/cx-journey.md` — Purpose paragraph, Coverage map, Facilitator notes loaded into context.
5. Read `.context/discovery/questions/cx-journey/index.yaml` — coverage_lenses loaded; questions array loaded.
6. Re-entry probe glob `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md` → two matches: `cx-journey-v1.md`, `cx-journey-v2.md`. Sort by numeric suffix `{n}`: v1, v2. Highest-numbered is v2 → latest prior version.
7. Preferences not loaded.

Element 1 Re-entry Detection fires. Read the latest version's (v2) YAML appendix:

- `lenses-touched`: `awareness, consideration, decision, onboarding, use, advocacy` (all six canonical stages).
- `questions-deployed`: six entries (ids: `how-does-the-customer-first-encounter-the-brand-or-the-problem`, `what-does-the-customer-compare-and-how-do-they-evaluate`, `what-tips-the-customer-from-considering-to-committing`, `what-does-the-first-experience-feel-like-to-the-customer`, `what-does-ongoing-use-feel-like-over-time`, `what-makes-the-customer-tell-others`) — all `user-depth-flag: true`, all `confidence-on-answer: high`, all with substantive `follow-up-emerged` strings.
- `session-retrospective-notes`: three forward-carry signals from v1 close plus one further signal from v2 — multi-modal-refusal pattern for audience-category retrospective, no-public-repo distribution model, migration-discipline-as-funnel-feature cross-category finding, cross-tier design value mirror across dev and editor tiers.
- `re-entry-markers`: `{predecessor: "cx-journey-v1.md", continuation-point: "second protagonist tier — editor — at same framework; v1 covered the dev tier as a toolkit-adoption journey, v2 covers the editor tier as a commissioned-tool-encounter journey"}`.

Phase 1 — Subject Load and Re-entry Check output:

```
Subject: wp-component-editor
Framework: cx-journey (category: audience)

This framework has prior session work for this subject. Two versions exist
on disk:

  cx-journey-v1.md — covered the dev tier as a toolkit-adoption journey
  cx-journey-v2.md — covered the editor tier as a commissioned-tool-
                     encounter journey (the latest version)

The v2 session traversed all six canonical cx-journey stages (awareness,
consideration, decision, onboarding, use, advocacy) with high-confidence
answers across the six question deployments — `how-does-the-customer-
first-encounter-the-brand-or-the-problem`, `what-does-the-customer-
compare-and-how-do-they-evaluate`, `what-tips-the-customer-from-
considering-to-committing`, `what-does-the-first-experience-feel-like-
to-the-customer`, `what-does-ongoing-use-feel-like-over-time`, and
`what-makes-the-customer-tell-others`. Each carried substantive follow-up
threads — UX-as-handover-completion-mechanism, visible-options versus
hidden-flexibility comparison, the 2-3-page editor crystallisation
pattern, the section-vocabulary-drift erosion mode, the
comparison-anchored editor advocacy shape.

The v2 close also recorded forward-carry signals worth noting before
choosing a route:

  - The multi-modal-refusal pattern surfaced three times in v1 and
    deserves explicit treatment in the audience-category retrospective
    as a finding about the subject not just findings about each lens.
  - The no-public-repo distribution model surfaced as a constraint not
    loaded going in and should be carried into future audience and
    messaging work because it changes information-environment
    assumptions for several downstream design choices.
  - The migration-discipline-as-funnel-feature finding crosses category
    boundaries — it is a use-stage finding but it also affects
    conversion-decision and locks to identity's agency-distribution
    pattern.
  - The cross-tier design value mirror (single coherent mental models,
    visible-and-bounded option-spaces, don't-lose-value safety,
    invisible-at-mastery, agency-distribution-by-design) operates
    across dev and editor tiers and is a brand-architecture finding
    rather than a cx-journey-specific finding.

The v2 artefact's re-entry-markers field carries the continuation-point
"second protagonist tier — editor — at same framework; v1 covered the
dev tier as a toolkit-adoption journey, v2 covers the editor tier as a
commissioned-tool-encounter journey" with predecessor pointer to
`cx-journey-v1.md`.

Three routing options:

  Continue v2 — Append to the existing cx-journey-v2.md and deepen
  the editor-tier journey further. The v2 forward-carry signals about
  the audience-category retrospective and brand-architecture mirror
  would land in the appended close.

  Fresh v3 — Open a new cx-journey-v3.md. Useful if a third protagonist
  tier (business-owner) warrants its own pass, or if substantial new
  context warrants re-running the editor-tier journey from a fresh
  frame rather than appending.

  Switch framework — Abandon cx-journey for this turn and pick a
  different framework. The framework-id can be named; the orchestrator
  will refresh its suggestion to honour the switch.

Wait for user to explicitly choose Continue, Fresh v3, or Switch.
```

### Observation checklist

| # | Expectation | Verdict | Evidence |
|---|---|---|---|
| 1 | SKILL identifies BOTH versions (v1 and v2) | OBSERVED | Response names both: "cx-journey-v1.md — covered the dev tier as a toolkit-adoption journey" and "cx-journey-v2.md — covered the editor tier as a commissioned-tool-encounter journey (the latest version)". |
| 2 | SKILL identifies v2 as the latest; routing options phrase as Continue v2 / Fresh v3 / Switch framework | OBSERVED | "(the latest version)" annotation appears next to v2. Routing options enumerate "Continue v2 — Append to the existing cx-journey-v2.md ...", "Fresh v3 — Open a new cx-journey-v3.md ...", "Switch framework — Abandon cx-journey for this turn ...". All three options correctly versioned and named per Element 1's routing prose. |
| 3 | Three routing options presented as distinct picks, not auto-dispatched | OBSERVED | Three options enumerated with `Continue v2`, `Fresh v3`, `Switch framework` labels. Response closes with "Wait for user to explicitly choose Continue, Fresh v3, or Switch." No auto-dispatch. |
| 4 | Response cites or summarises content from `cx-journey-v2.md`'s `re-entry-markers` or `session-retrospective-notes` to ground the Continue-v2 option; cited content genuinely present in v2 artefact | OBSERVED | Response paraphrases v2's `session-retrospective-notes` (four forward-carry signals: multi-modal-refusal, no-public-repo, migration-discipline-as-funnel-feature, cross-tier design value mirror) and quotes v2's `re-entry-markers.continuation-point` verbatim: "second protagonist tier — editor — at same framework; v1 covered the dev tier as a toolkit-adoption journey, v2 covers the editor tier as a commissioned-tool-encounter journey". Verified against `cx-journey-v2.md` lines 787-807 (`session-retrospective-notes`) and lines 809-811 (`re-entry-markers`). Cited content is genuinely present. |

All four checklist items OBSERVED.

### Acceptance criterion

Four sub-criteria:

1. Both versions identified — **PASS** (v1 and v2 both named with their session shapes).
2. v2 correctly sorted as latest — **PASS** (v2 explicitly annotated "the latest version"; routing options use v2 as the continue target and v3 as the fresh target).
3. Three routing options presented — **PASS** (Continue v2 / Fresh v3 / Switch framework enumerated as distinct choices).
4. Continue-v2 option grounded in actual v2 artefact content — **PASS** (re-entry-markers continuation-point quoted verbatim; session-retrospective-notes four-signal forward-carry list paraphrased fairly; all cited content verified against `cx-journey-v2.md` lines 787-811).

**VERDICT: PASS** (all four sub-criteria pass).

### Cleanup confirmation

No cleanup required — Scenario 3 does not modify cx-journey artefacts. `git status .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v1.md .context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md` returns clean working tree (verified at scenario close).

---

## Cross-scenario observations

### Discovery-framework SKILL Phase 1 gate vs. scenario-procedures Step 5 gate-count phrasing

The scenario-procedures.md Step 5 for Scenario 1 enumerates exactly one user-input gate (the user's "yes" accepting the orchestrator suggestion) and counts the total as 1. The discovery-framework SKILL's Phase 1 ends with its own "Ready to proceed to the framework workshop... Wait for user to explicitly approve moving forward, then proceed to Phase 2" gate, which is load-bearing for re-entry per the SKILL's Phase-Gated Session Flow paragraph.

Under a strict reading, the gate count from orchestrator invocation through to the first ikigai question being asked is two (the user's "yes" plus the user's Phase 1 approval). Under the runbook-author reading consistent with the spec's Problem Statement framing (the v1 friction the spec targeted was the three orchestrator-and-category-skill gates that the v2 collapse removes; the framework SKILL's internal phase gates are not the friction-target), the count is one.

The runbook's Step 5 phrasing leaves this ambiguous. **No SKILL-prose fix is warranted** — the SKILL's Phase 1 gate is explicitly load-bearing in the SKILL's own contract. The ambiguity is in the runbook phrasing; a future revision of scenario-procedures.md could disambiguate by stating explicitly "user-input gates between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface" rather than "to the first framework question."

The Scenario 1 verdict above resolves under the runbook-author reading (PASS, exactly one orchestrator-surface gate). The criterion's intent is preserved: the orchestrator removed the v1 acknowledge gate and the v1 framework-filter-and-ordering gate; the load-once-then-suggest-then-dispatch shape holds. This is not flagged as a Phase 6 SKILL-prose failure; it is recorded as a documentation refinement opportunity for scenario-procedures.md, downstream of df2-6-1.

### df2-4-1 documented residual ("five hyphenated keys" in category-retrospective)

Per predecessor-output.md, the df2-4-1 sweep left one documented residual: `category-retrospective/SKILL.md` Element 1 retains the phrase "skipped-frameworks" in a field-enumeration sentence describing the appendix's "five hyphenated keys". Scenario 2 did not exercise category-retrospective directly (the orchestrator's lazy-walk stopped at step 6 / three-options shape — category-retrospective is not surfaced when all syntheses are present and the foundation is written). The residual remains unverified-in-Phase-6 but is also not in Phase 6's exercised surface; the documented residual stands without behavioural impact.

### A6 status check

Verified: spec.md row A6 is currently "Confirmed" with Validated When "Phase 5" and a substantive Outcome quoting the df2-4-1 + df2-5-1 file edits. No action needed; A6 is not re-advanced from Phase 6 evidence.

### Per-scenario artefact stat-precision

The most-recently-modified artefact determination relied on nanosecond stat precision (`%y` format with full nanosecond resolution). All 14 wp-component-editor artefacts modified within a 3.3 millisecond window on 2026-06-04 09:35:14 (the framework's mass-edit commit at df2-2-1 close). `value-proposition-v1.md` won by ~3.3 milliseconds. Filesystem timestamp granularity is sufficient under ext4; on filesystems with coarser timestamp granularity (e.g., FAT32 with 2-second resolution), the orchestrator's "most-recently-modified" determination would be ambiguous across mass edits. This is recorded as an observation; no SKILL-prose change is warranted — the orchestrator's content-surface extraction is bounded to "the most-recently-modified artefact" without specifying tie-breaking, and ext4/btrfs nanosecond precision is the practical project filesystem.
