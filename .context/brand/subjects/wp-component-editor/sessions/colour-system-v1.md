# Session: colour-system — wp-component-editor — v1

This was the second System-category session, running the Material 3 algorithmic discipline against the SEK brand: one seed colour in, ~26 roles out, with the session's work concentrated on the four decision surfaces rather than authoring roles by hand. All four corpus questions were deployed and all four lenses touched. The session recruited aaker-visual-bridge-v1 (the dimension-to-colour mapping and role-based palette architecture) and distilled-principles-v1 (four Logic principles plus preamble) at open, and both did real work: the warm-neutral override is Principle 3 enforced against the algorithm, and the error-role usage fence resolves the red-trash-icon violation distilled-principles named as Principle 1's live fail. Two moments of honest correction shaped the session: the subject's remembered "warm green" turned out to be a cool teal on measurement, prompting a deliberate hue recalibration; and the facilitator's prediction that M3's tertiary derivation would land amber was wrong — the generation produced blue-teal, forcing the tertiary decision to be made with real values instead of a plausible guess.

## Seed and brand relevance

The seed is **`#1B3629` — HCT 165/19/20**. Its story matters as much as its value: the subject brought `#153632` from their personal brand, remembered as a warm dark green. Measurement said otherwise — HSL hue 173°, teal territory, the cool side of green. The subject then explored in HCT space with live visual testing: HCT 173 (`#18362C`) initially liked but judged a touch too cold on second look; HCT 160 too warm; **HCT 165 chosen** as the warm space the subject was actually looking for. The final seed is one deliberate step warmer than the personal-brand original (HSL ~151° vs 173°), chroma 19 keeping the Competence mute, tone 20 making it the palette's dark anchor. This was a calibrated decision, not a default — the artefact records the rejected candidates because the rejections carry the rationale.

Brand-positioning rationale, multi-source as the corpus question demands: the Aaker anchor is Competence-primary discipline (muted chroma, controlled saturation) with the down-to-earth Sincerity warmth delegated to the field per field-and-moments; the archetype reading arrives through the warm-cream pairing (cool botanical green on warm cream — the hinoki register the reference work admired); and competitor distinction is clean — WordPress blue, Elementor pink/red, ACF's brighter green leave *dark* green unclaimed in the ecosystem. The seed doubles as the brand anchor role: P20 of the primary tonal palette reproduces the seed exactly, so `brand-anchor` is not a 27th invention but the palette's own tone 20. As contrast anchor it is excellent: 13.1:1 on white, 11.7:1 on cream — AAA before trying. Reuse from the subject's personal brand was noted as a deliberate coupling; nothing in the foundation forbids it.

## Role-override rationale

Four overrides against the algorithmic baseline — three fences and one value override that emerged at generation time:

**Warm neutral override (value — the big one).** M3 derives neutral palettes from the seed's hue at low chroma; a green-teal seed produces cool greys, which directly violates Principle 3 ("warmth is the material, never the coating" — Logic). The neutral and neutral-variant palettes are re-anchored to the cream's hue (Lab hue ~88°, the warm side): light surface is cream `#F4F0E9` at tone 95, mid-tones are warm greys, and the dark scheme is built from **warm darks** (`#1E1B16` at tone 10), not M3's default cool near-blacks — the Piccalilli anti-reference (one brand becoming two different sites in dark mode) is the named failure this prevents.

**Error usage fence.** The red role keeps its M3 value family; what's overridden is *when it appears*. Destructive controls sit quiet in the field — neutral or outline treatment — and the error red appears only at the moment of consequence: hover-on-delete, confirmation states, actual errors. This retires the current app's ambient red trash icons, the live Principle 1 violation distilled-principles named. Components-and-rules inherits the concrete mechanism.

