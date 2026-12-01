# Session: spacing-shape-motion — wp-component-editor — v1

This was the fourth System-category session, covering three token categories in one sitting — and it produced three very different outcomes, which is itself the session's story. Spacing closed with a deliberate *decision not to author*: the subject judged a custom spacing scale useless duplication given Tailwind's native scale, and the deliverable became the control discipline instead of tokens. Shape closed as drafted in four tokens whose most important feature is an absence. Motion closed by *testing*: the subject corrected the facilitator's stale easing values with their own curve set, then closed both experiments sensorial-coherence had left open — with evidence, not instinct. The session recruited distilled-principles-v1 (Principle 1 and Principle 4's whitespace-is-a-decision as hard constraints) and cross-checked throughout against sensorial-coherence-v1's motion register, which had pre-drafted the duration bands, stagger ranges, and reduced-motion rule this session committed. All seven corpus questions were deployed or resolved; all three lenses touched.

## Spacing scale

The facilitator drafted the full two-tier apparatus — cluster and layout ramps, each with its own 100–900 numeric scale and 500 midpoint, reconciling token-architecture's numeric-scale commitment with the Atlassian/Polaris tier discipline. The subject declined the whole structure, with a rationale that survives scrutiny: a spacing scale is somewhat useful in design tools, but Tailwind ships a near-identical scale natively (0.25rem steps on the same 4px grid), and authoring a parallel `sek.space.*` ramp is precisely the token duplication the subject's own lean-tier reasoning at token-architecture warned against. **No custom spacing scale exists. Tailwind's native scale is SEK's spacing vocabulary.**

The consequence is recorded honestly: token-architecture-v1's `--sek-space-500` worked example is superseded, and the 500-midpoint convention now applies to no live token category (colour scales are brightness-indexed, type sizes are t-shirt). What survives — and what the subject named as the actual need — is **how the use of space is checked and controlled** over the existing scale: cluster work (relationships inside a component: icon-to-label, control padding, list-item internals) draws from the low utility band (~1–6); layout work (structural separation between components and sections) draws from 8 upward; the density registers select band ends per surface (the editor pulls low, marketing pulls high, per the dense→open 40/67 split); and every gap remains answerable to the whitespace-is-semantic invariant — a spacing choice is an assertion about relatedness, never a residual. If a single spacing decision ever proves brand-load-bearing enough to name, it enters as one semantic token aliasing a Tailwind value, not as a scale.

## Shape radius

Four tokens, committed as drafted:

| Token | Value | Context |
|---|---|---|
| `radius-none` | 0 | Tables, dividers, full-bleed panels — the grid-honest baseline |
| `radius-xs` | 2px | Inputs, small controls, tags, badges — the default ease |
| `radius-sm` | 4px | Cards, panels, drawers, popovers — the ceiling of the field's roundness |
| `radius-pill` | 9999px | Buttons at interaction moments, toggle knobs — reserved for where the user acts |

The scale's most important feature is what it lacks: **the 6–16px middle band is deliberately absent.** The jump from 4px straight to pill is the field-and-moments shape rule made mechanical — there is no "medium rounded" in this brand, and the absence is what makes pills read as moments rather than as one more step on a ramp. This also diverges intentionally from Tailwind's radius defaults (`rounded-md` 6px, `rounded-lg` 8px), which run rounder than the committed register and would drift the brand if left reachable — the radius tokens, unlike spacing, do earn custom values. The Aaker mapping is the one aaker-visual-bridge committed: the 0/2/4 band is the Competence register (grid-honest, precise, compact-humane), the pill is the Sincerity moment. Nested rounding follows the concentric-corner formula inherited from fixed-vs-variable: **inner radius = outer radius − padding**, so composed surfaces stay optically true.

## Motion easing and duration

The facilitator's drafted cubic-beziers were stale Penner-era approximations; the subject corrected them with their own working set, including a personal workhorse curve. The committed vocabulary:

| Token | cubic-bezier | Tier / character |
|---|---|---|
| `ease-out` | (0.3, 0.15, 0.18, 1) | The workhorse — the subject's own curve: an earlier, weightier start than stock ease-out, long soft tail. Returns and short feedback |
| `ease-out-cubic` | (0.33, 1, 0.68, 1) | Mid tier — visible settle |
| `ease-out-expo` | (0.16, 1, 0.3, 1) | Long tier — comes fully to rest |

And the rejections, each with test evidence rather than taste: **ease-out-circ** (0, 0.55, 0.45, 1) — out, tail too lively for the register; **ease-out-quint** (0.22, 1, 0.36, 1) — out, near-duplicate of expo with expo preferred; **ease-out-back** (0.34, 1.56, 0.64, 1) — out, the overshoot experiment failed. This closes the exploration reserve sensorial-coherence held open, permanently: expo owns the long tier, and **warmth is delivered by stagger choreography alone — spring physics is categorically out of the vocabulary**, not merely unused. The sensorial instinct (stagger already covers the warmth job; overshoot risks playful drift) is confirmed as fact.

