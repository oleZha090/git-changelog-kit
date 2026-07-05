import { isCommitType } from '../types/commit-type.js';
import type { CommitMessage, CommitScope, ParsedCommit, RawGitCommit } from '../types/index.js';
import { detectBreakingChanges } from './detect-breaking-changes.js';

const CONVENTIONAL_COMMIT_PATTERN = /^([a-z]+)(?:\(([^()\r\n]+)\))?(!)?: (.+)$/u;

export function parseConventionalCommit(commit: RawGitCommit): ParsedCommit {
  const match = CONVENTIONAL_COMMIT_PATTERN.exec(commit.message);
  const isBreaking = detectBreakingChanges(commit.message);

  if (match === null) {
    return createOtherCommit(commit, isBreaking);
  }

  const [, candidateType, candidateScope, , candidateDescription] = match;

  if (!isCommitType(candidateType) || candidateDescription === undefined) {
    return createOtherCommit(commit, isBreaking);
  }

  const description = candidateDescription as CommitMessage;

  return {
    ...commit,
    type: candidateType,
    scope: candidateScope === undefined ? null : (candidateScope as CommitScope),
    description,
    originalMessage: commit.message,
    body: null,
    isBreaking,
    breakingChanges: isBreaking
      ? [
          {
            commitHash: commit.hash,
            description,
            source: 'header',
          },
        ]
      : [],
  };
}

function createOtherCommit(commit: RawGitCommit, isBreaking: boolean): ParsedCommit {
  return {
    ...commit,
    type: 'other',
    scope: null,
    description: commit.message,
    originalMessage: commit.message,
    body: null,
    isBreaking,
    breakingChanges: isBreaking
      ? [
          {
            commitHash: commit.hash,
            description: commit.message,
            source: 'header',
          },
        ]
      : [],
  };
}
