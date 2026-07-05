import { describe, expect, it } from 'vitest';

import { parseConventionalCommit } from '../../../../src/core/commits/index.js';
import type {
  CommitDate,
  CommitHash,
  CommitMessage,
  CommitType,
  RawGitCommit,
} from '../../../../src/core/types/index.js';

const COMMIT_HASH = '0123456789abcdef0123456789abcdef01234567' as CommitHash;

describe('parseConventionalCommit', () => {
  it.each<{
    readonly message: string;
    readonly type: CommitType;
    readonly scope: string | null;
    readonly description: string;
    readonly isBreaking: boolean;
  }>([
    {
      message: 'feat: add login',
      type: 'feat',
      scope: null,
      description: 'add login',
      isBreaking: false,
    },
    {
      message: 'feat(auth): add login',
      type: 'feat',
      scope: 'auth',
      description: 'add login',
      isBreaking: false,
    },
    {
      message: 'feat!: change auth api',
      type: 'feat',
      scope: null,
      description: 'change auth api',
      isBreaking: true,
    },
    {
      message: 'feat(auth)!: change auth api',
      type: 'feat',
      scope: 'auth',
      description: 'change auth api',
      isBreaking: true,
    },
    {
      message: 'fix(parser): handle separator',
      type: 'fix',
      scope: 'parser',
      description: 'handle separator',
      isBreaking: false,
    },
    {
      message: 'revert: feat(auth): add login',
      type: 'revert',
      scope: null,
      description: 'feat(auth): add login',
      isBreaking: false,
    },
  ])('parses $message', ({ message, type, scope, description, isBreaking }) => {
    const parsed = parseConventionalCommit(createRawCommit(message));

    expect(parsed).toMatchObject({
      type,
      scope,
      description,
      isBreaking,
      originalMessage: message,
      body: null,
    });
    expect(parsed.breakingChanges).toEqual(
      isBreaking
        ? [
            {
              commitHash: COMMIT_HASH,
              description,
              source: 'header',
            },
          ]
        : [],
    );
  });

  it.each([
    'add login',
    'feat add login',
    'feat:',
    'feat(): add login',
    'unknown: add login',
    'FEAT: add login',
  ])('maps non-conventional message %j to other', (message) => {
    const parsed = parseConventionalCommit(createRawCommit(message));

    expect(parsed).toMatchObject({
      type: 'other',
      scope: null,
      description: message,
      originalMessage: message,
      isBreaking: false,
      breakingChanges: [],
    });
  });

  it('keeps a breaking marker when an unsupported type maps to other', () => {
    const message = 'unknown!: change public api';
    const parsed = parseConventionalCommit(createRawCommit(message));

    expect(parsed).toMatchObject({
      type: 'other',
      isBreaking: true,
      originalMessage: message,
    });
  });

  it('preserves description whitespace and special characters', () => {
    const message = 'docs(readme):   explain parser 🚀 | []{}';
    const parsed = parseConventionalCommit(createRawCommit(message));

    expect(parsed.description).toBe('  explain parser 🚀 | []{}');
    expect(parsed.originalMessage).toBe(message);
  });

  it('preserves raw commit metadata', () => {
    const commit = createRawCommit('fix: retain metadata');

    expect(parseConventionalCommit(commit)).toMatchObject({
      hash: commit.hash,
      author: commit.author,
      date: commit.date,
      message: commit.message,
    });
  });
});

function createRawCommit(message: string): RawGitCommit {
  return {
    hash: COMMIT_HASH,
    author: {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    },
    date: '2026-07-04' as CommitDate,
    message: message as CommitMessage,
  };
}
