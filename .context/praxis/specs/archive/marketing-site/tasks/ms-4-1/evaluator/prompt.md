# Evaluator: ms-4-1 — Brand-conformance editorial pass across all pages

You are the evaluator for task ms-4-1. Run mechanical checks and a two-pass qualitative/editorial audit, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the per-page editorial checklist and the banned-term/em-dash reconciliation tables — those are the index of claims your Pass-1/Pass-2 audit verifies.

This task has NO `browser` validation (a copy pass introduces no interaction surface; the visual reality-test of the editorialised pages is ms-4-review's job). Do not run a browser phase.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens. `validations` is `[marketing-type-check, marketing-test, marketing-build]`. Read live `.context/praxis/config/commands.json` (relative to the working directory), then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command (redirect to a logfile and read the exit code directly, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip Phases 2/3 and report.

`marketing-test` is the load-bearing gate here — it IS the automated acceptance bar this task exists to drive green. A red voice gate is a hard FAIL-to-pass, never a benign omission. `marketing-type-check` catches an `.astro` expression/attribute a copy edit broke; `marketing-build` confirms the edited pages compile.

## Phase 2: Completeness-contract re-enumeration (independent of the handoff's table)

The banned-word sweep is a completeness contract (`enumerate-then-reconcile-for-completeness-contracts`, weight 3). Do NOT certify it from the generator's reconciliation table alone — run your own inventory-independent sweep and reconcile against the live tree.

For the em-dash gate (absolute): confirm zero literal U+2014 across the scanned roots. Author the sweep with the Unicode escape, never the glyph. Make it self-signalling (a must-be-zero sweep that prints nothing on success is indistinguishable from a silent error): append `; echo "SWEEP_DONE exit=$?"`.

For the banned-term gate: per stem, run `rg -oi` distinct-token sweeps across `marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts` and reconcile every surviving hit to exactly one of: (a) an actual `BANNED_TERM_ALLOWLIST` entry whose `context` anchor is genuinely a substring of the matched line AND names a real Tailwind-utility/CSS collision (not banned prose); (b) a structural non-match the gate's regex already excludes (import-path `components/`, `block-padding`, `custom propert(y|ies)`). Any banned term sitting in rendered or comment PROSE with no valid allowlist entry is a finding. Use the `git ls-files`-explicit form or `--hidden` if a must-be-exhaustive sweep could skip dot-paths (not expected under `src/`, but keep the sweep deterministic).

Allowlist integrity: for each entry the generator added, Read the matched line and confirm the `context` anchor is still a substring of it (a copy edit can orphan an anchor, silently dropping protection) and that the `reason` names a genuine collision rather than excusing banned prose. An orphaned or prose-excusing allowlist entry is a finding.

## Phase 3: Two-pass editorial audit

The deliverable's acceptance criterion is "a documented editorial checklist pass" against the brand system. Run the two-pass audit (`two-pass-acceptance-audit`, weight 3):

**Pass 1 — handoff substantiveness.** Enumerate every page/surface the editorial pass claims to cover (`index` + hero, `starter-kit`, `how-it-works`, `compare`, `article` and the article components, `SiteHeader`, `Footer`, `CtaBand`, `ConvertBand`). Confirm the handoff's per-page checklist is substantive for each — every editorial axis has a recorded disposition (lead-message / parallel-doors CTA / sentence-case / italics→weight / proper-noun casing / category-noun / social-proof-stripped), not a blanket "done".

**Pass 2 — independent re-read against the live files.** Read `voice-rulebook.md` (the greppable hard rules), `voice.yaml` (banned/preferred terms + do/don't pairs), and `messaging-hierarchy-v1.md` (the lead message + parallel-doors model), then independently re-read the edited pages/components and confirm the handoff's claims hold against the actual copy. Verify, concretely:

- **Lead message** — the Home hero (and top-of-page framing) leads with concern-unification / co-location ("one place to build, the whole section in view"), NOT data-loss. Lost-values/reconciliation, if present, read as the safety-net proof point, not the headline. This is the spec's flagged risk area — scrutinise it.
- **Parallel-doors CTAs** — CTAs express read/watch/docs/install rather than a single funnel; install is the conviction door, not a forced first step; each CTA is composite (warm framing + a direct accessible action), not reduced to a bare slogan or bare button.
- **No manufactured social proof** — grep for and read around adoption/testimonial/logo/"trusted by"/"join"/star-rating/case-study language; confirm none exists (pre-launch). Architectural proofs are fine.
- **Mechanics** — sentence-case headings; italics-for-emphasis replaced with weight; exact casing of `WordPress`/`Roots`/`Sage`/`SEK`; preferred terms used (`section`/`field`/`config`/`post type`/`lost values`/`reconciliation`, never "content type"/"page builder"/"custom fields"); category noun "section editor for WordPress".
- **Scope discipline** — the diff is copy-only: no `href` changed, no component API/prop changed, no layout/structure beyond a sanctioned lead-message reshaping recorded as a deviation, `src/config/*.ts` untouched, the four `href="#"` exemptions and URL threading intact. Confirm via `git diff --stat` and a read of the substantive hunks. A copy task that silently edited `href`s, flag state, or component structure is a finding.

Treat a mismatch between the handoff's editorial claim and the live copy as production evidence, not a wording quibble: if Pass 2 finds data-loss-led framing, a single-funnel CTA, or surviving social proof, that is a High finding (the editorial pass is the task's whole point). Note: do not re-litigate copy that is genuinely conformant just to add findings — the bar is brand-system conformance, not your personal preference.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the three marketing tokens pass/fail with verbatim output, the completeness-contract re-enumeration result (per-stem dispositions + em-dash zero-sweep), the allowlist-integrity check, and the two-pass editorial findings per page. `pass` only when all three mechanical gates are green, the banned-term/em-dash completeness contract holds with every hit dispositioned, the lead-message/CTA/social-proof editorial criteria are met, the diff is copy-only, and no High+ finding stands. A red `marketing-test` or a data-loss-led/social-proof-bearing page is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
