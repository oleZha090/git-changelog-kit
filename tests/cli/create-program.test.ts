import { describe, expect, it } from 'vitest';

import { createProgram } from '../../src/cli/create-program.js';

describe('createProgram', () => {
  it('creates the CLI entry point with package metadata', () => {
    const program = createProgram();

    expect(program.name()).toBe('git-changelog-kit');
    expect(program.version()).toBe('0.1.0');
    expect(program.description()).toBe('Generate changelogs from Git history.');
  });
});
