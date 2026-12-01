# pds-4.5-1 evaluator process reflection

- Running the gates sequentially in one subshell worked. The single premium e2e failure was a flake (same spec green on rerun); recording both runs honestly kept the no-baseline-exception rule intact.
- The container namespace for the probe was `\SEK\ConfigTransformer`. Finding it (`rg '^namespace'`) took two failed `wp eval` tries; the prompt could name the namespace.
- The reversion repeat was cheap with a backup + sha256 + cmp restore; limiting it to ConfigTransformer.php was enough to show the fix is load-bearing.
