import { Command } from 'commander';

import { VERSION } from '../version.js';

export function createProgram(): Command {
  return new Command()
    .name('git-changelog-kit')
    .description('Generate changelogs from Git history.')
    .version(VERSION)
    .showHelpAfterError();
}
