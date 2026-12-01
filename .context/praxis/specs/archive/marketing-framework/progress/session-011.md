## Session 11 - 2026-07-21T00:00:00Z

### Task: mf-3-2 - Eight question corpora for Categories 3-6 (shared corpus per repeatable workshop)
**Status**: passed
**Complexity**: 4hr

### What was done

Authored and validated eight Category 3–6 seed question corpora at `.frameworks/marketing/templates/questions/`, completing the 17-corpus questions tree. Fifty-six questions total (7 per corpus) distributed across eight frameworks: `channel-plan`, `pillar-cluster-architecture`, `repurposing-engine`, `production-workflow`, `editorial-calendar`, `campaign-plan`, `measurement-setup`, `reporting-rhythm`. Every question follows File 6 schema (H1, Purpose, Expectation, Deployment hints, History); every `index.yaml` carries File 5 keys in canonical order (framework-id, framework-category, coverage-lenses, questions). All eight corpora match the 5-lens / 7-question density established by mf-2-2's Category 1–2 siblings — per-framework coverage maps verified byte-for-byte against live `.frameworks/marketing/templates/frameworks/` definition files, not against mf-3-1's handoff restatements.

The two repeatable corpora (`channel-plan`, `campaign-plan`) are instance-neutral throughout: every H1 and Purpose/Expectation paragraph addresses "this channel" or "this campaign" generically, with zero platform names or instance-specific premises outside Deployment hints. Platform names appear only in four Deployment-hints illustrations (email, LinkedIn, podcast for channel-plan; launch for campaign-plan), each explicitly framed "As an illustration only." A spot-grep across all 14 files confirmed zero platform-name tokens in any H1. This satisfies the shared-corpus contract for repeatable frameworks — the instance-specific wisdom lives in the session artefact and live web research, not in the corpus.

Consumed mf-3-1's iter-2 (corrected) state from the start: before drafting, read `mf-3-1`'s `handoffs/index.yaml`, discovered two generator iterations, read both `generator-result-1.md` and `generator-result-2.md` in full per the `cross-category-schema-parity-via-predecessor-read` lesson's "latest predecessor's pattern wins" extension. `generator-result-2.md` recorded that its Finding 3 fix removed the `audience-presence` lens from `channel-plan.md` (folding into `channel-fit`'s description), taking `channel-plan` from 6 lenses to 5. Verified the live `channel-plan.md` directly (rg count of Coverage-map bullets) and confirmed exactly 5 lenses, matching iter-2's corrected list. `channel-plan`'s corpus authored against the live 5-lens Coverage map, resulting in 7 questions like all seven siblings rather than 8, a uniform outcome cleaner than the mixed 5/6-lens shape the prompt's iter-1 proposal implied.

Every coverage-map lens across all eight frameworks reached by at least one question; automated re-parse confirmed zero invalid lens tags and zero zero-coverage lenses. Per-framework spot checks enforced the nine named facilitation postures: `channel-plan` opens with audience presence before channel choice, closes with sustainable-floor capacity question; `pillar-cluster-architecture` implements the derivative-vs-repost distinction and never redefines the conversion hub; `repurposing-engine` presses the sober 3–6 multiplier and 15–30 min per-derivative cost, byte-consistent with `capacity-envelope.md`; `production-workflow` surfaces stage progression and real bottleneck; `editorial-calendar` treats the calendar as a system (zero individual-piece-scheduling questions); `campaign-plan` establishes objective, window, borrowed-vs-fresh, capacity cost, and a two-question assumption-tagging pair (evidence-or-guess → disconfirmation-and-revisit); `measurement-setup` routes any new candidate back to `kpi-definition` authority without minting ids; `reporting-rhythm` closes on shame-free recovery framing (zero debt-ledger language found anywhere in the corpus via grep). RACE vocabulary confirmed strictly 4-stage throughout — no "Plan" stage in any new question.

