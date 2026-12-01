# Evaluator Result: disc-2-3

## Phase 1: Mechanical Checks

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

validations: [] — Phase 1 skipped per prompt.

---

## Phase S: Structural Verification

### Directory existence

`ls -la .frameworks/discovery/templates/frameworks/` returned ten files:
archetypes.md, cx-journey.md, dharma.md, dunford-positioning.md, empathy-map.md, golden-circle.md, ideal-client.md, ikigai.md, jobs-to-be-done.md, three-word-brief.md. Count: 10. ✓

`ls .frameworks/discovery/templates/questions/` returned ten subdirectories:
archetypes, cx-journey, dharma, dunford-positioning, empathy-map, golden-circle, ideal-client, ikigai, jobs-to-be-done, three-word-brief. Count: 10. ✓

### Per-framework file counts

**ideal-client**: index.yaml + 6 .md files — total_questions: 6 — count matches. Within 5-7 range. ✓

Files: what-values-must-a-client-share-with-you.md, what-does-success-look-like-to-them.md, what-were-they-doing-or-tolerating-before-they-found-you.md, what-does-their-world-look-like-when-they-reach-for-you.md, who-gets-the-most-out-of-what-you-offer.md, who-would-you-turn-away-even-if-they-could-pay.md.

**empathy-map**: index.yaml + 7 .md files — total_questions: 7 — count matches. Within 6-10 range. ✓

Files: what-is-the-customer-really-thinking-that-they-rarely-say.md, what-does-the-customer-see-in-their-daily-environment.md, who-does-the-customer-listen-to-and-what-do-they-hear.md, what-does-the-customer-say-in-public-and-what-do-they-actually-do.md, what-frustrates-or-blocks-the-customer.md, what-does-the-customer-hope-for-or-want-to-achieve.md, where-do-the-six-quadrants-pull-in-different-directions.md.

**cx-journey**: index.yaml + 7 .md files — total_questions: 7 — count matches. Within 6-8 range. ✓

Files: how-does-the-customer-first-encounter-the-brand-or-the-problem.md, what-does-the-customer-compare-and-how-do-they-evaluate.md, what-tips-the-customer-from-considering-to-committing.md, what-does-the-first-experience-feel-like-to-the-customer.md, what-does-ongoing-use-feel-like-over-time.md, what-makes-the-customer-tell-others.md, where-does-the-journey-break-down-or-go-quiet.md.

### Scope containment

`git status` / `git diff --stat` shows:

- Untracked: `.frameworks/discovery/templates/frameworks/cx-journey.md`, `empathy-map.md`, `ideal-client.md` (new)
- Untracked: `.frameworks/discovery/templates/questions/cx-journey/`, `empathy-map/`, `ideal-client/` (new)
- Modified: `.context/praxis/specs/discovery-framework/tasks/disc-2-3/handoffs/index.yaml` (task bookkeeping)
- Untracked: `.context/praxis/specs/discovery-framework/tasks/disc-2-3/handoffs/generator-result-1.md`, `process-reflection-generator.md` (task bookkeeping)

No Category 1 or Category 2 files touched. No source code files. No Phase 1 deliverables. No `.context/discovery/` writes. ✓

**Phase S: PASS. No findings.**

---

## Phase P: Pattern-Parity

### Canonical reference comparison

Read ikigai/index.yaml (Category 1) and dunford-positioning/index.yaml (Category 2). No divergence between them — both use identical field ordering and structure. Three-way parity is therefore a single consistent target.

Canonical field ordering (top-level): `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`.

Canonical entry shape: `id`, `weight`, `lens`, `status`, `summary`, `file`.

### Per-framework index.yaml schema check

**ideal-client/index.yaml**: top-level fields in correct order ✓; entry shape correct ✓; `framework_category: audience` ✓; `weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` exact match ✓; all lens values (`psychographic-profile`, `jobs-context`, `anti-client`) present in `coverage_lenses` ✓; all `file:` values point to existing .md files ✓; all entries `weight: 2`, `status: active` ✓.

**empathy-map/index.yaml**: top-level fields in correct order ✓; entry shape correct ✓; `framework_category: audience` ✓; `weight_scale` exact match ✓; all lens values (`think-feel`, `see`, `hear`, `say-and-do`, `pains`, `gains`) present in `coverage_lenses` ✓; all `file:` values point to existing .md files ✓; all entries `weight: 2`, `status: active` ✓.

