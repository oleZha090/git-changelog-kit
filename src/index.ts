export { VERSION } from './version.js';
export {
  CHANGELOG_FORMATS,
  COMMIT_TYPES,
  GIT_LOG_ERROR_CODES,
  GitLogError,
  detectBreakingChanges,
  formatChangelogAsMarkdown,
  generateChangelog,
  isChangelogFormat,
  isCommitType,
  parseConventionalCommit,
  parseGitLog,
  readGitLog,
} from './core/index.js';

export type { ChangelogConfig, GenerateChangelogOptions } from './config/index.js';
export type {
  BreakingChange,
  Changelog,
  ChangelogFormat,
  ChangelogGeneratorOptions,
  ChangelogGroup,
  ChangelogGroupType,
  ChangelogStatistics,
  CommitAuthor,
  CommitDate,
  CommitHash,
  CommitMessage,
  CommitScope,
  CommitType,
  GitLogErrorCode,
  ParsedCommit,
  RawGitCommit,
  ReadGitLogOptions,
} from './core/index.js';
