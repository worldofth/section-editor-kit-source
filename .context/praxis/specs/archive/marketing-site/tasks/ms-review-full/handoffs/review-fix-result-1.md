# Review Fix — ms-review-full (marketing-site full-spec review)

Scope source: `handoffs/human-decision-result-1.md` (authoritative). Verdict: REQUEST_CHANGES, fix all, plus the four closure sign-offs. Lessons and templates: approve all. Nothing was re-asked. All work is uncommitted in the working trees. No state-changing git command ran in any real repository. The only `clone`/`apply` calls went into realpath-fenced `mktemp -d` scratch clones outside the monorepo, and those clones were deleted.

## Findings Addressed

| ID | What was done | Repo |
|---|---|---|
| **H1** | `Card.astro`: `motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:hover:translate-y-0`. `ArrowLink.astro` arrow wrapper: `motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:group-hover/arrowlink:translate-x-0`. `ContentCard.astro` arrow span: `motion-reduce:transition-none motion-reduce:duration-0 motion-reduce:group-hover:translate-x-0`. Header comments document the gating. `duration-0` was added beside the prescribed `transition-none` so the probe reads `0s` rather than `none / 0.25s`; see the probe below. Compiled CSS checked: every `motion-reduce:` rule is emitted after its hover/transition counterpart, so it wins the cascade. | marketing-site |
| **M1** | A5 row flipped to the signed-off texts (Appendix C). `Validated When`, `Validation Method` and the contradicting Outcome sentence were aligned. The embedded `[ms-7-1]` token is byte-identical (checked with `diff` against `git show HEAD:spec.md`). The bare word `Pending` is gone from the row. Quoted below. | monorepo |
| **M2** | `astro.config.mjs` imports `SHOW_ARTICLES` from `./src/config/features.ts` and uses `filter: (page) => SHOW_ARTICLES \|\| !new URL(page).pathname.startsWith('/article/')`. The comment was rewritten. `features.ts` doc comment updated: the flag now also controls the sitemap, and `article.astro` has no `ogImage`. **Verified:** the default build's sitemap has 6 URLs without `/article`. A scratch clone with the flag set to `true` (never committed; clone deleted) emits 7 URLs including `https://example.invalid/article/`, and the article loses its `noindex`. The missing `ogImage` is recorded in the `follow-up.md` Process Notes. | marketing-site |
| **M3** | New `src/config/identity.ts` exports `contactEmail: string = 'contact@sek.example.invalid'` (plain constant). `Footer.astro`, `terms.astro` and `privacy.astro` consume it via `href={`mailto:${contactEmail}`}` and `{contactEmail}`. The Footer header comment was corrected: it no longer claims a static subset or "the same literal on /terms", and it names the one export. The literal now appears in 1 source file. Built output is unchanged (same mailto on all 7 pages; ×2 on terms and privacy). | marketing-site |
| **M4** | `follow-up.md` written (sign-off 2). Impressum token handed to documentation (sign-off 3). Register flips applied (sign-off 4; see below). | monorepo |
| **L1** | No code change. The Astro ≥ 7.3.6 removal trigger is in the `follow-up.md` Process Notes. | monorepo |
| **L2** | `terms.astro` header comment: MIT, GPL and no-warranty are now stated as accepted at ms-5-review. Only the impressum identity (registered legal name, postal address, real contact) stays pending. `rg -n -F '<script' marketing-site/src/pages/terms.astro` → exit 1 (no hit). The same check over every edited `.astro` file also exits 1. | marketing-site |
| **L3** | `netlify.toml` header lists all six build env vars, with their readers and fallbacks, and points at `src/env.d.ts` and `follow-up.md`. | marketing-site |
| **L4** | `scripts/build-kit-zip.mjs:75-79` and the `isZipFresh` doc comment now describe `kit/README.md` as the authored kit README, copied verbatim to the ZIP root. This is a comment-only change, so ZIP inputs are unchanged and the ZIP was **not** regenerated. sha256 is still `df02a50c99920ea5c67be6714f596e68e13ab2aba2d83a55b6ca882dd6debfb7` (committed = in-place `dist` = clone `dist`). The in-place build logged "ZIP is fresh … skipping". | marketing-site |
| **L5** | `src/config/urls.ts` `siteUrl` doc comment: not consumed; `Astro.site` is the canonical source in Astro context; kept as the spec's named record entry for a future non-Astro script; do not delete (ms-3-review). The export itself is unchanged. | marketing-site |
| **L6** | `ProductShowcase.astro` lightbox trigger: `transition-shadow` replaced by Card's `::before` (rest, `shadow-md`) / `::after` (elevated, `shadow-lg`) opacity cross-fade. The cross-fade is reduced-motion-gated (`motion-reduce:before/after:transition-none` + `duration-0`). `overflow-hidden` moved from the button to an inner `<span class="grid overflow-hidden rounded-[3px]">`, because it would clip the pseudo-element shadows. The banned-term allowlist anchors (`class="block cursor-zoom-in`, `class="block h-auto w-full"`) are preserved byte-for-byte. Header comment documents the change. **Scope extension, flagged:** `src/pages/index.astro`'s home-hero trigger had the identical `transition-shadow … hover:shadow-md` defect, which the review missed. I found it by enumerating the domain with `rg 'transition-shadow' src`, i.e. the new AC domain rule. It got the same fix (bottom-corner clip span `rounded-b-[3px]`; allowlist anchor `sek-in-slow sek-d3 block cursor-zoom-in` preserved). After the fix, `rg 'transition-shadow' marketing-site/src` finds 0. | marketing-site |
| **L7** | (a) Older copies flipped (table below). (b) The stale `[ms-6-2]` wp.org URL is corrected in `follow-up.md` item 5 only. The note body is untouched. The plugin-directory-submission inbound pointer (`spec.md:149-157`) was re-checked: it already carries the correct `https://wordpress-org.example.invalid`, so it needed no edit. | monorepo |
| **L8** | Dated "Superseded context for items 1–2" blockquote appended after item 2 in `.context/praxis/specs/docs-site/follow-up.md`. Items 1–2 are not rewritten. It says docs-site is a standalone repo with internalized copies, the live check is of that repo's root `netlify.toml`, and the domain binding is cross-referenced by marketing-site `follow-up.md` item 4 and `session-029.md:91`. | monorepo |
| **L9** | No history rewrite. **For documentation:** record the reconciled deviation reading in the closure session (review Section 3, "Deviation-budget overrun"). 19 budget-counted entries = 11 pre-approved + 5 mechanical voice-gate fixes + 3 genuine discoveries. Adding the uncounted genuine ones (ms-7-2 #3, ms-8-2 #7) gives 5 genuine, inside the plan's 6–8 band. The overrun comes from the counting rule, not from drift. | (documentation) |

**Consistency extension inside H1/L6 (flagged):** the same reduced-motion gating (`motion-reduce:before/after:transition-none` + `duration-0`) was also applied to the existing opacity cross-fades in `Card.astro` and `ContentCard.astro`. That way the one cross-fade idiom is gated identically everywhere, rather than gated on ProductShowcase only. Opacity is not movement, but the human decision required the L6 cross-fade to be gated "consistent with H1", and leaving its twins ungated would recreate the "same phase, two idioms" drift the review flagged.

### Rendered verification (agent-browser against `npx astro preview --port 4398` of the final built `dist/`)

Under `agent-browser set media reduced-motion` (`matchMedia` = true), computed `transitionProperty / transitionDuration`:

| Element | Route | Result |
|---|---|---|
| Card (+ `::before`, `::after`) | `/compare`, `/` | `none / 0s` (all three) |
| ArrowLink arrow wrapper | `/compare`, `/` | `none / 0s` |
| ContentCard arrow (+ `::before`) | `/article` | `none / 0s` |
| Home-hero trigger and ProductShowcase trigger `::before` / `::after` | `/` | `none / 0s` |

Under `set media no-preference`, motion is intact: Card and ArrowLink read `transform, translate, scale, rotate / 0.25s`; the cross-fade pseudos read `opacity / 0.25s`. Both triggers show `overflow: visible` with the resting `::before` shadow present (screenshots: shadows visible, image corners clipped). Hovering the ProductShowcase trigger gave `::after` opacity 1 and `::before` opacity 0. Lightbox sanity: clicking the trigger opened `#sek-lightbox` with focus on "Close enlarged screenshot"; Escape closed it and returned focus to "Enlarge screenshot". Teardown: `npx astro preview stop` exit 0; port probe `curl` exit 7 (refused). This is my own probe. The orchestrator's option-(a) spot-check remains the closure record.

## AVL row diff (`spec.md:103`)

`git diff -- .context/praxis/specs/marketing-site/spec.md`: one hunk, 1 insertion and 1 deletion, on the A5 row only. Changed cells (before → after):

- Current Status: `Pending (follow-up spec)` → `Confirmed (code-side); closed-with-deferral (live key → follow-up.md)`
- Validated When: `Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1) — code-side reconciliation partial` → `Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1): code-side confirmed; live-key dimension closed-with-deferral at ms-review-full (follow-up.md)`
- Validation Method: `Privacy Notice authored + live code-side reconciliation + browser verification (test key)` → `Privacy Notice authored + live code-side reconciliation + browser verification (dummy test key; real CDN-loaded PostHog library; no live project)`
- Outcome sentence: `**Live key + runtime data wiring deferred to follow-up spec** — A5 stays Pending until the live configuration and runtime account binding are complete.` → `**Live key + runtime data wiring deferred to follow-up spec**: closed-with-deferral at ms-review-full. The live-key re-verification (zero cookies, localStorage and sessionStorage with the real key and the then-current CDN-loaded array.js, which the vendored snippet does not pin) is carried in follow-up.md.`

The changed row as it now reads:

> | A5 | Cookieless PostHog config truly stores/reads nothing on-device (no banner) | Assumed (medium) | Confirmed (code-side); closed-with-deferral (live key → follow-up.md) | Phase 5 (ms-5-1): intent; Phase 7 (ms-7-1): code-side confirmed; live-key dimension closed-with-deferral at ms-review-full (follow-up.md) | Privacy Notice authored + live code-side reconciliation + browser verification (dummy test key; real CDN-loaded PostHog library; no live project) | Privacy Notice documents the cookieless posture. Code-side reconciliation (Phase 7, ms-7-1): … Code-side inert-without-key + cookieless-verified posture is confirmed. **Live key + runtime data wiring deferred to follow-up spec**: closed-with-deferral at ms-review-full. The live-key re-verification (zero cookies, localStorage and sessionStorage with the real key and the then-current CDN-loaded array.js, which the vendored snippet does not pin) is carried in follow-up.md. COORDINATION-NOTE (open): [ms-7-1] analytics-posture code-side cookieless config reconciled against Privacy Notice in ms-7-1; live key + runtime data wiring still owned by follow-up spec (deferred: live-key wiring requires account provisioning and cross-infrastructure coordination, outside ms-7-1 scope). |

(The elided middle of the Outcome cell is unchanged.)

## Coordination-note flips

All flips are in place, so line numbers are unchanged. Only the state token changed; origin tags and bodies are verbatim. Nothing under `tasks/*/handoffs/` was touched.

| file:line | Before | After |
|---|---|---|
| `progress/session-025.md:45` (embedded mid-line) | `COORDINATION-NOTE (open): [ms-7-2] …` | `COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] …` |
| `progress/session-025.md:81` | `COORDINATION-NOTE (open): [ms-7-1] …` | `COORDINATION-NOTE (closed: superseded by session-028): [ms-7-1] …` |
| `progress/session-025.md:83` | `COORDINATION-NOTE (open): [ms-7-2] …` | `COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] …` |
| `progress/session-027.md:28` | `COORDINATION-NOTE (open): [ms-7-2] …` | `COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] …` |
| `progress/session-027.md:30` | `COORDINATION-NOTE (open): [ms-7-1] …` | `COORDINATION-NOTE (closed: superseded by session-028): [ms-7-1] …` |
| `progress/session-028.md:85` | `COORDINATION-NOTE (open): [ms-7-2] …` | `COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] …` |
| `progress/session-028.md:91` | `COORDINATION-NOTE (open): [ms-8-2 → live-wiring follow-up spec] …` | `COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-8-2 → live-wiring follow-up spec] …` |

Untouched on purpose: `session-028.md:83` (`[ms-7-1]`, live copy), `session-028.md:87` (`[ms-6-2 …]`, live copy; stale URL stays in the body), `session-029.md:91` (`[ms-8-review …]`, live copy), and `spec.md:103` (`[ms-7-1]` AVL anchor). The `[ms-7-2]`/`[ms-8-2]`/`[ms-7-1]` mentions at `session-026.md:64,66` and `session-029.md:84-86` are prose bullets with no `COORDINATION-NOTE` marker. They are not tokens and were not flipped.

## New register tokens for documentation

Emit each **verbatim, at line start, as its own line**, in the closure session `session-030.md` (`last_session` 29 + 1). If documentation runs at a different session number, substitute it consistently here and in the seven merge-flip texts above. `; see follow-up.md` is appended because `follow-up.md` was written.

```
COORDINATION-NOTE (open): [ms-7-2 + ms-8-2 → live-wiring follow-up spec] marketing-site and docs-site are deploy-ready nested repos with no live hosting: buy the domain(s) and set DNS; provision a remote for each nested repo and push (until then the nested repos are the only copy of post-062f57b8 site state); create one Netlify site per nested repo from its repo-root netlify.toml (no base, publish dist, NODE_VERSION 24.9.0) and repoint any CD still wired to the monorepo; set marketing-site's build env SITE_URL, DOCS_URL, WP_ORG_URL and FREEMIUM_URL (PostHog env per [ms-7-1]) (deferred: domain, DNS, Netlify accounts and remote hosting are human account-level decisions outside marketing-site scope; merged at ms-review-full closure from [ms-7-2] and [ms-8-2]); see follow-up.md.
```

```
COORDINATION-NOTE (open): [ms-5-review → pre-launch checklist] marketing-site impressum identity is a placeholder (contact@sek.example.invalid; no registered legal name or postal address), shown on /terms, in the Footer identity line, and as the privacy-request contact on /privacy; fill the maker's real registered identity and contact before the site goes live (deferred: launch-gating per ms-5-review human decision item 4, registered as a token at ms-review-full closure; the maker's registered identity is a human launch decision); see follow-up.md.
```

### Expected post-fix sweep

`rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/marketing-site/progress .context/praxis/specs/marketing-site/spec.md`, after documentation writes session-030:

| Line | Label |
|---|---|
| `spec.md:103` `[ms-7-1]` | AVL anchor |
| `progress/session-028.md:83` `[ms-7-1]` | live copy |
| `progress/session-028.md:87` `[ms-6-2, re-carried → plugin-directory-submission]` | live copy |
| `progress/session-029.md:91` `[ms-8-review → live-wiring follow-up spec]` | live copy |
| `progress/session-030.md` `[ms-7-2 + ms-8-2 → live-wiring follow-up spec]` | to be emitted by documentation |
| `progress/session-030.md` `[ms-5-review → pre-launch checklist]` | to be emitted by documentation |
| `progress/session-018.md:46` | prose mention (not a token) |
| `progress/session-020.md:18` | prose mention (not a token) |
| `progress/session-020.md:42` | prose mention (not a token) |
| `progress/session-020.md:68` | prose mention (not a token) |
| `progress/session-027.md:24` | prose mention (not a token) |

That is 6 token lines (4 now + 2 to emit) plus 5 prose mentions. Verified at hand-off: the sweep currently prints exactly the 4 token lines and 5 prose lines above. If session-030's own narrative quotes the marker in prose, those lines add prose mentions only.

## Lesson Changes Applied

1. `enumerate-then-reconcile-for-completeness-contracts` (weight stays 3): an "Inventory-domain facet" paragraph appended to the detail file, and the index summary extended. Universally quantified requirements enumerate their domain from the live tree or built output, not the source's coverage; source parity proves fidelity, not conformance. Origin H1 (+ M2).
2. `flip-avl-row-at-validating-phase-not-closure` (weight stays 3): a split-evidence counter-example plus a "Split-evidence terminal disposition" section (`Confirmed (code-side); closed-with-deferral (… → follow-up.md)` / `Refined; closed-with-deferral …`, applied at the phase where local evidence lands, never the bare `Pending`). Validation updated to 4 specs; index summary extended.
3. `server-process-discovery-is-port-keyed`: weight 2 → 3 in `lessons/index.yaml`. Added an "astro@7.3.x `astro preview` daemonizes" addendum (stop with `npx astro preview stop`, confirm with a port probe; poll the port for start-up). Validation records the ms-7-1 regression. Index summary updated.

`total_lessons` stays 86: no new, deprecated or merged lessons. `index.yaml` parses as YAML (checked with `yaml.safe_load`).

## Template Catalogue Changes Applied

1. **Rec 1 (AC domain rule).** `templates/review/phase-review.md`: new "Acceptance-Criterion Verdicts: The AC Domain Rule" subsection under How to Work. `templates/review/full-spec-review.md` §3 Completeness: an "AC domain rule" paragraph.
2. **Rec 2 (out-of-pipeline sweep).** `phase-review.md` Context Loading step 6: a mandatory out-of-pipeline-commit sweep, run per nested repo via `git -C <site> log`. `full-spec-review.md` step 6: replaces the all-prefixed assumption with the same sweep.
3. **Rec 3 (deviation counting).** `templates/documentation/deviation.md` Step 4: `pre_approved: true` ⇒ `budget_counted: false`; new `sanctioned_count`; gate-mandated in-scope fixes are not deviations; copy flags from the generator, never infer; budget per implementation task. The ifm-2-1 worked example's second entry is re-flagged to match, with the change noted. `templates/handoff/generator-result.md` Deviations: per-item `pre_approved`/`budget_counted` with the sanctioning prompt line quoted, plus an "in-scope fix" carve-out. Create-plan guidance: `templates/project-plan.md` "Deviation Budget" (per implementation task, sanctioned and in-scope exclusions), `.frameworks/praxis/routes/create-plan/SKILL.md` step 11, and `templates/tasks-index.yaml` (`sanctioned_count: 0`, field comments).
4. **Rec 4 (decision and scope).** `phase-review.md` Recommendation Decision: `### Observations (no action)` for no-change items, and the expected review-fix load stated on the Recommendation line (output scaffold updated to match). `templates/review/review-fix.md`: "Scope comes from the human-decision handoff" in Your Task, a step-0 read in Context Loading, and Steps 1–2 marked skip-when-handoff-exists.
5. **Rec 5 (deferral record).** `full-spec-review.md`: new §5c "Deferral Record and Closure Register"; a split-evidence note in §5b; the nested-repo three-source step-6 variant; and an Output Format `Phase 999-Specific Analyses` block with a proposed `follow-up.md` appendix. The inner fence uses `~~~` so it does not close the scaffold's outer fence.
6. **Consistency.** `phase-review.md` step 10 (AVL checkpoint) now names the split-evidence disposition, matching the lesson.

**`composition-diagram.md`:** no template file was added, renamed or removed, so the `Template Reference` list is unchanged. The catalogue entries for `review/phase-review.md` and `review/full-spec-review.md` gained "As of the ms-review-full update" sentences. The Review Pipeline Flow step 3 now says the human-decision handoff is review-fix's authoritative scope. The `documentation/deviation.md` worked-example note was updated for the re-flagged example and the counting calibration.

## Per-repository changed-files list (orchestrator commit plan)

### Monorepo (`git -C /data/projects/wp-component-editor …`)
- `.context/praxis/specs/marketing-site/spec.md` (M1)
- `.context/praxis/specs/marketing-site/follow-up.md` (new; M4)
- `.context/praxis/specs/marketing-site/progress/session-025.md` (flips)
- `.context/praxis/specs/marketing-site/progress/session-027.md` (flips)
- `.context/praxis/specs/marketing-site/progress/session-028.md` (flips)
- `.context/praxis/specs/docs-site/follow-up.md` (L8)
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/enumerate-then-reconcile-for-completeness-contracts.md`
- `.context/praxis/lessons/flip-avl-row-at-validating-phase-not-closure.md`
- `.context/praxis/lessons/server-process-discovery-is-port-keyed.md`
- `.context/praxis/templates/review/phase-review.md`
- `.context/praxis/templates/review/full-spec-review.md`
- `.context/praxis/templates/review/review-fix.md`
- `.context/praxis/templates/documentation/deviation.md`
- `.context/praxis/templates/handoff/generator-result.md`
- `.context/praxis/templates/project-plan.md`
- `.context/praxis/templates/tasks-index.yaml`
- `.context/praxis/templates/composition-diagram.md`
- `.frameworks/praxis/routes/create-plan/SKILL.md`
- `.context/praxis/specs/marketing-site/tasks/ms-review-full/handoffs/review-fix-result-1.md` (this file) and `handoffs/process-reflection-review-fix.md`
- Pre-existing, not mine (orchestrator's from earlier steps): `reviews/full-spec-review.md`, `handoffs/review-result-1.md`, `handoffs/human-decision-result-1.md`, `handoffs/index.yaml`. I did not register a review-fix entry in `handoffs/index.yaml`; that is left to the orchestrator.

### marketing-site (`git -C marketing-site …`)
- `astro.config.mjs` (M2)
- `netlify.toml` (L3)
- `scripts/build-kit-zip.mjs` (L4)
- `src/components/elements/ArrowLink.astro` (H1)
- `src/components/elements/Card.astro` (H1, cross-fade gating)
- `src/components/elements/ContentCard.astro` (H1, cross-fade gating)
- `src/components/sections/Footer.astro` (M3)
- `src/components/sections/ProductShowcase.astro` (L6)
- `src/config/features.ts` (M2)
- `src/config/identity.ts` (new, untracked; M3)
- `src/config/urls.ts` (L5)
- `src/pages/index.astro` (L6 scope extension: home-hero trigger)
- `src/pages/privacy.astro` (M3)
- `src/pages/terms.astro` (M3, L2)
- ZIP `public/downloads/starterkit-kit.zip`: **unchanged** (comment-only script edit; hash identical), so do not stage it.

### docs-site (`git -C docs-site …`)
- none (`git -C docs-site status --porcelain` is empty).

## Validation

All exit codes were read from `$?` with output redirected to logfiles (scratchpad `…/scratchpad/gates/`, clone logs under `/tmp/tmp.*`). These are the final results on the final tree.

| Gate | Where | Exit | Key output |
|---|---|---|---|
| `marketing-build` | in place | 0 | 7 pages; "ZIP is fresh … skipping"; sitemap 6 URLs, no `/article` |
| `marketing-type-check` | in place | 0 | 49 files, 0 errors / 0 warnings / 0 hints |
| `marketing-test` | in place | 0 | 2 files, 53/53 (em-dash and banned-term gate green over the edited `.astro` comments; allowlist anchors intact) |
| clone-with-delta (prescribed block, `SITE=marketing-site`) | `mktemp -d` clone + HEAD diff + untracked `identity.ts` (14 delta files) | clone 0, apply 0, `npm ci` 0 | build 0 (7 pages, standalone-extraction guard skip, ZIP sha `df02a50c…debfb7`, sitemap 6 locs); type-check 0 (0 errors); test 0 (53/53); clone removed |
| Flag-`true` sitemap scratch build | separate fenced clone + delta, `SHOW_ARTICLES = true` | 0 | 7 locs including `/article/`; article `noindex` absent; clone removed |
| root `type-check` | monorepo | 0 | — |
| root `lint` | monorepo | 0 | — |
| root `test` | monorepo | 0 | 135 files, 2123/2123 |
| root `build` | monorepo | 0 | — |
| agent-browser reduced-motion and L6 probe | `astro preview :4398` | pass | see "Rendered verification"; teardown via `astro preview stop` + refused port probe |
| `rg -n -F '<script' marketing-site/src/pages/terms.astro` | — | 1 (no hit) | — |
| docs-site gates | — | not re-run | docs-site untouched (porcelain empty), so its recorded green at HEAD still holds |

Copy-fidelity diffs and the `site/` fixture diff were not re-run: no token, schema or `site/` file was touched, so the review's recorded results still describe the tree. Every closure gate the source changes affected was re-run here, so none is handed downstream.

## Observations (no action taken)

- `marketing-site/src/pages/privacy.astro:15-17` still says "The notice as a whole is pending human legal review before launch". ms-5-review accepted items 1–3 and recorded item 5 as authored intent (`ms-5-review/handoffs/human-decision-result-1.md:20-24`), so this is the same staleness class as L2. It was not in scope (L2 named `terms.astro` only), so I left it. The live-config part is homed in `follow-up.md` item 7. A one-line comment edit if the human wants it.

## Re-review recommendation

**A light, targeted re-review of the marketing-site delta is recommended** before `ms-final`, per this task's rule for nested-repo source changes. Reasons:

- H1, L6 and M3 change rendered markup in shared elements and two lightbox triggers.
- Two edits went beyond the review's literal text: the home-hero trigger, and the Card/ContentCard cross-fade gating.

The full gate set is green, and my own probe confirms the behaviour. Scope the re-review to `git -C marketing-site diff HEAD` (13 files + `identity.ts`); the orchestrator's option-(a) browser spot-check covers the rendered legs. The monorepo changes (A5 row, flips, `follow-up.md`, lessons, templates) are documentary and need no re-review. All remediation is in the working trees, ready to land before the spec leaves `active.yaml`.
