# Generator Result — skt-4-3

## What was implemented

Pinned and bundled the full Fieldwork showcase demo image set — 12 JPEGs plus a
`manifest.yaml` — into the new shared fixtures directory
`.context/praxis/specs/starterkit-themes/assets/demo-images/`. This is the only
directory created; no theme, importer, or source code was touched.

The image inventory was derived by reconciling the task's own image-need list
against both source documents named in the prompt:

- `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`
  (blocks 1, 3, 4, 5 name the `image`/`gallery` field usages).
- `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`
  (skt-4-1's sibling deliverable — present, so read and reconciled per the
  prompt's instruction). This doc is the canonical field map: it pins the exact
  field handles and the placeholder `_sek_data` attachment ids each image will
  eventually be sideloaded against in Phase 7 (`backdropImage: 101`,
  `gallery: [201..206]`, `posterImage: 208`, `portrait: 301`,
  `headshot: 401/402/403`), and it names a `posterImage` field in block 3 (the
  showreel's video-poster/thumbnail) that content-hierarchy.md's prose only
  gestures at as "and an `image`" — so the 12th image (`showreel-poster.jpg`)
  traces to the vocabulary doc's explicit field, not to content-hierarchy alone.

Final inventory (12 images, matching the task's "~12 images total" estimate
exactly):

| Role | File | Dimensions | Vocabulary field (block) |
|---|---|---|---|
| Hero backdrop | `hero.jpg` | 1600×900 | `backdropImage` (block 1, hero) |
| Gallery shot 1–6 | `gallery-01.jpg` … `gallery-06.jpg` | 800×600 each | `gallery[0..5]` (block 3, showreel) |
| Showreel poster | `showreel-poster.jpg` | 800×450 (16:9) | `posterImage` (block 3, showreel) |
| Testimonial portrait | `testimonial-priya.jpg` | 400×400 | `portrait` (block 4, testimonial) |
| Team headshots ×3 | `team-sam.jpg`, `team-marco.jpg`, `team-jen.jpg` | 400×400 each | `members[n].headshot` (block 5, team) |

Each image was pinned to a distinct Picsum photo `id` (12 distinct ids across
the set — no reuse) using the deterministic `/id/{id}/{w}/{h}.jpg` URL form,
fetched with `curl -fsSL`, and verified as a genuine JPEG at the exact
requested pixel dimensions before the manifest was written.

## Files changed

All paths are new (task creates only this directory):

- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/hero.jpg` — 1600×900 hero backdrop, Picsum id 1015, 261,742 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-01.jpg` — 800×600 gallery shot 1 ("Ridgeline Coffee"), Picsum id 1016, 98,641 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-02.jpg` — 800×600 gallery shot 2 ("Atlas Bikes"), Picsum id 1018, 64,384 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-03.jpg` — 800×600 gallery shot 3 ("Bench Works"), Picsum id 1024, 43,928 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-04.jpg` — 800×600 gallery shot 4 ("Marlow & Co"), Picsum id 1025, 78,899 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-05.jpg` — 800×600 gallery shot 5 ("Hearth Studio"), Picsum id 1035, 54,477 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/gallery-06.jpg` — 800×600 gallery shot 6 ("Northfield Timber"), Picsum id 1043, 119,765 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/showreel-poster.jpg` — 800×450 showreel poster/thumbnail, Picsum id 1050, 66,851 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/testimonial-priya.jpg` — 400×400 testimonial portrait (Priya Nandakumar), Picsum id 1027, 14,401 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/team-sam.jpg` — 400×400 team headshot (Sam Ellery), Picsum id 1005, 14,511 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/team-marco.jpg` — 400×400 team headshot (Marco Reyes), Picsum id 1012, 38,724 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/team-jen.jpg` — 400×400 team headshot (Jen Okafor), Picsum id 1074, 22,734 bytes
- `/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/assets/demo-images/manifest.yaml` — full manifest: filename, pinned source URL, Picsum id, dimensions, and showcase role (block + field handle + vocabulary placeholder attachment id) for every image, plus a header comment stating the determinism contract

## Deviations

None on inventory or dimensions — the default ~12-image inventory from the
task prompt was followed exactly (1 hero, 6 gallery, 1 testimonial, 3 team =
11, plus the vocabulary doc's `posterImage` field in block 3 as the 12th
image, which the task prompt itself anticipated: "any additional `image`
usage the vocabulary names ... on the order of ~12 images total"). Network
was reachable throughout; no blocker to report — every `curl -fsSL` call
succeeded on the first attempt.

One naming choice: the task prompt's example filename list didn't name a
file for the block-3 `posterImage` field (it only listed `hero.jpg`,
`gallery-01..06.jpg`, `testimonial-priya.jpg`, `team-*.jpg`). I named it
`showreel-poster.jpg` (role-named, consistent with the other files' naming
convention) rather than inventing an ambiguous generic name — the manifest's
`role` field cites the exact vocabulary field (`posterImage`, block 3) so
Phase 7's importer can map it unambiguously.

## Lessons applied

The task's `lessons` array is empty — no praxis lessons were prescribed for
this task. (`handoff-runtime-read` was not formally prescribed but its spirit
was followed regardless: skt-4-1's `fieldwork-vocabulary.md` was read and
reconciled against content-hierarchy.md per the task prompt's own "Read
first" instruction, since skt-4-1's doc was present on disk.)

## Determinism evidence

All 12 `source_url` values in `manifest.yaml` use the pinned Picsum
`/id/{id}/{w}/{h}.jpg` form — none use the random `/​{w}/{h}` form. Re-fetching
any URL in the manifest at any future date reproduces the same source photo
at the same crop/size, satisfying the reproducibility contract research §4
requires for Phase 7's sideload step.

Every downloaded file was verified with `file -b` and `stat -c%s` immediately
after fetch and again in a final pass; all 12 report as genuine progressive
JPEGs (not HTML error bodies, not 0-byte files) at exactly the dimensions
requested in their URL:

| File | `file -b` output (elided EXIF block) | Bytes |
|---|---|---|
| `hero.jpg` | JPEG image data, ..., progressive, precision 8, **1600x900**, components 3 | 261,742 |
| `gallery-01.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 98,641 |
| `gallery-02.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 64,384 |
| `gallery-03.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 43,928 |
| `gallery-04.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 78,899 |
| `gallery-05.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 54,477 |
| `gallery-06.jpg` | JPEG image data, ..., progressive, precision 8, **800x600**, components 3 | 119,765 |
| `showreel-poster.jpg` | JPEG image data, ..., progressive, precision 8, **800x450**, components 3 | 66,851 |
| `testimonial-priya.jpg` | JPEG image data, ..., progressive, precision 8, **400x400**, components 3 | 14,401 |
| `team-sam.jpg` | JPEG image data, ..., progressive, precision 8, **400x400**, components 3 | 14,511 |
| `team-marco.jpg` | JPEG image data, ..., progressive, precision 8, **400x400**, components 3 | 38,724 |
| `team-jen.jpg` | JPEG image data, ..., progressive, precision 8, **400x400**, components 3 | 22,734 |

No file is 0 bytes and no file's magic bytes indicate an HTML error page —
all 12 are confirmed real JPEG image data. The set is reproducible and ready
for Phase 7's `download_url()` + `media_handle_sideload()` importer to
consume.