**Tertiary override (fence + value).** The facilitator predicted M3's hue+60 tertiary derivation would land warm amber; the generation disproved this — it lands blue-teal (`#38656F`), which additionally sits too close to the primary's own muted green family to give the "third voice" real differentiation. The fix is a custom amber tertiary palette (Lab hue ~78, T40 `#77592A` — warm ochre honouring the autumn-register treatment), 5.7:1 on cream, containers at 13.2:1. The usage fence stands regardless of hue: tertiary is *held in reserve* per the palette architecture — effectively dormant in the editor, permitted on expressive surfaces where a third voice is genuinely needed.

**No survival overrides.** The subject confirmed nothing in the current app's colours must survive into the generated palette — no learned status colours, no legacy associations. The algorithm starts clean.

Secondary needs no override: M3's desaturated-sibling derivation matches "secondary highlights information" naturally. *(Superseded in the same-day continuation below: the lavender cold highlight replaced the desaturated-green secondary.)*

## Expression axes

The Carbon productive↔expressive axis inherits the density split committed at aaker-visual-bridge: **the editor is productive, marketing is expressive** — and the governing rule is that the two modes share one palette, with expression changing the *amplitude* of a role's use, never its hue or its job. No marketing-only colours, no editor-only colours; the single mapping table from token-architecture stays honest. Per role: primary is accents-and-CTAs-only in the editor (never large fills — the field belongs to the warm neutrals) but may carry large surfaces on marketing (deep-green hero blocks, footer fields — the identity voice at full size, and the green may host content there: cream-on-green at 11.5:1 passes with room). Secondary behaves identically in both modes. Tertiary amber is dormant in productive, permitted on expressive surfaces including gradients-with-purpose where a treatment earns it. Error never becomes expressive on any surface. The neutrals are the field in both modes — marketing's generosity is spatial, not chromatic.

## WCAG pairings

The compliance contract: **WCAG 2.2 AA is the floor — 4.5:1 body text, 3:1 large text and UI components — with zero exceptions.** If a pairing fails, the tone moves; the brand never takes a documented exception. This is the aaker-visual-bridge commitment ("strong contrast is a requirement in service of restraint") made contractual. Equally deliberate: **AA is the target, not AAA.** The subject's rationale — AA is the legal requirement; AAA is a nice-to-have; the headroom between them is design flexibility deliberately kept for mid-tone secondary text, disabled states, and amber containers. AAA happens naturally where the anchors already clear it, but is never chased.

Method: M3's standard tone pairings (every `on-*` role ≥50 tone points from its base) are compliant by construction; every override was re-checked individually. The generated matrix, all pairings passing:

| Pairing (light) | Ratio | | Pairing (dark) | Ratio |
|---|---|---|---|---|
| primary / on-primary | 6.4:1 ✓ | | primary / on-primary | 7.7:1 ✓ |
| primary-container / on- | 13.3:1 ✓ | | primary-container / on- | 7.3:1 ✓ |
| secondary / on-secondary | 6.4:1 ✓ | | secondary / on-secondary | 7.7:1 ✓ |
| secondary-container / on- | 13.2:1 ✓ | | secondary-container / on- | 7.2:1 ✓ |
| tertiary / on-tertiary | 6.5:1 ✓ | | tertiary / on-tertiary | 7.7:1 ✓ |
| tertiary-container / on- | 13.2:1 ✓ | | tertiary-container / on- | 7.2:1 ✓ |
| error / on-error | 6.5:1 ✓ | | error / on-error | 7.6:1 ✓ |
| error-container / on- | 13.2:1 ✓ | | error-container / on- | 7.2:1 ✓ |
| surface / on-surface | 15.1:1 ✓ | | surface / on-surface | 13.3:1 ✓ |
| surface-variant / on- | 7.3:1 ✓ | | surface-variant / on- | 5.5:1 ✓ |

