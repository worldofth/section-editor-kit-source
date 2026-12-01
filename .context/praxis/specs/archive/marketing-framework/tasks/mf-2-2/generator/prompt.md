# Generator Prompt — mf-2-2: Nine Question Corpora (Categories 1–2)

You are a generator authoring the seed question corpora for the marketing framework's nine Category 1–2 workshops — one corpus directory per framework, each an `index.yaml` plus one markdown detail file per question. This is pure content authoring in a praxis-shaped tree: no SKILL frontmatter, no dispatch mechanics, no code.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to it.

## Step 1 — Read Context (batch these reads at session start)

Facts in this prompt are hypotheses at dispatch time; the live files win where they disagree. In particular, the framework-id set below is mf-2-1's PROPOSED set — the authoritative set is whatever mf-2-1 actually landed.

1. `.context/praxis/specs/marketing-framework/tasks/mf-2-1/handoffs/generator-result-1.md` (highest-numbered iteration if more than one) — the immediate predecessor's handoff, per `cross-category-schema-parity-via-predecessor-read`. Note the registry-sync outcome (ids kept or renamed) and any deviations.
2. ALL nine definition files under `.frameworks/marketing/templates/frameworks/` — `ls` the directory first; the filenames ARE the authoritative framework-id set. Read every file's `## Coverage map` closely: each corpus's `coverage-lenses` array and every question's `lens:` tag must draw from that framework's actual lens ids. Read `## Facilitator notes` for the postures your questions must serve (capacity adversary, referral-first, live-web-research, input-based objectives).
3. `.frameworks/marketing/routes/init/SKILL.md` — the canonical schema source (mf-1-3's output). Two blocks, located by heading:
   - **File 5 of 14** (`questions-index.yaml`): top-level keys `framework-id`, `framework-category`, `coverage-lenses`, `questions` — hyphenated, and ONLY these. Entry shape: `id` (kebab-case), `weight` (default 3), `lens` (from coverage-lenses), `status` (`active`), `summary`, `file`.
   - **File 6 of 14** (`question-detail.md`): H1 = the question text as asked; then `## Purpose`, `## Expectation`, `## Deployment hints`, `## History` (with `- source:` and `- weight history:` entries). No YAML frontmatter.
4. `.frameworks/brand/templates/questions/voice-system/index.yaml` plus one detail file from the same directory (e.g., `per-channel-tone-map.md`) — the donor for corpus granularity, summary register, and detail-file prose density ONLY. **The donor's schema does NOT win**: it carries underscored keys (`framework_id`, `coverage_lenses`) and two top-level keys (`total_questions`, `weight_scale`) that the marketing File 5 schema deliberately does not have. File 5 is canonical; importing any donor key form is a schema-parity defect.
5. `.context/praxis/specs/marketing-framework/spec.md` — the What We're Assuming A3 bullet (question-shaped corpora), the What We Know evidence bullets, and the Architecture Overview's facilitation-posture section.
6. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — your output schemas.

## Deliverables — nine corpus directories

Create `.frameworks/marketing/templates/questions/{framework-id}/` for each of the nine Category 1–2 frameworks (proposed set: `audience-positioning-inputs`, `market-landscape-scan`, `objective-setting`, `capacity-envelope`, `kpi-definition`, `positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate` — corrected against Step 1.2's `ls` if mf-2-1 renamed anything). Each directory contains:

- `index.yaml` following File 5 exactly: `framework-id` matching the directory name, `framework-category` (`situation-objectives` for the five, `strategy` for the four), `coverage-lenses` listing that framework's lens ids from its definition's coverage map, and `questions` entries pointing at the detail files.
- One `{question-id}.md` per question following File 6 exactly.

**Sizing**: donor-guided — roughly 6–10 questions per framework, with every coverage-map lens covered by at least one question (a lens with zero questions is a coverage gap; a corpus of 25 questions is over-authoring). `weight: 3` default (the marketing scale's "established" seed default — the corpus retrospective adjusts weights from usage signal; do not import the donor's weight-2 seeds); `status: active` throughout.

## Content Requirements

**Question-shaped, never answer-shaped** (assumption A3 — the corpus survival property). Questions ask where, who, what, how much — "where does your audience actually look when they have this problem?" — and stay evergreen. Channel fashion, tool names, platform tactics, and current best practices belong in session dialogue and live web research, not in the corpus. A question that embeds an answer ("post on LinkedIn on Tuesdays — does that fit?") or names a current platform mechanic as a premise is a defect. Neutral platform examples inside Deployment hints are acceptable only as illustrations, never as premises the question depends on.

**The facilitation postures surface as question framing and deployment hints, not prescriptions**:

- `capacity-envelope` questions make the subject produce the arithmetic (hours available, cost per activity, what comes off the table) — the questions open the envelope conversation the facilitator notes' cost table then presses on.
- `objective-setting` questions distinguish input-based from outcome-based targets and surface the evidence basis behind each objective (feeding assumption tagging).
- `market-landscape-scan` questions set up the live-research move (what to look for, who to compare against) rather than substituting for it.
- Referral and word-of-mouth deserve question coverage in whichever Category 1–2 corpus fits the referral-first counsel's placement — mf-2-1's handoff records it as a named single-line key (`Referral-first placement: {framework-id}.md — {section}`); if that key is absent or ambiguous, derive the placement mechanically with `rg -il 'referral' .frameworks/marketing/templates/frameworks/` and read the matching facilitator notes. Author questions that surface the subject's existing referral reality ("where did your last five clients actually come from?").
- `conversion-hub` questions work through the website's role per segment (the workshop framing), not terminology.
- `race-structuring` questions operate strictly in the 4-stage vocabulary (reach, act, convert, engage) — no "Plan" stage anywhere.

**Detail-file quality**: Purpose names the lens the question opens and why this question rather than a similar one. Expectation contrasts a generative answer with the shallow or deflective responses the facilitator should not accept. Deployment hints say when the question lands (early, after warm-up, following which sibling) and what follow-ups depth suggests. History's `- source:` cites honestly — the framework definition's primary sources where a question genuinely derives from one (author + work), the spec's research corpus for synthesised ground (capacity numbers, referral statistics), or "authored for the seed corpus, {ISO-date}" for original facilitation questions; no invented attributions. `- weight history:` reads `[initial: 3 at {ISO-date}]`.

**Cross-corpus consistency**: all nine corpora structurally identical — same index key order, same detail-file spine, same summary register. A corpus that deviates from its eight siblings is a defect.

Do not invent mechanisms the spec does not name. Do not edit the definition files — if a coverage map proves unworkable for question authoring (a lens too broad or too narrow to route questions), author against it as it stands and record the friction in your handoff for the phase review; the definitions are mf-2-1's deliverable, not yours.

## Portability Directive (`three-layered-portability-discipline`, layer 1)

These files ship across projects. Zero authoring-project identifiers: no `sek`, `section-editor-kit`, `wp-component-editor`, `tom-hopkins`, `wce-config`; no project tooling references (`npm run`, `make …`, Docker, WordPress domains or admin paths). Subject examples in question prose use `{subject-id}` or invented neutral names. The brand donor corpus is layer-2 canonical placeholder content for register — already clean.

## Boundaries

You author ONLY the nine corpus directories under `.frameworks/marketing/templates/questions/`. No definition-file edits, no Category 3–6 corpora (mf-3-2), no `.context/marketing/` writes, no edits to the init SKILL, category files, `routes.md`, dispatch skill, or `.frameworks/README.md`.

You do not run tests or validation. You do not write progress entries or update task status. You do not run state-changing git commands. You do not spawn sub-agents.

## Output Format

Write your result to the handoff path the orchestrator provides, following `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed, deviations, and lessons applied — enumerate `cross-category-schema-parity-via-predecessor-read` and `two-pass-acceptance-audit` by id verbatim with the concrete applications (for the first: the predecessor reads performed — handoff + files read, and the File-5-wins-over-donor pin; for the second: the substantive Acceptance Reasoning section below, which the evaluator's Phase A re-verifies independently). Include an **Acceptance Reasoning** section mapping the enumerable contract: the nine corpus directories against the authoritative id set, per-corpus question count and lens coverage (every coverage-map lens has ≥1 question — include a per-framework lens/count table), index-schema conformance (File 5 keys only, hyphenated), and detail-spine conformance. Include your self-check output: `ls` of the questions tree, a per-corpus `framework-id` vs directory-name check, and an underscored-variant anti-grep (`rg -n 'framework_id|coverage_lenses|framework_category|total_questions|weight_scale' .frameworks/marketing/templates/questions/` → zero hits) so the evaluator can replay it.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
