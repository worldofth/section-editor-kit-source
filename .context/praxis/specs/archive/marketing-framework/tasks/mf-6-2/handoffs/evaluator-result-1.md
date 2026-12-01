# Evaluator Result: mf-6-2

## Mechanical Results

status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

`tasks/index.yaml`'s `validations` array for mf-6-2 is `[]`, confirmed. This is the markdown-only evaluator variant; Phases S, P, Po, A, Q run per the task-specific evaluator prompt (Phases C, E, R, Behavioural-S do not apply — `lessons: [cross-source-schema-parity]` only, no `reality_test`).

## Phase S — Structural Verification

1. `ls .frameworks/marketing/routes/synthesise-plan/SKILL.md` — present. Confirmed sole deliverable.
2. `git status --porcelain=v1`:
   ```
    M .context/praxis/specs/marketing-framework/tasks/mf-6-2/handoffs/index.yaml
   ?? .context/praxis/specs/marketing-framework/tasks/mf-6-2/handoffs/generator-result-1.md
   ?? .context/praxis/specs/marketing-framework/tasks/mf-6-2/handoffs/process-reflection-generator.md
   ?? .frameworks/marketing/routes/synthesise-plan/
   ```
   Only the deliverable plus task-folder bookkeeping. No source code, no other route files, no init/runner/donor edits. Pass.
