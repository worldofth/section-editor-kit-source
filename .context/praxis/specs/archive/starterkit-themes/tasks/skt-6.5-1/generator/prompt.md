# Generator — skt-6.5-1: Tighten the commented-template convention (no-build-narration rule + callout anti-example)

You are a generator editing one markdown convention document. Your deliverable establishes the
razor that every following task in this phase (skt-6.5-2 … skt-6.5-6) applies when it rewrites the
starter-kit themes' header comments into an **end-user teaching voice**. Get this doc right and the
rest of the phase is mechanical; get it vague and every cluster task re-litigates the line.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## The one file you edit

`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`

**Read it in full first.** It already defines the three-part header comment (config link →
field/data-shape list → inline threading), a Hero worked example in both engine idioms, a terseness
discipline, and a contrast against the *uncommented* `cta-1.blade.php`. You are EXTENDING it, not
rewriting it. Preserve everything that is already there; add the sections below and integrate them
so the document reads as one coherent convention.

**One exception to "preserve everything" — bring the doc's own Hero worked example into compliance.**
The existing Hero example threads `eyebrowIcon` with a design-source cross-reference:
`-> eyebrow accent glyph, raw string (no resolving helper; matches ksIcon)`. That "matches ksIcon"
clause is exactly the kind of cross-reference the no-build/decision-narration rule you are adding
forbids (and which skt-6.5-2 is told to strip from the live hero template). A canonical exemplar must
not model a phrasing its own rule bans. Scrub the `matches ksIcon` clause (and any `Hero.astro` or
other design-source phrasing) from BOTH engine idioms of the preserved Hero example, replacing it with
a teaching-voice note such as `-> eyebrow accent glyph; raw symbol name, degrades gracefully when the
symbol is not in the curated manifest`. This is the ONE edit you make to existing content; everything
else in the doc is preserved and only extended.

## Why this task exists (the gap the doc does not yet close)

Phase 6 confirmed (assumption A6) that the twelve section comments in both themes are *accurate* —
no field-count drift, no wrong shapes. But they were authored in a **praxis-build voice**: they
narrate how the kit was built, not how a developer copying the kit should read it. The convention
doc's terseness discipline catches verbosity, but it does not catch *build/decision narration* — a
comment can be terse and still be archaeology. This task adds the missing rule.

The canonical offender is the live `callout` comment in both themes. Read both verbatim now and keep
them open — they are your anti-example source:

- `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` (header comment block)
- `site/web/app/themes/fieldwork-classic/blocks/callout.php` (header comment block)

It carries phrases like `discovered live in skt-5-6 iteration 1, fixed in iteration 2`,
`confirmed against SectionsField.tsx`, `A8 note: this is the live test of whether…`,
`see this task's handoff for the full outcome record`, and (classic only) a `Parity source:
…blade.php (skt-5-2). Classic PHP twin -- identical …` paragraph. None of that teaches a developer
who is copying the theme anything about the section; all of it records the build.

## What to add to the doc

### 1. A "No build/decision narration" rule (a first-class section)

Add a section (peer to the existing "The terseness discipline") stating the rule plainly: **the
header comment addresses a developer reading and copying the theme, not a reader of the praxis build
history.** It must never contain build archaeology. Enumerate the exact forbidden forms with a short
concrete example of each drawn from the live comments (so the rule is greppable and unambiguous):

- praxis task-id references — `skt-5-6`, `skt-6-1`, `(skt-4-2)`, any `skt-N-N` token;
- iteration / discovery narration — `discovered live`, `iteration 1`, `fixed in iteration 2`,
  `authored proactively`, `first exercise of`;
- source-of-truth build-verification citations — `confirmed against SectionsField.tsx`,
  `verified against RepeaterField.tsx`, `TabsField.tsx line 34`, any `<Name>Field.tsx` /
  `src/types/index.ts` reference cited as evidence of *how the shape was checked* (see the razor
  below — naming a shape is fine, citing the file you checked it against is not);
- assumption-letter notes — `A8 note:`, `A4 note:`, `per assumption A8`, `spec A5`;
- praxis-process cross-references — `see this task's handoff`, `the vocabulary doc's block-12 note
  warns`, `per skt-1-3's documented fallback`;