Named risk assertions, all cleared: error-40 on cream 5.7:1 (checked against cream specifically, not white); amber tertiary-40 on cream 5.7:1, with the standing rule that **tertiary never carries text on light surfaces below its 40 tone** — it appears as containers with dark on-container text or as large graphics at the 3:1 floor; outline on cream 4.0:1 (UI floor 3.0); cream text on brand-anchor P20 11.5:1.

## Generated role set

Values are **Lab-approximated** (HCT tone = L\* exactly, so tone placement is correct; hue constancy across tones approximated with LCh(ab) rather than CAM16). Final token values must be regenerated with material-color-utilities at implementation time; treat these as directional with correct contrast structure.

<table>
<tr><th colspan="4">Light scheme</th></tr>
<tr>
<td style="background:#486556;color:#FFFFFF;padding:6px 10px">primary #486556</td>
<td style="background:#C9EAD8;color:#052014;padding:6px 10px">primary-container #C9EAD8</td>
<td style="background:#744D99;color:#FFFFFF;padding:6px 10px">secondary #744D99</td>
<td style="background:#EFDBFF;color:#28074D;padding:6px 10px">secondary-container #EFDBFF</td>
</tr>
<tr>
<td style="background:#77592A;color:#FFFFFF;padding:6px 10px">tertiary #77592A</td>
<td style="background:#FFDDB1;color:#281900;padding:6px 10px">tertiary-container #FFDDB1</td>
<td style="background:#A7382D;color:#FFFFFF;padding:6px 10px">error #A7382D</td>
<td style="background:#FFDAD4;color:#3E0500;padding:6px 10px">error-container #FFDAD4</td>
</tr>
<tr>
<td style="background:#F4F0E9;color:#1E1B16;padding:6px 10px">surface #F4F0E9</td>
<td style="background:#E9E2D3;color:#4C463A;padding:6px 10px">surface-variant #E9E2D3</td>
<td style="background:#FFFFFF;color:#7D7669;padding:6px 10px">outline #7D7669</td>
<td style="background:#1B3629;color:#F4F0E9;padding:6px 10px">brand-anchor (P20) #1B3629</td>
</tr>
<tr><th colspan="4">Dark scheme</th></tr>
<tr>
<td style="background:#AECEBD;color:#1B3629;padding:6px 10px">primary #AECEBD</td>
<td style="background:#314C3F;color:#C9EAD8;padding:6px 10px">primary-container #314C3F</td>
<td style="background:#DEB7FF;color:#411E65;padding:6px 10px">secondary #DEB7FF</td>
<td style="background:#5A357F;color:#EFDBFF;padding:6px 10px">secondary-container #5A357F</td>
</tr>
<tr>
<td style="background:#E7C08C;color:#442C00;padding:6px 10px">tertiary #E7C08C</td>
<td style="background:#5D4214;color:#FFDDB1;padding:6px 10px">tertiary-container #5D4214</td>
<td style="background:#FFB4A7;color:#6B0000;padding:6px 10px">error #FFB4A7</td>
<td style="background:#891C18;color:#FFDAD4;padding:6px 10px">error-container #891C18</td>
</tr>
<tr>
<td style="background:#1E1B16;color:#E6E2DB;padding:6px 10px">surface #1E1B16</td>
<td style="background:#4C463A;color:#CDC6B8;padding:6px 10px">surface-variant #4C463A</td>
<td style="background:#1E1B16;color:#979083;padding:6px 10px">outline #979083</td>
<td style="background:#F4F0E9;color:#1B3629;padding:6px 10px">on-brand cream on P20</td>
</tr>
</table>

On-roles not shown as swatches: light on-primary/on-secondary/on-tertiary/on-error `#FFFFFF`, on-surface `#1E1B16`, on-surface-variant `#4C463A`, outline-variant `#CDC6B8`; dark on-primary `#1B3629`, on-secondary `#411E65`, on-tertiary `#442C00`, on-error `#6B0000`, on-surface `#E6E2DB`, on-surface-variant `#CDC6B8`, outline-variant `#4C463A`.

