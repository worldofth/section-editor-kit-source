# Process reflection: generator, pds-1-3

## What went smoothly

The prompt named the load-bearing traps up front (Fontsource's `<Name> Variable` family names, the registration-vs-dequeue persistence in the pro test), so the implementation was a straight run. Reading each package's `wght.css` for the file name, range and `unicode-range` meant nothing was guessed.

## Friction

- The handoff and general-generator templates are long (the generator template output was over 170KB when cat'd together with others); I read only the handoff template's head and relied on the prompt's explicit list of required contents. A short "required sections" summary at the top of the template would save a read.
- zsh treated a bare `=====` echo argument as a command (`= not found`), which aborted a multi-file `cat`. Minor, but it cost one re-run.
- `rg` is not installed inside the php-cli container; a grep inside the container was needed there (the host alias note only applies on the host).

## Judgement calls

- Shipped three separate `OFL-<family>.txt` files (each package's `LICENSE` verbatim) instead of a single `OFL.txt`, because the copyright lines differ per family and "as the package itself declares it" is most literally satisfied that way.
- Used `format('woff2')` as the prompt said rather than Fontsource's `woff2-variations`; both load in the browser check.
- Browser self-check initially showed only Bitter fetched (the screen paints only Bitter); I forced Manrope and Roboto Mono via `document.fonts.load()` to prove the names resolve rather than leaving two faces unverified.
