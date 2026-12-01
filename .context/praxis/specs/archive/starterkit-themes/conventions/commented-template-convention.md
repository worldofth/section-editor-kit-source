# Commented-Template Convention

This document defines the **commented-template convention**: the terse, accurate header comment
every starter-kit section template carries. It is what turns the Fieldwork showcase from a working
theme into a teaching artefact — a developer reads one template and sees exactly how a section's
YAML config maps to its stored data shape and into the markup, without cross-referencing anything
else.

Per the spec's Requirements: "each section template carrying a terse, accurate header comment that
links to its config, lists its fields and their stored data shapes, then threads that data into the
pinned-design markup." Per the Architecture Overview: "the two themes share identical field
definitions, identical data-shape documentation in their comments, and identical Tailwind markup;
they differ only in render syntax." This document pins that convention once so Phase 5 (Sage/Blade —
`skt-5-2` establishes it concretely on the Hero block) and Phase 6 (classic PHP) both apply it
byte-consistently. It also underpins assumption **A6** ("terse header comments stay accurate
without an automated check") — since there is no linter for comment accuracy, the convention's own
discipline is the guard.

**Scope note.** This document defines the convention. It does not author any section template,
`.sek.yml`, config, or theme file — that is Phase 5/6 work. The worked example below is a *reference
comment*, not a claim that `hero.blade.php`/`hero.php` already exist.

---

## The three-part header comment

Every section template's header comment has exactly three parts, in this order:

### 1. Config link

One line pointing from the template back to the section's config, so a reader can jump from
template to config and back. Name the section `handle` and the config file(s) it lives in (the
`.sek.yml` section entry and/or the section's own YAML). Do not restate the whole config — one line
naming where it lives is enough; the field list (part 2) is where the config's content shows up.

### 2. Field + data-shape list

One line per field the template renders. Each line carries three things, in this fixed order:

```
<fieldHandle>  <type>  <stored _sek_data shape>
```

- **`fieldHandle`** — the exact key the template reads off `$data`.
- **`type`** — the SEK field type (`text`, `link`, `gallery`, `tabs`, …).
- **`stored shape`** — what actually lands in `_sek_data` for that type. For scalars this is just
  `string` / `int` / `bool`. For compound and array types, use the shapes pinned in
  `kitchen-sink.blade.php` and the fieldwork vocabulary doc (`.context/praxis/specs/
  starterkit-themes/vocabulary/fieldwork-vocabulary.md`) verbatim — e.g. `link` is
  `{label, type, url, page, pageTitle, anchor, target}`, `gallery` is
  `[{id, url, alt, thumbnail}]`, `children`/`sections` are `Section[]` each `{handle, values: {...}}`
  (accessed as `$child['values']['fieldHandle']`, never `$child['fieldHandle']`), `tabs` nests inner
  fields under tab-handle keys (`$data['tabsHandle']['tabHandle']['fieldHandle']`). This is the
  "how is it stored" half of the comment — a reader should never have to open kitchen-sink or the
  vocabulary doc to know what shape a field arrives in.

### 3. Inline threading

A line (or a few) stating where each field lands in the markup — the "how is it used" half. This
does not need to be per-field if the mapping is obvious from the field-list line's ordering and the
markup immediately below the comment; it exists to name anything non-obvious: which helper threads
the value in (`sek_text()`, `sek_image()`), which sub-key of a compound shape is actually read
(`primaryCta.url` vs. the whole `primaryCta` object), and any field whose render is conditional or
non-literal (an icon symbol name printed as a raw string with no resolving helper, exactly as
kitchen-sink's `ksIcon` field does today — `{{ $data['ksIcon'] ?? 'EMPTY' }}` — since no theme-side
icon-resolution helper exists in the codebase yet; if one is introduced later, the comment updates to
name it).

The three parts are sequential and always in this order — config link, then field/shape list, then
threading — because that is the reading order a developer needs: *where does this come from* →
*what shape does it arrive in* → *where does it go*.

---

## Worked example — Hero block, both engine idioms

The Hero block (`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`,
section 1) is the canonical example — `skt-5-2` establishes the convention concretely on this block
in Phase 5. Handle: `hero`. Fields: `eyebrowIcon` (icon), `eyebrow` (text), `headline` (text),
`intro` (wysiwyg), `backdropImage` (image), `primaryCta` (link), `sectionPadding` (block-padding),
`sectionId` (hidden).

### Blade (`resources/views/blocks/hero.blade.php`)

```blade
{{--
  Config: hero.yaml (section "hero" in .sek.yml)
  Fields:
    eyebrowIcon    icon          string (icon symbol name)                       -> eyebrow accent glyph; raw symbol name, degrades gracefully when the symbol is not in the curated manifest
    eyebrow        text          string                                          -> uppercase eyebrow label
    headline       text          string                                          -> H1 display headline
    intro          wysiwyg       string (HTML)                                   -> intro paragraph, via sek_text()
    backdropImage  image         {id,url,alt,thumbnail}                          -> backdrop image, via sek_image()
    primaryCta     link          {label,type,url,page,pageTitle,anchor,target}    -> CTA pill: href=primaryCta.url, label=primaryCta.label
    sectionPadding block-padding [{breakpoint,start,end}]                        -> responsive vertical section padding
    sectionId      hidden        string (config-set)                             -> section anchor id, e.g. id="hero"
--}}
<section class="section_hero" id="{{ $data['sectionId'] ?? '' }}"{!! $sekAttr !!}>
  <h1 class="heading-style-h1">{!! sek_text($data['headline'] ?? '') !!}</h1>
  <div class="hero_intro">{!! sek_text($data['intro'] ?? '') !!}</div>
  <a href="{{ $data['primaryCta']['url'] ?? '#' }}">{!! sek_text($data['primaryCta']['label'] ?? '') !!}</a>
</section>
```

### Classic PHP (`blocks/hero.php`)

```php
<?php /*
  Config: hero.yaml (section "hero" in .sek.yml)
  Fields:
    eyebrowIcon    icon          string (icon symbol name)                       -> eyebrow accent glyph; raw symbol name, degrades gracefully when the symbol is not in the curated manifest
    eyebrow        text          string                                          -> uppercase eyebrow label
    headline       text          string                                          -> H1 display headline
    intro          wysiwyg       string (HTML)                                   -> intro paragraph, via sek_text()
    backdropImage  image         {id,url,alt,thumbnail}                          -> backdrop image, via sek_image()
    primaryCta     link          {label,type,url,page,pageTitle,anchor,target}    -> CTA pill: href=primaryCta.url, label=primaryCta.label
    sectionPadding block-padding [{breakpoint,start,end}]                        -> responsive vertical section padding
    sectionId      hidden        string (config-set)                             -> section anchor id, e.g. id="hero"
*/ ?>
<section class="section_hero" id="<?= esc_attr($data['sectionId'] ?? '') ?>"<?= $sekAttr ?>>
  <h1 class="heading-style-h1"><?= sek_text($data['headline'] ?? '') ?></h1>
  <div class="hero_intro"><?= sek_text($data['intro'] ?? '') ?></div>
  <a href="<?= esc_url($data['primaryCta']['url'] ?? '#') ?>"><?= sek_text($data['primaryCta']['label'] ?? '') ?></a>
</section>
```

**Parity.** The two comment blocks carry byte-identical field/shape/threading content — same
handles, same types, same stored shapes, same "renders as" descriptions, in the same order. Only
two things differ: the comment syntax (`{{-- ... --}}` vs. `<?php /* ... */ ?>`) and the markup's
threading idiom (`{!! sek_text(...) !!}` / Blade `{{ }}` echo vs. `<?= sek_text(...) ?>` / raw
`<?= ?>` echo). A reader who has seen one engine's comment can read the other engine's comment
without re-deriving anything about the section's data shape.

---

## The terseness discipline

The comment is **terse and accurate**, not verbose. It lists fields, shapes, and threading in a
compact tabular form — it does not narrate paragraphs explaining *why* a field exists or *how* the
editor UI works. Per assumption A6, there is no automated check for comment accuracy; the terseness
discipline is itself the guard, because a short comment is cheap to keep in sync with the template
it sits on top of, and a long one drifts. **Accuracy matters more than completeness of prose** — a
comment that names every field correctly in three lines is worth more than one that spends ten lines
on two fields and goes stale on the third.

**Good** (from the Hero example above):

```
    headline   text   string   -> H1 display headline
```

**Too verbose** (do not do this):

```
    headline: This field is a simple text input that the editor can use to
    set the main heading of the hero section. It's rendered as an H1 tag
    at the top of the block, styled with the heading-style-h1 utility class
    from the design system. Editors should keep headlines under about ten
    words for the layout to look right.
```

The verbose version explains editorial guidance (word count), design-system trivia (the utility
class name — that's visible in the markup two lines down, not a comment's job to restate), and
narrates in full sentences what the compact form says in one line. None of that is wrong
information, but it is not the header comment's job — it is the kind of content that belongs in a
design system doc or an editor-facing field description, not a template's terse config→shape→markup
pointer. If a template author finds themselves writing "this field is used to..." or "editors
should...", that is the signal to cut back to the tabular form.

---

## No build/decision narration

The terseness discipline above catches verbosity, but it does not catch a second failure mode: a
comment can be short and *still* be archaeology. **The header comment addresses a developer reading
and copying the theme, not a reader of the praxis build history.** It must never contain build
archaeology — a reference to the task or process that produced the template, the iteration history
that arrived at the current shape, the assumption-numbering system that drove a design decision, or a
cross-theme/cross-build narrative about why something was rejected.

Every forbidden form below is quoted verbatim from a live template header comment so the rule is
greppable and unambiguous. Most are drawn from the live `callout` header comment (Blade:
`site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php`; classic:
`site/web/app/themes/fieldwork-classic/blocks/callout.php`); the one exception (design-source
cross-references, below) is attributed to its own real source in place, since callout does not
carry that particular form:

- **Praxis task-id references** — any `skt-N-N` token, e.g. `discovered live in skt-5-6 iteration
  1, fixed in iteration 2`.
- **Iteration / discovery narration** — `discovered live`, `iteration 1`, `fixed in iteration 2`,
  `authored proactively`, `first exercise of`.
- **Source-of-truth build-verification citations** — `confirmed against SectionsField.tsx`,
  `verified against RepeaterField.tsx`, `TabsField.tsx line 34`, or any `<Name>Field.tsx` /
  `src/types/index.ts` reference cited as evidence of *how the shape was checked*. (Naming the shape
  itself is fine — see the razor below; citing the file you checked it against is not.)
- **Cross-template precedent citations** — citing another live template's rendering as
  justification/precedent, distinct from citing a `Field.tsx`/type file as shape-verification
  evidence (previous bullet): `Matches cta-1.blade.php's own \`cta_shortcode\` precedent ({!!
  sek_text($data['cta_shortcode'] ?? '') !!}) exactly.`, `matching hero.blade.php's primaryCta
  precedent`, `Matches the Sage twin's cta-1.blade.php precedent exactly.`, `matching hero.php's
  primaryCta precedent`, and `this theme's own render.php precedent (...)`. Naming what a field is
  and how it renders stands on its own; citing another template as the reason to believe it is a
  build-time cross-check, not a teaching fact.
- **Assumption-letter notes** — `A8 note:`, `A4 note:`, `per assumption A8`, `spec A5`.
- **Praxis-process cross-references** — `see this task's handoff for the full outcome record`, `the
  vocabulary doc's block-12 note warns`, `per skt-1-3's documented fallback`.
- **Cross-theme / cross-build decision archaeology** — the callout comment's paragraph explaining
  that `ConfigLoader scopes section discovery … so a sections: [cta-1] restriction always resolved
  to [] … the editor's "Add a section" control never rendered` — a design post-mortem, not a
  template reader's need.
- **Design-source cross-references** — phrasing like `matches Hero.astro, which does not literally
  draw this glyph` — verbatim from the live `hero.blade.php` (line 4) / `hero.php` (line 5), **not**
  from the callout comment and **not** from this document's own prior Hero worked example (which
  carried a different design-source clause, `matches ksIcon`, referencing the kitchen-sink `ksIcon`
  field rather than a pinned `.astro` file — now scrubbed; see the corrected `eyebrowIcon` line
  above) — or similar `mirrors the pinned .astro`-style phrasing generally.
- **The classic-twin parity-source paragraph** — `Parity source: …blade.php (skt-N-N). Classic PHP
  twin -- identical …`. The parity is real, but it is a build fact; the classic comment stands on its
  own in the teaching voice, identical in *content* to the Blade twin because the field vocabulary is
  identical, not because a comment says so.

## The keep-vs-cut razor

The no-narration rule is not "cut everything technical." Some notes a comment carries are
load-bearing for a developer *modifying the template* and must stay. Apply this razor mechanically:

> Ask: does a developer who has never seen how this kit was built need this line to **understand,
> render, or safely modify the template**? If yes, keep it (rephrased into the teaching voice). If
> the line only records **how we arrived at the current template**, cut it.

**KEEP** (rephrase into teaching voice, do not delete the fact):

- Which helper threads a value (`via sek_text()`, `via sek_image()`).
- Which sub-key of a compound shape is actually read (`primaryCta.url` / `.label`, not the whole
  object).
- That a `sections`/`children`/`tabs` value is accessed at `$instance['values']['<handle>']` and
  never `$instance['<handle>']` — this is a real trap a copying developer hits; state it as a rule,
  not as "confirmed against SectionsField.tsx".
- That oembed is resolved theme-side via `wp_oembed_get()`.
- That `$sekAttr` must be emitted on the section root or live-preview fragment-swap breaks.
- An icon symbol that is intentionally unrendered/degrades.

These are teaching facts — they survive into the rewritten comment, just without the citation of how
they were established.

**CUT** (delete entirely): every form enumerated in "No build/decision narration" above — task ids,
iteration narration, build-verification citations, cross-template precedent citations, assumption
notes, process cross-refs, decision archaeology, design-source cross-refs, the parity-source
paragraph.

**Cutting voice must not cut accuracy.** The field/type/stored-shape/threading facts stay exactly as
accurate as Phase 6 made them (A6 is not to be regressed). The razor removes *how we know* and *how
we got here*; it never removes *what the field is* or *where it lands*.

---

## Contrast against an over-narrated comment (the callout block)

The `cta-1.blade.php` contrast below shows the *undercommented* failure mode. The opposite failure
mode is *over-narrated* — a comment so busy recording the build that a developer copying the theme
has to wade through archaeology to find the three facts that actually matter. The canonical offender
is the live `callout` header comment, quoted here verbatim:

```blade
{{--
  Config: callout.yaml (section "callout" in .sek.yml)
  Block 12 reworked per assumption A8: global-section dropped (stays premium), replaced by
  sections + shortcode + link (three fields, not the original four).
  Fields:
    embeddedCta    sections (restricted to cta)    array of section instances, [{handle, values: {...}}]
                   -> left-column heading + body, sourced from the FIRST embedded cta instance's
                   values.heading / values.description. Accessed as $instance['values']['heading'],
                   NEVER $instance['heading'] -- confirmed against SectionsField.tsx (Section shape
                   is {id, handle, values: {...}}, the same values-nesting as children/tabs) and the
                   kitchen-sink ksSections precedent (kitchen-sink.blade.php: $section['values']).
                   Restricted to `sections: [cta]` -- cta.yaml, a fieldwork-LOCAL section (see that
                   file's header comment), NOT sage's cta-1. ConfigLoader scopes section discovery
                   to the active theme (get_template_directory()); fieldwork is not a child theme of
                   sage, so a `sections: [cta-1]` restriction here always resolved to [] and the
                   editor's "Add a section" control never rendered (AddComponentButton.tsx returns
                   null when availableSections.length === 0) -- discovered live in skt-5-6 iteration
                   1, fixed in iteration 2 by authoring cta.yaml/cta.blade.php inside this theme.
    newsletterForm shortcode                       {tag, atts, content?}
                   -> right-column newsletter form, expanded via sek_text() -> sek_compose_
                   shortcode_value() -> do_shortcode(). ZERO custom form markup is authored here --
                   whatever the stored tag resolves to (registered form plugin, or the raw
                   [tag]...[/tag] string when unregistered, per skt-1-3's documented fallback) IS
                   the render. Matches cta-1.blade.php's own `cta_shortcode` precedent
                   ({!! sek_text($data['cta_shortcode'] ?? '') !!}) exactly.
    primaryLink    link                             {label,type,url,page,pageTitle,anchor,target}
                   -> "Start a project" primary CTA button; only .url/.label read, matching
                   hero.blade.php's primaryCta precedent

  A8 note: this is the live test of whether the reworked three-field set carries a believable
  closing-CTA showcase against the pinned Callout.astro (dark full-bleed band: closing CTA left +
  newsletter signup right). Held as designed field-set-wise; the embeddedCta field's restriction
  target was corrected in iteration 2 (cta-1 -> cta, both fieldwork-local) to make it genuinely
  reachable in the live editor -- see this task's handoff for the full outcome record.
--}}
```

*(`site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php`, header comment,
verbatim.)*

Here is the teaching-voice rewrite it should become — same three fields, same stored shapes, same
threading facts a copying developer needs, in the convention's tabular form:

```blade
{{--
  Config: callout.yaml (section "callout" in .sek.yml)
  Fields:
    embeddedCta    sections (restricted to cta)    [{handle, values: {...}}]                   -> left-column heading + body, from the first embedded cta instance's values.heading / values.description; accessed as $instance['values']['heading'], never $instance['heading']
    newsletterForm shortcode                       {tag, atts, content?}                        -> right-column newsletter form, expanded via sek_text() -> do_shortcode(); the render is whatever the stored tag resolves to (a registered form plugin, or the raw [tag]...[/tag] string when unregistered)
    primaryLink    link                            {label,type,url,page,pageTitle,anchor,target} -> "Start a project" primary CTA button; only .url/.label read
--}}
```

**The delta.** The rewrite is not shorter *because it dropped facts* — it carries the identical
field/shape/threading facts as the archaeology version above (same three fields, same stored shapes,
same "renders as" descriptions). It is shorter because it dropped the build history: the block-12
rework note, the task ids, the iteration count, the `SectionsField.tsx`/`kitchen-sink` verification
citations, the ConfigLoader cross-theme post-mortem, the `skt-1-3` fallback cross-reference, the
`cta-1.blade.php` precedent citation, and the entire A8-note paragraph.

---

## Contrast against `cta-1.blade.php`

`site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` is a real, currently uncommented
block — the contrast case this convention exists to fix. Its body threads `$data['heading']`,
`$data['primary_button_url']`, `$data['secondary_button_text']`, `$data['image']`, and
`$data['cta_shortcode']` into Webflow-style markup with zero explanation of where those handles come
from, what type each field is, or what shape each arrives in. A reader has to already know (or go
find) that `cta_shortcode` is a `shortcode` field storing `{tag, atts, content?}`, or that `image` is
a `{id, url, alt, thumbnail}` object rather than a URL string.

Adding the convention's header comment to `cta-1.blade.php` (illustrative only — this file is not
edited by this task) would look like:

```blade
{{--
  Config: cta-1.yaml (section "cta-1" in .sek.yml)
  Fields:
    heading                 text        string                  -> H2 heading
    description             textarea    string                  -> supporting paragraph
    primary_button_text     text        string                  -> primary button label
    primary_button_url      url         string                  -> primary button href
    secondary_button_text   text        string                  -> secondary button label
    secondary_button_url    url         string                  -> secondary button href
    image                   image       {id,url,alt,thumbnail}  -> right-column image, via sek_image()
    cta_shortcode           shortcode   {tag, atts, content?}   -> expanded inline, via sek_text() -> do_shortcode()
--}}
```

That is the delta this document makes concrete for a Phase 5/6 author porting an existing,
uncommented block: eight fields, eight lines, one comment block — no prose, no restated markup,
just the config pointer, the field/shape list, and enough threading notes (`cta_shortcode` expands
through `do_shortcode()`, `image` is an id not a URL) to remove the need to go read the field
component source to understand the template.
