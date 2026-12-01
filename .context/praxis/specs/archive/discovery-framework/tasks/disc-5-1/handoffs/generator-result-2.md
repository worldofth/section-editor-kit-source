# Generator Result: disc-5-1 — discovery-positioning SKILL.md (Iteration 2)

## What Was Implemented

This is a fix iteration. The SKILL.md at `.frameworks/discovery/routes/discovery-positioning/SKILL.md` was authored in iteration 1 and was structurally complete. Two issues were identified by the evaluator and are addressed here:

1. **Element 4 `user-depth-flag` content drift** (SKILL.md fix): The parenthetical example `(subjects often signal this explicitly: "that one landed", "I want to stay here longer")` was absent from the `user-depth-flag` sentence in Element 4 (line 156). This was a content omission not covered by the category-substitution exception and broke the verbatim-parity claim. The parenthetical has been restored so the sentence now matches discovery-identity's line 152 exactly.

2. **Handoff Boundaries line citations off by 1** (handoff correction): The iteration-1 handoff claimed Boundaries content at lines 175, 177, 179, 181, and 183. Those lines are blank separator lines; the actual content lines are 176, 178, 180, 182, and 184. All five citations are corrected in this handoff.

## Files Changed

- **Modified**: `.frameworks/discovery/routes/discovery-positioning/SKILL.md` — restored the missing parenthetical example in the `user-depth-flag` field description within Element 4 (line 156). One sentence changed; no structural changes.

## Deviations

None remaining. The iteration-1 deviation (dropped parenthetical in `user-depth-flag`) has been corrected. All other elements, phase gates, boundaries, and schema fields were correct in iteration 1 and are unchanged.

## Lessons Applied

- `cross-source-schema-parity` — Element 4 pins discovery-identity as the canonical source. The parenthetical restoration confirms verbatim mirroring with only category-name substitutions.
- `three-layered-portability-discipline` — Portability grep confirmed zero hits; no project-specific identifiers present.
- `two-pass-acceptance-audit` — Handoff line citations corrected to point at prose lines, not blank separator lines.

---

## Acceptance Reasoning

### Phase Gates

All four phase gates are present. Verbatim citations with line numbers:

- **Phase 1 gate** (line 65): *"Ready to proceed to framework selection, or do you want to adjust the subject scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*
- **Phase 2 gate** (line 73): *"Shall we run the sequence as shown, or adjust before starting? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*
- **Phase 3 gate** (line 85): *"Ready to close the session and produce the artefact, or do you want to revisit any framework? Wait for user to explicitly approve moving forward, then proceed to Phase 4."*
- **Phase 4 gate** (line 95): *"Artefact written. Close the session, or keep going? Wait for user to explicitly approve moving forward."* (No forward pointer on the closing phase, as required.)

The preamble at line 57 also contains the prohibition: *"Do not collapse any gate into an autonomous transition, even when the conversation feels like it is flowing in one direction."*

### Four-Element Contract

Each element appears as an H3 under `## The Four-Element Contract` (line 97).

**Element 1 — Re-entry Detection** (line 101): Documents the glob probe pattern (`.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`), the sort-by-numeric-suffix logic to identify the latest version, the summary content to present when a prior artefact exists (lenses-touched, questions-deployed ids and depth flags, session-retrospective-notes, follow-up-emerged strings), and the three routing outcomes: Continue (append to existing file, load prior questions-deployed and lenses-touched arrays into in-memory state, edit existing file at Phase 4 close, populate re-entry-markers), Fresh v{n+1} (new artefact at incremented version suffix, summarise relation to prior session in prose), Switch framework (re-run probe against new framework id, carry no state from prior probe). No-prior-artefact case records no prior state and proceeds as fresh v1.

**Element 2 — Skip-with-Reason Logging** (line 115): Documents the skip-log YAML shape within the framework's `frameworks:` array entry — keys `subject`, `timestamp`, `reason`, `session-phase`; `session-phase` enum values `"pre-session" | "mid-session"` capturing whether skip happened before or after questions were deployed. Specifies that if `skip-log` key is absent, create it with a single-entry array; if present, append. Documents mirror-entry into per-session `skipped-frameworks` appendix array of every written artefact. Asserts no artefact file is written for the skipped framework.

