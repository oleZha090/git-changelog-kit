import type { ChangelogFormat, ChangelogGeneratorOptions, CommitType } from '../core/index.js';

export interface ChangelogConfig {
  readonly format?: ChangelogFormat;
  readonly outputFile?: string;
  readonly includeTypes?: readonly CommitType[];
  readonly excludeTypes?: readonly CommitType[];
  readonly groupOrder?: readonly CommitType[];
  readonly groupTitles?: Readonly<Partial<Record<CommitType, string>>>;
  readonly includeBreakingChanges?: boolean;
  readonly includeStatistics?: boolean;
}

export interface GenerateChangelogOptions extends ChangelogGeneratorOptions {
  readonly repositoryPath?: string;
  readonly from?: string;
  readonly to?: string;
  readonly config?: ChangelogConfig;
}
