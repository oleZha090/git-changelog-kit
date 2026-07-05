declare const domainStringBrand: unique symbol;

type DomainString<Name extends string> = string & {
  readonly [domainStringBrand]: Name;
};

export type CommitHash = DomainString<'CommitHash'>;

export interface CommitAuthor {
  readonly name: string;
  readonly email: string;
}

export type CommitDate = DomainString<'CommitDate'>;

export type CommitScope = DomainString<'CommitScope'>;

export type CommitMessage = DomainString<'CommitMessage'>;
