import type { CommitType } from './commit-type.js';
import type {
  CommitAuthor,
  CommitDate,
  CommitHash,
  CommitMessage,
  CommitScope,
} from './primitives.js';

export interface RawGitCommit {
  readonly hash: CommitHash;
  readonly author: CommitAuthor;
  readonly date: CommitDate;
  readonly message: CommitMessage;
}

export interface BreakingChange {
  readonly commitHash: CommitHash;
  readonly description: CommitMessage;
  readonly source: 'header' | 'footer';
}

export interface ParsedCommit extends RawGitCommit {
  readonly type: CommitType;
  readonly scope: CommitScope | null;
  readonly description: CommitMessage;
  readonly originalMessage: CommitMessage;
  readonly body: CommitMessage | null;
  readonly isBreaking: boolean;
  readonly breakingChanges: readonly BreakingChange[];
}
