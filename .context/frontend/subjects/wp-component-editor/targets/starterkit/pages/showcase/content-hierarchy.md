# Priority Guide — showcase

Content and elements for `showcase`, sorted by hierarchy from top to bottom. No colour, no real font,
no final visual treatment — if it starts looking designed, stop. This page is the starter kit's single
page, and its job is to exercise SEK's full field vocabulary as rendered front-end output. Each block
below is a believable content type whose stored field values render as content; between them the blocks
cover every field type SEK ships (the 36 non-`password` types in `kitchen-sink.yaml`). The design lens
is the field's *output* (the data the template renders), not its editor control: a `range` (dual) is
two stored numbers rendered as a band, not a slider on the page; a `switch` is a boolean rendered as a
badge; a `checkbox` is an array rendered as a ticked list. The demo content is grounded in one
fictional Roots and Sage studio, Fieldwork, so the page reads as a real theme; framing copy follows the
brand voice, and the per-block sample data is realistic demo content, not placeholder lorem. The
numbering is the hierarchy; how each block lays out is the downstream `wireframe` route's job, and the
mapping of these blocks onto section YAML plus Blade templates is section-altitude work below this
stage.

```yaml
page: "showcase"
sitemap-ref: "showcase"
grounded-in:
  - ".context/brand/subjects/wp-component-editor/system/voice.yaml"
  - ".context/discovery/subjects/wp-component-editor/foundation.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/conversion-hub-v1.md"
  - ".context/marketing/subjects/wp-component-editor/cycles/2026-h2/sessions/pillar-cluster-architecture-v1.md"
  - "site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml"
  - "features-summary.md"
```

## 1. Hero

The page-opening statement. Renders `text` (headline), `wysiwyg` (intro), `image` (backdrop), `link`
(primary CTA), `icon` (eyebrow accent), `block-padding` (responsive section spacing), and a config-set
`hidden` value used as the section anchor id (developer-set, not editable in the editor).

- Eyebrow: "Web studio"
- Headline: "We build WordPress sites that outlast their launch."
- Intro: "Fieldwork is a small Roots and Sage studio. We design, build, and hand over sites the people who run them can actually keep using."
- Primary CTA: "See our work"
- Anchor id (config-set): `hero`

## 2. Feature highlights

What the studio does, as a repeating set of items. Renders `repeater` (the rows), each row carrying
`icon` + `text` (title) + `textarea` (description).

- Design — "Interface and brand work grounded in how the site will actually be run."
- Build — "Roots and Sage front ends, version-controlled and reviewable."
- Care — "Handover and support that keep the site legible after we leave."

## 3. Media / showreel

Visual proof of the work. Renders `gallery` (project images), `oembed` (an embedded studio reel),
`file` (a downloadable deck), and `image`.

- Gallery: six project shots (Ridgeline Coffee, Atlas Bikes, Bench Works, and others)
- Reel: a 90-second studio showreel (embedded video)
- File: "Download our capabilities deck (PDF)"

## 4. Testimonial

Social proof. Renders `wysiwyg` (the quote), `text` (attribution), `image` (portrait), and `range`
(single) as a rating out of five.

- Quote: "They handed over a site our editor understood on day one. Nothing got lost."
- Attribution: "Priya Nandakumar, Ridgeline Coffee"
- Rating: 5 of 5

## 5. Team / people

The studio's people, as inline child sections. Renders `children` (the cards), each carrying `image`
(headshot), `text` (name and role), `email` (mailto), `url` (profile link), and `select` (single) as a
department tag.

- Sam Ellery — Design lead — sam@fieldwork.studio — /team/sam — Design
- Marco Reyes — Engineering — marco@fieldwork.studio — /team/marco — Engineering
- Jen Okafor — Support — jen@fieldwork.studio — /team/jen — Care

## 6. Pricing plans

Commercial offer. Renders `number` (price), `button-group` (a per-project / retainer period label),
`switch` (a "Most popular" badge shown or hidden), `checkbox` (a ticked list of what's included),
`color` (a per-plan accent), and `link` (choose-plan CTA).

- Starter — £2,400 per project — included: Discovery, Design, Build — CTA "Choose Starter"
- Studio — £6,000 per project — Most popular — included: Discovery, Design, Build, 3-month care — CTA "Choose Studio"
- Partner — custom — included: everything in Studio plus an ongoing retainer — CTA "Talk to us"
- Period toggle label: "Per project / Monthly retainer"

## 7. Job listing

A careers vacancy. Renders `range` (dual) as a salary band, `radio` as the contract type, and `select`
(multiple) as a skills tag set.

- Role: "Front-end developer (Roots/Sage)"
- Salary band: £40k–£55k
- Contract type: Full-time
- Skills: Sage, Blade, TypeScript, WordPress
- Apply link: "Apply for this role"

## 8. Event / schedule

An upcoming event. Renders `calendar` (date), `time` (start), `datetime` (doors open), and `date-range`
(a multi-day run).

- Title: "Studio open house"
- Date: 12 September 2026
- Doors open: 12 September 2026, 6:00pm
- Starts: 6:30pm
- Runs: 12–13 September 2026

## 9. Tabbed details / FAQ

Grouped detail content. Renders `tabs` (the named groups), each tab carrying `text` (heading) +
`wysiwyg` (body).

- Process — "How an engagement runs, from discovery to handover."
- Tech — "Roots, Sage, Blade, and version-controlled section config."
- Handover — "What you get on day one, and how the site stays legible after."

## 10. Related articles

Reference content pulled from the blog. Renders `post-object` (referenced posts), `taxonomy` (term
tags), `user` (the author), and `menu` (a "More reading" navigation menu).

- Posts: "Why we split concerns by section", "Config that lives in git", "Nothing gets lost on handover"
- Tags: Architecture, Roots, Handover
- Author: Sam Ellery
- Menu: "More reading"

## 11. Find us

Contact and location. Renders `location` / `address` (a rendered studio address), `map` (a pin),
`email` (mailto), and `text` (phone).

- Address: "Unit 4, Bench Works, Bristol BS1"
- Map: pin at the studio
- Email: hello@fieldwork.studio
- Phone: +44 117 000 0000

## 12. Reusable callout

The closing call to action, built from reusable content. Renders `global-section` (a referenced
"Start a project" global), `sections` (an embedded CTA section), `shortcode` (a newsletter signup
form), and `link` (the primary action).

- Heading: "Start a project with us."
- Body: "Tell us what you are building and we will come back with a plan."
- Newsletter: "Get occasional notes on building sites that last." (signup form via shortcode)
- Primary link: "Start a project"

<!--
Field-output coverage (36 non-password types across the 12 blocks):
text 1,2,3,6,9,11 · email 3,11 · url 3 · number 6 · textarea 2 · wysiwyg 1,4,9 ·
select-single 3 · select-multiple 7 · radio 7 · checkbox 6 · switch 6 · button-group 6 ·
calendar 5 · datetime 5 · date-range 5 · time 5 · color 6 · range-single 4 · range-dual 7 ·
children 3 · repeater 2 · tabs 9 · sections 12 · image 1,3,4 · file 3 · gallery 3 · link 1,6,12 ·
block-padding 1 · icon 1,2 · hidden 1 · post-object 10 · taxonomy 10 · user 10 · menu 10 ·
address 11 · map 11 · location 11 · oembed 3 · shortcode 12 · global-section 12
-->
