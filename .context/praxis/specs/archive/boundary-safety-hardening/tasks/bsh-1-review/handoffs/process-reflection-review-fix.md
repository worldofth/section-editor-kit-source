# Process Reflection — review-fix (bsh-1-review, Phase 1)

## Tool-call friction

- Zero friction locating templates. The prompt flagged ambiguity about whether
  `rest-endpoint-php.md` exists; a single `ls` of `templates/generator/` resolved it (both
  `rest-endpoint-php.md` and `coordinated-fix.md` are present), so T1 landed in its canonical
  target rather than the parenthetical fallback. No need to consult `.frameworks/praxis/templates/`.
- The `ls -la` on the templates root returned a 38KB persisted-output blob because of zsh colour
  codes on a large directory; switching to a scoped `ls` of just `generator/` was cleaner. Minor —
  a plain `ls` (no `-la`, no colour) would have avoided the persisted-output spill.
- All four Edits applied first-attempt; `old_string` anchors were unique. The `rg` reference scan
  of `composition-diagram.md` correctly surfaced every mention (two prose subsections + two
  Template Reference one-liners), so the sync pass was complete and targeted.

## Scope honoured

The human-decision handoff pre-decided the scope (Decision 1 APPROVE → no code; Decision 2 None →
no lessons; Decision 3 T1+T2 Approve → two template edits). I read it first and did not re-scope.
No `RestController.php` / test files touched. No `lessons/index.yaml` edit.

## Validation note

`make test` is a doc-only no-op risk surface (templates are markdown), but the prompt mandates the
gate regardless and "a red gate is not a done state." Ran it: GREEN both suites. The WP-core
`wp_is_block_theme` notice and `strpos`/`str_replace` null-deprecation lines are pre-existing
environment noise (present at HEAD, unrelated to a markdown-only change) — not introduced here.

## Smoothness observation

The base review-fix template still assumes it scopes interactively ("read the suite first" framing
it inherits); the wrapper prompt's instruction to honour the human-decision handoff is what
resolves that. Worth noting that T2 itself codifies the inverse lesson into `coordinated-fix.md`
("specify the capture mechanism rather than 'read the suite first'") — the template catalogue is
now self-correcting on exactly the under-specification this pipeline hit.
