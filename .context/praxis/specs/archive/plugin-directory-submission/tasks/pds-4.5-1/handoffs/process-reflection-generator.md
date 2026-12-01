# Process reflection: pds-4.5-1 generator

## What worked

- **Probing past the brief's probe.** The task context traced the save-side drop only. Two extra `wp eval` probes before any edit (`configToEditor()` with an unknown key; `editorToConfig()` with a flat unknown key) showed a load-side whitelist that dropped unknown keys before they ever reached the editor. Without that, a fix confined to the unwrap would have passed the brief's wrapper test, and the live check would have shown no Inactive Fields entry for `x_custom_note`, with the key gone after Save.
- **Round trip through the real render.** Building the round-trip test from `AdminPages::renderEditPage()`'s own data-config and `sek_config_data` (instead of a hand-written field list) means the test follows the real editor field list, including the new Image field. It also caught the orphan set exactly (`assertSame` on the orphan keys).
- **Shared Vitest mirror.** Moving the AdminPages field-list mirror into `src/test/testUtils.ts` let the reconcile test and the HiddenInput test share it, as the prompt asked ("extend, don't duplicate").
- **Backup-copy reversion.** Copying the three pre-fix files over and restoring them from a byte-checked backup (`sha256sum -c`, `cmp`) avoided any `git checkout`. All 12 new PHP tests failed pre-fix.

## Friction

- `tail -2 a b` in zsh failed ("option used in invalid context"). Use `tail -n 2`. This is a small addition to the template's zsh-hazards list.
- One near-miss: I briefly added an `is_array($data) ? $data : []` guard at the handler. A scalar JSON body would then have written `fields: []`, the very data loss this task removes. I reverted it before testing. Defensive coercion to an empty array on a save path is a data-loss pattern; rejecting or failing is the safer default.

## Suggestions

- Task-creation probes for a "save drops data" defect should probe both transform directions (load and save) and both payload shapes. The brief probed only the save side of the wrapper.
- Field-level unknown keys have the same whitelist shape (see the handoff's coordination note); the phase review should decide whether that needs its own task.
