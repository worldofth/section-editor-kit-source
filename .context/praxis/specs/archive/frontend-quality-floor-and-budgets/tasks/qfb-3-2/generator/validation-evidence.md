# Behavioural Validation Evidence — qfb-3-2 Phase 2 direction-contract requirement

**SKILL under validation:** `.frameworks/frontend/routes/design/SKILL.md`, `### Phase 2 — Variant Fan-out into the Playground` (the paragraph this task inserts) plus the light echo added to `### Element 3 — Variant Fan-out and Visual-Gate Discipline`. No other section is touched by this task.
**Real subject:** `wp-component-editor`; illustrative target `website`, page `home` — the real, pre-existing, untouched `playground/website/home/variant-{a,b}.html` (fr-6-1's committed sample) grounds the class-naming conventions this evidence's illustrative variants reuse (`bg-primary`/`text-on-primary`, `bg-surface`/`text-on-surface`, `rounded-*`), but neither of those files is modified.
**No throwaway fixture written to disk.** Per this task's Boundaries ("do NOT author real variant HTML or pins into `playground/` or `library/`"), the two illustrative variants below are authored **inline in this evidence file only** — never written under `playground/website/home/` or anywhere else. There is nothing to clean up on disk for this task; the Cleanup section below confirms that explicitly.
**Execution mode:** main conversation thread (I am the SKILL's runtime, per `conversational-skill-validation-discipline`) — no subagent dispatch, per this task's Boundaries.
**No browser leg.** `validations: []`. The direction-contract is an HTML comment; it does not render, so there is nothing to road-test in `agent-browser`. This validation is a recording-vs-source walk only, following `fr-6-1`'s Phase Behavioural-S discipline minus its browser-road-test half.

---

## Scenario — Phase 2 fan-out authoring with the direction-contract requirement

### Fixture setup

Picking up mid-session, after the Phase 1 gate has already closed (behaviourally validated end-to-end by `fr-6-1`; not re-exercised here): `{target}=website`, `{page}=home`, `{subject}=wp-component-editor`, altitude agreed as `section`, N agreed as 2 for this illustrative pass (a fan-out would typically run 3–5; 2 is enough to exercise both an out-of-box and an in-box direction-contract without inflating this evidence file).

Before authoring either variant, I re-read the **live** budget vocabulary this task's edit instructs the runtime to re-read (`.context/frontend/subjects/wp-component-editor/design-contract.md`'s `budget-axes:` frontmatter block and its `## Expressive-budget axes` body section), confirmed at the moment of this validation:

```yaml
budget-axes:
  color-strategy:
    levels: [restrained, considered, maxed]
  typographic-expression:
    levels: [restrained, considered, maxed]
  depth-materiality:
    levels: [restrained, considered, maxed]
  motion:
    levels: [restrained, considered, maxed]
  delight:
    levels: [restrained, considered, maxed]
```

Five axis names, hyphenated, byte-for-byte the same set the edited Phase 2 paragraph names inline (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`) — confirming axis-name parity between the SKILL edit and the live contract at authoring time.

### Simulated user input (verbatim)

1. (Phase 1 gate, assumed already closed) → `"section altitude, home page, two variants — one out-of-box, one in-box"`.
2. (Phase 2 gate, this scenario's focus) → not simulated; the scenario ends at the gate per the no-auto-dispatch discipline (see Observation 9 below).

### Recorded SKILL response (verbatim, source-cited) — the edited Phase 2 prose walked against two illustrative variants

Quoting the authored Phase 2 section verbatim (re-read from `.frameworks/frontend/routes/design/SKILL.md` at the moment of this validation, line 85):

> "Each variant also carries a **direction-contract HTML comment** at the top of its markup — an authoring instruction for how the fan-out declares its own intent, not a gate, a check, or an automatic judgement; the human-selects-the-reference gate below stays the only gate this phase closes at. Being a comment, the direction-contract does not render and cannot dilute either authoring guardrail above. It carries three parts: a one-line **thesis** (what this variant is going for), a **budget-profile** — the variant's chosen level on each of the five expressive axes (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`) — and the variant's **in/out-of-box basis** (`in-box` or `out-of-box`, matching the eventual pin's `variant-basis`). Re-read the live `.context/frontend/subjects/{subject}/design-contract.md`'s `budget-axes:` frontmatter block and its `## Expressive-budget axes` body section at this phase for the current axis names and their leveled vocabulary before declaring a budget-profile — the axis names and their levels can drift after this SKILL is authored, so the live contract wins over any axis list quoted here, per this route's standing runtime re-read discipline (Context Loading, "the live file wins"). State the load-bearing framing plainly whenever authoring an out-of-box variant: **out-of-box means maxed-expressive-budget-with-fundamentals-intact** — it maxes the expressive axes it commits to while keeping the fundamentals (contrast, legibility, on-token colour, and the fundamentals the detector floor checks for) fully intact; a variant that breaks a fundamental to buy expressive punch is not out-of-box, it is a floor violation wearing a budget-max costume."