Citation honesty verified via three-way source split: questions derived from framework Primary sources cite author+work (Chaffey's RACE Framework appears 6 times; Smith/Chaffey appear appropriately); questions drawing on spec's synthesised research corpus cite that corpus by name (capacity synthesis cited 14 times across corpora; behavioural-abandonment synthesis cited in `reporting-rhythm`; project-synthesis Primary sources cited throughout); original facilitation questions cite "authored for the seed corpus, 2026-07-21" (36 occurrences). Every History source-line and weight-history read matches the schema exactly — zero invented attributions found. All 56 detail files carry exactly one H1 and four fixed H2 sections in order; zero frontmatter anywhere.

### Decisions Made

- Consumed mf-3-1's iter-2 corrected state instead of iter-1, per the "live files win" directive and the lesson's "latest predecessor pattern wins" extension. This gave us the accurate 5-lens-to-7-questions mapping for `channel-plan` and ensured the uniform 5/7 shape across all eight corpora.
- Applied `cross-category-schema-parity-via-predecessor-read` by reading both mf-3-1 iterations and the live definition files directly before drafting, rather than trusting handoff restatements. This matters because predecessor iterations can carry stale counts or need-to-know context changes — the live files are the authority.
- Used mf-2-2's landed corpora as the register and density donor (5 lenses → 7 questions, dense second-person prose, disconfirmation-postured Expectation sections), not a source for verbatim content copy. This kept the eight new corpora consistent with their siblings without accidentally inheriting outdated conventions.

### Validations

- Type-check: not applicable (markdown/YAML only)
- Lint: not applicable
- Tests: not applicable
- Build: not applicable
- Structural verification: pass (Phase S per evaluator prompt)
- Pattern-parity: pass (Phase P per evaluator prompt)
- Portability: pass (Phase Po per evaluator prompt)
- Two-pass acceptance: pass (Phase A per evaluator prompt)
- Qualitative review: pass (Phase Q per evaluator prompt)

### Lessons Applied

`cross-category-schema-parity-via-predecessor-read` — Before drafting, read `mf-3-1`'s `handoffs/index.yaml`, discovered two generator iterations, read both `generator-result-1.md` and `generator-result-2.md` in full. Found iter-2's corrected `channel-plan` lens count (5, not iter-1's stale 6) and verified the live `channel-plan.md` directly rather than trusting either handoff's restatement. Read all eight Category 3–6 definition files under `.frameworks/marketing/templates/frameworks/` in full before drafting. Read `.frameworks/marketing/routes/init/SKILL.md` File 5 and File 6 verbatim as canonical schema. Read mf-2-2's full sibling precedent (capacity-envelope details, race-structuring skim) before authoring density, register, and citation-honesty patterns.

`two-pass-acceptance-audit` — Acceptance Reasoning section is a substantive contract-to-evidence mapping, not boilerplate. Maps the 8-directory inventory against the authoritative id set, the full per-framework lens/question-count table (Pass-1-enumerable against live Coverage maps, Pass-2-verifiable against on-disk index.yaml), index-schema key-order and framework-category conformance, detail-file spine conformance, instance-neutrality claim with two-layer verification (authoring discipline + replayable spot-grep with all 14 H1s reproduced), and citation-honesty discipline — each claim paired with the exact ls/rg/Python command that verifies it.

`three-layered-portability-discipline` — Layer 1 (prompt directive): followed banned-identifier list by writing every question in neutral project-agnostic language. Layer 2 (canonical placeholder content via static context): mf-2-2's landed corpora served as register/density donor only; no donor-specific content copied. Layer 3 (evaluator confirmatory grep): ran portability anti-grep as self-check so evaluator's re-run replays an already-performed check rather than discovering a fresh defect.

`handoff-runtime-read` — Read mf-3-1's full handoffs (`generator-result-1.md` and `generator-result-2.md`) before authoring. The iter-2 read revealed the corrected channel-plan lens count and became the authoritative prior state.

`agent-git-discipline` — Followed the DO NOT COMMIT hard constraint throughout; all handoff outputs returned via handoff messages, no git state changed.

### Next action

Await mf-3-review phase review, which triggers A2 re-check (17-corpus completion + category boundaries) and A3 disposition mapping (instance-neutrality outcome: authored, will validate in Phase 8/first cycle).

---
