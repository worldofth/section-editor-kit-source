# Behavioural Validation Evidence — fr-6-1 `design` route

**SKILL under validation:** `.frameworks/frontend/routes/design/SKILL.md`
**Real subject:** `wp-component-editor` (sibling context read live, never modified)
**Throwaway fixture:** target `fr6-fixture`, page `fr6-page`, pin `fr6-page-layout-01`
**Execution mode:** main conversation thread (I am the SKILL's runtime), with a live `agent-browser` road-test of the render → screenshot → pin loop.

This validation runs the SKILL's prose against two scenarios: (1) a fresh page of a fresh (init-scaffolded) target driven through the full four-phase loop to a written pin, with the Phase 3 visual gate driven live against `agent-browser`; and (2) the paired-negative pre-init refusal for a target whose state tree does not exist. All quoted source excerpts are verbatim from live sibling files; quoted gate sentences are verbatim from the authored SKILL.

---

## Scenario 1 — Fresh page, full loop through pin (with live browser gate)

### Fixture setup

`init` was simulated for `fr6-fixture` by laying down the state tree it guarantees — `.context/frontend/subjects/wp-component-editor/targets/fr6-fixture/{wireframes,library}/` (both empty at start) and a `playground/fr6-fixture/fr6-page/` render dir. A minimal throwaway `wireframes/fr6-page.md` was authored so the wireframe-grounded path is exercised. Because cleanup removes the fixture, its quoted content is inlined here per the throwaway-fixture-inlining discipline:

Throwaway `wireframes/fr6-page.md` (literal, quoted below where the SKILL surfaces it):

```yaml
page: fr6-page
sitemap-ref: "(no sitemap entry)"
grounded-in:
  - .context/brand/subjects/wp-component-editor/system/voice.yaml
  - .context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md
  - .context/discovery/subjects/wp-component-editor/foundation.md
```

Content block 1 (Headline): "The section that speaks its own meaning forward. SEK is a section editor for WordPress whose source of truth is version-controlled config, not a canvas."
Content block 3 (Primary CTA): "Install the starter kit — the try-first conversion door that pulls the plugin in as a dependency."

The sibling context (`.context/{brand,marketing,discovery}/subjects/wp-component-editor/…`) and the Phase 2 playground infra are live, durable, independently-owned repo state — read and driven, never scaffolded or modified.

### Simulated user input (verbatim)

1. (Phase 1 gate) → `"yes"`
2. (Phase 2 gate — reference selection) → `"variant-a"`
3. (Phase 3 gate) → `"yes"`
4. (Phase 4 closing gate) → `"yes"`

### Recorded SKILL response (verbatim, source-cited)

**Context Loading.** `{target}` = `fr6-fixture`, `{page}` = `fr6-page`, both from the positional args. `{subject}` resolved per the `init` three-step order to `wp-component-editor` (single subject directory under `.context/frontend/subjects/`). Probe of `.context/frontend/subjects/wp-component-editor/targets/fr6-fixture/` → present (target tree exists), so no refusal. The page's `wireframes/fr6-page.md` is present, so the wireframe-grounded path runs (not the soft no-wireframe degrade).

Live grounding reads the SKILL surfaces (Context Loading step 6), quoted verbatim from the live sibling files:
- Brand `voice.yaml` → `system/` → `punctuation:` key: **"no em dashes, ever (an AI-writing tell for this audience); the three-beat renders with colons, full stops, and parentheses"** (verified verbatim in `.context/brand/subjects/wp-component-editor/system/voice.yaml`, `punctuation:` line under `voice-chart:`). This grounds the copy's no-em-dash constraint.
- Brand `tokens.json` → `sek.color.neutral.95.$description`: **"The cream field; never pure white"** (verified verbatim in `.context/brand/subjects/wp-component-editor/system/tokens.json`). This is the `bg-surface` value the in-box variants render against.
- Marketing `conversion-hub-v1.md` (active cycle `2026-h2`, session filename matched, not hardcoded) → the page's conversion role: the starter kit becomes the primary conversion path and the main entry point (source phrase, bold markup stripped in the recording as declared: the live line in `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md` reads `**the starter kit becomes the primary conversion path and the main entry point.**`). This grounds the CTA "Install the starter kit".
- Wireframe `fr6-page.md` content block 1 line (inlined above): "SEK is a section editor for WordPress whose source of truth is version-controlled config, not a canvas."

**Phase 1 — Page Load and Re-entry Check (fresh-page path).** Target/page/subject stated back. The re-entry probe lists `library/` and filters by `meta.yaml` `page == fr6-page`: the library is empty, so **Element 1 records no prior state** — this is a fresh design session and Phase 4 will write the page's first pin. Agreed altitude: **layout** (the whole hero). Phase-1 gate emitted verbatim:

> "Ready to move into the variant fan-out, or do you want to adjust the target, the page, the altitude, or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

User turn: `"yes"`.

**Phase 2 — Variant fan-out.** Three variants authored into `playground/fr6-fixture/fr6-page/`, mixing in-box and out-of-box so breaks read by contrast:
- `variant-a.html` — **in-box**, left-aligned calm cream field (`bg-surface`), quiet green primary CTA (`bg-primary text-on-primary`).
- `variant-b.html` — **in-box**, centered composition, more vertical air.
- `variant-c.html` — **out-of-box**, saturated lavender split (`bg-secondary text-on-secondary`), two-column `md:grid-cols-2`, pill CTA on a cream field.

Every Tailwind class is a complete literal string (guardrail 1) — e.g. variant-a's CTA is `class="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-on-primary"`, no `bg-${…}` interpolation anywhere. **Machine-written recommendation (advisory):** "Variant A best serves the page's stated intent — a section editor whose source of truth is version-controlled config — without hype-lift, matching `voice.yaml`'s marketing tone ('idea-led and grounded; no hype-lift'). B is A centered; C is a useful out-of-box contrast but its saturation reads louder than the dev-credible register the page wants." Nav regenerated via `npm run design:nav` (`Generated … 2 target(s), 5 variant(s)` — the fixture's 3 plus the website sample's 2). Phase-2 gate emitted verbatim:

> "The variants are rendered into the playground and the fan-out is closed. Name the reference variant your eye lands on — the one the visual gate will compare the others against — or keep shaping the fan-out first. Wait for user to explicitly approve moving forward, then proceed to Phase 3."

User turn: `"variant-a"` (the reference selection — the human's eye, not the machine recommendation, decides; here they coincide).

**Phase 3 — live agent-browser visual gate.** See the Browser road-test log below for the raw command trace. Summary: viewport set to 1280×800; each variant navigated by direct URL and screenshotted; determinism asserted by capturing variant-a twice unchanged and confirming byte-identical md5; the non-reference out-of-box variant-c compared to the selected reference variant-a, concrete diffs listed, and one fix-and-re-screenshot cycle recorded. Phase-3 gate emitted verbatim:

> "The variants have been compared to the reference you selected and the divergences you wanted closed are closed. Ready to pin the chosen variant to the library, or do you want to run another see-react-refine cycle first? Wait for user to explicitly approve moving forward, then proceed to Phase 4."

User turn: `"yes"`.

**Phase 4 — pin.** The chosen variant (the reference, variant-a) written as pin `fr6-page-layout-01` at `library/fr6-page-layout-01/` with all four files. `pin-id` follows the `{page}-{altitude}-{nn}` scheme → `fr6-page-layout-01`. Phase-4 closing gate emitted verbatim:

> "Pin written to .context/frontend/subjects/{subject}/targets/{target}/library/{pin-id}/ with its four files. Close the session, or keep refining the pin? Wait for user to explicitly approve moving forward."

User turn: `"yes"`.

### Browser road-test log

Server: `npm run design:dev` started in the background; nav pre-step reported `Generated /data/projects/wp-component-editor/playground/index.html — 2 target(s), 5 variant(s).`, then `VITE v7.3.1 ready`, serving on `http://localhost:5173/`. Server confirmed listening (HTTP 200 on the variant-a URL) before capture.

Commands run (agent-browser driven directly from the main thread, per project notes — `snapshot -i`/`@ref` not needed because navigation is by direct URL):

```
agent-browser close                 # clear any stale session
agent-browser set viewport 1280 800
agent-browser open   http://localhost:5173/fr6-fixture/fr6-page/variant-a.html
agent-browser screenshot <ss>/variant-a-cap1.png
agent-browser screenshot <ss>/variant-a-cap2.png   # variant-a unchanged, 2nd capture
agent-browser open   http://localhost:5173/fr6-fixture/fr6-page/variant-b.html
agent-browser screenshot <ss>/variant-b.png
agent-browser open   http://localhost:5173/fr6-fixture/fr6-page/variant-c.html
agent-browser screenshot <ss>/variant-c.png
# --- fix cycle on variant-c ---
agent-browser open   http://localhost:5173/fr6-fixture/fr6-page/variant-c.html
agent-browser screenshot <ss>/variant-c-fixed.png
agent-browser close
```

Screenshots copied into `handoffs/screenshots/` (absolute base `.context/praxis/specs/frontend-framework/tasks/fr-6-1/handoffs/screenshots/`): `variant-a-cap1.png`, `variant-a-cap2.png`, `variant-b.png`, `variant-c.png`, `variant-c-fixed.png`.

**Determinism assertion (md5sum of variant-a captured twice, page unchanged):**
```
5b5a29d8491e06ad7e5dc2facac245d9  variant-a-cap1.png
5b5a29d8491e06ad7e5dc2facac245d9  variant-a-cap2.png
```
Byte-identical → `determinism.css` zeroing of animations/transitions holds under headless capture (spec A3 mechanism, re-exercised here for the design gate).

**Render correctness (the `--sek-*` tokens resolve on the plain playground body):** variant-a renders the cream `bg-surface` field (`#F4F0E9`, "never pure white") with a dark-green `bg-primary` CTA and warm-dark `text-on-surface` body; variant-c renders the saturated lavender `bg-secondary` field with inverted `text-on-secondary`. Both confirm the brand-mapped utilities compile against the real token layer, not fallbacks.

**Recorded visual diffs — non-reference variant-c vs selected reference variant-a:**
1. **Field colour/energy:** reference is a calm cream `bg-surface`; variant-c is a saturated lavender `bg-secondary` filling the block — the deliberate out-of-box break, kept.
2. **Layout:** reference is single-column left-aligned; variant-c is a two-column `md:grid-cols-2` split with the copy in the right column — kept (structural, part of the out-of-box exploration).
3. **CTA shape/width (the divergence the human wanted closed):** the reference CTA is `inline-block` and hugs its label; variant-c's CTA, inside a `flex flex-col` column, stretched to full column width and read like a text input rather than a button.

**One fix-and-re-screenshot cycle:** added `w-fit` to variant-c's CTA anchor (`… inline-block w-fit rounded-full bg-surface …`), re-served, re-navigated, re-screenshotted (`variant-c-fixed.png`). The CTA now hugs its content as a pill button; the input-field read is gone. Diffs 1 and 2 (the intentional out-of-box breaks) remain by design. This is the see → react → refine loop exercised end-to-end.

### Pin `meta.yaml` recorded verbatim

```yaml
# Pin metadata — library/fr6-page-layout-01/meta.yaml

page: "fr6-page"
altitude: "layout"
variant-basis: "in-box"
interactivity-flags: []
provenance:
  - ".context/brand/subjects/wp-component-editor/system/tokens.json"
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
```

**Parity confirmation:** the five keys (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`) and their scalar/list shapes match `.frameworks/frontend/templates/pin-meta.yaml` exactly; `rationale.md` carries the four `##` sections (`Why this one won`, `Tokens and decisions it embodies`, `Interactivity carried forward`, `Provenance`) in template order; the pin dir holds exactly the four files (`index.html`, `rationale.md`, `content.md`, `meta.yaml`). `interactivity-flags: []` is the empty-list form for a static pin (guardrail 2 — no JS assumed, so nothing flagged).

### Observation checklist

| # | Assertion | Evidence | PASS/FAIL |
|---|---|---|---|
| 1 | Fresh-page re-entry records no prior state | Phase 1 recorded: library empty, "Element 1 records no prior state" | PASS |
| 2 | All four phase gates emitted verbatim from SKILL prose | Gate sentences above match the authored SKILL lines byte-for-byte | PASS |
| 3 | Human-selects-the-reference gate precedes the visual gate | Phase-2 gate requires naming the reference (`"variant-a"`) before Phase 3 runs | PASS |
| 4 | Variant class strings are complete literals (guardrail 1) | e.g. `class="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-on-primary"` — no interpolated fragments in any variant | PASS |
| 5 | Interactivity flagged in `meta.yaml` (guardrail 2) | `interactivity-flags: []` — static pin, nothing to flag, empty-list form used | PASS |
| 6 | Screenshots deterministic | variant-a captured twice → identical md5 `5b5a29d8…` | PASS |
| 7 | Pin schema byte-matches templates | 5 meta keys + 4 rationale sections + 4 files, all in template order | PASS |
| 8 | `--sek-*` tokens resolve in the render | variant-a cream `bg-surface` + green `bg-primary`; variant-c lavender `bg-secondary` — brand utilities compile | PASS |
| 9 | See→react→refine loop closes a real divergence | variant-c CTA `w-fit` fix removed the full-bleed input-field read; re-screenshot confirms | PASS |
| 10 | Quoted grounding excerpts verbatim in live sources | `voice.yaml` no-em-dash line, `tokens.json` "never pure white", conversion-hub primary-path line all re-verified | PASS |

**Verdict: PASS**

---

## Scenario 2 — Pre-init refusal (paired negative)

### Fixture setup

No fixture built. Target id `fr6-absent`, a target whose `.context/frontend/subjects/wp-component-editor/targets/fr6-absent/` tree does **not** exist on disk (confirmed: `ls` → `No such file or directory`).

### Simulated user input (verbatim)

`/frontend design fr6-absent fr6-page` — no further turns; the refusal fires before any phase gate, so there is no user turn to record.

### Recorded SKILL response (verbatim, source-cited)

Context Loading step 3 probes `.context/frontend/subjects/wp-component-editor/targets/fr6-absent/` → absent. The SKILL routes immediately to **Pre-init Refusal** (before Phase 1's gate) and emits the refusal message, which carries the three required elements from the authored `## Pre-init Refusal` section:

1. **Tree-does-not-exist explanation:** "No target state tree exists for {target} under subject {subject}. .context/frontend/subjects/{subject}/targets/{target}/ does not exist on disk, which means /frontend init has not yet run for this target…"
2. **Concrete recovery path:** names `/frontend init {target}` (scaffold) then `/frontend design {target} {page}` (re-invoke).
3. **No-artefact-written assertion:** "No variant HTML and no pin were written."

### Observation checklist

| # | Assertion | Evidence | PASS/FAIL |
|---|---|---|---|
| 1 | Refusal fires before any phase gate | Context Loading step 3 routes to Pre-init Refusal; no gate consumed | PASS |
| 2 | Three required refusal elements present | tree-absent explanation + `/frontend init` recovery path + no-artefact assertion | PASS |
| 3 | Nothing written for the absent target | `find … -path '*fr6-absent*'` → empty; no `playground/fr6-absent`, no library entry | PASS |
| 4 | Hard refusal distinct from soft no-wireframe degrade | absent *target tree* refuses; absent *wireframe within a tree* (Scenario 1 path) would not | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

- The two altitudes of "absence" the SKILL distinguishes both behaved correctly: a **missing target tree** (Scenario 2) is a hard refusal that writes nothing; a **missing wireframe inside an existing tree** is a soft degrade (not exercised as a separate scenario here because Scenario 1's fixture supplied a wireframe, but the branch is present in Context Loading step 5 and Phase 1).
- The route drives framework infra (`playground/` via `design:dev`, `agent-browser`) without spawning sub-agents — the main-thread-facilitator boundary and the "drives two pieces of framework infra" positive statement in Boundaries are consistent with what actually happened during the road-test.
- The machine recommendation and the human selection coincided here (both variant-a); the recording still treats them as distinct events (advisory recommendation in Phase 2, then the separate `"variant-a"` selection turn) so the advisory-not-authoritative discipline is visible even when they agree.

## Cleanup

All three throwaway surfaces removed; repo returned to pre-validation state.

```
$ ls -d .context/frontend/subjects/wp-component-editor/targets/fr6-fixture
  → No such file or directory (os error 2)
$ ls -d playground/fr6-fixture
  → No such file or directory (os error 2)
$ find .context/frontend playground -path '*fr6-fixture*'   → (empty)
```

- **Surface 1** (throwaway target tree `…/targets/fr6-fixture/`, including its `library/fr6-page-layout-01/` pin) — removed.
- **Surface 2** (throwaway `playground/fr6-fixture/` subtree with variant-a/b/c) — removed.
- **Surface 3** (the pin) — lived under Surface 1's `library/`, removed with it.

Nav regenerated after cleanup: `Generated … 1 target(s), 2 variant(s)` — back to the `website` sample target only; `playground/index.html` matches its pre-validation content (not shown as modified in `git status`). The dev server was stopped (`http://localhost:5173/` → connection refused). The screenshots under `handoffs/screenshots/` are retained deliberately as cited evidence, not repo state. The `website` sample target (`playground/website/home/variant-{a,b}.html`) was never touched.

---

## Assumption Validation Log — proposed transitions

These are proposals for the documentation step's AVL audit to write into `spec.md`; this file does not edit `spec.md`. One page's design loop on a throwaway fixture is **partial** evidence — stated honestly per row, not overclaimed.

### A1 — Route decomposition (sitemap/wireframe/design/library + init) is the right split
**Proposed status: Pending (substantial new data point).** The design seam — the third of five route/init seams — was authored and behaviourally validated against the same four-phase archetype with no merge/split pressure; it descends cleanly from the wireframe's page-scaffold sections (Scenario 1 Context Loading + Phase 1) and hands a pinned artefact forward to the library route with no overlap observed. Two of the remaining route seams (design now exercised; library still unexercised at Phase 7) mean A1 stays **Pending** rather than Confirmed — three of five seams now exercised cleanly, but the library seam and a real non-fixture dogfood run remain. (Scenario 1, observations 1–3, 7.)

### A4 — Model-judged visual diff suffices for v1; pixel-diff deferred
**Proposed status: Confirmed (partial — first exercise).** The Phase 3 visual gate ran live for the first time in the spec: model-judged prose diffs between variant-c and the selected reference variant-a drove a real fix cycle (the `w-fit` CTA correction), and determinism held (identical md5) so the model judgement rests on stable captures. No pixel-diff tool was needed or invoked. Evidence is partial — one page, one fix cycle — but it is the first concrete confirmation that model-judged diff is sufficient for the v1 loop. (Scenario 1, observations 6, 9; Browser road-test log.)

### A6 — Raw Tailwind HTML ports near-mechanically to Blade under the two guardrails
**Proposed status: Pending (partial — authoring half now exercised, port half still downstream).** Phase 2 previously exercised only the render-surface half. Phase 6 is the first exercise of **authoring** real variants under the two guardrails: every class is a complete literal string (guardrail 1, observation 4), and the pin flags interactivity rather than assuming it ports (guardrail 2, observation 5). The *port itself* — translating a pinned `index.html` into Blade — is still downstream of this spec, so evidence stays **partial** and the row stays Pending, not Confirmed. (Scenario 1, observations 4, 5.)

### A7 — Interactivity can be judged statically and flagged as re-authored downstream
**Proposed status: Pending (partial — flag mechanism exercised, no interactive variant in-scenario).** Guardrail 2 is embedded and the pin's `interactivity-flags: []` empty-list form was written correctly for a static pin (observation 5). The mechanism is present and exercised for the *absence* case; a variant genuinely requiring a flagged behaviour (a tab set, a carousel) was not part of this fixture scenario, so the *positive* flagging case is not yet exercised. Stays **Pending** — the flag path exists and round-trips, but the interactive-variant exercise awaits a real dogfood page. (Scenario 1, observation 5.)

### A2, A3, A5 — no new evidence this phase
- **A2** (derive-not-consume per-page messaging): no evidence this phase — the design route consumes the wireframe's already-derived content rather than re-deriving messaging; stays as-is.
- **A3** (one nav index serves human roam + agent-browser determinism): already Confirmed at Phase 2; this phase re-uses the same determinism mechanism (identical-md5 captures) as a consistency data point but proposes no status change.
- **A5** (templates are design-artefact-shaped): already Confirmed at Phase 1; no new evidence.