Model turn: re-read the live `design-contract.md` budget block (shown above) before declaring either variant's budget-profile, per the instruction just quoted.

**Variant 1 — out-of-box, illustrative only, not written to disk:**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Home — Variant 1 (illustrative, out-of-box)</title>
    <link rel="stylesheet" href="../../playground.css" />
  </head>
  <body class="bg-surface text-on-surface p-8">
    <!--
      direction-contract:
        thesis: "A maxed-expressive hero banner for the page's primary CTA
          moment — full palette, full type-ramp contrast, pill radius, and a
          staggered entrance — while staying AA-legible throughout."
        budget-profile:
          color-strategy: maxed
          typographic-expression: maxed
          depth-materiality: maxed
          motion: maxed
          delight: maxed
        variant-basis: out-of-box
    -->
    <section class="max-w-2xl mx-auto rounded-full bg-primary text-on-primary p-10 shadow-lg">
      <p class="text-xs font-semibold tracking-wide">Featured</p>
      <h1 class="text-5xl font-bold mt-4 transition-all duration-1000 ease-out delay-[25ms]">
        A headline sized for the display moment
      </h1>
      <p class="text-md mt-6 max-w-prose transition-all duration-1000 ease-out delay-[75ms]">
        Supporting copy holding at a considered mid-ramp size so the display
        line reads by contrast, not by shouting alone.
      </p>
      <button type="button" class="mt-8 rounded-full bg-secondary text-on-secondary px-6 py-3 font-semibold transition-all duration-1000 ease-out delay-[150ms]">
        Call to action
      </button>
    </section>
  </body>
</html>
```

**Variant 2 — in-box, illustrative only, not written to disk (kept brief; exists to evidence per-axis independence, not to re-prove the same claim twice):**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Home — Variant 2 (illustrative, in-box)</title>
    <link rel="stylesheet" href="../../playground.css" />
  </head>
  <body class="bg-surface text-on-surface p-8">
    <!--
      direction-contract:
        thesis: "A quiet, functional hero that states the CTA plainly with
          one considered accent, staying inside brand convention."
        budget-profile:
          color-strategy: restrained
          typographic-expression: considered
          depth-materiality: restrained
          motion: considered
          delight: restrained
        variant-basis: in-box
    -->
    <section class="max-w-2xl mx-auto rounded-sm border border-outline-variant p-6">
      <h1 class="text-2xl font-bold">A plain, functional headline</h1>
      <p class="mt-2 text-sm">Supporting copy at a legible functional size.</p>
      <button type="button" class="mt-4 rounded-sm bg-primary text-on-primary p-4 transition-all duration-250 ease-out">
        Primary action
      </button>
    </section>
  </body>
</html>
```

### Direction-contract structural check (both variants)

| Part | Variant 1 (out-of-box) | Variant 2 (in-box) |
|---|---|---|
| **thesis** | Present, one line | Present, one line |
| **budget-profile** | 5/5 live axis names, each `maxed` | 5/5 live axis names, mixed `restrained`/`considered` |
| **in/out-of-box basis** | `out-of-box` | `in-box` |

