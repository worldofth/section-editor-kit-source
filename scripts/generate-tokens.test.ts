import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');

describe('token freshness', () => {
  it(
    'committed tokens.json and tokens.generated.css match generated output',
    () => {
      try {
        execSync('npm run check:tokens', { cwd: projectRoot, stdio: 'pipe' });
      } catch (err) {
        // check-tokens-freshness.js distinguishes two failure modes by exit code:
        //   exit 1 — committed artefacts are stale; regenerating fixes it
        //   exit 2 — the computation itself failed (contrast gate caught a
        //            regression, or the MCU submodules could not load);
        //            regenerating will NOT fix it and will re-fail identically
        const status = (err as { status?: number }).status;
        const stderr = (err as { stderr?: Buffer }).stderr?.toString().trim();
        const detail = stderr ? `\n${stderr}` : '';
        if (status === 2) {
          throw new Error(
            'Token computation failed (contrast gate or MCU load) — this is not a ' +
              'staleness problem, so running npm run generate:tokens will not fix it.' +
              detail,
          );
        }
        throw new Error(
          'Token files are stale — run npm run generate:tokens to update.' + detail,
        );
      }
    },
    30_000,
  );
});
