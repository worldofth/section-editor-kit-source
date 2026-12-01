# Process reflection (evaluator, pds-4-1)

- Smooth: the prompt's checks were mechanical and every generator claim reproduced.
- Friction: a zsh loop that stored commands in a variable gave exit 127 (no word splitting); rerunning each command directly fixed it. Use direct invocations in this shell.
- The prompt's `rm -rf /tmp/wordpress-tests-lib` step fails on the named volume (generator's D2); the prompt could say to clear contents instead.
