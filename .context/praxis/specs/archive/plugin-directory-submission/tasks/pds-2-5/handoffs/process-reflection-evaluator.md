# Process Reflection: evaluator, pds-2-5

## What worked
- The generator's explicit list of unexercised checks (editor/live preview, chmod, block theme, no-CTA) let me spend browser time where it mattered.
- Snapshotting state before and after with one script (active theme, installed flag, postmeta counts by value, page counts, option) made the residue check a single `diff`.
- The container `stat`/`ls` checks and nginx logs gave solid evidence when the agent-browser network log was empty.

## Friction
- zsh does not word-split a `$W` variable holding a multi-word command, so the first batch of wp-cli calls failed. A small wrapper script fixed it.
- `document.querySelector('iframe')` resolves to the TinyMCE iframe once it mounts, which made the live preview look broken for one round. The prompt should say to address `iframe.h-full`.
- `agent-browser network requests` showed nothing after `--clear`; the nginx access log or the fetch-patch snippet proved the POSTs.

## Suggestions
- Add the `iframe.h-full` selector note to `browser-testing.sek-preview-payload-capture` in commands.json.
- Ship a state-snapshot script for browser matrices that touch themes.
