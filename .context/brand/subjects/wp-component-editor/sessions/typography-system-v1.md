# Session: typography-system — wp-component-editor — v1

This was the third System-category session, and the one where the visual category's two longest-held threads finally came due: the serif-display vs geometric-sans tension (held open since reference-gathering evolved the display direction away from aaker-visual-bridge's cold-geometric-sans commitment) and the deferred regular/medium weight-separation test. Both resolved here — the first by decision, the second by the subject's own rendering evidence, which is exactly what the deferral clause demanded. The session recruited voice-system-v1 (the written register as a typeface-character constraint, and the monospace-for-technical-terms rule that promoted mono to a first-class third role) and visual-spectra-v1 (geometric→organic 40, cool→warm 40–45, contemporary ~65) at open. All six corpus questions were deployed across the three lenses. The session ran form-fill as the category expects, but the subject's comparative testing — real faces at real sizes, before and during the session — supplied the decisive evidence at every fork: the facilitator drafted, the subject's eyes decided.

## Typeface pairings

The trio: **Bitter** (display serif), **Manrope** (body and UI sans), **Roboto Mono** (technical register). All open-licence (OFL/Apache), self-hostable — clean distribution for a WordPress product.

The selection was comparative, not default. The subject tested Manrope against Inter and Source Sans 3 and chose it for the warmer feel of its letterforms — the warmth whisper living in the subtly softened geometry rather than in any humanist structure, which suits a voice that is 55% casual but 80% matter-of-fact. Roboto Mono was chosen by skeletal kinship with Manrope (the subject's evidence: the lowercase `r` in particular), so inline technical terms read as a register shift rather than a font clash. On the display side, Source Serif 4 and Fraunces were rejected for stroke-contrast variety — thin elements fighting the grounded register the brand wants — which confirmed **uniform sturdy stroke width** as the pairing's governing rule rather than a coincidence of the winner: Bitter is a screen-first slab with no editorial-luxury flourish, precisely the grounded-serif direction the reference work converged on (and formally resolving the held tension in favour of the serif direction; aaker-visual-bridge's cold-geometric-sans display commitment is superseded).

Contrast and harmony, per Lupton's method: the contrast is structural — slab serif against geometric sans, by classification and by role — so hierarchy reads even without size difference. The harmony is threefold: shared low stroke contrast, sturdy contemporary construction across all three faces, and similar x-height territory keeping inline mixing calm. Voice congruence: sturdy slab display reads 80% serious without luxury; Manrope's plain-spoken geometry carries the matter-of-fact register; visible mono is the precision discipline made typographic. A side effect worth recording: Manrope's geometric skeleton harmonises naturally with Lucide's geometric stroke vocabulary — the Lucide-contingent-on-typeface hold from reference-gathering is effectively cleared, pending formal close at components-and-rules.

## Modular scale

**Base 18px, minor third (1.2).** The facilitator drafted base 16 with a major third; the subject overruled with better-grounded reasoning: thinner faces like Manrope sometimes need ~18.66px+ to reach contrast thresholds (WCAG's large-text boundary, where 3:1 becomes legal for regular weight — a base near the threshold keeps contrast options open for secondary sizes); 18px is becoming the web body norm in the subject's experience; and the larger base keeps words-per-line in scanning range, serving the comprehension-density rule. The editor reads one step down: **editor body = 15px**, comfortably dense without wp-admin's cramped 13.

The full ramp (1.2 from 18, rounded to the nearest 0.5), with the body line-height revised from the drafted 1.55 to **1.45** at the subject's call (1.55 read too airy):

| Token (`sek.font.size.*`) | Size | Line-height | Letter-spacing | Face / role |
|---|---|---|---|---|
| `xs` | 12.5px | 1.4 | +0.02em (overline +0.08em) | Manrope — captions, overlines, badges |
| `sm` | 15px | 1.5 | 0 | Manrope — editor body, labels, secondary text |
| `md` | 18px | **1.45** | 0 | Manrope — body (marketing, docs) |
| `lg` | 21.5px | 1.45 | 0 | Manrope — lead paragraphs, h5/h6 territory |
| `xl` | 26px | 1.35 | −0.005em | Bitter enters — h4, small headings |
| `2xl` | 31px | 1.25 | −0.01em | Bitter — h3 |
| `3xl` | 37.5px | 1.2 | −0.01em | Bitter — h2 |
| `4xl` | 45px | 1.15 | −0.015em | Bitter — h1 |
| `5xl` | 54px | 1.1 | −0.015em | Bitter — marketing display |
| mono | 0.9em inline / `sm` blocks | inherit / 1.6 | 0 | Roboto Mono — technical terms, code |

The structural rule inside the ramp: **the Bitter/Manrope handover sits between `lg` and `xl`** — below 26px the slab's display character cannot breathe and Manrope holds everything. This makes "humanist inflection display-only, never body" structural rather than policed. Line-heights descend as size rises (Bringhurst's optical discipline); negative tracking begins only where Bitter enters and stays gentle (slabs tolerate less crush than high-contrast serifs — the subject confirmed the drafted values as subtle but effective); inline mono runs at 0.9em so Roboto Mono's larger apparent x-height sits level with Manrope. If the editor ever needs a size the scale lacks, the scale bends only at the small end: a named utility step, never silent interpolation.

<table>
<tr><td style="font-family:Bitter,serif;font-weight:500;font-size:45px;line-height:1.15;letter-spacing:-0.015em;padding:12px 16px 4px">Sections carry meaning forward</td></tr>
<tr><td style="font-family:Manrope,sans-serif;font-weight:400;font-size:18px;line-height:1.45;padding:4px 16px">The section is the unit of thought. Its config lives beside it, its meaning survives the handover, and the person who inherits it can read <span style="font-family:'Roboto Mono',monospace;font-size:0.9em">theme.json</span> without archaeology.</td></tr>
<tr><td style="font-family:Manrope,sans-serif;font-weight:600;font-size:15px;line-height:1.5;padding:4px 16px">Field label at editor sizes — Manrope 600</td></tr>
<tr><td style="font-family:Manrope,sans-serif;font-weight:400;font-size:12.5px;line-height:1.4;letter-spacing:0.08em;text-transform:uppercase;padding:4px 16px 12px">Overline · grouping label</td></tr>
</table>

*Type sample renders faithfully only where Bitter, Manrope, and Roboto Mono are installed.*

## Hierarchy rules

Role-to-context mapping. Marketing and docs: `h1` = 4xl Bitter, `h2` = 3xl Bitter, `h3` = 2xl Bitter, `h4` = xl Bitter, `h5` = lg Manrope 600, `h6` = md Manrope 600 — below the handover, hierarchy passes to weight, not face. Body = md, lead = lg, caption = xs. The 5xl display role is reserved for marketing heroes (expressive mode only). Editor UI: screen titles = xl, panel and drawer titles = lg, section-group headers = sm 600, body and controls = sm, field labels = sm, helper text = xs, overlines = xs tracked, technical terms = mono.

The face-boundary decision the mapping turned on: **Manrope-only inside the React editor app — no Bitter, no exceptions.** The subject drew the boundary precisely: the plugin's few wp-admin dashboard pages (PHP-rendered, outside the React app) may carry Bitter in their page titles — those are brand surfaces, not working surfaces. This is field-and-moments applied to type: the type twin of "the identity green never grows past accent size in the editor."

Weights resolved with the subject's own rendering evidence, closing the deferred separation test: **Manrope 400/500 fails** — the difference is difficult to see — so the working pair is **400 body / 600 emphasis**, with 700 available where maximum clarity is needed. The upstream "controlled range topping out ~medium" treatment is revised under its own legibility-wins clause; the discipline (a controlled range) survives, the values move. **Bitter: 500 as display default, 600 for smaller headings, 700 excluded as too heavy.** Emphasis is weight-shift everywhere: Manrope has no italic, so italics are banned in body and UI, faux-italic is banned outright (a synthesised slant is a broken render, not a style), and italic exists only where Bitter or Roboto Mono are already present. Underlines are reserved for links.

Responsive scaling, two surfaces, two rules: **marketing scales fluidly** — display roles clamp between one step down and full size across the viewport range (h1 at 37.5px on a phone, 45px on desktop, no breakpoint jumps); body never drops below 18. **The editor does not responsively scale** — UI type is fixed; density is layout's job, not type's.

---

```yaml
questions-deployed:
  - id: typeface-pairing-and-voice-register-rationale
    lens: typeface-pairings
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject had comparison-tested candidates: Manrope over Inter/Source Sans 3 for letterform warmth; Roboto Mono over JetBrains by skeletal kinship with Manrope (the lowercase r)"
  - id: pairing-contrast-and-harmony-analysis
    lens: typeface-pairings
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Rejection rationale surfaced the governing rule: uniform sturdy stroke width — Source Serif 4 and Fraunces failed on thin elements/stroke-contrast variety; slab-leaning confirmed as the display direction"
  - id: modular-scale-ratio-and-base-size
    lens: modular-scale
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject overruled the drafted 16px/major-third with base 18px/minor-third: contrast-threshold headroom for thinner faces, 18px as emerging web norm, words-per-line scanning"
  - id: full-type-ramp-values
    lens: modular-scale
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Body line-height revised 1.55 to 1.45 (too airy); letter-spacing column confirmed as subtle-but-effective; Bitter/Manrope handover fixed between lg and xl"
  - id: role-to-context-mapping
    lens: hierarchy-rules
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Face boundary drawn at the app edge: Manrope-only inside the React editor; Bitter permitted on the few PHP-rendered wp-admin dashboard page titles"
  - id: weight-emphasis-and-responsive-scaling-rules
    lens: hierarchy-rules
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Deferred weight-separation test resolved by subject's rendering evidence: Manrope 400/500 indistinguishable, working pair 400/600 (700 clearer still); Bitter 500/600 with 700 too heavy; upstream ~medium ceiling revised under its legibility-wins clause"
lenses-touched:
  - typeface-pairings
  - modular-scale
  - hierarchy-rules
logic-treatment-tags:
  - artefact-name: "The trio: Bitter (display) + Manrope (body/UI) + Roboto Mono (technical)"
    tag: logic
    rationale: "The brand's voice made visible; chosen comparatively against tested alternatives, not defaulted"
  - artefact-name: "Uniform sturdy stroke width — no high-contrast faces, no thin elements"
    tag: logic
    rationale: "The test that rejected Source Serif 4 and Fraunces; guards any future face addition"
  - artefact-name: "Manrope-only inside the React editor app"
    tag: logic
    rationale: "Field-and-moments applied to type; the working surface stays quiet"
  - artefact-name: "Bitter permitted on wp-admin dashboard page titles"
    tag: treatment
    rationale: "A narrow permission on brand-surface pages outside the app, not a structural rule"
  - artefact-name: "Face handover at the lg/xl boundary — Bitter only at 26px and above"
    tag: logic
    rationale: "Display-only humanist inflection made structural rather than policed"
  - artefact-name: "Base 18px, minor-third ratio, ramp values including body line-height 1.45"
    tag: treatment
    rationale: "Calibrated values with named rationale (contrast headroom, scanning, density); the scale can flex without breaking the brand"
  - artefact-name: "Weights: Manrope 400/600 with 700 for maximum clarity; Bitter 500/600 with 700 excluded"
    tag: treatment
    rationale: "Instrument-derived from the subject's real rendering test; revises the upstream ~medium ceiling under its own legibility-wins clause"
  - artefact-name: "No italics; emphasis is weight-shift; faux-italic banned"
    tag: logic
    rationale: "Manrope has no italic — a synthesised slant is a broken render, not a style choice"
  - artefact-name: "Editor type never scales responsively; marketing display scales fluidly"
    tag: logic
    rationale: "Two surfaces, two rules; editor density is layout's job, not type's"
  - artefact-name: "Inline mono at 0.9em for technical terms"
    tag: logic
    rationale: "Voice-system's monospace precision rule given its typographic mechanism"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Audience"
  - foundation-section: "Brand purpose"
session-retrospective-notes: "Four carries: (1) The serif-vs-geometric-sans display tension held since the visual category is formally resolved — the grounded slab serif (Bitter) won; aaker-visual-bridge's cold-geometric-sans display direction is superseded, and the category synthesis's held-tension record should be read with this session as its resolution. (2) The deferred regular/medium weight-separation test resolved with real rendering evidence exactly as its deferral clause intended — Manrope 400/600 is the working pair; treat this as the model for value-deferral discipline. (3) The Lucide contingency is effectively cleared by Manrope's geometric kinship — formal close when components-and-rules runs. (4) The artefact's type samples reference the fonts by name and render faithfully only where installed — verify in-browser at implementation; spacing-shape-motion inherits the 18px base rhythm for line-height/spacing coupling."
re-entry-markers: null
```
