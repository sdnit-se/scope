export type Refusal = {
  code: string;
  sentence: string;
  field?: string | null;
  updatedAt?: string | null;
};

export type PersonField = "name" | "emails" | "phone" | "jobTitle" | "linkedin" | "company" | "createdAt";

export type SortPeople = {
  field: PersonField;
  direction?: Direction;
};

export type Direction = "asc" | "desc";

export type Cursor = {
  key?: string | null;
  id: string;
};

export type FindPeople = {
  fields?: PersonField[] | null;
  sort?: SortPeople | null;
  search?: string | null;
  after?: Cursor | null;
  limit?: number | null;
};

export type PersonRow = {
  id: string;
  updatedAt: string;
  name?: Name | null;
  emails?: Emails | null;
  phone?: string | null;
  jobTitle?: string | null;
  linkedin?: string | null;
  company?: Company | null;
  createdAt?: string | null;
};

export type Name = {
  first: string;
  last: string;
};

export type Emails = {
  primary: string | null;
  additional: string[];
};

export type Company = {
  id: string;
  name: string;
};

export type FoundPeople = {
  rows: PersonRow[];
  next: Cursor | null;
  withheld: PersonField[];
};

export type PersonChanges = {
  name?: SetName | null;
  jobTitle?: string | null;
  emails?: SetEmails | null;
};

export type SetName = {
  first: string;
  last: string;
};

export type SetEmails = {
  primary?: string | null;
  additional: string[];
};

export type UpdatePerson = {
  id: string;
  ifUpdatedAt: string;
  set: PersonChanges;
  dryRun?: boolean;
};

export type Person = {
  id: string;
  name: Name;
  emails: Emails | null;
  jobTitle: string | null;
  company: Company | null;
  updatedAt: string;
};

export type Settable = "name" | "jobTitle" | "emails";

export type UpdatedPerson = {
  person: Person;
  changed: Settable[];
  withheld: PersonField[];
};

export type ScopeOperations = {
  'people.find': { input: FindPeople; output: FoundPeople };
  'people.update': { input: UpdatePerson; output: UpdatedPerson };
};