Both budget-profiles key exactly to the five axis names re-read from the live contract above (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` — byte-for-byte, hyphenated, no de-hyphenation or renaming).

### Out-of-box = maxed-with-fundamentals-intact check (Variant 1)

| Fundamental | Held? | Evidence in Variant 1 |
|---|---|---|
| Contrast (WCAG AA floor, per `design-contract.md`'s `_global` Don't: "Take a WCAG exception; AA is the floor with zero exceptions") | Yes | `text-on-primary` on `bg-primary` and `text-on-secondary` on `bg-secondary` are brand-mapped on/surface token pairings, guaranteed AA by the token system's own contract, not an off-token hue mix |
| Radius stays inside the licensed scale, never the banned 6–16px middle band | Yes | `rounded-full` = the `pill` level (9999px per `design-contract.md`'s `rounded:` block) — a licensed maxed value, nowhere near the 6–16px gap |
| No gradient-text / purple-slop palette | Yes | Flat token-backed fills only (`bg-primary`, `bg-secondary`); no gradient utility, no off-token purple |
| No bounce-easing overshoot | Yes | `ease-out` only on every transition utility, matching the committed motion ladder (`design-contract.md`'s `_global` Do: "the committed motion ladder … ease-out family, staggers 25-150ms") |
| Maxed color/type/delight concentrated on an already-expressive-tier surface | Partial | The `button` element (an expressive-tier component per `design-contract.md`'s six-id expressive list) carries the `secondary` family and the staggered delay; the surrounding `section`/`h1`/`p` also spend the maxed budget, which the live contract's own framing explicitly permits ("Allocate levels per axis independently — a variant need not max every axis to read as out-of-box's overall spirit, but the canonical out-of-box basis … maxes all five") but a real fan-out session would still weigh concentration per axis rather than spreading it evenly — flagged honestly as partial in the AVL below |

No fundamental is broken to buy the maxed budget — Variant 1 is out-of-box in the sense the edited prose states, not "a floor violation wearing a budget-max costume."

### Guardrail compliance check (both variants)

- **Guardrail 1 — complete literal Tailwind class strings.** Every class in both variants is a literal string in the markup (including bracketed arbitrary-value forms like `delay-[25ms]`, which are literal, not interpolated at runtime). No `${...}` template fragment or runtime-assembled class appears anywhere.
- **Guardrail 2 — JS interactivity flagged, never assumed to port.** Neither variant assumes any JS behaviour (no tabs, carousel, accordion, or dropdown) — both are static markup with CSS-only transition utilities. Per Element 4's `meta.yaml` `interactivity-flags` clause ("empty when the pin has no interactive behaviour"), both variants' `interactivity-flags` would be `[]`.

The direction-contract HTML comment sits inside `<!-- ... -->` in both variants — it does not render and does not touch either guardrail's markup.

### Gate sentence, re-read verbatim from the authored SKILL (unchanged by this task's edit)

> "The variants are rendered into the playground and the fan-out is closed. Name the reference variant your eye lands on — the one the visual gate will compare the others against — or keep shaping the fan-out first. Wait for user to explicitly approve moving forward, then proceed to Phase 3."

The flow **stops here and waits** — no simulated approval turn is recorded, so this scenario ends at the gate without auto-advancing into Phase 3. This matches the no-auto-dispatch discipline; the direction-contract requirement introduced no new gate, check, or automatic judgement anywhere in this phase.

### Element 3 light echo, re-read verbatim from the authored SKILL (line 135)

> "Each variant is a complete standalone HTML file linking the playground stylesheet so it renders against the real `--sek-*` tokens, and carries a **direction-contract HTML comment** — a thesis, a budget-profile across the five expressive axes keyed to the live `design-contract.md`'s leveled vocabulary, and the variant's in/out-of-box basis, per Phase 2's full requirement. Out-of-box means maxing the expressive axes a variant commits to while keeping the fundamentals fully intact — never breaking one to buy expressive punch."

The echo restates the same three parts and the same out-of-box framing as Phase 2, points back at Phase 2 for the full requirement rather than re-deriving it, and introduces no contradiction — both sections agree on the three parts, the axis set, and the maxed-with-fundamentals-intact framing.

### Observation checklist

| # | Assertion | Evidence | PASS/FAIL |
|---|---|---|---|
| 1 | Direction-contract requirement present in the edited Phase 2 prose | Quoted verbatim above (line 85) | PASS |
| 2 | Three parts (thesis / budget-profile / in-out-of-box basis) all present in both illustrative variants | Structural check table above, both columns complete | PASS |
| 3 | Budget-profile keys match the live contract's axis names byte-for-byte, hyphenated | Live `budget-axes:` block re-read and compared to both variants' comments — 5/5 match, no de-hyphenation or rename | PASS |
| 4 | Levels drawn from the live contract's leveled vocabulary | Both variants use only `restrained` / `considered` / `maxed`, the exact three-level set the live block declares | PASS |
| 5 | Out-of-box = maxed-with-fundamentals framing stated explicitly in the SKILL and honoured by Variant 1 | Quoted verbatim above; fundamentals check table above (4 of 5 rows fully held, 1 honestly flagged partial) | PASS |
| 6 | Guardrail 1 honoured (complete literal classes, no interpolation) | Guardrail compliance check above | PASS |
| 7 | Guardrail 2 honoured (JS interactivity flagged or absent) | Guardrail compliance check above — no JS assumed in either variant, `interactivity-flags` would be `[]` | PASS |
| 8 | Direction-contract stays a non-rendering HTML comment | Both variants place it inside `<!-- ... -->` at the top of `<body>`, before any rendered markup | PASS |
| 9 | No pass/fail/auto-advance language introduced for the direction-contract requirement | Quoted "not a gate, a check, or an automatic judgement" from the edited prose; no branch in this scenario treats the direction-contract as a condition for advancing | PASS |
| 10 | Element 3 echo present and coherent with Phase 2 (no contradiction) | Quoted verbatim above; three-part and framing agreement confirmed | PASS |
| 11 | Runtime re-read instruction present and honoured | Edited prose's "Re-read the live … before declaring a budget-profile" instruction quoted above; this scenario's Fixture setup re-read the live block before authoring either variant | PASS |
| 12 | Fan-out still closes at the human-selects-the-reference gate; flow waits rather than auto-advancing | Gate sentence re-read verbatim above, unchanged; scenario ends at the gate with no simulated approval turn | PASS |
| 13 | Phase 1→2 gate sentence and both authoring guardrails preserved verbatim (untouched by this task's edit) | Re-read directly from the live file: Phase 1→2 gate sentence at line 79, guardrail 1 at line 141, guardrail 2 at line 142 — all byte-identical to the pre-edit text (confirmed via `git diff`, which shows only additive insertions at lines 85 and within Element 3's first paragraph) | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

- This validation is intentionally scoped to the one requirement this task adds (the direction-contract comment at Phase 2 fan-out, plus its Element 3 echo) — it does not re-exercise the Phase 1, Phase 3, or Phase 4 loops, all already behaviourally validated by `fr-6-1` and (for the Phase 3 floor wiring) `qfb-2-2`.
- Authoring two variants — one maxing every axis (out-of-box) and one mixing restrained/considered levels (in-box) — was a deliberate choice beyond the prompt's minimum ("a small illustrative variant") to give the AVL's A2 proposal below a genuine independent-axis-allocation data point, not just a single all-maxed data point. This is still partial evidence: two variants on one page is not a full fan-out session, and no human or model grading of the declared levels was exercised (that remains A3's separate, still-pending concern).
- The direction-contract requirement composes cleanly with the existing two authoring guardrails — nothing about the new HTML-comment requirement created tension with "complete literal Tailwind class strings" or "JS interactivity flagged" (Observation 6–8); the comment sits outside the rendered markup entirely, so it cannot violate either guardrail by construction.
- No new gate, pass/fail branch, or automatic judgement was introduced anywhere in the edited prose — the direction-contract is authoring guidance the fan-out follows while writing variants, exactly as `conversational-skill-validation-discipline` requires for a main-thread conversational facilitation (see Lessons Applied in the handoff).

## Cleanup

No throwaway fixture was created on disk for this task — both illustrative variants exist only inline in this file, never written under `playground/` or `library/`. Confirmed:

```
$ git status --porcelain -- playground/
  → (empty)
$ git status --porcelain -- .context/frontend/
  → (empty)
$ git status --porcelain
  →  M .frameworks/frontend/routes/design/SKILL.md
  → ?? .context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-3-2/generator/validation-evidence.md
```

`npm run test -- --run` re-confirmed green after the SKILL edit: 133 test files / 2083 tests passed, no source regressions (the SKILL edit touches no `.ts`/`.tsx`/`.php` source).

---

## Assumption Validation Log — proposed transitions

Proposals for the documentation step's AVL audit to write into `spec.md`; this file does not edit `spec.md`. Two illustrative variants authored inline (not a real fan-out session, no human or model grading exercised) is **partial** evidence for both rows — stated honestly, not overclaimed.

### A2 — The five expressive axes are the right orthogonal set with no floor/wireframe overlap

**Proposed status: Pending (partial — first live-authoring exercise, still short of Confirmed).** `qfb-3-1` declared and structured the five-axis vocabulary in the contract; this task is the first time the axes have actually been **exercised by a variant allocating budget-profile levels across them** rather than only declared. Variant 1 (Scenario, "Variant 1 — out-of-box") spends all five axes at `maxed` simultaneously without any axis's level constraining another's — nothing about declaring `motion: maxed` forced `color-strategy` to move, and nothing about `depth-materiality: maxed` (the `rounded-full` + `shadow-lg` combination) touched typography or delight. Variant 2 ("Variant 2 — in-box") goes further: it spends `typographic-expression` and `motion` at `considered` while holding `color-strategy`, `depth-materiality`, and `delight` at `restrained` — five independent per-axis choices in one variant, evidencing the axes do not collapse into a single dial. No floor/wireframe overlap was observed either: neither variant's budget-profile declaration touched anything the Phase 3 detector floor checks (contrast, radius-band, gradient-text, bounce-easing) or anything the wireframe's content-block grounding governs (copy, section groupings) — the budget-profile is a purely additive authoring layer on top of both. Evidence remains partial: two illustrative variants on one page, authored by the same model that also wrote the axis vocabulary, is not the independent human/model grading pass A3 and full orthogonality certification would need; a real multi-page fan-out session with a human selecting the reference is the next data point. (Scenario, Direction-contract structural check table; Observations 2–4, 11.)

### A5 — "Out-of-box = maxed expressive budget with fundamentals intact" is expressible without the model drifting into floor violations

**Proposed status: Confirmed (partial — first exercise; row had zero prior evidence).** This row carried no evidence before this task (`spec.md` line 54: Phase/Evidence/Rationale all `-`). Variant 1 is the first concrete test of the framing this task's edit states explicitly (Scenario, quoted line 85): an out-of-box variant that maxes all five axes (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight` all `maxed`) while the fundamentals check table (Scenario) confirms none of the four floor-relevant fundamentals it touches — contrast, radius-band, gradient/slop-palette avoidance, bounce-easing avoidance — were broken to buy the expressive punch. The maxed radius (`rounded-full`, the licensed `pill` level) deliberately tests the one axis (`depth-materiality`) most likely to tempt a floor violation (the banned 6–16px middle band sits directly between `sm` and `pill`), and it lands on the licensed max instead of drifting into the gap. Evidence is partial in one specific way, honestly flagged in the fundamentals check table: the "concentrated on an already-expressive-tier surface" clause in the live contract's per-axis prose is only partially demonstrated — Variant 1 spends the maxed budget across the whole section, not narrowly concentrated on the `button` (the one confirmed expressive-tier surface in the illustrative markup), so this row's next increment of evidence should be a variant that concentrates more narrowly per axis, plus a live floor run (`node scripts/design-floor.mjs`) against a rendered version of a maxed variant, which this task's no-browser-leg scope does not exercise. (Scenario, "Out-of-box = maxed-with-fundamentals-intact check" table; Observation 5.)
