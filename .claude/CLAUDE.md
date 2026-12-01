# WP Component Editor

A visual component editor for WordPress with YAML-configured sections, field types, and real-time editing.

## Frameworks

Praxis and any other frameworks configured for this project are indexed in `.frameworks/README.md`. Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`.

## Project Pointers

### Praxis framework

Active specs are in `.context/praxis/specs/active.yaml`. 
Completed specs are in `.context/praxis/specs/completed.yaml`.

### Tools

instead of using grep in bash tools, use ripgrep (rg) as i have aliased grep to rp in my zsh config. So any attempt at using something like grep -E fails.

rg uses `-g '*.ext'` for glob filtering (not `--include=`); for multiple extensions use brace expansion, e.g. `-g '*.{tsx,ts}'`. For literal braces or other regex metacharacters, use `rg -F`.

Do NOT reach for `-r`/`-rn` expecting grep-style "recursive" — rg recurses by default, and `-r` is `--replace`. `rg -rn 'pattern'` silently reads `n` as the replacement string and prints every match with `pattern` rewritten to `n`, mangling the output (a distinct-token sweep run this way returns garbage, not counts). Use no flag for recursion; use `-n` alone for line numbers (`rg -n 'pattern'`).

For TypeScript code navigation, prefer the LSP tool over text search: use it for go-to-definition, find-references, hover types, and diagnostics. Fall back to rg only for plain-text or cross-file-type searches the LSP can't answer.
