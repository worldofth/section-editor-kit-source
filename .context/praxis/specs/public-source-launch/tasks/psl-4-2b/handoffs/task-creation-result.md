# Task Creation Result: psl-4-2b

## Task overview

psl-4-2b was inserted on 2026-12-01, during psl-4-2's pipeline, and the maker approved it. It answers decision item 2 from psl-4-2's generator iteration 1 (`tasks/psl-4-2/handoffs/generator-result-1.md`).

`FREE/demo-content/images/gallery-03.jpg` is Picsum id 1024. A byte-identical copy sits under `.context/praxis/specs/archive/starterkit-themes/assets/demo-images/`. The other eleven demo photos have Picsum records that link to an Unsplash page. Id 1024's record links to the photographer's own site, so its licence cannot be established.

The maker chose option (b) and replaced the photo. The rejected options were:
- (a) confirming the licence some other way;
- (c) excluding the file from the export, which would leave it in the plugin.

## Why a sibling task, and why now

The images and manifests are outside psl-4-2's boundaries. psl-4-2 stays `pending` and gains psl-4-2b as a dependency, and psl-4-review gains it too.

The swap lands in source now, so the public source export never carries the unverified photo. The published free 1.0.1 ZIP still carries it until the next free release.

## Design choices

- **The pinned-by-id contract is kept.** The replacement is fetched at `https://picsum.photos/id/<id>/800/600.jpg`, and the manifests record that URL and id.
- **The importer needs no change.** The filename, the `@@att:gallery-03` token, the title and the alt text all stay. `DemoImporter.php`, `DemoDescriptor.php` and the showcase fixture are therefore untouched.
- **The photo is chosen by eye.** The generator views a shortlist of three against the existing gallery shots and picks the best fit for the "Bench Works" project-shot role. The evaluator views the result too.
- **The maker sees the new photo.** The flag `requires_human_review` is true. The maker sees the photo when psl-4-2 returns to its decision gate, where item 1 (`EXPORT_PRIVACY_VALUES`) is still open.

## Validations rationale

`[test, check-prefix]`. The plugin manifest is in check:prefix's domain, and the suite covers the demo importer.

## Concerns and risks

- **Re-fetches may not match byte for byte.** Picsum may re-encode, so two fetches of the same URL could differ in bytes. If they do, it is recorded for psl-4-review and is not treated as a failure.
- **Unsplash may block automated requests.** The Unsplash page may refuse a `curl` request. Its status is recorded as returned.

## Review

There were no task-creation review rounds. The task was inserted mid-pipeline for a fix the maker chose, and its acceptance is mechanical apart from the visual fit, which the evaluator and the maker both check.
