# Generator Prompt — ipd-final (Spec completion admin)

You are a generator implementing the final closure step of the `in-plugin-docs` spec. The full-spec review (`ipd-review-full`) has APPROVED. Your job is the mechanical bookkeeping that closes the spec: append a completion entry to `completed.yaml`, remove the entry from `active.yaml`, and write a `## Closure Disposition` section into the spec's `spec.md`. No code changes, no plugin edits, no framework/template edits.

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Three file edits, in this order:

1. **Append a completion entry to `.context/praxis/specs/completed.yaml`** for `in-plugin-docs`, following the canonical recent-completion shape.
2. **Edit `.context/praxis/specs/active.yaml`** to remove ONLY the `in-plugin-docs` entry (the whole YAML map item under `specs:`), leaving the `rest-security-hardening` entry and the `specs:` key intact.
3. **Append a `## Closure Disposition` section to `.context/praxis/specs/in-plugin-docs/spec.md`** recording the closure outcome — the Assumption Validation Log disposition (A1-A5 all Pending-by-design) and the open pre-publish review trigger (the base-URL swap).

The order matters for steps 1-2: write the completion entry first, then remove from active, so the spec stays discoverable in at least one index if either step fails.

## Lessons to Apply

This task prescribes one lesson: **`spec-trajectory-decisions-in-spec-durable-records`** (weight 3). Read `.context/praxis/lessons/spec-trajectory-decisions-in-spec-durable-records.md` (surfaced via the lessons index) and internalise it before Step 3. Its fix pattern is exactly what Step 3 implements: a spec-trajectory decision — here the closure disposition, the AVL rows that close Pending-by-design, and the review trigger that stays open — must land in a **spec-level durable record** (`spec.md`'s `## Closure Disposition`) at closure time, cross-referencing the full-spec review handoff where the dialogue lives, rather than surviving only in a review handoff or a progress session. A closure record that reads "all criteria met" while the AVL never closed and a review trigger is still open is the untraced-decision failure mode this lesson guards against. Write the `## Closure Disposition` so a future reader of `spec.md` alone sees the honest closure state.

## Ground The Closure In The Review Outcome (read first)

Before editing, read these to ground both the `completed.yaml` summary and the `## Closure Disposition`:

1. `.context/praxis/specs/in-plugin-docs/reviews/full-spec-review.md` — the closure review's verdict and, critically, its **Appendix A (Spec Closure & Deferred Review-Trigger Disposition)**. Appendix A is the authoritative source for the closure disposition you write in step 3 — transcribe its grounded verdicts, do not invent dispositions.
2. The latest `.context/praxis/specs/in-plugin-docs/progress/session-*.md` (the `ipd-review-full` documentation session) — for the recorded APPROVE date and the human's three-gate decisions.
3. `.context/praxis/specs/in-plugin-docs/spec.md` — Problem Statement, Architecture Overview, Acceptance Criteria, Assumption Validation Log, Review Triggers.
4. `.context/praxis/specs/in-plugin-docs/tasks/index.yaml` — `meta.deviation_tracking` (`current_count`, `tasks_with_deviations`) and phase/task status.
5. `.context/praxis/specs/in-plugin-docs/progress/index.yaml` — `total_sessions`.

## Step 1: Author the Completion Entry

Read `.context/praxis/specs/completed.yaml` and locate the most recent full-shape completion entry (the entries near the end of the file carry `name / path / status / completed / summary`; the older entries near the top carry only `name / path` because they were bulk-archived). At authoring time the most recent full-shape reference is **`docs-voice-remediation`** — use it as the canonical reference **for its key set and summary shape ONLY, not for its `path` value.** in-plugin-docs is a fresh completion and stays in-place — its `path` is `.context/praxis/specs/in-plugin-docs`, NOT an archive path.

The in-plugin-docs entry uses the five keys `name / path / status / completed / summary`. **The `path` field points at the in-place spec directory `.context/praxis/specs/in-plugin-docs`** — NOT an `archive/` path. Recent completions stay in-place; only older specs were bulk-moved to `.context/praxis/specs/archive/` in a separate housekeeping pass. Do NOT move the spec directory and do NOT point `path` at `archive/`.

Set `completed:` to the APPROVE date recorded in the `ipd-review-full` documentation session (read it; do not guess a date).

Compose the `summary` as a `>-` folded-block scalar (newlines collapse to spaces; blank lines separate paragraphs), matching the density of the `docs-voice-remediation` reference entry. Ground it in the sources above and cover:

- **What the spec built**: brief in-plugin orientation on every admin surface, deep-linking out to the completed Astro/Starlight docs-site, PHP-only (no React bundle changes, `dist/` byte-identical). The reusable doc-link substrate in the free plugin — the `SEK_DOCS_BASE_URL` constant, the `sek_docs_url()` helper with a `sek_docs_url` filter, the `\SEK\DocsLinks` static path registry, and the `SEK_VERSION` / `SEK_PRO_REQUIRES_SEK_VERSION` bump to `1.1.0` — is the one place the domain and every slug change.
- **Phase-by-phase outcomes**: one or two sentences per phase (1 doc-link substrate, ipd-1-1; 2 free admin Help tabs + inline links, ipd-2-1 / ipd-2-2; 3 editor MetaBox tips tab gated on `hasConfig()`, ipd-3-1; 4 premium admin Help tabs, ipd-4-1; 5 Help & Resources hub, ipd-5-1), naming deliverables and any significant finding.
- **The substrate design**: five consuming surfaces across free + premium all route through `sek_docs_url(DocsLinks::x())`; premium consumes the free substrate behind the existing version gate with no new guard; the base URL is changeable in one place and each slug lives in exactly one `DocsLinks` method.
- **Acceptance-criteria closure**: reference Appendix A's AC re-affirmation (every admin screen orients + links onward; editor tips tab only on SEK-configured post-edit screens; free one-hit / premium zero-hit hardcoded-URL sweep; both PHPUnit suites green; `dist/` unchanged; version-guard self-deactivation code present).
- **Assumption Validation Log disposition**: A1-A5 all remain **Pending-by-design** — the centralisation, prose drift-resistance, premium version-gate, editor discoverability, and IA-stability mechanisms are proven across the surfaces, but no lived rename / self-deactivation / editor-feedback event has yet exercised them.
- **Open review trigger**: the base URL is still the `http://localhost:4321/` placeholder; swapping it to the real purchased domain is a deliberate pre-publish review trigger that remains open at closure.
- **Quantitative deliverables**: tasks (read from `tasks/index.yaml`: 6 implementation + 5 phase reviews + 2 closure = 13), total sessions (read `total_sessions`), deviation count (read `meta.deviation_tracking.current_count` and `tasks_with_deviations`).
- **Full-spec review outcome**: the APPROVE verdict and the Appendix A highlights (dual-write sweep PASS across phases 1-5; substrate single-source-of-truth confirmed; AC re-affirmed MET; deferred triggers and AVL disposition recorded).

Edit `completed.yaml` to append the new entry after the last existing entry. Preserve the file's structure (a flat YAML list at root level — no top-level `specs:` key; each entry is a `- name: …` map). Verification after writing: `rg -F 'in-plugin-docs' .context/praxis/specs/completed.yaml` returns >= 1 match.

## Step 2: Remove the Entry from active.yaml

Read `.context/praxis/specs/active.yaml`. It currently holds TWO entries under `specs:` — `rest-security-hardening` and `in-plugin-docs`. Locate the `in-plugin-docs` entry (it carries `name / path / status / summary`, with a multi-line folded summary). Edit the file to remove that entry entirely — every field and the whole folded summary block. **Leave the `rest-security-hardening` entry, the surrounding `specs:` key, and the top-of-file comments intact.** active.yaml does NOT become empty — `rest-security-hardening` remains active.

Verification after editing: `rg -F 'in-plugin-docs' .context/praxis/specs/active.yaml` returns 0 matches, AND `rg -F 'rest-security-hardening' .context/praxis/specs/active.yaml` still returns >= 1 match (the other active spec must survive). Do NOT delete `active.yaml` itself.

## Step 3: Write the Closure Disposition into spec.md

Append a new `## Closure Disposition` section to the END of `.context/praxis/specs/in-plugin-docs/spec.md` (after the `## Review Triggers` section). This durable in-spec record exists because the in-plugin-docs AVL does not fully close AND the spec carries an open pre-publish review trigger; per lesson `spec-trajectory-decisions-in-spec-durable-records` (weight 3) a closure decision that lives only in a review handoff or a progress session is invisible to any future reader of `spec.md`. Draw the content from the full-spec review's Appendix A — do not invent dispositions; transcribe the review's grounded verdicts.

The section must state, in flowing prose:

- The closure date and that the spec closed following `ipd-review-full`'s APPROVE verdict (cite `reviews/full-spec-review.md`).
- That all Acceptance Criteria were re-affirmed MET at closure (per Appendix A), including the free one-hit / premium zero-hit hardcoded-URL sweep, both PHPUnit suites green, and `dist/` unchanged.
- The AVL closure disposition: **A1-A5 all remain Pending-by-design** — state plainly, per row, that the mechanism is proven (the `DocsLinks` centralisation for A1; drift-resistant behaviour-not-label prose for A3; the version-gate for A4; the two editor-discovery surfaces for A5; the IA stability for A2) but that closing each row to Confirmed needs a lived event (a post-rewrite slug rename for A1; a React-UI-drift event for A3; a new-premium-against-old-free self-deactivation for A4; real editor feedback for A5; a docs-site page-set reorganisation for A2) that has not yet occurred. Do not overclaim any row to Confirmed.
- **The open pre-publish review trigger**: the base URL is still `http://localhost:4321/` (the local Astro dev server placeholder); swapping it to the real purchased domain is a pre-publish review trigger that remains open at closure and must be honoured before the plugin ships. This is the single load-bearing carry-forward for a future reader.

Do NOT alter the existing Assumption Validation Log table rows (the phase documentation steps and any review-fix already set them); the Closure Disposition is a new prose section that *references* them, not an edit to them.

## What You Do Not Do

- Do NOT edit any plugin source under `site/web/app/plugins/` — the feature deliverables are frozen.
- Do NOT edit `tasks/index.yaml`, `progress/index.yaml`, or any session / review / handoff file — the documentation step owns those updates. (Your only `spec.md` edit is appending the `## Closure Disposition` section; do not touch the AVL table or any other section.)
- Do NOT remove or alter the `rest-security-hardening` entry in `active.yaml` — it is a separate active spec.
- Do NOT run `git add` or `git commit` — the orchestrator handles all commits after the pipeline completes. Do NOT move the spec directory to `archive/`.

## Output Format

After completing the three edits, write a generator-result handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`:

- **Files changed**: `completed.yaml` (one entry appended), `active.yaml` (one entry removed, rest-security-hardening preserved), `spec.md` (one `## Closure Disposition` section appended).
- **Verification commands run**: the `rg -F 'in-plugin-docs'` checks (completed >= 1, active = 0), the `rg -F 'rest-security-hardening' active.yaml` check (>= 1, the other spec survives), and a `rg -F '## Closure Disposition' spec.md` returning 1.
- **Deviations**: empty — this is a mechanical admin task with no design latitude.
- **Lessons applied**: the task prescribes one lesson — `spec-trajectory-decisions-in-spec-durable-records`. Record how it was applied: the closure disposition, the Pending-by-design AVL rows, and the open pre-publish base-URL trigger were written durably into `spec.md`'s `## Closure Disposition` (cross-referencing `reviews/full-spec-review.md`), not left only in the review handoff or progress session.

Then write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (e.g. any difficulty consolidating the summary or locating the canonical completed.yaml reference entry), not a description of what you wrote.
