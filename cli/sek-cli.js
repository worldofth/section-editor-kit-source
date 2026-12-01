#!/usr/bin/env node

import { cliStrings } from './lib/strings.js';

const COMMANDS = ['add-section', 'add-type', 'edit-type'];

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help')) {
  console.log(cliStrings.usage);
  process.exit(0);
}

const command = args[0];

if (!COMMANDS.includes(command)) {
  console.error(cliStrings.unknownCommand(command));
  console.error(cliStrings.usage);
  process.exit(1);
}

try {
  const handler = await import(`./commands/${command}.js`);
  await handler.default(args.slice(1));
} catch (err) {
  if (err.code === 'ERR_MODULE_NOT_FOUND') {
    console.log(cliStrings.commandNotImplemented(command));
    process.exit(1);
  }
  console.error(cliStrings.unexpectedError(err.message));
  process.exit(2);
}
