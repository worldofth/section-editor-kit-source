# Process Reflection: psl-4-3 evaluator (iteration 1)

## What worked

- Running the export as a backgrounded job while extracting fences and probing guards in parallel kept the 20-minute-class gate off the critical path (it finished in under the time the Phase Rb work took).
- Treating `rg -o` link extraction against the kept stage as the link-class check was quick; copying guard line ranges into scratch scripts with a sed placeholder swap worked on the first try for Block C, and once more after I fixed an off-by-one on Block D.
- Running `--privacy-scan` over the kept clone confirmed Block F's expected output (`privacy:` and `privacy_files:`) from the real tool, not only from the source text.

## Friction

1. **Probe construction error.** My first Block D guard probe copied lines 3,5-8 of the fence, which duplicated `esac` and made every "should pass" probe exit 2, not 0. Lesson: print the assembled guard script before running probes, as the template says for extracted files, and check that a "must exit 0" probe is not failing on a syntax error (exit 2) instead of the guard.
2. **Backgrounded export's notification.** The harness reported the background task "completed (exit 0)" within a second; that was the launcher shell, not the export. I read `export.exit` from the scratch dir to get the real status. A prompt that says "run in the background" for a long command should name the exit-file pattern.
3. **`rg -c` with no match prints nothing**, so my `git diff | rg -c` em-dash check on J2's added lines looked like a missing result. A `| wc -l` or an explicit `echo $?` is clearer.
4. **Shared scratch path across calls.** The scratch dir had to be stored in a file between Bash calls because shell state does not persist; the prompt's "printed and reused" works only if the path is written down.

## Suggestions for the template

- Phase Rb step 8 could say to print the assembled guard script and to include a positive probe first (a path that must exit 0) so a construction error shows up before the negative probes.
- The bespoke "re-run in a fresh clone" phase should state how to get the exit of a backgrounded export (write `$?` to a file), since the harness notification is not that exit.

## Time

The longest waits were the dry-run export and the clone's `npm ci` plus `npm run test` (about 3,358 tests); everything else was reads and small probes.
