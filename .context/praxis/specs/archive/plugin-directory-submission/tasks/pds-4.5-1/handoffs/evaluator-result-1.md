# pds-4.5-1 Evaluator Result (iteration 1)

next_step: none
verdict: pass

## Phase 1 gates (run by me, each on its own)

| Gate | Exit | Counts |
|---|---|---|
| make isAccessible SITE=free | 0 | |
| make isAccessible SITE=premium | 0 | |
| make test | 0 | free 817 tests, 1 skipped (805+12); premium 317 OK |
| make check-pot | 0 | |
| npm run type-check | 0 | |
| npm run lint | 0 | |
| npm run test -- --run | 0 | 136 files, 2247 tests |
| npm run build:free | 0 | |
| npm run build:premium | 0 | |
| playwright spot-check-free | 0 | 25 passed, 2 skipped |
| playwright spot-check-premium, run 1 | 1 | 24 passed, 1 failed, 8 did not run: mass-migration-admin.spec.ts:194 "loads preview for a live section scope" (Preview should not show an error) |
| playwright spot-check-premium, run 2 (rerun) | 0 | 33 passed |

The run-1 failure is in the mass-migration REST preview path. It does not touch the config editor save, and the same spec passed in the generator's run and in my rerun. It first ran right after the free project recreated the containers. I judge it a flake, not a regression, and I record it as one rather than waiving it. I did not investigate its root cause. Logs: scratchpad/ev/.

## Phase 2 bespoke checks

1. **Own probe** (free php-cli, `\SEK\ConfigTransformer`):
   - Wrapped section payload (values: label, handle, `_filePath`, one content field with `_id`; lostValues: image, x_custom_note, nested x_custom_map, a hostile `_filePath` and `fields`) returned label, handle, `fields` with the single transformed field (no `_id`), `image => x.png`, `x_custom_note => keep me` and `x_custom_map => [a => [b, 1]]`. The orphan `_filePath` and orphan `fields` were ignored.
   - Flat payload with an unknown key returned label, handle, `fields => []` and `x_custom_note => keep me`.
   - Wrapped content-type payload kept `sections` and `x` alongside label, handle and `fields`.
   - `_filePath` and `_id` never appeared in any output (`false`).
2. **Root cause.** The diff unwraps once, in the private `unwrapEditorPayload()` called first in `editorToConfig()`. No path returns `['fields'=>[]]` when an orphan exists. The duplicated content-type/section blocks were merged, with no old-behaviour fallback. Precedence is values, then transformed keys, then orphans, as the handoff states. No write-time validation exists, as stated. The phpcs reason was made truthful.
3. **Both editors.** The post-type editor goes through the same handler and transformer and is covered by `test_wrapped_content_type_payload_writes_fields_scalars_and_orphans` plus the handler and round-trip cases. The premium global-section editor is correctly not on this path (it uses its own REST/JSON routes).
4. **Tests.** The 12 new PHPUnit cases cover the wrapped payload, the flat path, precedence, the post-type editor and a real-YAML round trip. 3 Vitest cases cover the client half.
   - I repeated the reversion on `ConfigTransformer.php` (set to `git show HEAD:` content): the 10 selected tests ran with 3 errors and 7 failures. I then restored the file: sha256 OK, `cmp` identical, and the file is back to its fixed `M` state.
5. **`image` field.** It was added to the section editor after Icon. The e2e label sweep is recorded, and both Playwright projects pass. The screenshot shows Image between Icon and Description. The reason (schema-valid, consumed by the picker) is recorded.
6. **Live evidence (verified, not re-run).**
   - The seeded and saved YAML parse equal (`True`; x_custom_note and x_custom_map intact).
   - `diff live-state-before.txt live-state-after.txt` is empty, so the dumps are STATE-IDENTICAL.
   - The screenshot exists and shows Edit Section after save: Image populated, Inactive Fields 2 (x_custom_note, x_custom_map), Save Config.
   - Free site now: template `starterkit-classic` active, `twentytwentyone` absent from the theme list, `sek_starter_install` option absent, `git status --porcelain -- site/web/app/themes/` empty.
7. **Scope.** The modified files are the three includes (ConfigTransformer, ConfigFormHandler, AdminPages), the three PHP tests, three Vitest files, task handoffs and the nested docs-site `config-editor.mdx` (which describes the save). The `git status` I ran at the start listed nothing else.

## Notes
- The generator's recorded known limitations (a YAML key literally named `content` or `_filePath`; `x: []` dropped client-side; empty known scalars omitted) and the field-level unknown-key sibling defect are accepted as out of scope. The sibling defect is already routed to pds-4.5-review.
- No source or project files were modified by me. I did not commit.
