// Side-effect-free freshness gate for the design-contract pipeline:
// recomputes the pipeline's pure artefact in memory
// (scripts/generate-design-contract.mjs computeArtifacts) and diffs the
// result against the committed design-contract.md bytes. Never mutates the
// committed file.
// Mirrors scripts/check-tokens-freshness.js's exit-code contract:
//   exit 1 — the committed contract is stale, "npm run generate:design-contract" fixes it
//   exit 2 — the computation itself failed (e.g. a brand source could not be
//            loaded/parsed); regeneration will NOT fix it
import { readFileSync } from 'node:fs';
import { computeArtifacts, CONTRACT_PATH, TOKENS_PATH } from './generate-design-contract.mjs';

function main() {
  let artifacts;
  try {
    // Read the recompute source(s) inside the try so an unrecoverable load
    // failure (a deleted/unreadable tokens.json) maps to exit 2 —
    // "computation failed" — not exit 1 "stale", which regeneration cannot fix.
    const tokensText = readFileSync(TOKENS_PATH, 'utf-8');
    artifacts = computeArtifacts({ tokensText });
  } catch (err) {
    console.error('Design-contract computation failed.');
    console.error(err.stack || err.message);
    process.exit(2);
  }

  let committedContractText;
  try {
    committedContractText = readFileSync(CONTRACT_PATH, 'utf-8');
  } catch {
    console.error(
      'design-contract.md is missing.\nRun "npm run generate:design-contract" to generate it.',
    );
    process.exit(1);
  }

  if (artifacts.contractText !== committedContractText) {
    console.error(
      'design-contract.md is out of date.\nRun "npm run generate:design-contract" to regenerate.',
    );
    process.exit(1);
  }

  console.log('design-contract.md is up to date.');
}

main();
