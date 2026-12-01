# Evaluator Result: mf-2-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Phase-by-Phase Evidence

## Phase S — Structural Verification

1. **Nine files, exact set.** `ls .frameworks/marketing/templates/frameworks/` returns exactly:
   `audience-positioning-inputs.md capacity-envelope.md conversion-hub.md kpi-definition.md market-landscape-scan.md objective-setting.md positioning.md race-structuring.md tactical-mandate.md` — matches expected set (all nine proposed ids kept, per handoff).

2. **Registry sync (backport contract).** Not triggered — no id renames occurred (handoff states this explicitly). Verified anyway: per-id anchored `rg -n 'id: <id>$'` against `.frameworks/marketing/routes/init/SKILL.md` returned all 9 `id:` lines (142, 150, 158, 166, 174, 183, 191, 199, 207) and per-id `rg -F 'file: <id>.md'` returned all 9 matching `file:` lines — 18/18 byte-matched pairs, zero misses.

3. **Section spine per file.** `rg -n '^## '` across all nine files: every file shows exactly `## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Consumes`, `## Primary sources` in that order, no extras, no omissions. `rg -c '^# '` confirms exactly one H1 per file, all framework-specific.

4. **git status scope.** `git status --porcelain` shows only: `.frameworks/marketing/templates/frameworks/` (untracked, the nine new files), the task-folder handoffs (`generator-result-1.md`, `process-reflection-generator.md`, modified `handoffs/index.yaml`). No touches to category guidance files, corpora, `routes.md`, the dispatch skill, `.frameworks/README.md`, or `.context/marketing/`. No edit to the init SKILL (consistent with "no backport needed").

Phase S: clean.

## Phase P — Pattern-Parity

1. Read the File 2 canonical schema block (`### File 2 of 14`, SKILL.md lines 286–353). All nine files' heading names byte-match; Consumes entries use the three prefixes (`foundation-section:`, `discovery-session:`, `brand-artefact:`) with an explicit hard/soft gate stated per entry, matching the schema's literal `- \`foundation-section: {H2 title}\` — {…} — hard gate` shape exactly (short-label form, not a full filesystem path — this is what the schema itself specifies, see Consumes-shape note below).
2. Donor comparison (`.frameworks/brand/templates/frameworks/voice-system.md`, 635 words / 26 lines / 5 coverage-map lenses): the nine files range 589–837 words (all within ±32% of the donor, well inside the ±50% guide) and 28–40 lines; coverage-map lens counts are 4 (race-structuring) or 5 (all others) — comparable granularity.
3. Cross-file consistency: identical spine, identical lens-list formatting (backticked kebab-case id — em-dash — one-line description), identical Consumes bullet shape and gate-posture phrasing across all nine files. No sibling deviates.

**Consumes-shape note (not a finding):** the generator's handoff flags a possible tension — the generator-prompt's Step 1.6 preamble mentions verifying paths "with `{subject-id}` in the path," while the actually-authored Consumes bullets use the short-label form (`foundation-section: Audience`, no filesystem path at all). Checked against the live File 2 schema block: the schema's own Consumes example is the short-label form verbatim, with no `{subject-id}`-bearing path anywhere in the citation bullets themselves (the `{subject-id}` path appears only in the schema's prose explaining the hard-gate rule, not in the citation-entry shape). Per this prompt's own priority rule ("live files win where they disagree") and Phase P's mandate to check the schema byte-match, the generator's chosen shape is the schema-conformant one. Not a finding.

Phase P: clean.

## Phase Po — Portability Grep (ACTIVE)

```
rg -i 'wp-component-editor|section-editor-kit|tom-hopkins|wce-config' .frameworks/marketing/templates/frameworks/; SWEEP_DONE exit=1
rg -i '\bsek\b' .frameworks/marketing/templates/frameworks/; SWEEP_DONE exit=1
rg -i 'npm run|make up|make down|make ps|docker|wp-admin' .frameworks/marketing/templates/frameworks/; SWEEP_DONE exit=1
```

Zero matches on all three sweeps. Consumes entries never leak the live subject's name (they use no path at all, only short labels — see Phase P note).

Phase Po: clean.

## Phase C — Source-Citation Spot-Check (ACTIVE)

