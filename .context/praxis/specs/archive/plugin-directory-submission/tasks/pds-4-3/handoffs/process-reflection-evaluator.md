# Process Reflection: evaluator pds-4-3

- Went well: the prompt's copy-backup and tree-rehash ergonomics made the untracked-artefact tripwires cheap and conclusive.
- Friction: a zsh `for c in "run build" ...` loop passed each string as one word, producing three false exit-1 results; reran the commands individually. Quote-splitting needs `${=c}` in zsh.
- The readme path in the prompt (`FREE/readme.txt`) does not exist; the real file is site/web/app/plugins/section-editor-kit/readme.txt.
- manifest.yaml top key is `captures`, not a bare list; worth noting in the prompt.

## Revise round (evaluator 2)

Targeted verification only: hash tree diff vs prior pass list isolated screenshot-1 as sole change; viewed it; re-ran check:wporg-assets; independent state probe. Friction: wp post list defaults hid pages (3 vs 10) and wp db query hit a TLS error; wp eval with \$wpdb matched the recorded dump format (use the generator dump query form, including the non-transient options filter, from the start).
