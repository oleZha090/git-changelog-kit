const BREAKING_SUBJECT_PATTERN = /^[a-z]+(?:\([^()\r\n]+\))?!: .+$/u;
const BREAKING_BODY_PATTERN = /\bBREAKING(?: CHANGE|-CHANGE)\b/u;

export function detectBreakingChanges(subject: string, body?: string | null): boolean {
  return (
    BREAKING_SUBJECT_PATTERN.test(subject) ||
    (body !== undefined && body !== null && BREAKING_BODY_PATTERN.test(body))
  );
}