**cx-journey/index.yaml**: top-level fields in correct order ✓; entry shape correct ✓; `framework_category: audience` ✓; `weight_scale` exact match ✓; all lens values (`awareness`, `consideration`, `decision`, `onboarding`, `use`, `advocacy`) present in `coverage_lenses` ✓; all `file:` values point to existing .md files ✓; all entries `weight: 2`, `status: active` ✓.

### Detail-file structural parity

`rg -l "^## Purpose$"` across all three Category 3 question directories returned 20 files. ✓

`rg -l "^## Expectation$"` returned 20 files. ✓

`rg -l "^## History$"` returned 20 files. ✓

`rg -l "^---$"` returned zero files (no YAML frontmatter). ✓

### Framework-definition structural parity

All three framework definitions (ideal-client.md, empathy-map.md, cx-journey.md) have:
- `## Purpose` ✓
- `## Coverage map` ✓
- `## Facilitator notes` ✓
- `## Primary sources` ✓

Coverage map bullets verified against coverage_lenses in each index.yaml:
- ideal-client: bullets `psychographic-profile`, `jobs-context`, `anti-client` match index ✓
- empathy-map: bullets `think-feel`, `see`, `hear`, `say-and-do`, `pains`, `gains` match index ✓
- cx-journey: bullets `awareness`, `consideration`, `decision`, `onboarding`, `use`, `advocacy` match index ✓

### cx-journey depth check

cx-journey.md `## Facilitator notes` runs 3 paragraphs. Verified:

1. Para 1: Service-blueprint extension for CX/UX-background subjects — "the corpus can accommodate that depth without requiring it." ✓
2. Para 2: Pairing with jobs-to-be-done (Category 2) — "The cx-journey framework pairs productively with jobs-to-be-done (Category 2)." ✓
3. Para 3: Six-stage-narrative level for non-CX/UX subjects — "For subjects without a CX or UX background, the facilitator should stay at the six-stage-narrative level." ✓

All three directed topics covered, 2-3 paragraph depth. ✓

**Phase P: PASS. No findings.**

---

## Phase Po: Portability Grep

Command run:
```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/ .frameworks/discovery/templates/frameworks/ideal-client.md .frameworks/discovery/templates/frameworks/empathy-map.md .frameworks/discovery/templates/frameworks/cx-journey.md
```

Output: (no output — zero matches) ✓

**Phase Po: PASS. No findings.**

---

## Phase C: Source-Citation Spot-Check

### 1. Every detail file has a source line

`rg -l "^- source:"` across all three question directories returned 20 files. `rg -c "^- source:"` confirmed exactly 1 source line per file across all 20 files. No files missing `source:`. ✓

### 2. Spot-check citations (9 total, 3 per framework)

**ideal-client — 3 spot-checks:**

1. `what-values-must-a-client-share-with-you.md`: source: Adele Revella — "Buyer Personas" (2015, Wiley), five-ring framework, attitudes-and-mindsets ring. Named author and named work. Question probes values/worldview; citation to Revella's psychographic buyer-insight ring is highly plausible and direct. ✓

2. `who-would-you-turn-away-even-if-they-could-pay.md`: source: Bryan Harris — "The Customer Interview" (Growth Tools, 2019); anti-client framing attributed to Adrienne Barnes's "Best Buyer Personas" methodology. Named authors and named works. Question probes explicit exclusion criteria; citation to Harris/Barnes ICP anti-client framing is direct and plausible. ✓

3. `what-does-their-world-look-like-when-they-reach-for-you.md`: source: Tony Ulwick — "What Customers Want" (2005, McGraw-Hill), Chapter 3, outcome-based segmentation. Named author and named work. Question probes situational context of the ideal client's appearance; citation to Ulwick's situational framing of the functional job is plausible and well-matched. ✓

**empathy-map — 3 spot-checks:**

