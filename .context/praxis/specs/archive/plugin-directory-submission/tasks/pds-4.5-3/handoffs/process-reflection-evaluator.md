# Process reflection (evaluator, pds-4.5-3)
- Copying the plugin to /tmp for a reversion proof breaks the relative `vendor/section-editor-kit/sek-core` symlink; repoint it to /var/www/packages/sek-core (readlink -f of the original) before running phpunit.
- Container lacks rg; use grep inside containers.
- `wp eval-file` handlers that call wp_safe_redirect print large backtrace warnings; harmless, filter output when probing.
- Independent seeds (different handles/depths) found nothing the generator's missed; the probe harness is reusable from scratchpad ev/.
