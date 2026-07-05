export const GIT_LOG_ERROR_CODES = {
  notGitRepository: 'NOT_GIT_REPOSITORY',
  emptyRepository: 'EMPTY_REPOSITORY',
  invalidRevisionRange: 'INVALID_REVISION_RANGE',
  commandFailed: 'GIT_COMMAND_FAILED',
} as const;

export type GitLogErrorCode = (typeof GIT_LOG_ERROR_CODES)[keyof typeof GIT_LOG_ERROR_CODES];

export class GitLogError extends Error {
  readonly code: GitLogErrorCode;
  readonly gitMessage: string;

  constructor(code: GitLogErrorCode, message: string, gitMessage: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'GitLogError';
    this.code = code;
    this.gitMessage = gitMessage;
  }
}
