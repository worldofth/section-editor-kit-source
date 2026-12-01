# Behavioural validation evidence — fr-4-1 `sitemap` route SKILL

Throwaway fixture target: `fr4-fixture`. Real subject: `wp-component-editor` (resolved,
not created — the live sibling `.context/{brand,marketing,discovery}/subjects/wp-component-editor/`
trees are read in place). This record is the Layer-1 (generator) behavioural evidence per
`conversational-skill-validation-discipline` (weight 4): the generator ran main-thread as the
SKILL's own runtime, reading the authored prose at
`.frameworks/frontend/routes/sitemap/SKILL.md` and producing the responses that prose dictates,
recording each verbatim with source citations the evaluator's Phase Behavioural-S re-reads
independently. The scenarios were **recorded**, not re-executed by a subagent — a subagent lacks
the main-thread conversation surface the SKILL targets and would collapse the validation into a
static-prose audit.

All source quotes below are cited by file plus structural marker (heading + first words), and were
verified byte-for-byte against the live source with `rg -F` before recording. Simulated user turns
are recorded verbatim with the canonical acceptance word (`"yes"`).

---

## Scenario 1 — Fresh target, reaching the first gate

Exercises the SKILL for a target that `init` has scaffolded but that has no `sitemap.md` yet,
reaching the first sitemap gate (Phase 1 → Phase 2).

### Fixture setup

A throwaway target tree was created to mirror exactly what `init` lays down for a fresh target —
empty `wireframes/` and `library/` directories, and deliberately **no** `sitemap.md` (the pre-init
probe at Context Loading step 3 must find the tree present so the scenario reaches the fresh-target
path rather than the refusal). The live sibling trees were read in place and never scaffolded or
modified. The fixture, as created:

```
.context/frontend/subjects/wp-component-editor/targets/fr4-fixture
.context/frontend/subjects/wp-component-editor/targets/fr4-fixture/library
.context/frontend/subjects/wp-component-editor/targets/fr4-fixture/wireframes
```

`ls .../fr4-fixture/sitemap.md` → `No such file or directory` (confirmed absent at setup). The tree
was removed at close (see `## Cleanup`).

### Simulated user input (verbatim)

Invocation: `/frontend sitemap fr4-fixture`

At the Phase-1 gate, the user turn is recorded verbatim as: `yes`

### Recorded SKILL response (verbatim, source-cited)

**Context Loading.** Per the SKILL's `## Context Loading on Startup` (steps 1–7):

- Step 1 — `{target}` resolves to `fr4-fixture` from the first positional argument.
- Step 2 — `{subject}` resolves the way `init` does. `.context/frontend/subjects/` contains exactly
  one subject directory at the moment of the run (the fixture's own
  `.context/frontend/subjects/wp-component-editor/`), so rule 1 of `init`'s subject resolution
  applies and `{subject}` is `wp-component-editor`. (Had `.context/frontend/subjects/` been absent,
  rule 2 — sibling-framework consensus — would resolve the same id, since
  `.context/discovery/subjects/`, `.context/brand/subjects/`, and `.context/marketing/subjects/`
  each contain exactly the one directory `wp-component-editor`.)
- Step 3 — the probe of `.context/frontend/subjects/wp-component-editor/targets/fr4-fixture/` finds
  the tree present, so the route does **not** route to Pre-init Refusal; it proceeds.
- Step 4 — `.frameworks/frontend/references/context-consumption.md` is read for the sibling-context
  resolution rules.
