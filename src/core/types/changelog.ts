import type { BreakingChange, ParsedCommit } from './commit.js';
import type { CommitType } from './commit-type.js';
import type { CommitDate } from './primitives.js';

export type ChangelogGroupType = 'breaking' | CommitType;

export interface ChangelogGroup {
  readonly type: ChangelogGroupType;
  readonly title: string;
  readonly commits: readonly ParsedCommit[];
}

export interface ChangelogGeneratorOptions {
  readonly title?: string;
  readonly version?: string;
  readonly generatedAt?: CommitDate;
}

export interface ChangelogStatistics {
  readonly totalCommits: number;
  readonly breakingChanges: number;
  readonly uniqueAuthors: number;
  readonly commitsByType: Readonly<Record<CommitType, number>>;
}

export interface Changelog {
  readonly title: string;
  readonly version: string | null;
  readonly generatedAt: CommitDate;
  readonly groups: readonly ChangelogGroup[];
  readonly breakingChanges: readonly BreakingChange[];
  readonly statistics: ChangelogStatistics;
}
