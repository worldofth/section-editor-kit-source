# Generator — ds-11-1: Dedupe the redundant frontend-render image on handles-and-blade

You are a generator editing one docs-site content page to remove a redundant screenshot and
make its point in prose instead, then reconciling the screenshot manifest for the dropped
embed. The core-concepts page `handles-and-blade.mdx` currently embeds TWO live
frontend-render shots — one from the free (plain-PHP) showcase and one from the premium
(Sage/Blade) showcase — to illustrate that the render contract produces the same markup in
either theme kind. But both shots show the *same rendered output*: the whole point of the page
is that the output is identical and only the code differs. The second image is therefore
redundant — the identical-output point is better made in words. This is a small
prose/consistency edit plus a manifest reconcile — no new pages, no new screenshots, no
capture.

Working directory: `/data/projects/wp-component-editor/`.

## The edit (handles-and-blade.mdx)

Target file: `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`. Read it first —
do not assume line numbers, they may have shifted.

The relevant region is the paragraph after the PHP/Blade `<Tabs>` block that currently reads
(approximately):

> The contract renders identically wherever it runs — a plain-PHP theme like
> `starterkit-classic` and a Sage/Blade theme both produce the same markup from the same
> `$data`/`$sekAttr` pair. Here's the hero section rendered live on the free, plain-PHP
> showcase:
>
> `![… frontend-render-free-hero.png]`
>
> And a further-down section rendered live on the premium, Sage/Blade showcase:
>
> `![… frontend-render-premium-cta.png]`

Make these changes:

- **Remove the second embed** — delete the `frontend-render-premium-cta.png` image line AND
  its lead-in sentence ("And a further-down section rendered live on the premium, Sage/Blade
  showcase:"). Nothing else should reference that image on this page.
- **Keep the first embed** — `frontend-render-free-hero.png` and its lead-in stay.
- **Reword the surrounding prose so the identical-output point is made in WORDS** — the page
  should now say plainly that a plain-PHP theme and a Sage/Blade theme produce byte-identical
  frontend output from the same `$data`/`$sekAttr` pair, so a single rendered example suffices:
  the difference between the two theme kinds is the *template code* (shown in the PHP/Blade
  tabs above), not the rendered result. Frame the surviving free-showcase shot as "one example
  is enough because the output is the same either way." Keep it tight and additive — you are
  reshaping one short paragraph and its lead-in, not rewriting the page.

Do NOT delete the PNG file `docs-site/src/assets/screenshots/frontend-render-premium-cta.png`.
It survives on disk because another page still embeds it (see the manifest reconcile below).
This task removes only the *embed on this one page*, not the asset.

## The completeness contract — manifest two-way reconcile (load-bearing)

Apply `enumerate-then-reconcile-for-completeness-contracts` (weight 3). The screenshot manifest
`docs-site/src/assets/screenshots/manifest.yaml` is a two-way index: every capture record's
`consumedBy` lists exactly the docs routes that embed it, and every embed of a shot appears in
that shot's `consumedBy`. Removing an embed breaks that invariant until you reconcile it.

- Find the `frontend-render-premium-cta` record. Its `consumedBy` currently lists
  `core-concepts/handles-and-blade` AND `defining-sections/render-pipeline`. Remove
  `core-concepts/handles-and-blade` (the embed you just deleted), leaving
  `defining-sections/render-pipeline`.
- Leave `frontend-render-free-hero`'s `consumedBy` untouched — that shot's embed on this page
  stays, so `core-concepts/handles-and-blade` remains a correct entry there.

Reconcile inventory-independently rather than trusting the record's current text. Enumerate
every live embed of the two shots and confirm the two-way index closes:

```bash
rg -n 'frontend-render-premium-cta|frontend-render-free-hero' docs-site/src/content/docs/
```

After your edit, `frontend-render-premium-cta.png` must be embedded by exactly one page
(`render-pipeline.mdx`), matching its reconciled single-entry `consumedBy`; and
`frontend-render-free-hero.png` by exactly two pages (`sections-and-fields.mdx` +
`handles-and-blade.mdx`), matching its `consumedBy`. Record the enumeration and the
row-by-row reconcile in your handoff.

## spec-assumption-verification (the "PNG survives" claim rests on this)

Apply `spec-assumption-verification` (weight 3). The whole basis for keeping the PNG and
retaining a `consumedBy` entry is that `render-pipeline.mdx` genuinely still embeds
`frontend-render-premium-cta.png`. Do not take this on trust from the task brief — verify it
against the live file before dropping the `handles-and-blade` entry:

- Confirm `docs-site/src/content/docs/defining-sections/render-pipeline.mdx` contains a live
  `![…](../../../assets/screenshots/frontend-render-premium-cta.png)` embed (the `rg` above
  surfaces it).
- Confirm NO other page embeds `frontend-render-premium-cta.png` (so `render-pipeline` is the
  sole remaining consumer and the reconciled `consumedBy` is `[defining-sections/render-pipeline]`,
  not something narrower or wider).

If reality differs from this assumption (e.g. render-pipeline no longer embeds it, or a third
page does), stop and reconcile to what the files actually show, and record the correction as a
deviation (`pre_approved: true`, `budget_counted: false`, finding-corrects-assumption) rather
than forcing the brief's expected shape.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) The build must be green
(`test-failures-never-out-of-scope`). Starlight validates internal links and image paths — a
broken embed path or dangling reference fails here.

## Boundaries

- Edit only `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` and
  `docs-site/src/assets/screenshots/manifest.yaml`. No other page prose, no PNG deletions, no
  plugin/source edits, no new captures.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the before/after of the reworded
paragraph, the enumerate-then-reconcile evidence (the `rg` enumeration + the row-by-row
two-way reconcile showing each of the two shots' embeds match their `consumedBy` after the
edit), the spec-assumption-verification result (render-pipeline still embeds the PNG; no other
consumer), confirmation the PNG was NOT deleted, and the docs-build result. Record any
finding-corrects-assumption as a deviation (`pre_approved: true`, `budget_counted: false`).
Enumerate each prescribed lesson by id and how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
