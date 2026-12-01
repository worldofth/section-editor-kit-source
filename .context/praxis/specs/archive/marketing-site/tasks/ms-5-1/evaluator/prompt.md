# Evaluator: ms-5-1 — Legal/policy pages + footer identity

You are the evaluator for task ms-5-1. Run mechanical checks and a two-pass qualitative audit, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the per-page legal-content checklist and the banned-term/em-dash reconciliation table — those are the index of claims your Pass-1/Pass-2 audit verifies.

This task has NO `browser` validation (legal pages are static prose with no interaction surface; the visual reality-test of the new pages is ms-5-review's job). Do not run a browser phase.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens. `validations` is `[marketing-type-check, marketing-test, marketing-build]`. Read live `.context/praxis/config/commands.json` (relative to the working directory), then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command (redirect to a logfile and read the exit code directly, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip Phases 2/3 and report.

`marketing-test` is the load-bearing gate here — it is the automated bar the new prose must pass. A red voice gate is a hard FAIL-to-pass, never a benign omission. `marketing-build` must show the two new routes (`/privacy`, `/terms`) built; `marketing-type-check` catches an `.astro` expression/attribute the authoring broke.

## Phase 2: Completeness-contract re-enumeration (independent of the handoff's table)

The banned-word sweep is a completeness contract (`enumerate-then-reconcile-for-completeness-contracts`, weight 3). Do NOT certify it from the generator's reconciliation table alone — run your own inventory-independent sweep and reconcile against the live tree.

The authored surface is the two new pages + the Footer edit, but the gate scans all four roots, so run the sweep across `marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts` (a banned term the authoring introduced anywhere is a finding, and you confirm no regression elsewhere).

For the em-dash gate (absolute): confirm zero literal U+2014 across the scanned roots. Author the sweep with the Unicode escape, never the glyph. Make it self-signalling (a must-be-zero sweep that prints nothing on success is indistinguishable from a silent error): append `; echo "SWEEP_DONE exit=$?"`.

For the banned-term gate: per stem (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`), run `rg -oi '<stem>[a-z-]*' marketing-site/src/pages marketing-site/src/components marketing-site/src/layouts | sort -u` and reconcile every surviving hit to exactly one of: (a) an actual `BANNED_TERM_ALLOWLIST` entry whose `context` anchor is genuinely a substring of the matched line AND names a real collision (a WordPress proper noun like "Custom Post Type", or a Tailwind-utility/CSS token), not banned prose; (b) a structural non-match the gate's regex already excludes (import-path `components/`, `block-padding`, `custom propert(y|ies)`). Any banned term sitting in legal/footer PROSE with no valid allowlist entry is a finding.

Allowlist integrity: for each entry the generator added, Read the matched line and confirm the `context` anchor is still a substring of it and that the `reason` names a genuine collision rather than excusing banned prose. An orphaned or prose-excusing allowlist entry is a finding.

## Phase 3: Two-pass legal-content + scope audit

The deliverable's acceptance criterion is "the Privacy Notice and Terms/Legal notice pages exist, the footer carries maker identity + contact, the cookieless statement is present, and the kit download license reads MIT." Run the two-pass audit (`two-pass-acceptance-audit`, weight 3):

**Pass 1 — handoff substantiveness.** Enumerate every research §4/§5 requirement the handoff claims to satisfy and confirm the per-page checklist is substantive for each (a recorded location, not a blanket "done"):
- Privacy: PostHog/Netlify/Cloudflare named as processors; legitimate-interests basis; retention; ICO rights; cookieless statement; Cloudflare strictly-necessary cookie (`__cf_bm`) disclosure; transfer posture stated honestly.
- Terms: MIT license scoped to the download; GPL plugin kept distinct and separately distributed (not bundled/auto-installed); no-warranty / limitation-of-liability; external-link disclaimer; maker identity + contact.
- Footer: maker-identity + contact line AND `/privacy` + `/terms` links present as default (every-page) content.
- The human-legal-review flag on the license + no-warranty clauses is present in the handoff.

**Pass 2 — independent re-read against the live files.** Read `voice-rulebook.md` and `voice.yaml`, then independently re-read `marketing-site/src/pages/privacy.astro`, `marketing-site/src/pages/terms.astro`, and `marketing-site/src/components/sections/Footer.astro`, and confirm the handoff's claims hold against the actual authored content. Verify, concretely:

- **Privacy completeness** — each checklist item above is actually present in the page prose, not merely claimed. A missing processor name, absent legal basis, absent cookieless statement, or absent ICO-rights line is a finding (these are the named acceptance criteria).
- **Terms completeness + license correctness** — the download license reads **MIT** and is scoped to the kit download; the plugin's **GPL** license is named and kept distinct (separately distributed, not bundled). A conflation of MIT/GPL, or copy asserting the kit auto-installs/bundles the plugin (contradicting the open coordination note), is a finding. No-warranty, external-link disclaimer, and maker identity+contact are present.
- **Footer** — the identity+contact line and both legal links render as default content (present on every page, not gated behind the per-page `links` slot). The existing wordmark, `links` slot, and `Get the starter kit` button are intact. Static-subset idiom preserved (no `className`/`class:list`/`{expr}`/`client:*` introduced).
- **Voice conformance** — sentence-case headings; no em dashes; no banned prose; exact casing of `WordPress`/`SEK`; plain concrete register (no hype, no manufactured claims).
- **Scope discipline** — `git diff --stat` and a read of substantive hunks confirm the diff is limited to `src/pages/privacy.astro` (new), `src/pages/terms.astro` (new), `src/components/sections/Footer.astro`, and (optionally) a single additive `src/config/urls.ts` export. The other four pages, the component library, `BaseLayout`, `global.css`, `astro.config.mjs`, and `features.ts`/`SHOW_ARTICLES` are untouched. The pages do NOT set `noindex`. Run `rg 'https?://' marketing-site/src -g '!**/config/*'` and confirm zero hits — any external URL must live behind a `urls.ts` export. An out-of-scope edit, an indexed-off legal page, or a hardcoded external URL is a finding.

Treat a mismatch between the handoff's claim and the live content as production evidence, not a wording quibble: a missing acceptance-criterion section (no cookieless statement, license not MIT, no footer identity) is a High finding. Do NOT render a legal judgment on the clauses' adequacy — that is the flagged human legal review's job, not yours; verify presence + voice + scope, and confirm the flag was raised.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the three marketing tokens pass/fail with verbatim output, the completeness-contract re-enumeration result (per-stem dispositions + em-dash zero-sweep), the allowlist-integrity check, and the two-pass legal-content + scope findings. `pass` only when all three mechanical gates are green, the banned-term/em-dash completeness contract holds with every hit dispositioned, every named acceptance-criterion section is present with the license reading MIT and kept distinct from GPL, the footer carries identity+contact+legal links site-wide, the diff is in-scope with the external-URL zero-sweep clean, and no High+ finding stands. A red `marketing-test`, a missing acceptance section, a conflated license, or an out-of-scope/hardcoded-URL edit is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
