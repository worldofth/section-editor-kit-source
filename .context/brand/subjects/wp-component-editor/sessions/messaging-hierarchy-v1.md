# Session: messaging-hierarchy — wp-component-editor — v1

This session synthesised SEK's messages into a five-level hierarchy, pulling the accumulated verbal body and the foundation into a message structure marketing, sales, and product communications can derive from without contradiction. Because the foundation is unusually rich for this framework, the session ran as synthesise-and-pressure-test: a candidate hierarchy was drafted from the foundation and features, then run through the framework's disciplines (competitor substitution, strip-the-marketing-language, aspiration-vs-evidence, billboard prune-to-three). The most consequential work was the maker's two corrections to the key messages, which sharpened them from plausible-but-soft claims into the ones that are actually differentiating.

## purpose-values

The purpose was confirmed in the maker's voice: meaning is the carrier of value, and because the standard WordPress stack erodes section-meaning across every handover it destroys the value the maker built, so SEK exists so that the value a maker builds into their sections survives into the client's daily operation of the site. Four values were named, each bound to observable feature-evidence rather than left as aspiration: agency-distribution-by-design (the editor UI is theme-authored via config; sections present their meaning legibly; bounded option-sets); don't-lose-value (lost-values recovery, reconciliation-on-mount, per-section migrations, non-blocking validation); source-of-truth-not-copy (git-versioned YAML co-located with the theme, PR-reviewable, no database drift); and bounded-options / invisible-at-mastery (curated field and section sets, predict-the-learning-cost, the tool receding as competence grows).

## key-messages

Five candidates were run through the competitor-substitution test, and the two corrections the maker made are the heart of the session. The initial second message, "the meaning you build into a section survives every handover," was reframed: the maker noted that data-loss is not really what handover is about. The real story is concern-unification through co-location. Everything about a section lives in one place, so the dev builds with the whole section in view instead of juggling template, data, frontend, and editor UI across scattered locations, and that focus is what lets meaning translate cleanly through the handover to the editor. The lost-values and reconciliation features are the safety net (a proof point), not the headline. The third message, "you design the editor your content team uses," was also corrected: ACF can build a custom editor too, so that is not the clean differentiator. The real one is that the section is a first-class, built-in primitive in SEK, where ACF makes you assemble the equivalent from custom fields and pay for the parts; ACF has something section-adjacent but it is not its core concept, whereas with SEK it is the whole point.

The pruned trio, led by the concern-unification message at the maker's direction, is: (1, lead) one place to build a section, with the whole thing in view, so focus stays on the work and meaning carries through to the editor; (2) config as source of truth in version control, git-versioned and PR-reviewable with no database drift; and (3) sections are a built-in primitive, not one you assemble out of custom fields. The "sections are first-class" claim sits above these as the umbrella positioning line (the coined category), and the bounded-options claim demotes to a proof point under the agency message.

## proof-points