## Continuation — triadic completion and the lavender secondary

The subject re-entered this session the same day, after the typography session, bringing independent colour-theory work: running harmony shapes against the committed primary, the complementary lands red (wrong register), but a **triadic** pattern fits — producing a gold-browny point that validates the amber tertiary from a second direction, and demanding a **purple-violet third point**: the cold highlight colour the subject had anticipated earlier in the brand work. The v1 palette had no cold chromatic voice, and the subject's own triadic reading of the primary (`#564865` and `#655648` from their tool) located the gap precisely.

The facilitator's first candidates at Lab hue ~280 missed — the subject's tool computes the triad nearer hue 312, and the subject's target (`#744C99`, "more lavender, a bit more saturation") sits exactly at the tone-40 slot (tone 39.9). The committed palette: **Lab hue 312, chroma 48**, whose V40 `#744D99` reproduces the subject's example to within one digit. Light scheme: secondary `#744D99` / on-secondary `#FFFFFF` (6.4:1), containers `#EFDBFF`/`#28074D` (13.2:1). Dark scheme: secondary `#DEB7FF` / on-secondary `#411E65` (7.7:1), containers `#5A357F`/`#EFDBFF` (7.2:1). All pairings pass the AA contract; the swatch tables above show the current (lavender) values.

Two structural decisions were made. First, **the lavender takes the secondary role** — information highlights, selection states, focus rings — retiring M3's desaturated-green sibling, which read as faded primary and did no differentiating work. The triad completes *inside* the existing role structure; no new roles, the mapping table stays M3-shaped. Second, the temperature story was reconciled honestly: the subject named the drift — the v1 palette had leant to perhaps 55–60 on the cool→warm axis against the committed 40–45 — and the cold lavender is a **correction back toward the committed coordinate**, not merely an addition. Visual-spectra's never-amber/orange ceiling stays intact, scoped to the field and ambient accents, with the amber tertiary as a contained reserve moment. One property is recorded as deliberate: at chroma 48 the lavender is the palette's saturation peak, sanctioned by the moments licence — the mute belongs to the field and the identity green; the highlight earns its chroma by appearing rarely.

---