1. **Primary sources.** Read every file's `## Primary sources` section in full (9/9). Generic-attribution grep:
   ```
   rg -in 'industry research|marketing experts|various sources|best practices|it is widely' .frameworks/marketing/templates/frameworks/; SWEEP_DONE exit=1
   ```
   Zero hits. Spot-verified plausibility of five citations against own knowledge: PR Smith / SOSTAC (correct — Smith originated SOSTAC); Dave Chaffey / RACE Framework, Smart Insights (correct — Chaffey created RACE at Smart Insights); Chaffey & Smith / "Digital Marketing Excellence" (correct — genuine co-authored book, and the SOSTAC×RACE integration is indeed Chaffey's own stated position, matching the spec's claim); April Dunford / "Obviously Awesome" (2019, Ambient Press — correct, matches the actual self-publication imprint); Al Ries & Jack Trout / "Positioning: The Battle for Your Mind" (1981, McGraw-Hill — correct, the classic text). No wrong attributions found. Spec-synthesis grounds (capacity-envelope's cost table, tactical-mandate's/objective-setting's referral figures, market-landscape-scan's live-research-only ground) are each honestly attributed to the project's own research corpus rather than dressed as external canon — compliant per the spec's explicit allowance.

2. **Consumes paths.** All `foundation-section:` H2 titles used across the nine files (`Brand purpose`, `Positioning statement`, `Audience`, `Core message`, `The three words`) are verified real H2s in `.context/discovery/subjects/wp-component-editor/foundation.md` (full 8-section list confirmed: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance — matches the handoff's claim). All cited `discovery-session:` filenames (`ideal-client-v1.md`, `jobs-to-be-done-v1.md`, `empathy-map-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md`) confirmed present via `ls .context/discovery/subjects/wp-component-editor/sessions/`. Cited `brand-artefact:` items confirmed: `messaging-hierarchy-v1.md` present in `.context/brand/subjects/wp-component-editor/sessions/`; `voice.yaml`'s `marketing:` tone-by-context entry confirmed present (5 `context: marketing` occurrences plus the top-level `marketing:` key at line 50). No invented artefact found.

Phase C: clean.

## Phase A — Two-Pass Acceptance Audit (ACTIVE)

**Pass 1 (handoff substantiveness).** The generator's Acceptance Reasoning section maps every element of the enumerable contract: 9-file inventory with 5/4 split (stated and matches `ls`); five-section spine per file (states a live `rg -c` re-run, independently reproduced above); per-file Consumes gate postures (enumerated file-by-file with entry counts and hard/soft split — independently reproduced and matched against the actual files, see below); registry-sync statement (all nine ids kept, no backport, with a live per-id `rg -F` re-run — independently reproduced above with the anchored form); the three role anchors (market-landscape-scan/capacity-envelope/kpi-definition) named with their specific claims; the referral-first placement recorded in the exact required single-line key form: `Referral-first placement: tactical-mandate.md — Facilitator notes`. This key is parseable (present verbatim both in the handoff and embedded in the authored file itself). Not boilerplate — each claim is paired with a specific verification command or read.

**Pass 2 (independent verification).** Re-checked every handoff claim against the live files:
- Consumes entry counts/postures per file (handoff's enumeration) — independently re-read all nine `## Consumes` sections; counts and hard/soft postures match exactly (e.g., audience-positioning-inputs' 10 entries / 5 hard / 5 soft; conversion-hub's 2 entries / both soft; tactical-mandate's 2 entries / 1 hard, 1 soft).
- Registry-sync claim — independently re-ran the per-id `id:`/`file:` greps; 18/18 matched, consistent with the handoff's "all 18 lines matched" claim.
- Three role anchors — independently confirmed each claimed sentence is present verbatim in the named file's Facilitator notes (market-landscape-scan's "REQUIRED... only workshop... where it is required"; capacity-envelope's `cycle.yaml` `capacity`-block statement; kpi-definition's `kpis.yaml`-writes-once / referenced-never-redefined statement) and confirmed via grep that no other file among the nine claims live web research as required.
- Referral-first placement — confirmed the named section (tactical-mandate.md, Facilitator notes) actually carries the referral-first counsel with the exact spec figures (75–84%, ~70%, highest-converting/fastest-payback) and confirmed no other Category 1–2 file states these figures as counsel (only tactical-mandate.md's Primary sources references the same figures as its own honest-attribution note, which is expected — the counsel itself lives in exactly one Facilitator notes section).

No discrepancy found between any handoff claim and the files.

Phase A: clean.

## Phase Q — Qualitative Review

Read all nine files in full (untracked — used Read, not `git diff`).

1. **Capacity-adversary content** (`capacity-envelope.md`) — checked verbatim against spec.md line 20: newsletter 2–4h ✓, blog ~4h ✓, LinkedIn 30–60min plus commenting ✓, derivative 15–30min ✓; 3–8 hrs/week envelope with 30 min/day floor ✓; 1→3–6 repurposing multiplier ✓; arithmetic push-back move (name the sum, require something off the table) ✓, matching spec.md line 96's phrasing closely; "do it properly or not at all" framing for below-viability cadences, with the spec's own sub-fortnightly-newsletter example reused ✓. All numbers exact matches, not remembered approximations.
2. **Referral-first counsel** — present in `tactical-mandate.md`'s Facilitator notes (the placement the handoff records), with the spec's evidence bullets reproduced exactly: ~75–84% top client source, ~70% unsystematised, highest-converting/fastest-payback, referral/partnership systematisation as presumptive cycle-one priority. Matches spec.md line 20 and line 119.
3. **Workshop-role anchors** — `market-landscape-scan` names live web research as required (and, confirmed by grep, no other of the nine files claims this); `objective-setting` carries the input-based cycle-one default plus assumption tagging (basis + `first-quarterly` revisit marker, matching spec's cadence-based revisit discipline); `kpi-definition` states it writes `kpis.yaml` with the referenced-never-redefined discipline explicit.
4. **conversion-hub framing** — Purpose reads as workshop framing ("the session works through the website's role... and the conversion actions each audience segment should complete there"), and Facilitator notes explicitly disclaims the definitional framing ("the subject does not need the term defined"). `rg -F 'conversion hub'` → one hit, in the Facilitator notes, used in the correct working (non-definitional) sense. Matches strategy.md's category-level "where the term is defined" placement without conflict — conversion-hub.md applies rather than re-defines the term for the working session.
5. **RACE correctness** — 4-stage only throughout; `race-structuring.md` explicitly fixes the vocabulary and explicitly states the "Plan" stage of PRACE dissolves under SOSTAC-outer, matching spec.md line 18 nearly verbatim. Grep for 5-stage/Plan-stage language found only race-structuring.md's own correct treatment of the topic (explaining why Plan dissolves) — no accidental 5-stage presentation anywhere, and no other file redefines RACE (all others reference it: kpi-definition tags to "reach, act, convert, or engage"; conversion-hub references "reach- and act-stage" / "convert- and engage-stage"; positioning/tactical-mandate reference race-structuring's fixed vocabulary without restating it).
6. **Terminology boundaries** — `rg -i 'content cluster'` → zero hits (not defined here, correctly deferred to Category 4); `rg -i 'content hub'` → zero hits (anti-pattern absent).
7. **Schema-parity discipline** — `capacity-envelope.md` references `cycle.yaml`'s `capacity` block with key names `hours-per-week`, `budget-per-month` — byte-matches spec.md line 163's `cycle.yaml` key list exactly (hyphenated, not underscored). `kpi-definition.md` deliberately does not quote `kpis.yaml`'s literal key names (per its own stated discipline to quote only when it clarifies a facilitation point) — no mismatched quoting anywhere; all lens ids and referenced concepts are hyphenated (`race-stage-tagging`, `objective-to-kpi-mapping`, etc.), no underscored variants found.
8. **Coherence with category files** — Purpose sections sit inside, not contradicting, `situation-objectives.md` and `strategy.md`'s spine framing (audience-positioning-inputs/market-landscape-scan explicitly split the who/how-positioned vs. market/competitive halves exactly as `situation-objectives.md`'s Character section frames it; positioning/conversion-hub/race-structuring/tactical-mandate follow `strategy.md`'s stated default ordering in their own cross-references). No invented mechanisms beyond what the spec names. Registry summaries (File 1, read as part of Phase S's registry check) and the authored Purposes agree in substance.
9. **Style** — flowing prose throughout all nine Purpose/Facilitator-notes sections; lists used only for genuinely discrete items (Coverage map lenses, Consumes entries, Primary sources) per `communication-style.md`'s own carve-out for structured/discrete content.

No issues found in Phase Q.

# Verdict
verdict: pass
iteration: 1
