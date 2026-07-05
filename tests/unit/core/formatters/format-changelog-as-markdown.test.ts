import { describe, expect, it } from 'vitest';

import { formatChangelogAsMarkdown } from '../../../../src/core/formatters/index.js';
import { COMMIT_TYPES } from '../../../../src/core/types/commit-type.js';
import type {
  Changelog,
  ChangelogGroup,
  CommitDate,
  CommitHash,
  CommitMessage,
  CommitScope,
  CommitType,
  ParsedCommit,
} from '../../../../src/core/types/index.js';

describe('formatChangelogAsMarkdown', () => {
  it('formats changelog metadata, scoped commits and plain commits', () => {
    const changelog = createChangelog({
      groups: [
        createGroup('feat', 'Features', [
          createCommit({
            type: 'feat',
            scope: 'auth',
            description: 'add login form',
            hash: 'a1b2c3d000000000000000000000000000000000',
          }),
        ]),
        createGroup('docs', 'Documentation', []),
        createGroup('fix', 'Bug Fixes', [
          createCommit({
            type: 'fix',
            description: 'fix parser separator',
            hash: 'b2c3d4e000000000000000000000000000000000',
          }),
        ]),
      ],
    });

    expect(formatChangelogAsMarkdown(changelog)).toMatchInlineSnapshot(`
      "# Changelog

      ## v1.2.0

      Generated at: 2026-07-04

      ### Features

      - **auth:** add login form (\`a1b2c3d\`) by Oleg Yurin

      ### Bug Fixes

      - fix parser separator (\`b2c3d4e\`) by Oleg Yurin
      "
    `);
  });

  it('omits version and empty groups', () => {
    const changelog = createChangelog({
      title: 'Release Notes',
      version: null,
      groups: [createGroup('feat', 'Features', [])],
    });

    expect(formatChangelogAsMarkdown(changelog)).toMatchInlineSnapshot(`
      "# Release Notes

      Generated at: 2026-07-04
      "
    `);
  });

  it('does not duplicate an existing version prefix', () => {
    const changelog = createChangelog({ version: 'v1.2.0' });

    expect(formatChangelogAsMarkdown(changelog)).toContain('## v1.2.0\n');
    expect(formatChangelogAsMarkdown(changelog)).not.toContain('## vv1.2.0');
  });
});

interface ChangelogOverrides {
  readonly title?: string;
  readonly version?: string | null;
  readonly groups?: readonly ChangelogGroup[];
}

function createChangelog(overrides: ChangelogOverrides = {}): Changelog {
  return {
    title: overrides.title ?? 'Changelog',
    version: overrides.version === undefined ? '1.2.0' : overrides.version,
    generatedAt: '2026-07-04' as CommitDate,
    groups: overrides.groups ?? [],
    breakingChanges: [],
    statistics: {
      totalCommits: 0,
      breakingChanges: 0,
      uniqueAuthors: 0,
      commitsByType: Object.fromEntries(COMMIT_TYPES.map((type) => [type, 0])) as Record<
        CommitType,
        number
      >,
    },
  };
}

function createGroup(
  type: ChangelogGroup['type'],
  title: string,
  commits: readonly ParsedCommit[],
): ChangelogGroup {
  return { type, title, commits };
}

interface CommitFixture {
  readonly type: CommitType;
  readonly description: string;
  readonly hash: string;
  readonly scope?: string;
}

function createCommit(fixture: CommitFixture): ParsedCommit {
  const description = fixture.description as CommitMessage;

  return {
    hash: fixture.hash as CommitHash,
    author: {
      name: 'Oleg Yurin',
      email: 'oleg@example.com',
    },
    date: '2026-07-04' as CommitDate,
    message: description,
    type: fixture.type,
    scope: fixture.scope === undefined ? null : (fixture.scope as CommitScope),
    description,
    originalMessage: description,
    body: null,
    isBreaking: false,
    breakingChanges: [],
  };
}