3. `ls .context/marketing/` → `"No such file or directory"` (os error 2). Pass — expected absence confirmed.
4. Frontmatter (lines 1–7): `name: synthesise-plan`, `description` (six trigger phrases, discussed under Phase Q below), `argument-hint: <subject-id>`, `user-invocable: true`, `model: sonnet`. All present.
5. Heading spine (`rg -n '^## '`): Philosophy and Lifecycle Role → Context Loading on Startup → Pre-init / Insufficient-Sources Refusal → Phase-Gated Synthesis Flow → The Five-Element Contract → Boundaries → What This Route Does NOT Do. Matches the donor's spine (`synthesise-system`) in the same order. Pass.
6. Five refusal branches, in the prescribed order (foundation absent → marketing tree absent → subject not bootstrapped → no active cycle → nothing to synthesise). `rg -F -c 'No plan file was written.'` → **6** (one descriptive mention in the section's intro sentence — "closes with the assertion" — plus one verbatim closing per branch × 5). ≥ 5 satisfied. Pass.
7. Gate count: `rg -F -n 'Wait for user to explicitly approve moving forward'` → exactly **3** hits (lines 151, 171, 181). Line 151 carries "...then proceed to Phase 2." and line 171 carries "...then proceed to Phase 3."; line 181 is the standalone close gate with no "then proceed" clause. No negation-prose occurrences found elsewhere in the file (this route IS gated, so there is no "does not carry a gate" boundary sentence to reconcile against). Exactly three gate instructions confirmed. Pass.

## Phase P — Pattern-Parity

Canonical sources read: init SKILL File 13 (plan template, lines 743–795), File 3 (session template, lines 357–429), File 7 (cycle.yaml, lines 564–599), File 8 (kpis.yaml, lines 603–621); `marketing-framework/SKILL.md`'s filename-grammar lines (225, 269, 285); the brand donor `synthesise-system/SKILL.md` (full read); `new-cycle/SKILL.md` and `review/SKILL.md` (full read for refusal/gate/Decisions-element shape).

Verbatim greps (each run separately with `rg -F`):

- Each of the seven section names — `## Objectives`, `## Strategy summary`, `## Channel roles`, `## Quarterly themes`, `## Campaign calendar`, `## Capacity allocation`, `## Review schedule` — each occurs exactly **twice** (once in Element 1's enumeration line 189, once in the Phase 2 derivation-map table rows 161–167). Ordering in the deliverable matches File 13's ordering byte-for-byte (Objectives, Strategy summary, Channel roles, Quarterly themes, Campaign calendar, Capacity allocation, Review schedule — identical sequence in File 13 lines 762–793). Pass.
- `source: synthesise-plan` — 1 hit (frontmatter, line 6, plus restated in Element 1 line 189 prose — counted by the `-c` sweep as part of the same enumeration). `cycle-id` — 12 hits. `generated` — 8 hits. All ≥ 1. Pass.
- `{framework-id}[--{instance-id}]-v{n}.md` (bracketed form) — 1 hit (Context Loading step 6, line 32), matching the runner's actual bracketed grammar (`marketing-framework/SKILL.md` line 225) rather than a bare form. Pass.
- `plan.md` — 19 hits; `cycles/{cycle-id}/plan.md` — 7 hits, confirming the path shape appears. Pass.
- `capacity:` — 2 hits; `cadences:` — 2 hits. Pass.
- "run the missing workshop" — 1 hit (line 13, Philosophy section), read in context: operational, governing Phase 2 gap-handling and Element 5 ("If the plan needs content the sessions do not carry, the fix is to run the missing workshop, not to hand-author it here"). Not decorative. Pass.

Anti-pattern greps (each expects 0 hits, verified via exit code 1 = no match):

- `voice.yaml|tokens.json|rules.json|llms.txt|theme.json|DTCG|Zeroheight` — 0 hits.
- `.context/brand` — 0 hits.
- `cycle_id|race_stage|provenance_citations|seeded_from` (underscored variants) — 0 hits.
- `logic-treatment` — 0 hits.

Pin sentence: `rg -F 'any drift is a finding'` → 1 hit (line 191), naming init File 13 and the spec's Data Models plan row exactly as prescribed. Pass.

Read-surface exclusion check: Context Loading's ten-step load list (lines 27–36) and the "Lazy read-scope bound" paragraph (line 38) do not list reviews or logs as read surfaces — both are explicitly named as NOT read ("no log file, no calendar piece, and no review file"). Confirmed absent from the load list and from the derivation map (Phase P table, lines 161–167, cites only kpis.yaml/session artefacts/cycle.yaml — no review or log row). Pass, no scope finding.

## Phase Po — Portability Grep (ACTIVE)

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|section-editor-kit|tom-hopkins|sek\.|sek-|wce|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/marketing/routes/synthesise-plan/SKILL.md
```

Result: zero matches (exit code 1). Pass.

## Phase A — Two-Pass Acceptance Audit

**Pass 1 (handoff substantiveness).** The generator handoff's Acceptance Reasoning section (a 17-row table) enumerates every required element from the evaluator prompt's list: frontmatter field set; heading spine; five refusal branches + closing-sentence count with reconciliation math shown; exactly-three gate count with the negation-prose sweep noted; the seven-row derivation map with named sources; sessions-required/syntheses-enrichment posture; zero-sessions refusal threshold; latest-version-per-instance resolution; ~2-page discipline; all five contract elements; the Plan Schema pin with per-section-name re-grep results; regeneration-overwrites behaviour (including the hand-edit-found-and-named case); filename-level provenance; commit scoped to plan.md only; the reviews/logs exclusion; portability self-check. Not boilerplate — each row cites a specific line/section and quotes on-disk text. Pass.

**Pass 2 (independent verification).** Each row's on-disk-state claim was independently re-checked against the deliverable (see Phase S/P greps above, which cover most rows structurally) and by re-reading the Phase 2 draft mechanics and Element 5:

- Gap handling: Phase 2 (line 155) states a section with missing sources "gets one honest line naming the gap and the workshop that fills it — never invented content, and never a silently omitted heading; every one of the seven H2 headings appears in the draft regardless of whether its sources exist." Matches the handoff's claim exactly — no invented content, no silently dropped heading.
- Contradictory sources: Element 5 (line 207) states contradictory sources "are surfaced verbatim for the human in the Phase 2 draft; the route never silently picks a winner or smooths the contradiction into single prose." Matches.
- Presentation-level adjustments at Phase 3: line 175 confirms "Small presentation-level adjustments — reordering within a section, tightening the wording of a derived line — may be applied directly in the draft; no new claim enters the plan that Phase 2's provenance did not already establish." Matches — no new claims, presentation-only.
- Spec Acceptance Criterion 8 walked clause-by-clause: "synthesise-plan regenerates plan.md (~2 pages) with walkable provenance and no hand-authored content beyond what sessions carry." (a) ~2 pages — Phase 2 opening paragraph, line 155, "Keep the whole draft to roughly two pages." (b) Walkable provenance — Element 3, line 199, "a reader can open the cited session and read it directly." (c) No hand-authored content beyond sessions — Element 5 throughout. No contradictions found between the handoff's claims and the deliverable's actual text.

No contradictions surfaced in Pass 2. Both passes confirm.

## Phase Q — Qualitative Review

Read the full deliverable (untracked on iteration 1; used `Read`, not `git diff`).

- **Transform coherence** — the route consistently frames itself as extraction/arrangement, never invention (Philosophy line 17, Element 5 line 207, Boundaries line 221). No judgment creep found — the route routes contradictions and gaps to the human/workshops rather than resolving them itself.
- **Gap honesty** — confirmed: named gap + filling workshop, all seven headings retained regardless of source availability (Phase 2, line 155).
- **Regeneration semantics** — Element 2 (lines 193–195) states the re-run overwrites without merging, hand edits are named and overwritten on acceptance, `generated:` is refreshed every write. No merge path is offered anywhere in the prose (checked Boundaries line 235 and What This Route Does NOT Do line 235-237 area — both explicitly disclaim per-section diff/preserve machinery).
- **Sibling consistency** — refusal shape (reason / recovery path / "No X was Y" closing sentence) mirrors `new-cycle`'s five-gate shape exactly (`new-cycle` closes each gate with "No cycle was created."; this route closes each branch with "No plan file was written."). Gate wording ("Wait for user to explicitly approve moving forward...") is byte-identical to the donor's and to `review`'s gate presentation. No foreign-feeling drift.
- **Terminology discipline** — `conversion-hub` used correctly as a strategy-category session id (line 162); RACE stage vocabulary used correctly ("primary and secondary RACE stages," line 163; `race-stage` key, line 35). "Content cluster" does not appear — correctly so: neither the task prompt's own derivation map nor init File 13 route any content-system-category session into a plan.md section, so the term has no occasion to appear. Not a finding.
- **Communication style** — the two numbered lists in the file (Context Loading's ten ordered load steps, lines 27–36; Branch 1's two-step recovery instructions, lines 54–59) are legitimate structured/sequential-procedure exceptions under `communication-style.md` clause (a), and mirror the identical ordered-list convention `new-cycle/SKILL.md` uses for its own load steps. The derivation-map table (lines 159–167) is the explicitly sanctioned structured-data exception. No prose-over-lists violation.

**One non-blocking observation (handoff accuracy, not a deliverable defect):** the generator's Deviations section claims the frontmatter `description`'s six trigger phrases are "the union of both sets" (the task prompt's Step 2 four phrases + `routes.md`'s five-phrase catalogue entry). This is not literally true — the true union of the two sets is eight distinct phrases, since `routes.md`'s "generate plan.md" and "regenerate the plan" are literal near-duplicates (not identical strings) of the task prompt's "generate the plan" and "regenerate plan.md," and the deliverable dropped both of `routes.md`'s variants rather than including them. What the deliverable actually did — keep all four task-prompt-mandated phrases verbatim and add exactly the two `routes.md` phrases that don't collide near-identically with them ("produce the marketing plan", "run plan synthesis") — is a defensible editorial choice and the deliverable itself is fully correct against the task prompt's own (authoritative) Step 2 directive. The handoff's characterization of that choice as a "union" is imprecise. This does not affect the deliverable's correctness and is not a structural or pattern-parity failure; recorded here for the documentation/coordination-note register the generator already flagged, not as a blocking finding.

No other qualitative issues found.

## Verdict

verdict: pass
iteration: 1
