agent_step: evaluator
tool_friction:
  - pattern: "Route-link count ambiguity from intro paragraph"
    detail: "rg 'routes/.+/SKILL.md' .frameworks/discovery/routes.md returned 10 lines, not 9. The intro paragraph contains a generic 'routes/<name>/SKILL.md' text reference that the pattern matches. Had to read the file directly to confirm the actual count of route entries is 9 — the 10th hit is not a route entry. The prompt says 'expect exactly 9 route links' without noting the intro-paragraph hit, so a naive wc -l check would incorrectly flag this as a structural failure."
    count: 1
clean_runs:
  - "git status and git diff ran cleanly first attempt with correct path prefix — scope containment check completed in one round."
  - "Portability grep returned zero matches on first run — no iteration needed."
  - "head -10 .frameworks/discovery/routes/init/SKILL.md surfaced trigger phrases immediately — trigger-phrase comparison resolved in one step."
  - "Reading disc-3-2/generator/findings.md to check the honesty signal worked first attempt — the overall verdict sentence was immediately locatable in the Summary section."
  - "All parallel Read + Bash calls in the first message resolved correctly — no dependency ordering issues."
suggestions:
  - "In Phase S step 3, note that the `rg 'routes/.+/SKILL.md'` pattern will match both the intro paragraph's generic text and the nine actual route entries, producing 10 results. The prompt should say 'expect 9 route entries (10 rg hits including the intro-paragraph reference)' or use a more targeted pattern such as `rg -n '^\- \[' .frameworks/discovery/routes.md | wc -l` to count only bullet-entry lines."
