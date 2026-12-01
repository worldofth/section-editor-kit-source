# Content — showcase-page-01

The grounded copy this design carries, block by block, sourced from the page's
`content-hierarchy.md` and the fictional Fieldwork studio demo content (not
lorem). Each block renders a believable content type whose stored field values
render as front-end output; together the twelve blocks exercise the 36
non-`password` field types SEK ships. The design lens is the field's *output*
(the data the template renders), not its editor control.

## 1. Hero — `text` `wysiwyg` `image` `link` `icon` `block-padding` `hidden`(anchor)
- Eyebrow: "Web studio"
- Headline: "We build WordPress sites that outlast their launch."
- Intro: "Fieldwork is a small Roots and Sage studio. We design, build, and hand over sites the people who run them can actually keep using."
- Primary CTA: "See our work"
- Anchor id (config-set): `hero`

## 2. Feature highlights — `repeater` → `icon` `text` `textarea`
- Design — "Interface and brand work grounded in how the site will actually be run."
- Build — "Roots and Sage front ends, version-controlled and reviewable."
- Care — "Handover and support that keep the site legible after we leave."
- Section header: "Design, build, and care"

## 3. Media / showreel — `gallery` `oembed` `file` `image`
- Gallery: six project shots (Ridgeline, Atlas, Bench, +3 more)
- Reel: a 90-second studio showreel (embedded oembed video)
- File: "Download our capabilities deck (PDF)"
- Eyebrow: "Selected work"

## 4. Testimonial — `wysiwyg` `text` `image` `range`(single, as rating)
- Quote: "They handed over a site our editor understood on day one. Nothing got lost."
- Attribution: "Priya Nandakumar, Ridgeline Coffee"
- Rating: 5 of 5

## 5. Team / people — `children` → `image` `text` `email` `url` `select`(single)
- Sam Ellery — Design lead — sam@fieldwork.studio — /team/sam — Design
- Marco Reyes — Engineering — marco@fieldwork.studio — /team/marco — Engineering
- Jen Okafor — Support — jen@fieldwork.studio — /team/jen — Care
- Section header: "A small studio"

## 6. Pricing plans — `number` `button-group` `switch` `checkbox` `color` `link`
- Period toggle (button-group): "Per project / Monthly retainer"
- Starter — £2,400 per project — Discovery, Design, Build — CTA "Choose Starter"
- Studio — £6,000 per project — Most popular (switch) — Discovery, Design, Build, 3-month care — CTA "Choose Studio"
- Partner — Custom — Everything in Studio, Ongoing retainer — CTA "Talk to us"
- Section header: "Three ways to work together"

## 7. Job listing — `range`(dual, salary) `radio`(contract) `select`(multiple, skills)
- Role: "Front-end developer (Roots/Sage)"
- Salary band: £40k–£55k
- Contract type: Full-time
- Skills: Sage, Blade, TypeScript, WordPress
- Apply link: "Apply for this role"

## 8. Event / schedule — `calendar` `time` `datetime` `date-range`
- Title: "Studio open house"
- Doors: 6:00pm · Starts: 6:30pm
- Runs: 12–13 September 2026

## 9. Tabbed details / FAQ — `tabs` → `text` `wysiwyg`
- Process (active) — "How an engagement runs, from discovery to handover. We start by understanding how the site will be run, then design and build in reviewable steps, and hand over something the team can keep using."
- Tech, Handover (tabs, inactive in the static render)

## 10. Related articles — `post-object` `taxonomy` `user` `menu`
- Posts: "Why we split concerns by section", "Config that lives in git", "Nothing gets lost on handover"
- Tags: Architecture, Roots, Handover
- Author: Sam Ellery
- Menu: "More reading"
- Section header: "From the studio"

## 11. Find us — `location`/`address` `map` `email` `text`(phone)
- Address: "Unit 4, Bench Works, Bristol BS1"
- Email: hello@fieldwork.studio
- Phone: +44 117 000 0000

## 12. Reusable callout — `global-section` `sections` `shortcode` `link`
- Heading: "Start a project with us."
- Body: "Tell us what you are building and we will come back with a plan."
- Newsletter (shortcode): "Get occasional notes on building sites that last."
- Primary link: "Start a project"