```yaml
questions-deployed:
  - id: seed-colour-and-brand-positioning-rationale
    lens: seed-and-brand-relevance
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Seed revised mid-session after live HCT testing: personal-brand #153632 measured cool-teal, not the remembered warm green; 173 too cold, 160 too warm, HCT 165 (#1B3629) chosen"
  - id: role-override-candidates-and-rationale
    lens: role-override-rationale
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Generation-time surprise forced a fourth override: M3's +60 tertiary derivation lands blue-teal (too close to primary), not the amber the facilitator predicted — custom amber tertiary palette adopted with real contrast values"
  - id: expression-axis-settings-per-role
    lens: expression-axes
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Green-hosts-content resolved as implied by the confirmed draft: identity green may carry cream content on expressive surfaces (11.5:1), never grows past accent size in the editor"
  - id: wcag-pairing-assertions-and-exceptions
    lens: wcag-pairings
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: null
lenses-touched:
  - seed-and-brand-relevance
  - role-override-rationale
  - expression-axes
  - wcag-pairings
logic-treatment-tags:
  - artefact-name: "Seed is #1B3629 (HCT 165/19/20)"
    tag: logic
    rationale: "The brand identity anchor, calibrated through live exploration rather than defaulted; P20 of the primary palette reproduces it exactly"
  - artefact-name: "Warm neutral override in both schemes (cream lights, warm darks)"
    tag: logic
    rationale: "Principle 3 enforced against the algorithm — M3's seed-derived cool neutrals are off-brand; dark mode built from warm darks prevents the Piccalilli two-sites failure"
  - artefact-name: "Primary chroma held at seed mute (no algorithmic vibrancy boost)"
    tag: treatment
    rationale: "A value calibration; the restraint rule it serves lives upstream in aaker-visual-bridge's Logic tags"
  - artefact-name: "Error red appears only at the moment of consequence"
    tag: logic
    rationale: "Principle 1 applied to the destructive register; retires the ambient red trash icons named as the live violation"
  - artefact-name: "Tertiary held in reserve (dormant in productive mode)"
    tag: logic
    rationale: "The third voice exists for genuine need, not decoration — structural fence from the palette architecture"
  - artefact-name: "Tertiary hue is warm amber (#77592A family)"
    tag: treatment
    rationale: "The specific amber can flex; chosen over M3's blue-teal derivation for differentiation from primary and autumn-register fit"
  - artefact-name: "One palette, two volumes — expression changes amplitude, never hue or job"
    tag: logic
    rationale: "No marketing-only or editor-only colours; keeps token-architecture's single mapping table honest across surfaces"
  - artefact-name: "Identity green hosts content only on expressive surfaces"
    tag: logic
    rationale: "Field-and-moments applied to the brand colour itself — never large fills in the editor, full-size voice on marketing"
  - artefact-name: "WCAG AA floor with zero exceptions — tones move instead"
    tag: logic
    rationale: "Contrast is a brand requirement in service of restraint; no documented-exception escape hatch exists"
  - artefact-name: "AA as target, not AAA"
    tag: treatment
    rationale: "Subject's stated rationale: AA is the legal floor, AAA a nice-to-have; the AA–AAA band is kept as deliberate design flexibility"
  - artefact-name: "Secondary is the lavender cold highlight (hue ~312, V40 #744D99), replacing the desaturated-green derivation"
    tag: logic
    rationale: "The triadic third point given the information-highlight job; the green-on-green secondary did no differentiating work"
  - artefact-name: "Triadic harmony as the palette's chromatic structure (green identity, amber warm reserve, lavender cold highlight)"
    tag: logic
    rationale: "Discovered twice independently — the subject's harmony-shape work and the tool's triad; the structural account of why these three hues"
  - artefact-name: "Lavender carries the palette's saturation peak (chroma 48)"
    tag: treatment
    rationale: "Deliberate: the moments licence covers it; the value can flex if it proves loud in practice"
  - artefact-name: "Palette temperature nets back toward the committed 40–45 coordinate via the cold counterweight"
    tag: logic
    rationale: "The honest drift (55–60) named and corrected; testable against the visual-spectra position"
  - artefact-name: "Warmth ceiling scoped to field and ambient accents; amber tertiary is a contained reserve moment"
    tag: logic
    rationale: "Reconciles the amber against visual-spectra's never-amber/orange tag without weakening it"
provenance-citations:
  - foundation-section: "The three words"
  - foundation-section: "Brand purpose"
  - foundation-section: "Audience"
session-retrospective-notes: "Three carries: (1) All role values are Lab-approximated — regenerate with material-color-utilities (CAM16 HCT) before tokens are committed in code; tone placement and contrast structure are correct, exact hues will drift slightly. (2) The facilitator's amber prediction for M3's tertiary derivation was wrong and the generation caught it — treat the algorithm as a useful adversary: generate before confirming derivation-dependent decisions. (3) The red-trash-icon fix now has a concrete mechanism (error usage fence: neutral/outline destructive controls, red only at moment of consequence) for components-and-rules to implement. Continuation carries: (4) The triadic completion arrived from the subject's independent harmony-shape exploration after session close — a re-entry pattern worth normalising: the algorithm generates, the subject's colour-theory instincts audit. (5) The CAM16 regeneration carry now covers the lavender secondary palette (hue ~312, chroma 48) as well."
re-entry-markers:
  predecessor: "colour-system-v1.md"
  continuation-point: "Same-day continuation after typography-system: triadic harmony completion — lavender cold-highlight secondary replacing the desaturated-green derivation, temperature drift named and corrected"
```