Each key message was stripped of marketing language and paired with concrete evidence, then classified against the aspiration-vs-evidence split, which matters acutely because SEK is pre-launch. The leading concern-unification message is evidenced by co-located config (`.wce.yml` at the theme root, each section's YAML beside its Blade template, content configs in one folder), recursive nesting composed end-to-end in the editor, and the safety net of lost-values recovery, reconciliation-on-mount, per-section migrations, and non-blocking validation. The source-of-truth message is evidenced by git-versioned YAML, diffable PR-reviewable config changes, and three JSON Schemas validated in CI. The built-in-primitive message is evidenced by the section as the native unit (section types, recursive nesting, clipboard, global sections), fields composing inside sections rather than as loose fields, and the architectural contrast with faking a section out of ACF repeaters and groups. The honest headline is that almost all of SEK's proof is feature-evidenced and architectural, real the day it launches; the only aspirational layer is social proof (adoption numbers, testimonials, case studies), which cannot be claimed pre-launch. The messaging-integrity rule for launch copy follows: lead with the architectural proofs, which are strong, and do not manufacture social proof that does not yet exist.

## ctas-by-audience

The CTA work corrected an initial single-funnel assumption. The maker observed that devs do not share one first step: some are research-first (read, watch, and research before installing, to grasp what they are getting), some are try-first (demo and get a feel, then read), and some are docs-first (scan the menu titles and the first few articles). All are valid and build on each other but differ in order. So the CTA model offers parallel doors rather than a funnel: read (a how-it-works / architecture piece), watch (a short demo), browse docs (strong menu titles and strong first articles), and install the free, fully-usable plugin as the highest-conviction step but not a forced first move. This is itself an all-options-on-display and content-as-Caregiver move applied to the funnel. The editor is a dev-mediated segment reached through the dev with a "see what editing in sections feels like" walkthrough, and the business owner is deprioritised (the decision is delegated to the dev), reached only indirectly.

## raskin-arc

The optional strategic-narrative arc was tested and confirmed real rather than forced. The undeniable change is that AI has become a primary implementation audience: devs now build with AI daily, and that is not reversing. The winners are systems whose meaning is externalised, articulated, and co-located so AI can reason about it; the losers are stacks whose meaning is scattered across the database, JSON exports, and tribal knowledge. The promised land is sections whose meaning is legible and in one place, which both a new dev and an AI can pick up and extend correctly. The obstacle is the standard WordPress stack fragmenting section-meaning across locations no human or model can reliably reconstruct. The magic gift is that SEK's grammar trains the externalisation discipline as a side-effect of use, making the maker AI-ready by construction rather than by extra effort. The maker confirmed this feels real and added a forward signal: co-located, legible files are exactly what AI values, and an AI WordPress plugin for content-population and editor tasks would be a natural pairing with SEK. That pairing is recorded as a future direction, not a claim made today.

---

```yaml
questions-deployed:
  - id: foundational-why-and-observable-evidence
    lens: purpose-values
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Purpose confirmed in the maker's voice; four values each bound to observable feature-evidence"
  - id: key-message-competitor-test
    lens: key-messages
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Message 3 revised: 'you design the editor' fails the test (ACF can too); real differentiator is 'sections are a built-in primitive you don't assemble'"
  - id: key-message-pruning-to-three
    lens: key-messages
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Pruned to three, led by concern-unification/co-location; 'sections first-class' becomes the umbrella; bounded-options demotes to a proof point"
  - id: proof-point-strip-the-marketing-language
    lens: proof-points
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Lost-values/reconciliation reframed from headline to safety-net proof under the concern-unification message"
  - id: proof-point-gap-between-aspiration-and-evidence
    lens: proof-points
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Proof is overwhelmingly feature-evidenced/architectural (strong at launch); social proof is the only aspirational layer and must not be manufactured pre-launch"
  - id: audience-segment-cta-map
    lens: ctas-by-audience
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "No single first step: devs split research-first / try-first / docs-first, so parallel doors (read/watch/docs/install) replace a single funnel"
  - id: undeniable-market-change-probe
    lens: raskin-arc
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "AI-as-primary-implementation-audience confirmed real; forward signal: an AI content-population/editor-assist plugin as a natural SEK pairing"
lenses-touched:
  - purpose-values
  - key-messages
  - proof-points
  - ctas-by-audience
  - raskin-arc
logic-treatment-tags:
  - artefact-name: "Purpose — meaning is the carrier of value; SEK exists so the value a maker builds survives into the client's daily operation"
    tag: logic
    rationale: "The foundational why the whole hierarchy hangs from"
  - artefact-name: "Four evidenced values (agency-distribution-by-design, don't-lose-value, source-of-truth-not-copy, bounded-options/invisible-at-mastery)"
    tag: logic
    rationale: "Values with observable feature-evidence rather than aspiration"
  - artefact-name: "Three key messages: lead one-place-to-build/concern-unification; config as source of truth in version control; sections as a built-in primitive; umbrella sections-first-class"
    tag: logic
    rationale: "The competitor-tested positioning claims marketing, sales, and product comms derive from"
  - artefact-name: "Messaging-integrity rule: lead with feature/architectural proofs; do not manufacture social proof pre-launch"
    tag: logic
    rationale: "Prevents overclaiming and protects credibility with a skeptical dev audience"
  - artefact-name: "CTA model: parallel doors (read / watch / browse docs / install-free) matched to dev learning-order diversity"
    tag: logic
    rationale: "An all-options-on-display and content-as-Caregiver structure; install is the conviction step, not a forced first move"
  - artefact-name: "Raskin arc: AI as a primary implementation audience; SEK's externalisation discipline equals AI-readiness by construction"
    tag: logic
    rationale: "The confirmed strategic-narrative frame, real rather than forced"
  - artefact-name: "Future direction: an AI content-population/editor-assist plugin as a natural SEK pairing"
    tag: treatment
    rationale: "Forward-looking; not shipped and not a claim made today, but it strengthens the arc's magic-gift"
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Core message"
  - foundation-section: "Positioning statement"
  - foundation-section: "Audience"
  - foundation-section: "Brand narrative"
session-retrospective-notes: "Messaging hierarchy synthesised from the foundation and features. Purpose: meaning is the carrier of value; SEK exists so the maker's value survives into the client's daily operation. Four evidenced values. Three competitor-tested key messages, LED by concern-unification/co-location ('one place to build; meaning stays whole'): the maker corrected the initial 'meaning survives handover' framing, which pointed at data-loss rather than the real story (co-location reduces creation-complexity and keeps the dev focused, so meaning translates cleanly to the editor). Message 3 was revised from 'you design the editor' (ACF can too) to 'sections are a built-in primitive you don't assemble' (the true differentiator vs ACF, where the section concept isn't the core). Proof points are overwhelmingly feature-evidenced/architectural (strong at launch); social proof is the only aspirational layer and must not be manufactured pre-launch. CTA model uses parallel doors (read/watch/docs/install) matched to dev learning-order diversity rather than a single funnel. Raskin arc confirmed real: AI as a primary implementation audience, where SEK's externalisation discipline equals AI-readiness by construction; a future AI content-population/editor-assist plugin noted as a natural pairing (forward direction, not a current claim). Downstream: ai-voice inherits this messaging spine."
re-entry-markers: null
```