Durations committed from the inherited bands: `duration-return` 250ms, `duration-short` 400ms, `duration-mid` 1000ms, `duration-long` 1500ms — governed by the stronger-tail-longer-duration rule, with large travels deriving duration from element size rather than hard-coding. Stagger tokens: 25 / 50 / 100 / 150ms with smaller trailing amplitudes. Reduced-motion committed as implementation policy: **all durations collapse to 1ms, events still fire** — `transitionend` intact, functionality never forks between motion preferences.

The sensorial cross-check, run as the final question: ease-out family throughout, fast starts and slow settles (the workhorse curve literally encodes the weighty start), returns quick and arrivals ceremonied, stagger as the sole warmth device, nothing linear, nothing bouncy, nothing looping. The qualitative anchor, confirmed for the record: **SEK moves like a well-made drawer closing — a confident start, a long soft settle, and the warmth in the timing, not the bounce.** The named work order stands for components-and-rules: the current app animates on stock shadcn defaults, and every curve, duration, and stagger needed to rebrand them is now committed.

---

```yaml
questions-deployed:
  - id: cluster-vs-layout-scale-values
    lens: spacing-scale
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject declined the drafted two-tier token ramps entirely: Tailwind's native scale is the spacing vocabulary; the tier discipline survives as usage bands, not tokens"
  - id: spacing-token-naming-and-base-unit
    lens: spacing-scale
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Subsumed by the skip decision — base unit is Tailwind's 0.25rem grid; token-architecture's space-500 worked example recorded as superseded"
  - id: radius-scale-from-sharp-to-pill
    lens: shape-radius
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Confirmed as drafted; radius earns custom tokens where spacing did not, because Tailwind's rounder defaults would drift the register"
  - id: shape-register-and-aaker-bridge
    lens: shape-radius
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Folded into the radius confirmation: 0/2/4 band = Competence, pill = the Sincerity moment, absent middle band = the enforcement; concentric-corner formula committed for nesting"
  - id: easing-curves-and-cubic-bezier-values
    lens: motion-easing-and-duration
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject corrected the facilitator's stale Penner-era beziers with their own tested set, including a personal workhorse ease-out (0.3, 0.15, 0.18, 1)"
  - id: duration-scale-by-motion-type
    lens: motion-easing-and-duration
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Inherited bands committed as tokens (250/400/1000/1500 + staggers 25-150) without contest"
  - id: motion-register-sensorial-coherence-check
    lens: motion-easing-and-duration
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Both open experiments closed with test evidence: circ, quint, and back all rejected; expo owns the long tier; the drawer sentence confirmed as the qualitative anchor"
lenses-touched:
  - spacing-scale
  - shape-radius
  - motion-easing-and-duration
logic-treatment-tags:
  - artefact-name: "No custom spacing scale — Tailwind's native scale is the spacing vocabulary"
    tag: logic
    rationale: "The lean-tier rule applied to spacing; a parallel ramp is duplication, not brand. Rides the named Tailwind contingency"
  - artefact-name: "Cluster-vs-layout as usage discipline over the native scale (bands ~1–6 and 8+; density registers select band ends)"
    tag: logic
    rationale: "The tier separation survives as the checking rule even without custom tokens"
  - artefact-name: "Radius tokens 0 / 2px / 4px / pill with the middle band deliberately absent"
    tag: logic
    rationale: "The missing 6–16px band enforces field-and-moments in shape; a medium-rounded surface is off-brand"
  - artefact-name: "Concentric-corner formula (inner = outer − padding) for nested radii"
    tag: logic
    rationale: "Composed surfaces stay optically true; inherited invariant committed at token level"
  - artefact-name: "Easing values: ease-out (0.3, 0.15, 0.18, 1), cubic (0.33, 1, 0.68, 1), expo (0.16, 1, 0.3, 1)"
    tag: treatment
    rationale: "The subject's own tested curves; values can recalibrate — the ease-out-family rule above them is upstream logic"
  - artefact-name: "Circ, quint, and back rejected with test evidence; warmth is stagger only, no overshoot anywhere"
    tag: logic
    rationale: "Closes sensorial-coherence's reserve permanently; spring physics is categorically out, not just unused"
  - artefact-name: "Duration tokens 250/400/1000/1500 and stagger tokens 25/50/100/150"
    tag: treatment
    rationale: "Committed working values under the stronger-tail-longer-duration rule, which remains upstream logic"
  - artefact-name: "Reduced-motion policy: durations to 1ms, events preserved"
    tag: logic
    rationale: "The behaviour contract never forks between motion preferences; committed as implementation policy"
  - artefact-name: "SEK moves like a well-made drawer closing"
    tag: logic
    rationale: "The qualitative anchor every future motion decision is tested against"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
session-retrospective-notes: "Four carries: (1) Spacing supersession — token-architecture-v1's --sek-space-500 worked example is void; the 500-midpoint convention applies to no live token category; readers of that artefact should read this one alongside. (2) The shadcn-defaults rebrand is now a fully-specified work order for components-and-rules: curves, durations, and staggers all named. (3) Both motion experiments closed by the subject's real testing — the third time this category's value-deferral discipline has paid off (weights at typography, seed hue at colour, easings here); defer values, never decisions. (4) The Tailwind contingency named at token-architecture now also covers the no-spacing-scale decision: if the toolchain changes, spacing tokens must be revisited alongside the alias discipline."
re-entry-markers: null
```
