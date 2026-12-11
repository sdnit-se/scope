export type Refusal = {
  code: string;
  sentence: string;
};

export type Cursor = {
  name: string;
  id: string;
};

export type FindPeople = {
  search?: string | null;
  after?: Cursor | null;
  limit?: number | null;
};

export type Person = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  jobTitle: string | null;
  company: Company | null;
};

export type Company = {
  id: string;
  name: string;
};

export type PersonField = "email" | "jobTitle" | "company";

export type FoundPeople = {
  people: Person[];
  next: Cursor | null;
  withheld: PersonField[];
};

export type ScopeOperations = {
  'people.find': { input: FindPeople; output: FoundPeople };
};
