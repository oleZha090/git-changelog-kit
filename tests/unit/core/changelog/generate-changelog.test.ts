import { describe, expect, it } from 'vitest';

import { generateChangelog } from '../../../../src/core/changelog/index.js';
import type {
  CommitDate,
  CommitHash,
  CommitMessage,
  CommitScope,
  CommitType,
  ParsedCommit,
} from '../../../../src/core/types/index.js';

const COMMIT_HASH = '0123456789abcdef0123456789abcdef01234567' as CommitHash;
const GENERATED_AT = '2026-07-04' as CommitDate;

describe('generateChangelog', () => {
  it('returns no groups for an empty commit list', () => {
    const changelog = generateChangelog([], { generatedAt: GENERATED_AT });

    expect(changelog.groups).toEqual([]);
    expect(changelog.breakingChanges).toEqual([]);
    expect(changelog.statistics.totalCommits).toBe(0);
  });

  it('creates non-empty sections in the required order', () => {
    const commits = [
      createCommit('other'),
      createCommit('revert'),
      createCommit('chore'),
      createCommit('ci'),
      createCommit('build'),
      createCommit('test'),
      createCommit('docs'),
      createCommit('refactor'),
      createCommit('perf'),
      createCommit('fix'),
      createCommit('feat'),
      createCommit('style'),
    ];

    const changelog = generateChangelog(commits, { generatedAt: GENERATED_AT });

    expect(changelog.groups.map((group) => group.title)).toEqual([
      'Features',
      'Bug Fixes',
      'Performance Improvements',
      'Refactoring',
      'Documentation',
      'Tests',
      'Build System',
      'CI',
      'Chores',
      'Reverts',
      'Other Changes',
    ]);
    expect(changelog.groups.at(-1)?.commits.map((commit) => commit.type)).toEqual([
      'other',
      'style',
    ]);
  });

  it('adds a breaking commit to both breaking and primary groups', () => {
    const breakingFeature = createCommit('feat', { isBreaking: true });

    const changelog = generateChangelog([breakingFeature], { generatedAt: GENERATED_AT });

    expect(changelog.groups).toHaveLength(2);
    expect(changelog.groups[0]).toMatchObject({
      type: 'breaking',
      title: 'Breaking Changes',
      commits: [breakingFeature],
    });
    expect(changelog.groups[1]).toMatchObject({
      type: 'feat',
      title: 'Features',
      commits: [breakingFeature],
    });
  });

  it('sorts every group by date descending without mutating input', () => {
    const oldest = createCommit('fix', { date: '2026-01-01', message: 'fix: oldest' });
    const newest = createCommit('fix', { date: '2026-03-01', message: 'fix: newest' });
    const middle = createCommit('fix', { date: '2026-02-01', message: 'fix: middle' });
    const commits = [oldest, newest, middle];
    const originalOrder = [...commits];

    const changelog = generateChangelog(commits, { generatedAt: GENERATED_AT });

    expect(changelog.groups[0]?.commits.map((commit) => commit.message)).toEqual([
      'fix: newest',
      'fix: middle',
      'fix: oldest',
    ]);
    expect(commits).toEqual(originalOrder);
  });

  it('supports custom title, version and generatedAt', () => {
    const changelog = generateChangelog([], {
      title: 'Release Notes',
      version: '2.0.0',
      generatedAt: GENERATED_AT,
    });

    expect(changelog).toMatchObject({
      title: 'Release Notes',
      version: '2.0.0',
      generatedAt: '2026-07-04',
    });
  });

  it('uses default metadata when options are omitted', () => {
    const changelog = generateChangelog([]);

    expect(changelog.title).toBe('Changelog');
    expect(changelog.version).toBeNull();
    expect(changelog.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
  });

  it('calculates basic changelog statistics', () => {
    const commits = [
      createCommit('feat', { isBreaking: true }),
      createCommit('fix'),
      createCommit('fix'),
    ];

    const changelog = generateChangelog(commits, { generatedAt: GENERATED_AT });

    expect(changelog.statistics).toMatchObject({
      totalCommits: 3,
      breakingChanges: 1,
      uniqueAuthors: 1,
    });
    expect(changelog.statistics.commitsByType).toMatchObject({ feat: 1, fix: 2 });
  });
});

interface CommitOverrides {
  readonly date?: string;
  readonly isBreaking?: boolean;
  readonly message?: string;
}

function createCommit(type: CommitType, overrides: CommitOverrides = {}): ParsedCommit {
  const message = (overrides.message ?? `${type}: change`) as CommitMessage;
  const isBreaking = overrides.isBreaking ?? false;

  return {
    hash: COMMIT_HASH,
    author: {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    },
    date: (overrides.date ?? '2026-01-01') as CommitDate,
    message,
    type,
    scope: null as CommitScope | null,
    description: message,
    originalMessage: message,
    body: null,
    isBreaking,
    breakingChanges: isBreaking
      ? [
          {
            commitHash: COMMIT_HASH,
            description: message,
            source: 'header',
          },
        ]
      : [],
  };
}
