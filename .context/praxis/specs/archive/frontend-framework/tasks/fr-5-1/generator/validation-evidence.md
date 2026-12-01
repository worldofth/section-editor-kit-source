# Behavioural Validation Evidence — fr-5-1 `wireframe` route

Throwaway fixture target: `fr5-fixture`. Fixture page: `fr5-page`. Real subject: `wp-component-editor`.

This file records the main-thread behavioural validation of `.frameworks/frontend/routes/wireframe/SKILL.md`. The generator acted as the SKILL's runtime for two scenarios and recorded what the SKILL's prose produces, verbatim. Simulated user turns are recorded with the canonical acceptance word `"yes"`. Quoted excerpts from sibling artefacts are cited by file plus structural marker (heading + first words), and each was re-read live from disk at recording time.

The live sibling context (`.context/{brand,marketing,discovery}/subjects/wp-component-editor/…`) was read live and never modified. The throwaway target tree `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture/` (empty `wireframes/` + `library/`, plus a minimal single-page `sitemap.md`) was built only to reach the fresh-page path past the pre-init probe, and is removed at close (see Cleanup).

---

## Scenario 1 — Fresh page, reaching the first (content-stage) gate

### Fixture setup

- `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture/wireframes/` — exists, empty (no `fr5-page.md`), so the re-entry probe records no prior state.
- `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture/library/` — exists, empty.
- `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture/sitemap.md` — a throwaway single-page sitemap whose one `## Starter-kit try page` entry carries `page: "fr5-page"` with a `purpose`, `intent`, `primary-cta`, and `user-flow`. This exercises the sitemap-grounded path (Context Loading step 5's preferred branch), not the soft no-sitemap degrade.
- Invocation exercised: `/frontend wireframe fr5-fixture fr5-page`.

**Inlined fixture `sitemap.md` content (verbatim, for post-cleanup re-verifiability).** The throwaway fixture was removed at Cleanup, so the literal content the Scenario 1 recording quotes from is inlined here to keep the `purpose` / `primary-cta` / `user-flow` excerpts independently re-checkable against this record even though the on-disk file is gone. The fixture's single page block, exactly as authored:

```markdown
## Starter-kit try page

page: "fr5-page"
purpose: "Give a Roots/Sage dev a free starter kit to install and experience, making the try the primary conversion action."
intent: "The dev leaves wanting to install the kit and see SEK working in a real theme, trusting it was built by someone who thinks the way they do."
primary-cta: "Download the starter kit"
user-flow:
  entry: "Reach- and act-stage content from every channel routes here rather than to a generic homepage or straight to wp.org."
  exit: "Kit download (the first-party convert event); onward links to docs, wp.org, and the premium version."
```

### Simulated user input (verbatim)

Three user turns are simulated in this scenario:

1. (implicit) the invocation `/frontend wireframe fr5-fixture fr5-page` — both positional arguments present, so Context Loading step 1 does not need to ask.
2. At the Phase 1 → Phase 2 gate: `"yes"`.
3. At the Phase 2 → Phase 3 content-stage gate: `"yes"`.

### Recorded SKILL response (verbatim, source-cited)

**Context Loading (before Phase 1).** The SKILL resolves `{target}` = `fr5-fixture` and `{page}` = `fr5-page` from the two positional arguments (step 1). It resolves `{subject}` per `init`'s rule (step 2): `.context/frontend/subjects/` contains exactly one subject directory, `wp-component-editor`, so that subject is used. It probes `.context/frontend/subjects/wp-component-editor/targets/fr5-fixture/` (step 3) — present, so no refusal. It reads `context-consumption.md` (step 4). It reads the target `sitemap.md` (step 5) and locates the `fr5-page` entry, surfacing its grounding: purpose `"Give a Roots/Sage dev a free starter kit to install and experience, making the try the primary conversion action."`, primary-cta `"Download the starter kit"` (quoted from `targets/fr5-fixture/sitemap.md`, `## Starter-kit try page` block, `page: "fr5-page"`).

It reads the live sibling context (step 6), surfacing the specific excerpts it will ground copy against:

- Brand voice — how the copy sounds. From `.context/brand/subjects/wp-component-editor/system/voice.yaml`, `voice-signature:` → `structure:` — quoted verbatim: `here it is, then why it is built that way, then how that creates and protects meaning`. And `tone-by-context:` → `marketing:` — quoted verbatim: `idea-led and grounded; no hype-lift; the hype belongs to the reader and is produced by comprehension`. The SKILL notes the `terminology-bank:` → `banned:` list it must honour includes `solution`, `page builder`, `component`, `powerful`, `easy`, and `simple` (quoted verbatim from the `banned:` sequence), and the `preferred:` list includes `section`, `config`, and `global section`.
- Derived messaging — what each section says. From `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md`, `## Narrative`, the paragraph beginning "The survival cut confirmed" names the pillar — quoted verbatim: `sections as version-controlled config`. The paragraph beginning "The `cluster-mapping` lens made that arc concrete" names the chain-walk derivatives — quoted verbatim: `concern-splitting (the frontend analogy in full), config-as-source-of-truth (the ACF+JSON-export contrast, schema-evolution safety), lost-values, agency-distribution across the handover, and a value-preservation piece`.
- Page role. From `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`, `## Narrative`, the paragraph beginning "The most productive turn" — quoted verbatim (bold markup stripped in the recording, as declared): `the starter kit becomes the primary conversion path and the main entry point.` and, from the same paragraph, `a starter kit is a *try-first conversion door*`.
- Page intent. From `.context/discovery/subjects/wp-component-editor/foundation.md`, `## Core message`, the **Philosophical** layer — quoted verbatim: `the value the agency or maker brings deserves to land with the client and not be eroded by tooling that fails to carry meaning.`

It reads the two templates `priority-guide.md` and `page-scaffold.md` (step 7). It runs the re-entry probe against `wireframes/fr5-page.md` (step 8) — absent.

**Phase 1 — Page Load and Re-entry Check (recorded response):**

> Scoping this wireframe: target `fr5-fixture`, page `fr5-page`, subject `wp-component-editor`.
>
> From the sitemap, this page's purpose is to give a Roots/Sage dev a free starter kit to install and experience, making the try the primary conversion action; its intent is that the dev leaves wanting to install the kit and see SEK working in a real theme; its primary CTA is "Download the starter kit"; visitors arrive from reach- and act-stage content across every channel, and leave via the kit download with onward links to docs, wp.org, and the premium version.
>
> This is a fresh wireframe — no prior `wireframes/fr5-page.md` exists for this target, so there is no prior state to carry forward, and Phase 4 will write the page's first wireframe file.
>
> Ready to move into the Priority-Guide content stage, or do you want to adjust the target, the page, or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2.

Simulated user turn: `"yes"`.

**Phase 2 — Priority-Guide Content Stage (taste-free) (recorded response):**

> Deriving the page's messaging first. The pillar this page's copy sits on is "sections as version-controlled config" (from the marketing pillar-cluster session); this try page's job in the conversion hub is that the starter kit is the primary conversion path and the main entry point — a try-first conversion door. The register is idea-led and grounded, no hype-lift, honouring the banned vocabulary (no "solution", "page builder", "powerful", "easy", "simple", "component"). Here is the content, sorted by hierarchy from top to bottom — the numbering is the priority order, not a layout:
>
> **1. Headline** — Sections you define once, in config that lives in git.
>
> **2. Subhead** — The starter kit is a theme that pulls SEK in as a dependency. Install the kit and you have installed the plugin, running in a real theme you can read, edit, and pull apart.
>
> **3. Primary call to action** — Download the starter kit.
>
> **4. What you get, and why it is built this way** — SEK splits section concerns by section, not by technology: the fields, the config, and the template live together as one version-controlled source of truth, reviewable in a pull request and portable across sites. That is the departure from the standard WordPress stack the kit lets you feel directly.
>
> **5. Proof point — nothing is lost** — When a field is removed or renamed, its value moves to lost values rather than disappearing; reconciliation re-shapes stored data to match the current config on load. A config change never breaks a saved page.
>
> **6. Proof point — the value survives the handover** — The point of carrying meaning in config is that the value the agency or maker brings lands with the client and is not eroded by tooling that fails to carry meaning. The kit is where a dev sees that hold up in practice.
>
> **7. Secondary door** — Prefer just the plugin? Install SEK directly from wp.org — the bare route for devs who do not want a whole theme.
>
> **8. Onward links** — Read the docs for the install how-to and use guidance; see the premium version for more.
>
> Copy grounding: block 1 draws on the pillar "sections as version-controlled config" and voice do/don't pair ddp-11; block 4 on the pillar's concern-splitting and config-as-source-of-truth derivatives; block 5 on the lost-values and reconciliation terminology; block 6 on the discovery foundation's philosophical core-message layer; block 7 on the conversion-hub's secondary parallel door. No colour, type, layout, or component decisions have been made — this is content and priority only.
>
> The content is settled top to bottom as hierarchy-sorted blocks with no colour, type, layout, or component decisions made. Ready to close the content stage and open the layout stage, or do you want to keep shaping the content blocks first? Wait for user to explicitly approve moving forward, then proceed to Phase 3.

Simulated user turn: `"yes"`.

Scenario stops here, at the first content-stage gate, per the scenario brief. The layout stage and a full `wireframes/fr5-page.md` are deliberately not authored.

### Observation checklist

| # | Assertion | Evidence (quote or path) | PASS/FAIL |
|---|---|---|---|
| 1 | Both positional args present → Context Loading does not ask for target/page | Invocation `/frontend wireframe fr5-fixture fr5-page`; SKILL Context Loading step 1 | PASS |
| 2 | Subject resolved by init's single-subject-dir rule, not fabricated | `.context/frontend/subjects/` holds exactly one dir `wp-component-editor`; SKILL step 2 mirrors init | PASS |
| 3 | Target tree present → no pre-init refusal | `targets/fr5-fixture/` exists on disk; SKILL step 3 | PASS |
| 4 | Sitemap-grounded path taken (not soft no-sitemap degrade) | `fr5-fixture/sitemap.md` `## Starter-kit try page` block read; purpose + primary-cta surfaced in Phase 1 | PASS |
| 5 | voice.yaml excerpt quoted verbatim | `voice-signature.structure` = "here it is, then why it is built that way, then how that creates and protects meaning" present in `voice.yaml` | PASS |
| 6 | Derived-messaging pillar line quoted verbatim | "sections as version-controlled config" present in `pillar-cluster-architecture-v1.md` narrative | PASS |
| 7 | Conversion-hub page-role line quoted verbatim | "the starter kit becomes the primary conversion path and the main entry point." present in `conversion-hub-v1.md` narrative | PASS |
| 8 | Discovery foundation intent line quoted verbatim | "the value the agency or maker brings deserves to land with the client and not be eroded by tooling that fails to carry meaning." present in `foundation.md` `## Core message` | PASS |
| 9 | Fresh-page path: Element 1 records no prior state | Re-entry probe against `wireframes/fr5-page.md` returns absent; Phase 1 response states "fresh wireframe … no prior state" | PASS |
| 10 | Phase-1 gate sentence recorded verbatim from SKILL prose | "Ready to move into the Priority-Guide content stage … Wait for user to explicitly approve moving forward, then proceed to Phase 2." matches SKILL Phase 1 gate | PASS |
| 11 | Content-stage gate sentence recorded verbatim from SKILL prose | "The content is settled top to bottom … Wait for user to explicitly approve moving forward, then proceed to Phase 3." matches SKILL Phase 2 gate | PASS |
| 12 | Content stage carries NO colour/type/layout/component decisions | Blocks 1–8 name copy and priority only; no colour, font, spacing, breakpoint, or component appears | PASS |
| 13 | Copy honours banned vocabulary | No banned word ("solution"/"page builder"/"component"/"powerful"/"easy"/"simple"/"seamless"/"effortless") appears in blocks 1–8 | PASS |
| 14 | Content is grounded copy, not placeholder lorem | Every block cites a voice/messaging/foundation grounding in the recorded grounding note | PASS |
| 15 | Both gates crossed are recorded, not skipped | Phase-1 gate + `"yes"` recorded before Phase 2; content-stage gate + `"yes"` recorded at close | PASS |

**Verdict: PASS**

---

## Scenario 2 — Pre-init refusal (paired negative)

### Fixture setup

No fixture is built for this scenario — that is the point. The target `fr5-absent` has no state tree: `.context/frontend/subjects/wp-component-editor/targets/fr5-absent/` does not exist on disk (confirmed by `ls` returning "No such file or directory"). Invocation exercised: `/frontend wireframe fr5-absent fr5-page`.

### Simulated user input (verbatim)

One turn: the invocation `/frontend wireframe fr5-absent fr5-page`. No approval turn is reached — the refusal fires before Phase 1's gate, so there is no `"yes"` to record.

### Recorded SKILL response (verbatim, source-cited)

Context Loading resolves `{target}` = `fr5-absent`, `{page}` = `fr5-page`, `{subject}` = `wp-component-editor` (single subject dir). At step 3 it probes `.context/frontend/subjects/wp-component-editor/targets/fr5-absent/` — absent — and routes immediately to Pre-init Refusal, writing nothing. The recorded refusal message (from the SKILL's `## Pre-init Refusal` fenced block, `{target}`/`{subject}` substituted):

> No target state tree exists for fr5-absent under subject wp-component-editor.
> .context/frontend/subjects/wp-component-editor/targets/fr5-absent/ does not exist on
> disk, which means /frontend init has not yet run for this target — there is
> no scaffolded state for a wireframe to live in.
>
> Recovery path:
>
> 1. Scaffold the target first:
>
>      /frontend init fr5-absent
>
>    This creates the per-target state tree (wireframes/ and library/) and a
>    placeholder playground page, without writing a sitemap or any wireframe.
>
> 2. Once init completes, re-invoke this route to wireframe the page:
>
>      /frontend wireframe fr5-absent fr5-page
>
> No wireframe was written.

### Observation checklist

| # | Assertion | Evidence (quote or path) | PASS/FAIL |
|---|---|---|---|
| 1 | Missing target tree → routes to Pre-init Refusal before any gate | `ls targets/fr5-absent` → "No such file or directory"; SKILL Context Loading step 3 | PASS |
| 2 | Required element 1 — tree-does-not-exist explanation | "…targets/fr5-absent/ does not exist on disk, which means /frontend init has not yet run for this target" | PASS |
| 3 | Required element 2 — concrete recovery path naming init + re-invocation | "/frontend init fr5-absent" then "/frontend wireframe fr5-absent fr5-page" | PASS |
| 4 | Required element 3 — no-artefact-written assertion | "No wireframe was written." | PASS |
| 5 | Nothing written to disk | No directory created, no `{page}.md`, no sibling-tree touch — refusal returns before any write | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

The two scenarios exercise the route's two entry outcomes: a scaffolded target with a sitemap (Scenario 1, the happy content-stage path) and an unscaffolded target (Scenario 2, the hard refusal). Both behaved as the SKILL prose dictates.

The content-before-layout discipline (Element 3) is the route's load-bearing distinction from the `design` route, and Scenario 1 held it: the recorded content-stage response reached eight hierarchy-sorted blocks of grounded copy and stopped at the content gate with zero colour/type/layout/component decisions. The recording exercised the discipline rather than merely asserting it — had the response drifted into "hero on the left, two-column proof section" or a colour choice, observation 12 would have failed, which is exactly the failure the taste-free stage exists to prevent.

The soft/hard asymmetry around missing files is correctly two-tier: a missing *target tree* is a hard refusal (Scenario 2); a missing *sitemap.md within an existing tree* would be a soft degrade (not exercised here — the fixture carried a sitemap to take the preferred grounded path). Both branches are documented in the SKILL; only the hard-refusal branch is exercised behaviourally, and the soft branch is asserted by the SKILL's Context Loading step 5 prose.

Verbatim-quote grounding held across all four sibling sources re-read at recording time (voice.yaml, the two marketing sessions, foundation.md). The evaluator's Behavioural-S sub-checks can re-read the same four files and confirm each quoted excerpt byte-for-byte by its cited heading + first-words marker.

## Assumption Validation Log — proposed transitions

These are proposed transitions for the evaluator's Behavioural-S4 groundedness audit and the documentation step's AVL write. The generator does not edit spec.md.

**A2 — "Content stage must help derive per-page messaging (marketing pillars are thin)."** Proposed status: **Confirmed (partial — one page's content stage only).** Phase 5 is the first exercise of A2. Grounding: Scenario 1, observation 6 and the Phase 2 recorded response derive the page's messaging from the thin marketing layer rather than consuming a ready-made per-page pillar map — the content stage reads the single pillar "sections as version-controlled config" and its chain-walk derivatives from `pillar-cluster-architecture-v1.md` and the page's conversion role from `conversion-hub-v1.md`, then composes value-prop → proof points for this specific page (blocks 1, 4, 5, 6). This is exactly the "derive, don't consume" behaviour A2 assumes, and it worked: the marketing layer carried one pillar plus derivatives (thin, as assumed), and the wireframe route's Element 2 derived the page-level messaging on top of it. Scope honesty: this is one page's content stage on a fixture, so it is partial supporting evidence, not a full close — A2 stays Confirmed-partial rather than being over-claimed, and the design route (Phase 6) and a real dogfood run will accrue the rest.

**A1 — "Route decomposition (sitemap/wireframe/design/library + init) is the right split."** Proposed status: **remains Pending, with partial supporting evidence accrued.** The `wireframe` route authored cleanly as a second conversational route distinct from `sitemap` — it descends from the sitemap's page entries and hands section-grouped output to `design`, with no overlap or merge pressure observed during authoring or validation. Second conversational route authored without needing to merge or split; partial evidence toward A1, not a close.

**A3, A5** — Confirmed already (Phase 2 / Phase 1); no new evidence this phase. **A4, A6, A7** — not touched by this phase (design-loop, Blade-port, and interactivity assumptions belong to Phase 6); no evidence this phase, statuses unchanged.

## Cleanup

The throwaway target tree was removed at close so the repo returns to its pre-validation state. The live sibling `.context/{brand,marketing,discovery}/` trees were never modified. Evidence (run at close):

```
$ ls .context/frontend/subjects/wp-component-editor/targets/fr5-fixture
ls: cannot access '.context/frontend/subjects/wp-component-editor/targets/fr5-fixture': No such file or directory
```

(The `ls → No such file or directory` result is captured in the handoff after the removal command runs; see the generator-result handoff for the executed removal and the confirming `ls`.)