4. `what-is-the-customer-really-thinking-that-they-rarely-say.md`: source: Dave Gray, Sunni Brown, and James Macanufo — "Gamestorming" (2010, O'Reilly), empathy-map canvas, think-feel quadrant. Named authors and named work. Question probes unspoken internal state; citation to the think-feel quadrant of the Gamestorming empathy-map canvas is exact and authoritative. ✓

5. `what-frustrates-or-blocks-the-customer.md`: source: Gray/Brown/Macanufo — "Gamestorming" (2010, O'Reilly), pains quadrant. Named authors and named work. Question probes obstacles and fears; citation to pains quadrant is exact. ✓

6. `where-do-the-six-quadrants-pull-in-different-directions.md`: source: Gray/Brown/Macanufo — "Gamestorming" (2010, O'Reilly), canvas as synthesis tool. Named authors and named work. Integrative question about cross-quadrant tensions; citation to the synthesis dimension of the canvas is plausible and direct. ✓

**cx-journey — 3 spot-checks:**

7. `how-does-the-customer-first-encounter-the-brand-or-the-problem.md`: source: Adam Richardson — "Using Customer Journey Maps to Improve Customer Experience" (HBR, 15 November 2010), awareness stage. Named author and named work with precise publication date. Question probes awareness stage first-contact mechanism; citation is exact. ✓

8. `what-tips-the-customer-from-considering-to-committing.md`: source: Kerry Bodine and Harley Manning — "Outside In" (2012, Houghton Mifflin Harcourt), decision stage, residual uncertainty in conversion. Named authors and named work. Question probes the decision conversion point; citation is well-matched. ✓

9. `where-does-the-journey-break-down-or-go-quiet.md`: source: Jim Kalbach — "Mapping Experiences" (2016, O'Reilly), breakdown-point analysis and journey discontinuity. Named author and named work. Question probes dropout and disengagement; citation is exact and direct. ✓

All 9 spot-checks: specific authors named, specific works named, works are within the approved primary-source list, question text plausibly relates to the citation. ✓

### 3. Generic-attribution grep

Command run:
```
rg -i "customer research practice|standard journey-?map|empathy map literature|widely-?used .+ canvas|common .+ practice|general .+ research" .frameworks/discovery/templates/questions/ideal-client/ .frameworks/discovery/templates/questions/empathy-map/ .frameworks/discovery/templates/questions/cx-journey/ .frameworks/discovery/templates/frameworks/ideal-client.md .frameworks/discovery/templates/frameworks/empathy-map.md .frameworks/discovery/templates/frameworks/cx-journey.md
```

Output: (no output — zero matches) ✓

Additional check for "widely cited / widely circulated / widely used" phrasing (extended beyond the prompt's specified pattern, as a disc-2-2 lesson application):

Hits found in cx-journey.md:
- "Kate Kaplan at Nielsen Norman Group, whose customer-journey-mapping template series is **widely cited**, uses the same six-stage spine."
- "**Widely cited** practitioner-facing guidance on journey-map structure..." (in Primary sources)

Assessment: Both instances name the specific author (Kate Kaplan) and institution (Nielsen Norman Group) — "widely cited" is a characterization of source prominence, not a substitute for attribution. This is distinct from the disc-2-2 violation pattern ("widely used in the X community," "commonly attributed to"), where the generic phrase replaced the name. The author is named; the phrase is descriptive. Not a citation discipline violation. ✓

One instance of "brought it into wide use" in empathy-map.md Purpose: descriptive of Gamestorming's historical impact on the canvas, not a generic attribution — the author (Dave Gray, XPLANE) and book are named immediately prior. Not a finding. ✓

**Phase C: PASS. No findings.**

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The Acceptance Reasoning section is not boilerplate. It maps each framework to its coverage lenses and question IDs explicitly:

**ideal-client** (3 lenses covered):
- `psychographic-profile`: 3 questions named
- `jobs-context`: 2 questions named
- `anti-client`: 1 dedicated question named

**empathy-map** (6 lenses covered):
- `think-feel`: 2 questions named (primary + integrative)
- `see`: 1 question named
- `hear`: 1 question named
- `say-and-do`: 1 question named
- `pains`: 1 question named
- `gains`: 1 question named

**cx-journey** (6 lenses covered):
- `awareness`: 1 question named
- `consideration`: 2 questions named (evaluation + dropout)
- `decision`: 1 question named
- `onboarding`: 1 question named
- `use`: 1 question named
- `advocacy`: 1 question named

No missing lenses. ✓

Schema-parity claims: The handoff explicitly claims parity with both Category 1 (ikigai) and Category 2 (dunford-positioning) — three-way claim made and substantiated. ✓

Index-to-file correspondence asserted for all three frameworks. ✓

Source citations enumerated per-question for all 20 questions. ✓

### Pass 2 — Independent verification

Re-read all three index.yaml files:

- `total_questions` matches `questions:` array count matches `.md` file count in directory for all three frameworks. ✓

Lens coverage confirmed independently:

ideal-client — `psychographic-profile`: 3 entries; `jobs-context`: 2 entries; `anti-client`: 1 entry. All lenses occupied. ✓

empathy-map — `think-feel`: 2 entries; `see`: 1; `hear`: 1; `say-and-do`: 1; `pains`: 1; `gains`: 1. All six quadrants occupied. ✓

cx-journey — `awareness`: 1; `consideration`: 2; `decision`: 1; `onboarding`: 1; `use`: 1; `advocacy`: 1. All six stages occupied. ✓

Schema-parity independent comparison (empathy-map vs ikigai vs dunford-positioning):
- Top-level field set and order: identical ✓
- weight_scale literal: identical across all three references ✓
- Entry field set and order: identical ✓

No handoff claims contradicted by independent re-read. ✓

**Phase A: PASS. No findings.**

---

## Phase Q: Qualitative Review

### Question quality

All 20 questions are open (not leading, not double-barreled, not assumption-laden). Representative assessments:

- "What values must a client share with you for the work to feel right?" — open, invites reflection, no embedded assumption. ✓
- "Who would you turn away even if they could pay — and what makes them the wrong fit?" — open, probes exclusion criteria without presupposing a specific answer. ✓
- "What is the customer really thinking and feeling that they rarely say out loud?" — open, targets internal state. ✓
- "Where do the six quadrants pull in different directions — what tensions are visible across the map?" — open, integrative, invites synthesis. ✓
- "What tips the customer from considering to committing — what resolves their hesitation?" — open, no leading premise. ✓
- "Where does the journey break down, go quiet, or lose momentum — what are the dropout points?" — open, invites diagnostic observation. ✓

No leading, double-barreled, or assumption-laden questions found. ✓

### Purpose / Expectation coherence

All Purpose sections describe the lens opened and provide interpretive context grounding the question in its primary source. All Expectation sections describe depth of a good answer with concrete distinguishing examples (e.g., "they believe quality takes time and they don't rush us" vs. "they value quality"). No one-liners or question-restatements. ✓

### Empathy-map quadrant coverage

Each of the six quadrants has exactly one dedicated question. The think-feel lens carries a second integrative question (`where-do-the-six-quadrants-pull-in-different-directions`) assigned to think-feel with a stated rationale (most interior quadrant; surfaces hidden tensions). The generator disclosed this in Deviations. The assignment is reasonable: the integrative question's function is most closely aligned with the think-feel layer's concern for unspoken internal dynamics. No quadrant bridges within individual questions — each question targets a single quadrant cleanly. ✓

### cx-journey stage coverage

Stage distribution: awareness 1, consideration 2, decision 1, onboarding 1, use 1, advocacy 1. Total 7.

Coverage is balanced — early and late stages each have representation. The two-question consideration lens is grounded in the spec's guidance ("consideration and decision tend to produce the richest conversation") and the second consideration question (`where-does-the-journey-break-down-or-go-quiet`) is disclosed as a justified assignment in Deviations. No stage cluster of 5 or more on a single stage. ✓

### Anti-client lens distinctness

`who-would-you-turn-away-even-if-they-could-pay.md` probes the specific mismatch type (values, expectation, situational) that makes a client a poor fit regardless of budget. The Expectation section distinguishes three failure modes (values mismatch, expectation mismatch, situational mismatch). This is not an inverted ideal-client question — it does not ask "who is not psychographically like your ideal client?" but rather "what type of client, even if financially capable, should you not serve, and why?" The question is distinctive. ✓

### Weight uniformity

All 20 entries: `weight: 2`. Confirmed by `rg -c "weight: 2"` across all three index.yaml files. ✓

### Filename conventions

All 20 filenames are question-oriented kebab-case describing the question's focus:
- "what-values-must-a-client-share-with-you" ✓
- "where-does-the-journey-break-down-or-go-quiet" ✓
- "what-is-the-customer-really-thinking-that-they-rarely-say" ✓
- "where-do-the-six-quadrants-pull-in-different-directions" ✓

Consistent with the 45 predecessor files in Categories 1 and 2. No deliverable-oriented names. ✓

**Phase Q: PASS. No findings.**

---

## Overall Verdict

```yaml
verdict: pass
iteration: 1
```

All six phases pass with zero findings. The Category 3 (Audience & Customer) seed question corpus — three framework definitions, three index.yaml files, and 20 question detail files — is complete, structurally sound, schema-consistent with Categories 1 and 2, portability-clean, citation-disciplined, and qualitatively strong. No next_step required.