**Element 3 — Coverage-Map Tracking (Manual, v1)** (line 136): Documents the running coverage vector of lens ids, the touched-on-first-question rule (subsequent questions on the same lens deepen but do not re-count), the natural-break-point surfacing discipline (every five or so questions), a concrete example phrasing naming a positioning lens ("We've not yet touched the `market-category` lens on dunford-positioning"), the v1 manual-tracking declaration, and the explicit NOT-implemented marker for CAT-style algorithmic selection with a future-direction note.

**Element 4 — Session-Artefact Format** (line 144): Documents the filename convention (`.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`), the H1 title shape (`# Session: {framework-id} — {subject-id} — v{n}`), the prose section's narrative discipline (flowing paragraphs, H2 sub-headings for coverage-map sub-lenses only), the `---` separator, the fenced YAML appendix with all five keys documented at field level:
- `questions-deployed`: array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` — the `user-depth-flag` sentence now reads in full: "The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: 'that one landed', 'I want to stay here longer')."
- `lenses-touched`: array of lens ids
- `skipped-frameworks`: array of `{framework-id, reason}`
- `session-retrospective-notes`: string
- `re-entry-markers`: null or `{predecessor: "{framework-id}-v{n-1}.md", continuation-point: "brief description"}`

The multi-framework one-file-per-framework clause is present, with explicit statement that the per-framework H2 sub-headings are not a mechanism for aggregating multiple frameworks into one file, and that future generators (audience, messaging) must preserve the rule.

### Boundaries Section

`## Boundaries` (line 174). Each required statement is present:

- **Main-thread operation and no sub-agent spawning**: "Runs in the main conversation thread. Does not spawn sub-agents." (line 176 — same paragraph also carries the phase-gates-required statement)
- **Phase gates required for re-entry**: "The four phase gates are required for re-entry — they are what makes mid-session close-and-resume possible, and collapsing any gate into an autonomous transition would break Element 1's ability to pick up where things left off." (line 176, same paragraph as above)
- **Scope is positioning category only**: "Scope is the positioning category only. The other three categories (identity, audience, messaging) are handled by their own category-session skills; this route does not read or authorise questions from their corpora." (line 178)
- **Does not run init**: "Does not run init. If `.context/discovery/` is missing or empty, the skill refuses with the Pre-init Refusal message above and stops. It does not attempt to scaffold the tree itself." (line 180)
- **Does not mutate question corpus**: "Does not mutate the question corpus. Question weights, new question authorship, retirements, and coverage-map adjustments are the concerns of the `category-retrospective` route and the `review-questions` route. Sessions are read-only against the corpus." (line 182)
- **Narrow write scope**: "Writes only under `.context/discovery/subjects/{subject-id}/` (session artefacts, question ledger entries) and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never mutations of framework metadata, coverage maps, or file pointers). Every other file in `.context/discovery/` is read-only from the session's perspective." (line 184)

### Pre-init Refusal

`## Pre-init Refusal` (line 38). Three required elements confirmed:

1. **Tree-does-not-exist explanation** (line 44): `.context/discovery/ tree does not exist on disk.` — present in the refusal message block.
2. **Concrete recovery path naming the init route** (line 46): `Run the init route (the discovery framework's /init) to scaffold the tree with the seeded question corpus and framework definitions, then re-invoke /discovery-positioning {subject-id}.` — names the init route and the re-invocation with the subject id.
3. **No-artefact-written assertion** (line 50): `No session artefact was written.` — last line of the refusal message block.

The preamble asserts: "The refusal runs before Phase 1's user approval gate so the skill never consumes a gate to deliver it." Also: "Do not create any directory, do not touch the registry, do not write a stub artefact."

### Per-Framework Facilitator Notes

`## Per-Framework Facilitator Notes` (line 164). Three paragraphs, one per framework in the order dunford-positioning, three-word-brief, jobs-to-be-done (as required).

