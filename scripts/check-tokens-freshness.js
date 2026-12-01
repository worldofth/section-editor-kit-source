// Side-effect-free freshness gate for the token pipeline: recomputes the
// pipeline's pure artefacts in memory (scripts/generate-tokens.mjs
// computeArtifacts) and diffs the result against the committed tokens.json
// and src/styles/tokens.generated.css bytes. Never mutates either file.
// Mirrors scripts/check-schema-freshness.js's exit-code contract:
//   exit 1 — committed artefacts are stale, "npm run generate:tokens" fixes it
//   exit 2 — computation itself failed (e.g. the contrast gate caught a
//            regression, or the MCU submodules could not be loaded)
import { readFileSync } from 'node:fs';
import { computeArtifacts, TOKENS_PATH, CSS_OUT_PATH } from './generate-tokens.mjs';

async function main() {
  const committedTokensText = readFileSync(TOKENS_PATH, 'utf-8');

  let artifacts;
  try {
    artifacts = await computeArtifacts({ tokensText: committedTokensText });
  } catch (err) {
    console.error('Token computation failed.');
    console.error(err.stack || err.message);
    process.exit(2);
  }

  if (artifacts.violations.length > 0) {
    console.error('Contrast gate FAILED:');
    for (const v of artifacts.violations) console.error('  ' + v);
    process.exit(2);
  }

  let stale = false;

  if (artifacts.updatedTokensText !== committedTokensText) {
    console.error(
      'tokens.json is out of date.\nRun "npm run generate:tokens" to regenerate.',
    );
    stale = true;
  }

  let committedCssText;
  try {
    committedCssText = readFileSync(CSS_OUT_PATH, 'utf-8');
  } catch {
    console.error(
      'tokens.generated.css is missing.\nRun "npm run generate:tokens" to regenerate.',
    );
    stale = true;
  }

  if (committedCssText !== undefined && artifacts.cssText !== committedCssText) {
    console.error(
      'tokens.generated.css is out of date.\nRun "npm run generate:tokens" to regenerate.',
    );
    stale = true;
  }

  if (stale) {
    process.exit(1);
  }

  console.log('Tokens are up to date.');
}

main();
