# Session 019 — ms-5-1: Legal/policy pages + footer identity

**Task**: Author Privacy Notice + Terms/Legal notice pages + footer identity (MIT kit license)  
**Status**: passed (typecheck, test, build all green)  
**Type**: deviation

## What Happened

The generator authored the Phase 5 legal layer: two public pages (`src/pages/privacy.astro` and `src/pages/terms.astro`) under the shared `BaseLayout`, plus an additive structural edit to the shared `Footer` component. The Privacy Notice covers every requirement from research §4 (processor names, legal basis, retention, ICO rights, cookieless statement, Cloudflare `__cf_bm` cookie, EU-region analytics posture). The Terms page covers research §4 + §5 (MIT download license scoped to the ZIP, GPL plugin kept distinct with explicit no-bundle claim, no-warranty clause, external-link disclaimer, maker identity + contact). The Footer now renders a default second row on every page carrying maker identity, contact, and links to `/privacy` and `/terms`, wrapped in a flex-column with the existing top row preserved verbatim.

All three gates passed: `astro check` (0 errors/warnings/hints), `npm run test` (52 tests, +2 new per-file em-dash checks for the new pages), `astro build` (7 pages including `/privacy/index.html` and `/terms/index.html`). External-URL zero-sweep clean. Voice gate banned-term + em-dash inventory-independent sweep confirmed zero residue in the three authored/edited files; no `BANNED_TERM_ALLOWLIST` entries were needed.

The evaluator's independent completeness audit (Phase 2) re-enumerated all 19 banned stems + em-dash and confirmed zero hits in the three touched files; all pre-existing hits in other files (e.g., `inline-block` in Tailwind utilities, `custom properties` in CSS, plural `components` in import paths) were confirmed as structural non-matches against the gate's actual word-boundary regexes. The evaluator's Phase 3 two-pass legal-content + scope audit verified substantiveness: every checklist row names a specific section heading in the actual prose; the human-legal-review flag section explicitly names five flagged items (MIT scope, GPL distinction, no-warranty clause, impressum identity, EU-region posture + retention).

## Deviations from Plan

The task was scoped with real latitude for legal authoring. Two deviations landed:

**Deviation 1: No `urls.ts` export added for maker contact (sanctioned judgement call).**  
The brief allowed optionally adding one config export for a swappable maker-contact URL and noted a plain `mailto:` may be inlined but "belongs behind a config export if it is a swap surface — use judgement and record the choice." Decision: inlined `contact@sek.example.invalid` in both Footer and `/terms`, no config export. Rationale: (1) a `mailto:` is not an `https?://` URL, so the external-URL zero-sweep does not apply; (2) `Footer.astro` is a hard static-subset component (no `{expr}` allowed per its header comment and the brief), structurally cannot consume a `urls.ts` export — threading contact through config would force a static-subset violation in the one file that must stay static-subset; (3) the disclosure must be byte-identical in both surfaces, so a config export only one consumer could read creates asymmetry worse than a single greppable literal in both. The literal is greppable for a one-time swap. `pre_approved: true` (brief explicitly delegated this judgement), `budget_counted: false` (no config touch spent).

**Deviation 2: Footer shape beyond minimal additive edit.**  
Adding default content on every page required restructuring the single flex row into a flex column of two rows (existing top row wrapped unchanged + new bottom row). This is the minimal structure that renders the new default identity line + legal links without disturbing the wordmark/slot/button. The top row's markup is preserved verbatim; the original `div` with `gap-6 ... md:flex-row md:items-center md:justify-between` became a nested `div` with those same classes, and the outer `div` carries `gap-10 flex-col`. `pre_approved: true` (brief required default-rendered identity + legal links, which cannot be added without a second row), `budget_counted: true` (within the single Footer-edit deliverable budget).

## Disposition Shifts

**Reinforced patterns**: The inventory-independent per-stem distinct-token sweep + reconcile-to-disposition discipline (lesson `enumerate-then-reconcile-for-completeness-contracts`) continued to hold across the full gate breadth. All three gates (`type-check`, `test`, `build`) + the zero-sweep remained green to final delivery. Voice-gate mechanical completeness contracts (19 stems + em-dash) have consistently required enumeration and reconciliation across all five Phase-1/2/3/4 tasks; this phase confirmed the pattern holds at the policy-layer scale with zero over-trigger risk and zero allowlist expansion needed.

**New pattern**: Legal authoring under gate constraints scales cleanly. The voice gate was authored with marketing copy in mind (no em dashes, no superlatives), and policy-layer copy (Privacy Notice, Terms, impressum line) is inherently cautious/precise, so no tension arose between legalese constraints and gate constraints. The two deviations both landed as sanctioned runtime judgement calls (one per-brief delegation, one within-budget scope expansion), not gate collisions or misses.

## Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3)** — The generator performed an inventory-independent per-stem distinct-token sweep of all 19 banned stems + em-dash over the three touched files, reconciled every hit to exactly one disposition (verified-absent or verified-non-matching against the gate's own word-boundary regex), and recorded the full reconcile table. Two real-looking hits (`ease-out`/`measured` under `eas`, `components` under `compon`) were re-verified via the gate's exact regexes (`\beasy\b`, `\bcomponent\b`); both confirmed as structural non-matches. No allowlist entry was needed.

- **`test-failures-never-out-of-scope` (weight 5)** — All three gates plus the zero-sweep were run to green before handoff. The voice gate (`npm run test`) was run explicitly rather than relying on `astro check`/`astro build` (which do not execute it). Baseline was already green (50 tests) and ended green (52, +2 new per-file em-dash checks). Nothing was passed through red or caveated.

- **`handoff-runtime-read` (weight 5)** — The generator re-read the live source of every file edited (BaseLayout, Footer, urls.ts, starter-kit.astro, how-it-works.astro, the voice gate) and the live research/brand files, relocating edit sites by structural marker rather than trusting prompt excerpts. The predecessor state (five live pages, voice gate current allowlist + regex mechanics, Footer's original single-row structure) was taken from the tree, not from the prompt.

## Assumption Validation Log Audit

Spec `.context/praxis/specs/marketing-site/spec.md` carries Assumption Validation Log rows A1–A6. This phase's evidence touches A5 only:

- **A5 ("Cookieless PostHog config truly stores/reads nothing on-device (no banner)")** remains `Pending (follow-up spec)`. The actual PostHog wiring is Phase 7 / a later spec; ms-5-1 authored the Privacy Notice that *describes* the intended cookieless posture ("Analytics, without cookies" section: server-side rotating hash, no on-device identifier; PostHog in its EU region with IP capture off, data stays within EU/UK), but authoring the notice is not runtime validation of the config. The notice is part of the audit trail for Phase 7's implementation task. No status change; row stays `Pending`.

Per the brief: "no A-row closes this phase" — the legal layer is proof-of-intent, not proof-of-implementation for A5.

## Coordination Notes

The Privacy Notice asserts PostHog EU region, IP capture off, and cookieless mode as the operating intent. Before the notice is published live, the analytics-wiring spec (Phase 7 / ms-7-1) must land PostHog with `cookieless_mode: 'always'` + `person_profiles: 'never'` (no `identify()`/`alias()`), EU region, IP capture off. If the live config differs, the notice must be amended to match. This coordination note is carried forward from the generator's handoff.

## Diagram Evaluation

Task's `diagrams` array is empty; no diagrams to evaluate.

## Summary

Phase 5's legal layer landed: two pages + one additive footer edit, all gates green, no AVL rows close (A5 stays Pending as expected), two sanctioned deviations recorded. Next phase is the review gate (ms-5-review).