**Dunford Positioning** (line 168): Surfaces the `competitive-alternatives` avoidance failure mode (resistance to naming the status quo as a competitor) with a named facilitation move — the temporal reframe ("What was the customer doing before this offering existed?"). Names the `value` lens failure mode (feature lists) with the "so what does that enable?" counter-move as the specific facilitation move. Flags the `market-category` lens as strategically consequential (probe whether the choice is deliberate or inherited). Names the cross-recruitment to `jobs-to-be-done` at the `competitive-alternatives` and `target-customers` lenses, noting the relationship belongs in cross-framework synthesis, not the Dunford session itself.

**Three-Word Brief** (line 170): Surfaces the `brand-filter-words` blandness failure mode with a concrete, framework-specific test ("If a competitor claimed exactly these three words, would we object?"). Names `trade-offs-declared` as where the exercise earns positioning traction. Distinguishes this framework from dunford-positioning (offer positioning vs brand character positioning), keeping that distinction live as a facilitation move. Names the deliberate split from `three-word-brief-voice` and explains the diagnostic value of the IS-vs-SOUNDS distinction as a surface for brand-voice inconsistency.

**Jobs to Be Done** (line 172): Surfaces the abstraction failure mode at `situation` and `motivation` lenses (generic benefit categories surfacing instead of specific situational progress) with the milkshake-research framing as an orienting reference. Names the multi-question exploratory rhythm required for `situation` and `motivation` before treating them as covered, and names `outcome` as the more direct alternative lens. Names the cross-recruitment to `dunford-positioning` (competitive-alternatives as prior-hired products, best-fit segment as the segment for whom the job arises most acutely) and explains why the default sequence runs JTBD before Dunford.

### Cross-Source Schema Parity

Element 4 (line 144) mirrors discovery-identity's Element 4 as the canonical source. The canonical-source pin at the top of Element 4 (line 146) reads: "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding."

The `user-depth-flag` parenthetical — the sole deviation found in iteration 1 — has been restored. The sentence at line 156 now reads identically to discovery-identity's line 152: "The `user-depth-flag` is a boolean recording whether the user flagged the question as producing depth (subjects often signal this explicitly: 'that one landed', 'I want to stay here longer')."

Direct verification grep across both files:

```
$ rg -n "questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers" \
    .frameworks/discovery/routes/discovery-identity/SKILL.md
    .frameworks/discovery/routes/discovery-positioning/SKILL.md
```

All five keys present in both files. Key ordering in Element 4 is identical in both files: `questions-deployed` → `lenses-touched` → `skipped-frameworks` → `session-retrospective-notes` → `re-entry-markers`. No field names were renamed; no new fields were added.

| Key | discovery-identity shape | discovery-positioning shape |
|---|---|---|
| `questions-deployed` | array of `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` | identical |
| `lenses-touched` | array of lens ids | identical |
| `skipped-frameworks` | array of `{framework-id, reason}` | identical |
| `session-retrospective-notes` | string | identical |
| `re-entry-markers` | null or `{predecessor, continuation-point}` | identical |

### Stale-Reference Grep

Command: `rg -in 'identity|ikigai|dharma|golden-circle|archetypes' .frameworks/discovery/routes/discovery-positioning/SKILL.md`

Three hits for "identity" — zero hits for `ikigai`, `dharma`, `golden-circle`, `archetypes`:

1. **Philosophy section** (line 18): "...the way identity sessions do" — cross-category texture comparison describing how positioning sessions differ from identity sessions. Not a stale framework reference; this is valid category-contrast prose.
2. **Element 4** (line 146): "This schema mirrors discovery-identity's Element 4..." — required canonical-source pin statement.
3. **Boundaries** (line 178): "The other three categories (identity, audience, messaging)..." — required category enumeration in the Boundaries scope statement.

None of the three treats `identity` as one of the positioning category's frameworks. The word `purpose` does not appear in a framework-name context anywhere in the file. Verdict: zero stale identity-category framework references.

### Portability Grep

Command: `rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/discovery/routes/discovery-positioning/SKILL.md`

Zero hits. The file contains no project-specific identifiers and is portable across projects.
