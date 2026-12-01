# Process Reflection: pds-4.5-2 Generator

## What worked

- **Probing before editing paid off again.** The task's probe table reproduced exactly. Two extra probes found two further whitelist gaps at the same boundary: the shortcode `placeholder`, never carried in either direction, and the known keys that reconcile moves to an entry's `lostValues` when the type's form has no input for them. The fix would have passed the brief's own tests while both stayed broken.
- **A schema-driven guard instead of a hand list.** The test that round-trips every property of every `SectionConfigField` variant, both unmounted and after a reconcile against the real form, does two jobs. It turns "safe for a key a later schema adds" into an executable check, and it found D1 by itself.
- **A PHP mirror of the client reconcile, checked against the client.** `tests/Support/EmulatesFieldEntryReconcile.php` let the real-YAML round trip post what a mounted editor posts at field level, not just at top level. The Vitest cases confirm that the real reconcile does the same with entry `lostValues`.
- **Reading the posted hidden input in the live check** with `agent-browser eval`, before pressing Save, showed the entry `lostValues` at both depths directly. It separated "the client posts it" from "the server writes it".

## Friction

- **`npm run build:free` failed on my own new Vitest file** (`TS2322`: `maxEntries: 6` is not a `Field`). Vitest does not type-check, so the targeted Vitest run had passed. Running `npm run type-check` right after writing a `.test.ts` would have caught it before the live bracket started.
- **One shell slip:** I used `rg -rn` once for a listing, which the project notes warn about. Its output was mangled but not load-bearing; I re-read the result from the plain `rg -n` line.
- **A wrong assertion target in a new test.** I asserted that a field without unknown keys had no `lostValues`, but pointed at a field that had one. The first run caught it. I deleted the assertion and kept the correct one beside it.

## Suggestions

- **Task prompts for transformer fixes could name the schema guard as a deliverable.** "Every schema property of every variant round-trips, unmounted and reconciled" is cheap and catches whole classes of gaps that a probe table built from a reviewer's examples misses.
- **The generator template's gate list could say "run `npm run type-check` after adding a `.ts` test"** next to the bundle-rebuild discipline, because `build:free` runs `tsc -b` over test files too.