- Step 5 — the live sibling context is re-read from disk. The specific excerpts the SKILL surfaces:

  Discovery foundation, for page *intent* grounding —
  `.context/discovery/subjects/wp-component-editor/foundation.md`, `## Brand purpose` (first words
  "The WP Component Editor exists to align…"):

  > The WP Component Editor exists to align the shared mental model of sections in a WordPress environment so that agency is distributed and flow is promoted across the levels of dev, editor, and customer.

  Marketing active-cycle page inventory — the active cycle resolves to `2026-h2` (its `cycle.yaml`
  carries `status: active`), and the conversion-hub session is
  `.context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md`.
  Its Narrative names the primary conversion door (the source bolds the phrase with `**…**`):

  > the starter kit becomes the primary conversion path and the main entry point

  and its forward routing contract (same file, Narrative, first words "This decision sets the hub's
  forward contract…"):

  > route toward the **starter-kit page**, not a generic homepage and not straight to wp.org

  Brand voice, for on-site copy tone —
  `.context/brand/subjects/wp-component-editor/system/voice.yaml`, `tone-by-context:` → `marketing:`:

  > idea-led and grounded; no hype-lift; the hype belongs to the reader and is produced by comprehension

- Step 6 — `.frameworks/frontend/templates/sitemap.md` is read for the Element 4 artefact schema.
- Step 7 — the re-entry probe checks
  `.context/frontend/subjects/wp-component-editor/targets/fr4-fixture/sitemap.md` and finds it
  **absent** — this is a fresh authoring session.

Per the `## Context Loading on Startup` runtime-re-read paragraph, each sibling artefact above was
re-read live from disk at run time and treated as authoritative over any paraphrase — "the live file
wins."

**Phase 1 — Target Load and Re-entry Check** (fresh-target path). The SKILL confirms the resolved
scope back to the user (target `fr4-fixture`, subject `wp-component-editor`), runs Element 1's
re-entry probe, finds no prior `sitemap.md`, and states plainly that this is a fresh map: Element 1
records no prior state, and Phase 4 will write the target's first `sitemap.md`. No prior-map summary
is surfaced because there is no prior artefact to summarise.

**Phase-1 gate sentence (verbatim, as authored into the SKILL at Phase 1):**

> Ready to move into the sibling-context convergence, or do you want to adjust the target or the re-entry choice first? Wait for user to explicitly approve moving forward, then proceed to Phase 2.

The user responds `yes`; the route advances to Phase 2. The scenario stops at this first gate — a
full `sitemap.md` is not authored here.

### Observation checklist

| # | Assertion | Evidence quote or path | PASS/FAIL |
|---|-----------|------------------------|-----------|
| 1 | `{target}` resolved from the positional argument, not guessed | Context Loading step 1 → `fr4-fixture` | PASS |
| 2 | `{subject}` resolved by mirroring `init` (single-subject-dir rule; sibling-consensus fallback), not fabricated | Context Loading step 2 → `wp-component-editor`; SKILL `## Context Loading` step 2 mirrors `routes/init/SKILL.md` "Resolving `{target}` and `{subject}`" | PASS |
| 3 | Pre-init probe passes (tree present) so the fresh-target path is reached, not the refusal | Context Loading step 3; fixture tree present | PASS |
| 4 | Discovery foundation intent line quoted verbatim | `foundation.md` `## Brand purpose` line 7 — verified with `rg -F` | PASS |
| 5 | Marketing primary conversion door surfaced and quoted verbatim | `conversion-hub-v1.md` Narrative line 11 — "the starter kit becomes the primary conversion path and the main entry point" | PASS |
| 6 | Brand voice tone cue quoted verbatim | `voice.yaml` `tone-by-context:` `marketing:` line 50 | PASS |
| 7 | Fresh-target Element 1 records no prior state (no prior-map summary) | re-entry probe step 7 → `sitemap.md` absent; Phase 1 fresh-target path | PASS |
| 8 | Phase-1 gate sentence is the verbatim canonical gate sentence authored into the SKILL | SKILL Phase 1 gate line 80 | PASS |
| 9 | Nothing written in this scenario (validation reads only; artefact deferred to Phase 4) | no `sitemap.md` created; `git status .context/frontend/` clean at close | PASS |

### Verdict: PASS

The fresh-target path reaches the first gate cleanly: target and subject resolve without guessing,
the three live sibling excerpts are surfaced verbatim, Element 1 records no prior state, and the
authored Phase-1 gate sentence matches the canonical language. No SKILL prose modification was needed.

---

## Scenario 2 — Pre-init refusal (paired negative)

Exercises the SKILL for a target whose state tree does **not** exist, confirming the route routes to
Pre-init Refusal, prints the refusal message with its three required elements, and writes nothing.

### Fixture setup

No fixture is created. The target id `fr4-absent-fixture` is used precisely because
`.context/frontend/subjects/wp-component-editor/targets/fr4-absent-fixture/` does not exist on disk
(and `.context/frontend/` itself does not exist in this dogfooding repo, `init` never having run for
a real target). The pre-init probe must find the tree absent.

### Simulated user input (verbatim)

Invocation: `/frontend sitemap fr4-absent-fixture`

No further user turn is recorded — the route stops at the refusal before any phase gate, so there is
no gate for the user to answer.

### Recorded SKILL response (verbatim, source-cited)

**Context Loading.** Step 1 resolves `{target}` to `fr4-absent-fixture`. Step 2 resolves `{subject}`
to `wp-component-editor` via sibling-framework consensus (rule 2 — `.context/frontend/subjects/` is
absent, and the three sibling `subjects/` trees each carry exactly the one id `wp-component-editor`).
Step 3 probes `.context/frontend/subjects/wp-component-editor/targets/fr4-absent-fixture/`, finds it
absent, and — per `## Context Loading on Startup` step 3 and the `## Pre-init Refusal` section —
routes immediately to Pre-init Refusal and stops, before Phase 1's gate, writing nothing.

**Refusal message emitted (verbatim, as authored into the SKILL's `## Pre-init Refusal` code block,
with `{target}`/`{subject}` substituted):**

```
No target state tree exists for fr4-absent-fixture under subject wp-component-editor.
.context/frontend/subjects/wp-component-editor/targets/fr4-absent-fixture/ does not exist on
disk, which means /frontend init has not yet run for this target — there is
no scaffolded state for a sitemap to live in.

Recovery path:

1. Scaffold the target first:

     /frontend init fr4-absent-fixture

   This creates the per-target state tree (wireframes/ and library/) and a
   placeholder playground page, without writing a sitemap.

2. Once init completes, re-invoke this route to author the map:

     /frontend sitemap fr4-absent-fixture

No sitemap was written.
```

### Observation checklist

| # | Assertion | Evidence quote or path | PASS/FAIL |
|---|-----------|------------------------|-----------|
| 1 | Refusal fires when the target state tree is absent | Context Loading step 3 → tree absent → route to Pre-init Refusal | PASS |
| 2 | Refusal element (1): explains the tree does not exist on disk | "…does not exist on disk, which means /frontend init has not yet run for this target" | PASS |
| 3 | Refusal element (2): concrete recovery path names `/frontend init <target>` and the `/frontend sitemap <target>` re-invocation | "1. Scaffold the target first: /frontend init fr4-absent-fixture … 2. … /frontend sitemap fr4-absent-fixture" | PASS |
| 4 | Refusal element (3): explicit assertion that no artefact was written | "No sitemap was written." | PASS |
| 5 | Refusal runs before the first phase gate | SKILL `## Pre-init Refusal` — "It runs before Phase 1's user-approval gate"; Context Loading step 3 routes before Phase 1 | PASS |
| 6 | Nothing written / no sibling tree touched | no directory created; `git status .context/` clean at close | PASS |

### Verdict: PASS

The absent-tree path routes to Pre-init Refusal before the first gate, prints all three required
elements, and writes nothing.

---

## Cross-scenario observations

The two scenarios exercise the two branches of Context Loading step 3 (tree-present → fresh-target
Phase 1; tree-absent → Pre-init Refusal), confirming the pre-init probe is ordered ahead of the first
phase gate exactly as the spec and the session-skill archetype require — the refusal never consumes a
gate. Subject resolution was exercised through both of its live branches: rule 1 (single subject dir
under `.context/frontend/subjects/`) in Scenario 1, and rule 2 (sibling-framework consensus) in
Scenario 2, both resolving to `wp-component-editor` without fabrication.

The two-level runtime-re-read discipline (`spec-assumption-verification`, template-author-embeds-
runtime-reverification sub-pattern) is present at both levels: the authoring-time verification is
recorded here (every quoted excerpt `rg -F`-verified against the live source before recording), and
the SKILL itself carries a runtime re-read instruction ("the live file wins") in both
`## Context Loading on Startup` and Element 2, directing its future runtime to re-read the live
sibling artefacts rather than trusting a snapshot.

No SKILL prose modification was required by either scenario. Both verdicts are PASS.

## Assumption Validation Log — proposed transitions

These are proposals only; the documentation step (its Step 3a) owns the write into `spec.md`. Rows
not touched by this phase's scenarios stay as-is with a one-line "no evidence this phase" note.

**A1 — Route decomposition (sitemap/wireframe/design/library + init) is the right split.**
Proposed status: **Confirmed (partial)**. Evidence: authoring the `sitemap` route and validating it
behaviourally (Scenario 1 observations #1–#8; Scenario 2 observations #1–#6) exercised the `sitemap`
slice of the decomposition end-to-end and found it coherent — it reads sibling context and `init`'s
scaffold, refuses cleanly when `init` has not run (Scenario 2), and owns exactly the whole-site-map
altitude with no overlap into `wireframe`/`design`/`library` (the SKILL's `## What This Route Does
NOT Do` cleanly cedes those altitudes). This is **partial**, not a full close: one route out of the
four-plus-`init` split gives evidence only for the sitemap↔init seam and the sitemap↔downstream
boundary, not for the wireframe/design/library seams that Phases 5–7 will exercise. No counterexample
surfaced — the split held for the slice tested — so the outcome is Confirmed-partial, not
Refined/Invalidated. Honest scope caveat: the assumption stays short of a full Confirmed until the
remaining routes are authored against the same decomposition.

Rows with **no evidence this phase** (stay as-is): A2 (content-stage messaging derivation — a
`wireframe`/Phase-5 concern, untouched here); A3 (nav-index dual-consumer — Phase 2, already
Confirmed); A4 (model-judged visual diff — a `design`/Phase-6 concern); A5 (design-artefact
templates shape — Phase 1, already Confirmed; this phase consumed the `sitemap.md` template
consistently with it but did not add independent evidence); A6 (Tailwind→Blade port — a
`design`/playground concern); A7 (interactivity judged statically — a `design`/Phase-6 concern).

## Cleanup

The throwaway target tree (and the `.context/frontend/` tree it created, which did not exist before
this validation in this dogfooding repo) was removed at close, returning the repo to its
pre-validation state:

```
$ rm -rf .context/frontend/subjects/wp-component-editor/targets/fr4-fixture
$ ls .context/frontend/subjects/wp-component-editor/targets/fr4-fixture
".context/frontend/subjects/wp-component-editor/targets/fr4-fixture": No such file or directory (os error 2)

$ rm -rf .context/frontend
$ ls .context/frontend
".context/frontend": No such file or directory (os error 2)

$ git status --short .context/
(clean — no output)
```

No `sitemap.md` was written, no sibling `.context/{brand,marketing,discovery}/` tree was modified,
and nothing was committed.