- cross-theme / cross-build decision archaeology — the callout comment's paragraph about
  `ConfigLoader scopes section discovery … so a sections: [cta-1] restriction always resolved to []
  … the editor's "Add a section" control never rendered` — a design post-mortem, not a template
  reader's need;
- design-source cross-references — `matches Hero.astro, which does not literally draw this glyph`,
  `mirrors the pinned .astro`;
- the classic-twin `Parity source: …blade.php (skt-N-N). Classic PHP twin -- identical …`
  paragraph — the parity is real but it is a build fact; the classic comment stands on its own in
  the teaching voice, identical in *content* to the Blade twin because the field vocabulary is
  identical, not because a comment says so.

### 2. The keep-vs-cut razor (the operational test)

The rule above is not "cut everything technical." Some notes a comment carries are load-bearing for
a developer *modifying the template* and must stay. Give the doc an explicit razor the cluster tasks
can apply mechanically:

> Ask: does a developer who has never seen how this kit was built need this line to **understand,
> render, or safely modify the template**? If yes, keep it (rephrased into the teaching voice). If
> the line only records **how we arrived at the current template**, cut it.

Then make the razor concrete with a KEEP list and a CUT list:

- **KEEP** (rephrase into teaching voice, do not delete the fact): which helper threads a value
  (`via sek_text()`, `via sek_image()`); which sub-key of a compound shape is actually read
  (`primaryCta.url` / `.label`, not the whole object); that a `sections`/`children`/`tabs` value is
  accessed at `$instance['values']['<handle>']` and never `$instance['<handle>']` (this is a real
  trap a copying developer hits — state it as a rule, not as "confirmed against SectionsField.tsx");
  that oembed is resolved theme-side via `wp_oembed_get()`; that `$sekAttr` must be emitted on the
  section root or live-preview fragment-swap breaks; an icon symbol that is intentionally
  unrendered/degrades. These are teaching facts.
- **CUT** (delete entirely): every form in the enumerated list in section 1 — task ids, iteration
  narration, build-verification citations, assumption notes, process cross-refs, decision
  archaeology, design-source cross-refs, the parity-source paragraph.

Make explicit that **cutting voice must not cut accuracy**: the field/type/stored-shape/threading
facts stay exactly as accurate as Phase 6 made them (A6 is not to be regressed). The razor removes
*how we know* and *how we got here*; it never removes *what the field is* or *where it lands*.

### 3. The callout comment as a worked over-narrated anti-example

The doc currently contrasts the convention against an *uncommented* block (`cta-1.blade.php`). Add
the opposite failure mode: an *over-narrated* comment. Under a clearly headed section (e.g.
`## Contrast against an over-narrated comment (the callout block)`):

- Quote the live `callout` header comment (Blade and/or classic) — the worst offending run of lines,
  verbatim, in a fenced block, attributed to the real file. Keep the quote long enough to be
  unmistakably the archaeology voice (the embeddedCta paragraph with the iteration/ConfigLoader
  narration is the strongest single example).
- Show the teaching-voice rewrite it should become: the same three fields (`embeddedCta` /
  `newsletterForm` / `primaryLink`), the same stored shapes, the same threading notes a copying
  developer needs (`embeddedCta` is a `sections` value read at `$instance['values']['heading']`;
  `newsletterForm` is a `shortcode` expanded via `sek_text()` → `do_shortcode()`; `primaryLink` is a
  `link`, only `.url`/`.label` read) — with every task-id, iteration note, assumption note, and
  `…Field.tsx` citation removed. Show it in the same tabular form the Hero worked example uses, so
  the doc has one before/after pair that makes the razor self-evident.
- One line naming the delta: the rewrite is not shorter *because it dropped facts* — it carries the
  identical field/shape/threading facts; it is shorter because it dropped the build history.

## Boundaries

Edit only `commented-template-convention.md`. Do NOT edit the callout templates or any theme file
(that is skt-6.5-5's work) — you only *quote* the callout comment as the anti-example. Do not touch
the vocabulary doc or any config. Do not run git. You do not run validation gates.

## Output

Write the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): the
sections you added, how you integrated them with the existing doc, the exact callout lines you
quoted (with file attribution), and any wording latitude you took vs this prompt (record as a
deviation — phrasing the razor sharply is expected latitude). Then a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
