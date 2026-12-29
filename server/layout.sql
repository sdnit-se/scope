-- How a new company's database is laid out. `server/base/layout_tests.blood` writes this: do not change it by hand.
-- LAYOUT.md says how it is meant.

-- ── The floor ──
-- What Scope knows of itself: `key` is what ids are made with, `word` the mark of the word that secrets are sealed
-- with, `book` stands for the book that was brought last, and `shape` is what this company has made of it by hand.
-- Whoever wakes reads all of it at once, and it stands first here because it is looked for among all tables then.
CREATE TABLE self (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
) STRICT, WITHOUT ROWID;

-- One for each call that writes, known by the call's id. What Scope does in it by rule, or for a reason of its own
-- (`acted`), is an act beside it with `why`, and `call` leads to the first. One that takes something back is `acted`
-- too, since Scope says what is written. `whole` is what the call is a part of, such as an import, or the call that
-- left it as a job. `stays` says why it can never be taken back: something in it has left Scope (`sent`), was `erased`,
-- was to be done and has been `dropped`, or is one of many savings that were `joined`. `gone` is what it had changed
-- and somebody has erased since: the number of each in `erased` with the act that had made it, since all else about it
-- went along.
CREATE TABLE act (
  id INTEGER PRIMARY KEY,
  uid TEXT UNIQUE,
  at TEXT NOT NULL,
  by INTEGER,
  via TEXT,
  why TEXT,
  acted INTEGER NOT NULL DEFAULT 0,
  call INTEGER REFERENCES act,
  whole TEXT,
  stays TEXT,
  gone TEXT
) STRICT;
CREATE INDEX act_call ON act (call) WHERE call IS NOT NULL;
CREATE INDEX act_whole ON act (whole) WHERE whole IS NOT NULL;

-- Everything that is true of a record whatever its kind. The number says which act made it: a million and some for each
-- act, in one count with the lines that it wrote. So it is never given twice, and the order of numbers is that of
-- writing. `name` is what it is called, and nothing when its rows are somebody's own or are seen with another record.
-- `trashed` is the act that threw it away, or 0. It stands in the table of each kind too, and is 0 and not NULL so that
-- an index can say that no two are alike among those that are not thrown away.
CREATE TABLE record (
  id INTEGER PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  name TEXT,
  made INTEGER NOT NULL GENERATED ALWAYS AS (id / 1048576) VIRTUAL REFERENCES act,
  changed INTEGER NOT NULL REFERENCES act,
  trashed INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE INDEX record_changed ON record (kind, changed);
CREATE INDEX record_name ON record (kind, replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(lower(trim(name)), 'Å', '{'), 'å', '{'), 'Ä', '|'), 'ä', '|'), 'Æ', '|'), 'æ', '|'), 'Ö', '}'), 'ö', '}'), 'Ø', '}'), 'ø', '}'), 'É', 'e'), 'é', 'e'), 'Ü', 'y'), 'ü', 'y'), id);

-- What stood there before. What came instead is what the next line about that field has, or what stands there now. That
-- a record was made has no line.
CREATE TABLE change (
  id INTEGER PRIMARY KEY,
  act INTEGER NOT NULL GENERATED ALWAYS AS (id / 1048576) VIRTUAL REFERENCES act,
  record INTEGER NOT NULL REFERENCES record ON DELETE CASCADE,
  was TEXT NOT NULL CHECK (json_valid(was))
) STRICT;
CREATE INDEX change_record ON change (record);

-- What is gone for good, so that it stays so when a backup from before is put back.
CREATE TABLE erased (
  id INTEGER PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  act INTEGER NOT NULL GENERATED ALWAYS AS (id / 1048576) VIRTUAL REFERENCES act
) STRICT;

-- What a call asked, as a mark that says nothing, and what its operations answered.
CREATE TABLE answer (
  act INTEGER PRIMARY KEY REFERENCES act,
  asked TEXT,
  said TEXT
) STRICT;

-- Work that nobody waits for. It goes when it is done, and one that comes again (`every`) has its next time. `act` is
-- who left it, `record` what it is about, `began` when something was handed to somebody outside, and `due` is empty
-- when it has been given up.
CREATE TABLE job (
  id INTEGER PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  does TEXT NOT NULL,
  input TEXT NOT NULL,
  record INTEGER REFERENCES record ON DELETE CASCADE,
  act INTEGER REFERENCES act,
  role TEXT,
  every TEXT UNIQUE,
  due TEXT,
  tries INTEGER NOT NULL DEFAULT 0,
  away INTEGER NOT NULL DEFAULT 0,
  began TEXT,
  trouble TEXT
) STRICT;
CREATE INDEX job_due ON job (due) WHERE due IS NOT NULL;
CREATE INDEX job_record ON job (record);

-- Which words stand in which part of what a record says, by the number of the record (search.blood). They come from
-- Blood and have nothing between them but a space.
CREATE VIRTUAL TABLE search USING fts5 (
  name,
  title,
  reach,
  more,
  short,
  company,
  person,
  marked,
  content = '',
  contentless_delete = 1,
  detail = column,
  prefix = '1 2',
  tokenize = 'ascii'
);

CREATE VIRTUAL TABLE search_long USING fts5 (
  brief,
  text,
  company,
  person,
  marked,
  content = '',
  contentless_delete = 1,
  detail = column,
  tokenize = 'ascii'
);

-- What has been done once in this database, such as a table that a release brings. One that `breaks` has a program from
-- before step aside.
CREATE TABLE once (
  name TEXT PRIMARY KEY,
  breaks INTEGER NOT NULL
) STRICT;

-- ── Kinds, each with what stands beside it ──

-- What it is about
CREATE TABLE "about_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "item" INTEGER REFERENCES record,   -- Item
  "target" INTEGER REFERENCES record   -- Is about
) STRICT;
CREATE VIEW "about" AS SELECT * FROM "about_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That is linked already." ON "about_all" ("item", "target", trashed, (1));
CREATE INDEX "about.target item" ON "about_all" ("target", "item");   -- what is about a record

-- Mail addresses
CREATE TABLE "address_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "key" TEXT,   -- Hash of the address
  "stopped_at" TEXT,   -- Nothing is sent there since
  "stopped_why" TEXT,   -- Why nothing is sent there
  "blocked" INTEGER CHECK ("blocked" IN (0, 1)),   -- A colleague has stopped mailings
  "asked_at" TEXT,   -- Asked about personal mail, without an answer
  "not_suggested" INTEGER CHECK ("not_suggested" IN (0, 1))   -- Declined as a contact
) STRICT;
CREATE VIEW "address" AS SELECT * FROM "address_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "address.key: Hash of the address is the same as on another record." ON "address_all" (lower("key"));

-- Applications
CREATE TABLE "application_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "person" INTEGER REFERENCES "person_all",   -- Person
  "opening" INTEGER REFERENCES "opening_all",   -- Job
  "stage" TEXT,   -- Stage
  "place" ANY CHECK (typeof("place") <> 'text'),   -- Place
  "owner" INTEGER REFERENCES "member_all",   -- Owner
  "review" TEXT,   -- Next review
  "review_task" INTEGER REFERENCES "task_all",   -- Follow-up task
  "why_not" TEXT,   -- Why not?
  "closed_on" TEXT,   -- Case closed on (from source)
  "confirmed_at" TEXT,   -- Stage history confirmed
  "origin_owner" TEXT,   -- HubSpot owner
  "closed_at" TEXT,   -- Case closed
  "merged_into" INTEGER REFERENCES "application_all"   -- Merged into
) STRICT;
CREATE VIEW "application" AS SELECT * FROM "application_all" WHERE NOT trashed;
CREATE INDEX "application.merged_into" ON "application_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "application.opening" ON "application_all" ("opening") WHERE "opening" IS NOT NULL;
CREATE INDEX "application.owner stage" ON "application_all" ("owner", "stage");   -- the open applications of a recruiter
CREATE INDEX "application.person" ON "application_all" ("person") WHERE "person" IS NOT NULL;
CREATE INDEX "application.review_task" ON "application_all" ("review_task") WHERE "review_task" IS NOT NULL;

-- Assignments
CREATE TABLE "assignment_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Consultant
  "role" TEXT,   -- Role
  "area" TEXT,   -- Business area
  "company" INTEGER REFERENCES "company_all",   -- Company
  "via" TEXT,   -- Via
  "since" TEXT,   -- Since
  "last" TEXT,   -- Last invoiced
  "until" TEXT,   -- Until
  "runs_on" INTEGER CHECK ("runs_on" IN (0, 1)),   -- Runs on
  "state" TEXT,   -- Assignment state
  "key" TEXT   -- Kleer key
) STRICT;
CREATE VIEW "assignment" AS SELECT * FROM "assignment_all" WHERE NOT trashed;
CREATE INDEX "assignment.company" ON "assignment_all" ("company") WHERE "company" IS NOT NULL;
CREATE UNIQUE INDEX "assignment.key: Kleer key is the same as on another record." ON "assignment_all" (lower("key"));

-- Brand
CREATE TABLE "brand_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "kit" TEXT CHECK (json_valid("kit"))   -- Colours, typefaces and the words in the footer
) STRICT;
CREATE VIEW "brand" AS SELECT * FROM "brand_all" WHERE NOT trashed;

-- Companies
CREATE TABLE "company_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "domain" TEXT,   -- Domain name
  "street" TEXT,   -- Street
  "street2" TEXT,   -- Street, second line
  "postcode" TEXT,   -- Postcode
  "city" TEXT,   -- City
  "region" TEXT,   -- Region
  "country" TEXT,   -- Country
  "linkedin" TEXT,   -- LinkedIn
  "owner" INTEGER REFERENCES "member_all",   -- Account owner
  "sort" TEXT,   -- Type of company
  "customer" TEXT,   -- Type of customer
  "parent" INTEGER REFERENCES "company_all",   -- Master account
  "technologies" TEXT CHECK (json_valid("technologies")),   -- Technologies
  "interests" TEXT CHECK (json_valid("interests")),   -- Areas of interest
  "talks" TEXT CHECK (json_valid("talks")),   -- Ongoing discussions
  "origin_owner" TEXT,   -- HubSpot owner
  "blocked_at" TEXT,   -- Mailings blocked
  "blocked_why" TEXT,   -- Mailings: reason
  "blocked_by" INTEGER REFERENCES "member_all",   -- Mailings blocked by
  "logo" INTEGER REFERENCES "file_all",   -- Logo
  "logo_of" TEXT,   -- Web address that the logo was asked from
  "merged_into" INTEGER REFERENCES "company_all"   -- Merged into
) STRICT;
CREATE VIEW "company" AS SELECT * FROM "company_all" WHERE NOT trashed;
CREATE INDEX "company.blocked_at" ON "company_all" ("blocked_at") WHERE blocked_at IS NOT NULL;   -- companies that have stopped mailings
CREATE INDEX "company.blocked_by" ON "company_all" ("blocked_by") WHERE "blocked_by" IS NOT NULL;
CREATE UNIQUE INDEX "company.domain: Domain name is the same as on another record." ON "company_all" (lower("domain"));
CREATE INDEX "company.logo" ON "company_all" ("logo") WHERE "logo" IS NOT NULL;
CREATE INDEX "company.merged_into" ON "company_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "company.owner" ON "company_all" ("owner") WHERE "owner" IS NOT NULL;
CREATE INDEX "company.parent" ON "company_all" ("parent") WHERE "parent" IS NOT NULL;

-- Beside companies.
CREATE TABLE "company_money" (
  id INTEGER PRIMARY KEY REFERENCES "company_all" ON DELETE CASCADE,
  "revenue" INTEGER,   -- Annual revenue
  "revenue_in" TEXT CHECK (("revenue" IS NULL) = ("revenue_in" IS NULL)),
  "kleer_numbers" TEXT CHECK (json_valid("kleer_numbers"))   -- Kleer customer ID
) STRICT;

-- Gmail connections
CREATE TABLE "connection_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Whose
  "purpose" TEXT,   -- For
  "account" TEXT,   -- Google account
  "changes" INTEGER CHECK ("changes" IN (0, 1)),   -- May change labels
  "client" TEXT,   -- Google client
  "key" TEXT,   -- Key
  "ended_at" TEXT,   -- Ran out
  "over_at" TEXT,   -- Disconnected
  "sorts" INTEGER CHECK ("sorts" IN (0, 1)),   -- Sorts new mail
  "sort_run" TEXT,   -- Which requests to sort still stand
  "tried_at" TEXT,   -- Tried
  "failures" ANY CHECK (typeof("failures") <> 'text'),   -- Failures in a row
  "waited" ANY CHECK (typeof("waited") <> 'text'),   -- Changes put off in a row
  "stopped" TEXT   -- Why sorting stopped
) STRICT;
CREATE VIEW "connection" AS SELECT * FROM "connection_all" WHERE NOT trashed;
CREATE INDEX "connection.member" ON "connection_all" ("member") WHERE "member" IS NOT NULL;

-- What people have said to mail
CREATE TABLE "consent_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "address" INTEGER REFERENCES "address_all",   -- Mail address
  "about" TEXT,   -- About
  "said" TEXT,   -- Said
  "source" TEXT,   -- The words and where they come from
  "told_by" TEXT,   -- Written down by
  "happened" TEXT   -- Happened
) STRICT;
CREATE VIEW "consent" AS SELECT * FROM "consent_all" WHERE NOT trashed;
CREATE INDEX "consent.address about happened said" ON "consent_all" ("address", "about", "happened", "said");   -- what an address last said of something

-- Dashboards
CREATE TABLE "dashboard_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Title
  "layout" TEXT CHECK (json_valid("layout"))   -- Layout
) STRICT;
CREATE VIEW "dashboard" AS SELECT * FROM "dashboard_all" WHERE NOT trashed;

-- Deals
CREATE TABLE "deal_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "company" INTEGER REFERENCES "company_all",   -- Company
  "contact" INTEGER REFERENCES "person_all",   -- Contact person
  "owner" INTEGER REFERENCES "member_all",   -- Seller
  "sort" TEXT,   -- Engagement type
  "stage" TEXT,   -- Sales stage
  "amount" INTEGER,   -- Amount
  "amount_in" TEXT CHECK (("amount" IS NULL) = ("amount_in" IS NULL)),
  "chance" ANY CHECK (typeof("chance") <> 'text'),   -- Win probability
  "closes" TEXT,   -- Closes
  "place" ANY CHECK (typeof("place") <> 'text'),   -- Place
  "origin_owner" TEXT,   -- HubSpot owner
  "merged_into" INTEGER REFERENCES "deal_all"   -- Merged into
) STRICT;
CREATE VIEW "deal" AS SELECT * FROM "deal_all" WHERE NOT trashed;
CREATE INDEX "deal.company" ON "deal_all" ("company") WHERE "company" IS NOT NULL;
CREATE INDEX "deal.contact" ON "deal_all" ("contact") WHERE "contact" IS NOT NULL;
CREATE INDEX "deal.merged_into" ON "deal_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "deal.owner stage" ON "deal_all" ("owner", "stage");   -- the open deals of a seller

-- Mail designs
CREATE TABLE "design_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "content" TEXT CHECK (json_valid("content")),   -- What it is made of
  "saved" TEXT CHECK (json_valid("saved"))   -- Last saved by
) STRICT;
CREATE VIEW "design" AS SELECT * FROM "design_all" WHERE NOT trashed;

-- Domains of the company
CREATE TABLE "domain_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Domain
  "proven_at" TEXT   -- Proven
) STRICT;
CREATE VIEW "domain" AS SELECT * FROM "domain_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "domain.name: Domain is the same as on another record." ON "domain_all" (lower("name"));

-- Mails to many
CREATE TABLE "draft_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "design" INTEGER REFERENCES "design_all",   -- Design
  "list" INTEGER REFERENCES "list_all",   -- Goes to
  "ground" TEXT,   -- Kind of mailing
  "content" TEXT CHECK (json_valid("content")),   -- What it says
  "saved" TEXT CHECK (json_valid("saved"))   -- Last saved by
) STRICT;
CREATE VIEW "draft" AS SELECT * FROM "draft_all" WHERE NOT trashed;
CREATE INDEX "draft.design" ON "draft_all" ("design") WHERE "design" IS NOT NULL;
CREATE INDEX "draft.list" ON "draft_all" ("list") WHERE "list" IS NOT NULL;

-- Menu
CREATE TABLE "entry_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "icon" TEXT,   -- Icon
  "color" TEXT,   -- Colour
  "kind" TEXT,   -- Leads to the kind
  "target" INTEGER REFERENCES record,   -- Leads to
  "address" TEXT,   -- Leads to the address
  "folder" INTEGER REFERENCES "entry_all",   -- In the folder
  "place" ANY CHECK (typeof("place") <> 'text'),   -- Place
  "member" INTEGER REFERENCES "member_all",   -- Only for
  "takes_away" TEXT CHECK (json_valid("takes_away"))   -- Takes away
) STRICT;
CREATE VIEW "entry" AS SELECT * FROM "entry_all" WHERE NOT trashed;
CREATE INDEX "entry.folder" ON "entry_all" ("folder") WHERE "folder" IS NOT NULL;
CREATE INDEX "entry.member" ON "entry_all" ("member") WHERE "member" IS NOT NULL;
CREATE INDEX "entry.target" ON "entry_all" ("target") WHERE "target" IS NOT NULL;

-- Fields
CREATE TABLE "field_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "kind" TEXT,   -- Kind
  "name" TEXT,   -- Permanent name
  "words" TEXT,   -- Name
  "icon" TEXT,   -- Icon
  "description" TEXT,   -- Description
  "type" TEXT,   -- Holds
  "links" TEXT,   -- Links to
  "formula" TEXT,   -- Worked out from
  "reads" TEXT CHECK (json_valid("reads")),   -- Fields it reads
  "one" INTEGER CHECK ("one" IN (0, 1)),   -- No two alike
  "closed" INTEGER CHECK ("closed" IN (0, 1)),   -- Hidden until opened
  "needed" INTEGER CHECK ("needed" IN (0, 1)),   -- Never empty
  "fixed" INTEGER CHECK ("fixed" IN (0, 1)),   -- Never rewritten
  "program" INTEGER CHECK ("program" IN (0, 1)),   -- Filled in by Scope
  "searched" INTEGER CHECK ("searched" IN (0, 1)),   -- Found by search
  "choices" TEXT CHECK (json_valid("choices")),   -- Choices
  "goes_by" TEXT CHECK (json_valid("goes_by")),   -- Choices that Scope goes by, and why
  "shown" TEXT CHECK (json_valid("shown"))   -- How it is shown
) STRICT;
CREATE VIEW "field" AS SELECT * FROM "field_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a field called that already, maybe in the trash. Take it back or erase it." ON "field_all" ("kind", "name", (1));

-- Files
CREATE TABLE "file_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "on" INTEGER REFERENCES record,   -- Is on
  "type" TEXT,   -- What it is
  "size" ANY CHECK (typeof("size") <> 'text'),   -- Size in bytes
  "picture" INTEGER CHECK ("picture" IN (0, 1))   -- Is the picture of its record
) STRICT;
CREATE VIEW "file" AS SELECT * FROM "file_all" WHERE NOT trashed;
CREATE INDEX "file.on" ON "file_all" ("on") WHERE "on" IS NOT NULL;

-- Website forms
CREATE TABLE "form_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "source" TEXT,   -- Source form id
  "sort" TEXT,   -- Kind of form
  "state" TEXT,   -- Status
  "owner" INTEGER REFERENCES "member_all",   -- Follow-up owner
  "days" ANY CHECK (typeof("days") <> 'text'),   -- Follow-up due (days)
  "makes_people" INTEGER CHECK ("makes_people" IN (0, 1)),   -- Create new people
  "deal_stage" TEXT,   -- Starts a deal at
  "stage" TEXT,   -- Application stage
  "opening" INTEGER REFERENCES "opening_all",   -- Job
  "yes_field" TEXT,   -- Newsletter consent field
  "yes_words" TEXT,   -- Consent statement
  "measured_field" TEXT,   -- Box that is a yes to opens and clicks being counted
  "measured_words" TEXT,   -- Words beside the box about opens and clicks
  "made_in" TEXT,   -- Definition source
  "answers" INTEGER CHECK ("answers" IN (0, 1)),   -- Answers at once
  "answer_from" INTEGER REFERENCES "mailbox_all",   -- The answer goes from
  "answer_subject" TEXT,   -- Subject of the answer
  "answer_text" TEXT   -- Words of the answer
) STRICT;
CREATE VIEW "form" AS SELECT * FROM "form_all" WHERE NOT trashed;
CREATE INDEX "form.answer_from" ON "form_all" ("answer_from") WHERE "answer_from" IS NOT NULL;
CREATE INDEX "form.opening" ON "form_all" ("opening") WHERE "opening" IS NOT NULL;
CREATE INDEX "form.owner" ON "form_all" ("owner") WHERE "owner" IS NOT NULL;
CREATE UNIQUE INDEX "form.source: Source form id is the same as on another record." ON "form_all" (lower("source"));

-- Legal holds
CREATE TABLE "hold_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "held" INTEGER REFERENCES record,   -- Record
  "why" TEXT   -- Why
) STRICT;
CREATE VIEW "hold" AS SELECT * FROM "hold_all" WHERE NOT trashed;
CREATE INDEX "hold.held" ON "hold_all" ("held") WHERE "held" IS NOT NULL;

-- Roles held
CREATE TABLE "holds_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Colleague
  "role" TEXT   -- Role
) STRICT;
CREATE VIEW "holds" AS SELECT * FROM "holds_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "They have that role already." ON "holds_all" ("member", "role", trashed, (1));

-- Invitations
CREATE TABLE "invitation_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "email" TEXT,   -- E-mail
  "role" TEXT,   -- Role
  "ends_at" TEXT,   -- Ends
  "came" INTEGER REFERENCES "member_all"   -- Who came
) STRICT;
CREATE VIEW "invitation" AS SELECT * FROM "invitation_all" WHERE NOT trashed;
CREATE INDEX "invitation.came" ON "invitation_all" ("came") WHERE "came" IS NOT NULL;

-- Kinds
CREATE TABLE "kind_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Permanent name
  "words" TEXT,   -- Name
  "single" TEXT,   -- Name of one
  "icon" TEXT,   -- Icon
  "description" TEXT,   -- Description
  "opens" TEXT,   -- Records open
  "label" TEXT,   -- Named by
  "mine" TEXT,   -- Rows belong to
  "on" TEXT,   -- Seen with
  "whose" TEXT,   -- Whose it is
  "stays" TEXT   -- Why it stays when they are erased
) STRICT;
CREATE VIEW "kind" AS SELECT * FROM "kind_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a kind called that already, maybe in the trash. Take it back or erase it." ON "kind_all" ("name", (1));

-- Labels in Gmail
CREATE TABLE "label_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Whose
  "key" TEXT,   -- Permanent name
  "name" TEXT,   -- Name
  "on" INTEGER CHECK ("on" IN (0, 1)),   -- In use
  "leaves" INTEGER CHECK ("leaves" IN (0, 1)),   -- Mail with it may leave the inbox
  "gmail" TEXT,   -- Id in Gmail
  "called" TEXT,   -- Name in Gmail
  "rules" TEXT CHECK (json_valid("rules")),   -- Exact rules
  "asks" TEXT   -- What belongs there
) STRICT;
CREATE VIEW "label" AS SELECT * FROM "label_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "You have that label already." ON "label_all" ("member", "key", trashed, (1));

-- Letters
CREATE TABLE "letter_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "subject" TEXT,   -- Subject
  "recipient" TEXT,   -- To
  "copies" TEXT CHECK (json_valid("copies")),   -- Copies to
  "hidden_copy" TEXT,   -- Copy that the others do not see
  "sender" TEXT,   -- From
  "sender_name" TEXT,   -- Name of the sender
  "reply_to" TEXT,   -- Answers go to
  "goes_by" TEXT,   -- Sent by
  "handed_at" TEXT,   -- Handed over
  "sent_at" TEXT,   -- Sent
  "said" TEXT,   -- What the mail server said
  "known_as" TEXT,   -- Id in the mail server's reports and in answers
  "held" TEXT   -- Why it did not leave
) STRICT;
CREATE VIEW "letter" AS SELECT * FROM "letter_all" WHERE NOT trashed;
CREATE INDEX "letter.known_as" ON "letter_all" ("known_as") WHERE goes_by = 'reply.send';   -- the reply that a mail answers

-- Beside letters.
CREATE TABLE "letter_content" (
  id INTEGER PRIMARY KEY REFERENCES "letter_all" ON DELETE CASCADE,
  "content" TEXT   -- What it says
) STRICT;

-- Mailing lists
CREATE TABLE "list_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "description" TEXT,   -- Description
  "view" INTEGER REFERENCES "view_all",   -- Follows a view of people
  "merged_into" INTEGER REFERENCES "list_all"   -- Merged into
) STRICT;
CREATE VIEW "list" AS SELECT * FROM "list_all" WHERE NOT trashed;
CREATE INDEX "list.merged_into" ON "list_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "list.view" ON "list_all" ("view") WHERE "view" IS NOT NULL;

-- On a mailing list
CREATE TABLE "listed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "list" INTEGER REFERENCES "list_all",   -- List
  "person" INTEGER REFERENCES "person_all"   -- Person
) STRICT;
CREATE VIEW "listed" AS SELECT * FROM "listed_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "They are on that list already." ON "listed_all" ("list", "person", trashed, (1));
CREATE INDEX "listed.person list" ON "listed_all" ("person", "list");   -- the lists that somebody is on

-- Shared mailboxes
CREATE TABLE "mailbox_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "address" TEXT,   -- Address that customers write to
  "forwards_to" TEXT   -- Address that it forwards to
) STRICT;
CREATE VIEW "mailbox" AS SELECT * FROM "mailbox_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "mailbox.address: Address that customers write to is the same as on another record." ON "mailbox_all" (lower("address"));
CREATE UNIQUE INDEX "mailbox.forwards_to: Address that it forwards to is the same as on another record." ON "mailbox_all" (lower("forwards_to"));

-- Copies of mailings
CREATE TABLE "mailed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "mailing" INTEGER REFERENCES "mailing_all",   -- Mailing
  "person" INTEGER REFERENCES "person_all",   -- Person
  "address" INTEGER REFERENCES "address_all",   -- Mail address
  "letter" INTEGER REFERENCES "letter_all",   -- Letter
  "held" TEXT,   -- Why it did not go
  "values" TEXT CHECK (json_valid("values"))   -- What stands in the fields
) STRICT;
CREATE VIEW "mailed" AS SELECT * FROM "mailed_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "Nobody gets the same mailing twice." ON "mailed_all" ("mailing", "address", trashed, (1));
CREATE INDEX "mailed.address" ON "mailed_all" ("address") WHERE "address" IS NOT NULL;
CREATE INDEX "mailed.letter" ON "mailed_all" ("letter") WHERE "letter" IS NOT NULL;
CREATE INDEX "mailed.person" ON "mailed_all" ("person") WHERE "person" IS NOT NULL;

-- Mailings
CREATE TABLE "mailing_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "draft" INTEGER REFERENCES "draft_all",   -- Mail
  "subject" TEXT,   -- Subject
  "ground" TEXT,   -- Kind of mailing
  "test" INTEGER CHECK ("test" IN (0, 1)),   -- Only a test
  "ours" INTEGER CHECK ("ours" IN (0, 1)),   -- Only to ourselves
  "sender" TEXT,   -- From address
  "sender_name" TEXT,   -- Name of the sender
  "list" INTEGER REFERENCES "list_all",   -- List
  "list_name" TEXT,   -- Name of the list then
  "people" ANY CHECK (typeof("people") <> 'text'),   -- People it was for
  "goes_at" TEXT,   -- Goes at
  "stopped_at" TEXT,   -- Stopped
  "stopped_by" INTEGER REFERENCES "member_all",   -- Stopped by
  "content" TEXT CHECK (json_valid("content"))   -- What it says
) STRICT;
CREATE VIEW "mailing" AS SELECT * FROM "mailing_all" WHERE NOT trashed;
CREATE INDEX "mailing.draft" ON "mailing_all" ("draft") WHERE "draft" IS NOT NULL;
CREATE INDEX "mailing.list" ON "mailing_all" ("list") WHERE "list" IS NOT NULL;
CREATE INDEX "mailing.stopped_by" ON "mailing_all" ("stopped_by") WHERE "stopped_by" IS NOT NULL;

-- Marks in the inbox
CREATE TABLE "mark_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Whose
  "what" TEXT,   -- Item
  "read_at" TEXT,   -- Read
  "until" TEXT,   -- Set aside until
  "dismissed_as" TEXT   -- Dismissed as
) STRICT;
CREATE VIEW "mark" AS SELECT * FROM "mark_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is one mark for each thing." ON "mark_all" ("member", "what", trashed, (1));

-- Measured mail
CREATE TABLE "measured_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "note" INTEGER REFERENCES "note_all",   -- Mail
  "mailed" INTEGER REFERENCES "mailed_all",   -- Copy of a mailing
  "address" INTEGER REFERENCES "address_all",   -- Mail address
  "opened_at" TEXT,   -- Perhaps opened
  "scanned_at" TEXT,   -- A program followed its links
  "clicks" TEXT CHECK (json_valid("clicks"))   -- Clicked on
) STRICT;
CREATE VIEW "measured" AS SELECT * FROM "measured_all" WHERE NOT trashed;
CREATE INDEX "measured.address" ON "measured_all" ("address") WHERE "address" IS NOT NULL;
CREATE INDEX "measured.mailed" ON "measured_all" ("mailed") WHERE "mailed" IS NOT NULL;
CREATE INDEX "measured.note" ON "measured_all" ("note") WHERE "note" IS NOT NULL;
CREATE INDEX "measured.trashed note" ON "measured_all" ("trashed", "note") WHERE note IS NOT NULL AND clicks IS NOT NULL;   -- the mails that somebody clicked in

-- Colleagues
CREATE TABLE "member_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "given" TEXT,   -- First name
  "family" TEXT,   -- Last name
  "email" TEXT,   -- E-mail
  "zone" TEXT,   -- Time zone
  "left_at" TEXT,   -- Left
  "picture" INTEGER REFERENCES "file_all",   -- Picture
  "title" TEXT,   -- Job title
  "language" TEXT,   -- Language
  "look" TEXT,   -- Look
  "size" TEXT,   -- Text size
  "opens" TEXT,   -- Records open
  "week" TEXT,   -- A week begins on
  "dates" TEXT,   -- Dates
  "times" TEXT,   -- Times
  "numbers" TEXT,   -- Numbers
  "places" TEXT CHECK (json_valid("places")),   -- Places at the side
  "google" TEXT   -- Google's number for them
) STRICT;
CREATE VIEW "member" AS SELECT * FROM "member_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "member.email: E-mail is the same as on another record." ON "member_all" (lower("email"));
CREATE UNIQUE INDEX "member.google: Google's number for them is the same as on another record." ON "member_all" (lower("google"));
CREATE INDEX "member.picture" ON "member_all" ("picture") WHERE "picture" IS NOT NULL;

-- Messages
CREATE TABLE "message_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "thread" INTEGER REFERENCES "thread_all",   -- Conversation
  "subject" TEXT,   -- Subject
  "message_id" TEXT,   -- Message id
  "refers" TEXT CHECK (json_valid("refers")),   -- Ids of the messages before it
  "direction" TEXT,   -- Direction
  "at" TEXT,   -- Time
  "sender" TEXT,   -- From
  "sender_name" TEXT,   -- Name of the sender
  "answer_to" TEXT,   -- A reply goes to
  "answer_name" TEXT,   -- Name of whom a reply goes to
  "left_out" TEXT CHECK (json_valid("left_out")),   -- Files that are not here
  "machine" INTEGER CHECK ("machine" IN (0, 1)),   -- Sent by a program
  "others" TEXT CHECK (json_valid("others")),   -- Who else got it
  "body" TEXT,   -- Text
  "quoted" TEXT   -- What it quotes
) STRICT;
CREATE VIEW "message" AS SELECT * FROM "message_all" WHERE NOT trashed;
CREATE INDEX "message.at" ON "message_all" ("at") WHERE direction = 'received';   -- recent incoming shared mail
CREATE UNIQUE INDEX "message.message_id: Message id is the same as on another record." ON "message_all" (lower("message_id"));
CREATE INDEX "message.thread" ON "message_all" ("thread") WHERE "thread" IS NOT NULL;

-- Invoicing by month
CREATE TABLE "month_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "company" INTEGER REFERENCES "company_all",   -- Company
  "month" TEXT,   -- Month
  "area" TEXT,   -- Business area
  "amount" INTEGER,   -- Invoiced
  "amount_in" TEXT CHECK (("amount" IS NULL) = ("amount_in" IS NULL))
) STRICT;
CREATE VIEW "month" AS SELECT * FROM "month_all" WHERE NOT trashed;
CREATE INDEX "month.company" ON "month_all" ("company") WHERE "company" IS NOT NULL;

-- News
CREATE TABLE "news_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "day" TEXT,   -- Day
  "title" TEXT,   -- Title
  "link" TEXT,   -- Address in Scope
  "link_words" TEXT,   -- Words on the link
  "body" TEXT   -- Text
) STRICT;
CREATE VIEW "news" AS SELECT * FROM "news_all" WHERE NOT trashed;

-- Nights with Kleer
CREATE TABLE "night_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "day" TEXT,   -- The day it was
  "trial" INTEGER CHECK ("trial" IN (0, 1)),   -- Only to see
  "invoices" ANY CHECK (typeof("invoices") <> 'text'),   -- Invoices
  "customers" ANY CHECK (typeof("customers") <> 'text'),   -- Customers in Kleer
  "paired" ANY CHECK (typeof("paired") <> 'text'),   -- Customers that are a company here
  "unmatched" ANY CHECK (typeof("unmatched") <> 'text'),   -- References on invoices that are nobody here, or several
  "unknown" TEXT CHECK (json_valid("unknown")),   -- Products that mean nothing here yet
  "changed" ANY CHECK (typeof("changed") <> 'text'),   -- Records that were changed
  "unpaired" TEXT CHECK (json_valid("unpaired")),   -- Customers that are no company here, or several
  "held" TEXT CHECK (json_valid("held"))   -- What it would have changed
) STRICT;
CREATE VIEW "night" AS SELECT * FROM "night_all" WHERE NOT trashed;

-- Notes
CREATE TABLE "note_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "heading" TEXT,   -- Title somebody wrote
  "sort" TEXT,   -- Activity type
  "happened" TEXT,   -- Occurred at
  "origin" TEXT,   -- HubSpot ID
  "origin_owner" TEXT,   -- HubSpot owner
  "merged_into" INTEGER REFERENCES "note_all"   -- Merged into
) STRICT;
CREATE VIEW "note" AS SELECT * FROM "note_all" WHERE NOT trashed;
CREATE INDEX "note.happened" ON "note_all" ("happened");   -- the latest notes, and those of a month
CREATE INDEX "note.merged_into" ON "note_all" ("merged_into") WHERE "merged_into" IS NOT NULL;

-- Beside notes.
CREATE TABLE "note_text" (
  id INTEGER PRIMARY KEY REFERENCES "note_all" ON DELETE CASCADE,
  "body" TEXT,   -- Body
  "blocks" TEXT   -- Text as the editor keeps it
) STRICT;

-- Beside notes.
CREATE TABLE "note_mail" (
  id INTEGER PRIMARY KEY REFERENCES "note_all" ON DELETE CASCADE,
  "sender" TEXT,   -- Email from
  "direction" TEXT,   -- Email direction
  "message_id" TEXT,   -- Email message ID
  "thread_id" TEXT,   -- Email thread
  "mailed_at" TEXT,   -- Email sent
  "went" TEXT,   -- Send status
  "same_mail" TEXT,   -- Fingerprint of a personal mail
  "went_why" TEXT   -- Why it was not sent
) STRICT;
CREATE INDEX "note.mailed_at" ON "note_mail" ("mailed_at") WHERE direction = 'received';   -- recent incoming personal mail
CREATE UNIQUE INDEX "note.message_id: Email message ID is the same as on another record." ON "note_mail" (lower("message_id"));
CREATE INDEX "note.same_mail" ON "note_mail" ("same_mail") WHERE same_mail IS NOT NULL;   -- identical personal mails
CREATE INDEX "note.thread_id mailed_at" ON "note_mail" ("thread_id", "mailed_at") WHERE thread_id IS NOT NULL;   -- answers to a colleague’s mail
CREATE INDEX "note.went" ON "note_mail" ("went") WHERE went IN ('sending', 'unsure');   -- the mails that nobody knows the end of

-- Jobs
CREATE TABLE "opening_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "company" INTEGER REFERENCES "company_all",   -- Company
  "owner" INTEGER REFERENCES "member_all",   -- Owner
  "state" TEXT,   -- Status
  "place" ANY CHECK (typeof("place") <> 'text'),   -- Place
  "merged_into" INTEGER REFERENCES "opening_all"   -- Merged into
) STRICT;
CREATE VIEW "opening" AS SELECT * FROM "opening_all" WHERE NOT trashed;
CREATE INDEX "opening.company" ON "opening_all" ("company") WHERE "company" IS NOT NULL;
CREATE INDEX "opening.merged_into" ON "opening_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "opening.owner" ON "opening_all" ("owner") WHERE "owner" IS NOT NULL;

-- Pages
CREATE TABLE "page_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "sort" TEXT,   -- Kind of page
  "kind" TEXT,   -- Kind
  "layout" TEXT CHECK (json_valid("layout"))   -- Layout
) STRICT;
CREATE VIEW "page" AS SELECT * FROM "page_all" WHERE NOT trashed;

-- Ways in
CREATE TABLE "pass_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "hash" TEXT,   -- Hash
  "member" INTEGER REFERENCES "member_all",   -- Colleague
  "role" TEXT,   -- Role
  "ends_at" TEXT,   -- Ends
  "browser" TEXT,   -- Browser
  "address" TEXT,   -- Came from
  "why" TEXT   -- Why it ended
) STRICT;
CREATE VIEW "pass" AS SELECT * FROM "pass_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "pass.hash: Hash is the same as on another record." ON "pass_all" (lower("hash"));
CREATE INDEX "pass.member" ON "pass_all" ("member") WHERE "member" IS NOT NULL;

-- Planned pauses
CREATE TABLE "pause_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "starts_at" TEXT,   -- Begins
  "ends_at" TEXT,   -- Ends
  "link" TEXT   -- Read more at
) STRICT;
CREATE VIEW "pause" AS SELECT * FROM "pause_all" WHERE NOT trashed;

-- People
CREATE TABLE "person_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "given" TEXT,   -- First name
  "family" TEXT,   -- Last name
  "email" TEXT,   -- E-mail
  "more_emails" TEXT CHECK (json_valid("more_emails")),   -- More e-mail addresses
  "phone" TEXT,   -- Phone
  "more_phones" TEXT CHECK (json_valid("more_phones")),   -- More phone numbers
  "title" TEXT,   -- Job title
  "linkedin" TEXT,   -- LinkedIn
  "company" INTEGER REFERENCES "company_all",   -- Company
  "picked" INTEGER REFERENCES "member_all",   -- Picked seller
  "known_as" TEXT CHECK (json_valid("known_as")),   -- Type of contact
  "buys_as" TEXT,   -- Role (classification)
  "interests" TEXT CHECK (json_valid("interests")),   -- Areas of interest
  "subcontractor" INTEGER CHECK ("subcontractor" IN (0, 1)),   -- Subcontractor
  "skills" TEXT CHECK (json_valid("skills")),   -- Skills (consultant)
  "competences" TEXT CHECK (json_valid("competences")),   -- Areas of competence (consultant)
  "origin_owner" TEXT,   -- HubSpot owner
  "blocked_at" TEXT,   -- Mailings blocked
  "blocked_why" TEXT,   -- Mailings: reason
  "not_measured" INTEGER CHECK ("not_measured" IN (0, 1)),   -- Declined email tracking
  "picture" INTEGER REFERENCES "file_all",   -- Picture
  "merged_into" INTEGER REFERENCES "person_all",   -- Merged into
  "candidate" TEXT,   -- Candidate status
  "came_from" TEXT,   -- How did the candidate come in? (recruitment)
  "pool_consent" TEXT,   -- Talent pool consent given
  "pool_evidence" TEXT   -- Talent pool consent evidence
) STRICT;
CREATE VIEW "person" AS SELECT * FROM "person_all" WHERE NOT trashed;
CREATE INDEX "person.company" ON "person_all" ("company") WHERE "company" IS NOT NULL;
CREATE UNIQUE INDEX "person.email: E-mail is the same as on another record." ON "person_all" (lower("email"));
CREATE INDEX "person.merged_into" ON "person_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "person.picked" ON "person_all" ("picked") WHERE "picked" IS NOT NULL;
CREATE INDEX "person.picture" ON "person_all" ("picture") WHERE "picture" IS NOT NULL;

-- Saved texts
CREATE TABLE "phrase_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "subject" TEXT,   -- Subject
  "text" TEXT   -- Text
) STRICT;
CREATE VIEW "phrase" AS SELECT * FROM "phrase_all" WHERE NOT trashed;

-- Pictures in mail
CREATE TABLE "picture_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "sha" TEXT,   -- Hash of its bytes
  "type" TEXT,   -- Type
  "size" ANY CHECK (typeof("size") <> 'text')   -- Bytes
) STRICT;
CREATE VIEW "picture" AS SELECT * FROM "picture_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "picture.sha: Hash of its bytes is the same as on another record." ON "picture_all" (lower("sha"));

-- Replies
CREATE TABLE "reply_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "thread" INTEGER REFERENCES "thread_all",   -- Conversation
  "answers" INTEGER REFERENCES "message_all",   -- The message it answers
  "letter" INTEGER REFERENCES "letter_all",   -- Letter
  "after" TEXT,   -- The latest message when it was written
  "automatic" INTEGER CHECK ("automatic" IN (0, 1)),   -- Sent by Scope at once
  "body" TEXT   -- Text
) STRICT;
CREATE VIEW "reply" AS SELECT * FROM "reply_all" WHERE NOT trashed;
CREATE INDEX "reply.answers" ON "reply_all" ("answers") WHERE "answers" IS NOT NULL;
CREATE INDEX "reply.letter" ON "reply_all" ("letter") WHERE "letter" IS NOT NULL;
CREATE INDEX "reply.thread" ON "reply_all" ("thread") WHERE "thread" IS NOT NULL;

-- What became of letters
CREATE TABLE "report_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "what" TEXT,   -- What
  "letter" INTEGER REFERENCES "letter_all",   -- Letter
  "address" INTEGER REFERENCES "address_all",   -- Mail address
  "happened" TEXT,   -- Happened
  "words" TEXT,   -- In their words
  "body" TEXT   -- All that came
) STRICT;
CREATE VIEW "report" AS SELECT * FROM "report_all" WHERE NOT trashed;
CREATE INDEX "report.address" ON "report_all" ("address") WHERE "address" IS NOT NULL;
CREATE INDEX "report.letter what" ON "report_all" ("letter", "what");   -- what became of a letter

-- Rights
CREATE TABLE "rights_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "role" TEXT,   -- Role
  "kind" TEXT,   -- Kind or operation
  "may" TEXT CHECK (json_valid("may")),   -- May
  "opens" TEXT CHECK (json_valid("opens"))   -- Closed fields it sees
) STRICT;
CREATE VIEW "rights" AS SELECT * FROM "rights_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That role has a line for that already, maybe in the trash. Change that one." ON "rights_all" ("role", "kind", (1));

-- Roles
CREATE TABLE "role_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Permanent name
  "words" TEXT,   -- Name
  "program" INTEGER CHECK ("program" IN (0, 1))   -- Only for Scope
) STRICT;
CREATE VIEW "role" AS SELECT * FROM "role_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a role called that already, maybe in the trash. Take it back or erase it." ON "role_all" ("name", (1));

-- Confidential notes
CREATE TABLE "sealed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "about" INTEGER REFERENCES record,   -- Application or person
  "text" TEXT,   -- Text
  "written" TEXT   -- First written
) STRICT;
CREATE VIEW "sealed" AS SELECT * FROM "sealed_all" WHERE NOT trashed;
CREATE INDEX "sealed.about" ON "sealed_all" ("about") WHERE "about" IS NOT NULL;

-- Second factors
CREATE TABLE "second_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Colleague
  "secret" TEXT,   -- What their phone knows
  "codes" TEXT CHECK (json_valid("codes")),   -- Codes given
  "recovery" TEXT CHECK (json_valid("recovery"))   -- Hash of a code for whoever has lost their phone
) STRICT;
CREATE VIEW "second" AS SELECT * FROM "second_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "second.member: Colleague is the same as on another record." ON "second_all" ("member", (1));

-- Kept sections
CREATE TABLE "section_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "content" TEXT CHECK (json_valid("content"))   -- What it is made of
) STRICT;
CREATE VIEW "section" AS SELECT * FROM "section_all" WHERE NOT trashed;

-- Settings
CREATE TABLE "setting_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Permanent name
  "words" TEXT,   -- What it is
  "type" TEXT,   -- Holds
  "secret" TEXT,   -- Secret value
  "value" TEXT CHECK (json_valid("value"))   -- Value
) STRICT;
CREATE VIEW "setting" AS SELECT * FROM "setting_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "setting.name: Permanent name is the same as on another record." ON "setting_all" (lower("name"));

-- Sorted mail
CREATE TABLE "sorted_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",   -- Whose
  "message" TEXT,   -- Message in Gmail
  "thread" TEXT,   -- Conversation in Gmail
  "sender" TEXT,   -- From
  "subject" TEXT,   -- Subject
  "keys" TEXT CHECK (json_valid("keys")),   -- Labels
  "names" TEXT CHECK (json_valid("names")),   -- Labels as they were called
  "shown" INTEGER CHECK ("shown" IN (0, 1)),   -- Whoever asked saw where it would go
  "leaves" INTEGER CHECK ("leaves" IN (0, 1)),   -- To leave the inbox
  "pending" TEXT,   -- Change sent to Gmail
  "added" TEXT CHECK (json_valid("added")),   -- Labels that were put on it
  "left" INTEGER CHECK ("left" IN (0, 1)),   -- Left the inbox
  "held" TEXT,   -- Why it stayed
  "known" TEXT,   -- The sender in the CRM
  "source" TEXT,   -- Came by
  "state" TEXT,   -- State
  "why" TEXT CHECK (json_valid("why"))   -- Why it got them
) STRICT;
CREATE VIEW "sorted" AS SELECT * FROM "sorted_all" WHERE NOT trashed;
CREATE INDEX "sorted.member" ON "sorted_all" ("member") WHERE "member" IS NOT NULL;
CREATE INDEX "sorted.message" ON "sorted_all" ("message");   -- whether a mail is sorted already
CREATE INDEX "sorted.state" ON "sorted_all" ("state") WHERE state IN ('meant', 'undoing', 'going');   -- the mail that is on its way to be sorted

-- What visitors sent
CREATE TABLE "submission_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "key" TEXT,   -- Signed with
  "outside_id" TEXT,   -- Id on the website
  "source" TEXT,   -- Form on the website
  "received" TEXT,   -- Received
  "state" TEXT,   -- Status
  "form" INTEGER REFERENCES "form_all",   -- Form
  "person" INTEGER REFERENCES "person_all",   -- Person
  "task" INTEGER REFERENCES "task_all",   -- Task
  "deal" INTEGER REFERENCES "deal_all",   -- Deal
  "application" INTEGER REFERENCES "application_all",   -- Job application
  "agreed" INTEGER CHECK ("agreed" IN (0, 1)),   -- Said yes to the newsletter
  "why" TEXT,   -- Why it needs review
  "thread" INTEGER REFERENCES "thread_all",   -- Conversation
  "answer" INTEGER REFERENCES "letter_all",   -- The answer at once
  "unanswered" TEXT   -- Why no answer went at once
) STRICT;
CREATE VIEW "submission" AS SELECT * FROM "submission_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That has been sent already." ON "submission_all" ("key", "outside_id", trashed, (1));
CREATE INDEX "submission.answer" ON "submission_all" ("answer") WHERE "answer" IS NOT NULL;
CREATE INDEX "submission.application" ON "submission_all" ("application") WHERE "application" IS NOT NULL;
CREATE INDEX "submission.deal" ON "submission_all" ("deal") WHERE "deal" IS NOT NULL;
CREATE INDEX "submission.form" ON "submission_all" ("form") WHERE "form" IS NOT NULL;
CREATE INDEX "submission.person" ON "submission_all" ("person") WHERE "person" IS NOT NULL;
CREATE INDEX "submission.received" ON "submission_all" ("received");   -- how many have come within the hour
CREATE INDEX "submission.state" ON "submission_all" ("state") WHERE state IN ('held', 'new', 'open');   -- the forms that still wait for somebody
CREATE INDEX "submission.task" ON "submission_all" ("task") WHERE "task" IS NOT NULL;
CREATE INDEX "submission.thread" ON "submission_all" ("thread") WHERE "thread" IS NOT NULL;

-- Beside what visitors sent.
CREATE TABLE "submission_said" (
  id INTEGER PRIMARY KEY REFERENCES "submission_all" ON DELETE CASCADE,
  "body" TEXT CHECK (json_valid("body"))   -- Everything that was sent
) STRICT;

-- Tasks
CREATE TABLE "task_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "title" TEXT,   -- Title
  "owner" INTEGER REFERENCES "member_all",   -- Assignee
  "due" TEXT,   -- Due date
  "state" TEXT,   -- Status
  "finished_at" TEXT,   -- Finished at
  "origin" TEXT,   -- HubSpot ID
  "origin_owner" TEXT,   -- HubSpot owner
  "merged_into" INTEGER REFERENCES "task_all",   -- Merged into
  "body" TEXT,   -- Body
  "blocks" TEXT   -- Text as the editor keeps it
) STRICT;
CREATE VIEW "task" AS SELECT * FROM "task_all" WHERE NOT trashed;
CREATE INDEX "task.merged_into" ON "task_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "task.owner state" ON "task_all" ("owner", "state");   -- what somebody still has to do

-- Conversations
CREATE TABLE "thread_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "mailbox" INTEGER REFERENCES "mailbox_all",   -- Shared mailbox
  "subject" TEXT,   -- Subject
  "owner" INTEGER REFERENCES "member_all",   -- Assignee
  "until" TEXT,   -- Set aside until
  "done_at" TEXT   -- Marked done
) STRICT;
CREATE VIEW "thread" AS SELECT * FROM "thread_all" WHERE NOT trashed;
CREATE INDEX "thread.mailbox" ON "thread_all" ("mailbox") WHERE "mailbox" IS NOT NULL;
CREATE INDEX "thread.owner" ON "thread_all" ("owner") WHERE "owner" IS NOT NULL;

-- Pairs that are not the same
CREATE TABLE "unlike_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "one" INTEGER REFERENCES record,   -- One of them
  "other" INTEGER REFERENCES record   -- The other
) STRICT;
CREATE VIEW "unlike" AS SELECT * FROM "unlike_all" WHERE NOT trashed;
CREATE INDEX "unlike.one" ON "unlike_all" ("one") WHERE "one" IS NOT NULL;
CREATE INDEX "unlike.other" ON "unlike_all" ("other") WHERE "other" IS NOT NULL;

-- Views
CREATE TABLE "view_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,   -- Name
  "icon" TEXT,   -- Icon
  "looks" TEXT,   -- Shown as
  "place" ANY CHECK (typeof("place") <> 'text'),   -- Place
  "owner" INTEGER REFERENCES "member_all",   -- Only for
  "ask" TEXT CHECK (json_valid("ask")),   -- What it asks for
  "columns" TEXT CHECK (json_valid("columns")),   -- Columns
  "groups" TEXT CHECK (json_valid("groups"))   -- Groups
) STRICT;
CREATE VIEW "view" AS SELECT * FROM "view_all" WHERE NOT trashed;
CREATE INDEX "view.owner" ON "view_all" ("owner") WHERE "owner" IS NOT NULL;

-- What is wrong
CREATE TABLE "wrong_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "page" TEXT,   -- Where
  "presses" TEXT,   -- Last buttons pressed
  "stopped" TEXT,   -- Where the page stopped
  "version" TEXT,   -- Version
  "browser" TEXT,   -- Browser
  "words" TEXT,   -- What they say is wrong
  "looked_at" TEXT,   -- Somebody has looked
  "answer" TEXT,   -- What was fixed
  "lost" TEXT CHECK (json_valid("lost"))   -- Calls that came to nothing right before
) STRICT;
CREATE VIEW "wrong" AS SELECT * FROM "wrong_all" WHERE NOT trashed;

-- ── What is worked out, and what no history hears of ──

-- What a night came to for a company.
CREATE TABLE "company_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  said TEXT,   -- Type of customer according to Kleer
  trend ANY,   -- Trend
  last_invoice TEXT,   -- Latest invoice
  unpaid_count INTEGER,   -- Unpaid invoices
  overdue_count INTEGER,   -- Overdue invoices
  overdue_since TEXT,   -- Overdue since
  pays_after INTEGER,   -- Pays on average, days
  buys TEXT,   -- Buys
  invoiced_via TEXT,   -- Via
  brokered_for TEXT,   -- Brokered for
  invoiced_this_year INTEGER,   -- Invoiced this year
  invoiced_this_year_in TEXT AS (iif(invoiced_this_year IS NULL, NULL, 'SEK')),
  invoiced_last_year INTEGER,   -- Invoiced last year
  invoiced_last_year_in TEXT AS (iif(invoiced_last_year IS NULL, NULL, 'SEK')),
  invoiced_three_months INTEGER,   -- Last 3 months
  invoiced_three_months_in TEXT AS (iif(invoiced_three_months IS NULL, NULL, 'SEK')),
  brokered_this_year INTEGER,   -- Brokered this year
  brokered_this_year_in TEXT AS (iif(brokered_this_year IS NULL, NULL, 'SEK')),
  brokered_last_year INTEGER,   -- Brokered last year
  brokered_last_year_in TEXT AS (iif(brokered_last_year IS NULL, NULL, 'SEK')),
  unpaid INTEGER,   -- Unpaid, with VAT
  unpaid_in TEXT AS (iif(unpaid IS NULL, NULL, 'SEK')),
  overdue INTEGER,   -- Overdue, with VAT
  overdue_in TEXT AS (iif(overdue IS NULL, NULL, 'SEK'))
) STRICT;

-- What has been invoiced since a deal was won.
CREATE TABLE "deal_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  months_since_won INTEGER,   -- Months since won
  invoiced_since_won INTEGER,   -- Invoiced since won
  invoiced_since_won_in TEXT AS (iif(invoiced_since_won IS NULL, NULL, 'SEK'))
) STRICT;

-- Recent single-use transfers of this file.
CREATE TABLE "file_used" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  uses TEXT NOT NULL
) STRICT;

-- When somebody last said something about each contact, company and deal, as `latest` but without finished tasks and
-- without what a system logged by itself.
CREATE TABLE "last_said" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT,
  again TEXT,
  candidate INTEGER NOT NULL
) STRICT;

-- When something last happened with each contact, company and deal, and `again` when something that is still to come
-- will be the latest. What happens with a `candidate` does not date their company.
CREATE TABLE "latest" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT,
  again TEXT,
  candidate INTEGER NOT NULL
) STRICT;

-- When a letter arrived where it was to go.
CREATE TABLE "letter_delivered" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- Letters to people outside, for as long as they count: a mark of the mailbox, and who had it sent.
CREATE TABLE letter_outside (
  letter TEXT PRIMARY KEY,
  mark TEXT NOT NULL,
  at TEXT NOT NULL,
  why TEXT NOT NULL,
  by TEXT NOT NULL
) STRICT, WITHOUT ROWID;

-- What a mail is found by: who is in it, and the ids of those before it.
CREATE TABLE mail_mark (
  id INTEGER NOT NULL REFERENCES message_all ON DELETE CASCADE,
  mark TEXT NOT NULL,
  PRIMARY KEY (mark, id)
) STRICT, WITHOUT ROWID;
CREATE INDEX mail_mark_id ON mail_mark (id);

-- A colleague's consent and the position in their own Gmail.
CREATE TABLE "mail_reading" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  choice TEXT NOT NULL,
  account TEXT NOT NULL,
  since TEXT,
  place TEXT,
  watched TEXT,
  busy TEXT,
  asked TEXT,
  failed INTEGER
) STRICT;

-- Who kept this note automatically, until it is kept by hand.
CREATE TABLE "mail_sources" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  members TEXT NOT NULL,
  deliveries TEXT NOT NULL,
  related TEXT NOT NULL
) STRICT;

-- When the last letter left, or is about to. One row, beside the setting `mail`.
CREATE TABLE "mail_turn" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- What each mailing came to.
CREATE TABLE "mailing_result" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  state TEXT,
  "gone" INTEGER,
  "delivered" INTEGER,
  "bounced" INTEGER,
  "complained" INTEGER,
  "left" INTEGER,
  "measured" INTEGER,   -- Measured
  "opened" INTEGER,   -- Unique opens
  "clicked" INTEGER,   -- Unique clicks
  links TEXT
) STRICT;

-- Mail from a possible contact.
CREATE TABLE new_writer (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  source TEXT NOT NULL,
  domain TEXT NOT NULL,
  at TEXT NOT NULL
) STRICT;
CREATE INDEX new_writer_domain ON new_writer (source, domain, at);

-- When a way in was last used.
CREATE TABLE "pass_used" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- When somebody last stood as the reference on an invoice.
CREATE TABLE "person_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  last_ordered TEXT NOT NULL   -- Last ordered
) STRICT;

-- Every address of every person, by which somebody who writes is known, and its hash.
CREATE TABLE person_email (
  email TEXT NOT NULL,
  person INTEGER NOT NULL REFERENCES record ON DELETE CASCADE,
  hash TEXT NOT NULL,
  PRIMARY KEY (email, person)
) STRICT, WITHOUT ROWID;
CREATE INDEX person_email_hash ON person_email (hash);
CREATE INDEX person_email_person ON person_email (person);

-- Dismissed revisions without their contents.
CREATE TABLE "proposal_marks" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  revisions TEXT NOT NULL
) STRICT;

-- Short-lived sealed proposals by visible evidence.
CREATE TABLE "proposals" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  versions TEXT NOT NULL,
  expires TEXT NOT NULL
) STRICT;

-- How much has come of a file that somebody is sending.
CREATE TABLE "sent" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  parts TEXT NOT NULL,
  type TEXT
) STRICT;

-- How far sorting has come in a mailbox.
CREATE TABLE "sorting_place" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  place TEXT,   -- Position in the mailbox
  checked_at TEXT,   -- Checked
  watched_until TEXT   -- Gmail tells of new mail until
) STRICT;

-- What of a submission may be read.
CREATE TABLE "submission_shown" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  caught INTEGER NOT NULL,   -- Caught in the trap
  page TEXT,   -- Page on the website
  said TEXT   -- What the visitor said
) STRICT;

-- How a conversation stands: when the latest came or went, that of theirs and of ours, the message that says who it is
-- with and how it begins, and the reply of ours that has no end yet.
CREATE TABLE "thread_now" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT,
  theirs TEXT,
  ours TEXT,
  last INTEGER,
  words TEXT,
  letter INTEGER,
  letter_at TEXT,
  letter_words TEXT
) STRICT;

-- When the last visits of a colleague ended.
CREATE TABLE "visit_ends" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  ends TEXT NOT NULL
) STRICT;

-- The last two visits of a colleague while proposals are on.
CREATE TABLE "visits" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  latest TEXT NOT NULL,
  previous TEXT
) STRICT;

-- The links in mail by which somebody says no: a hash of each, and the address that it speaks for.
CREATE TABLE way_out (
  token TEXT PRIMARY KEY,
  address INTEGER NOT NULL REFERENCES address_all
) STRICT, WITHOUT ROWID;

-- ── Questions with a name ──

-- The notes and tasks that concern recruitment, and so never stand on a customer.
CREATE VIEW "apart" AS SELECT a.item FROM about a JOIN record r ON r.id = a.target WHERE CASE r.kind WHEN 'company' THEN false
  WHEN 'person' THEN EXISTS (SELECT 1 FROM candidate c WHERE c.id = r.id)
  WHEN 'deal' THEN EXISTS (SELECT 1 FROM deal d WHERE d.id = r.id AND d.sort = 'recruitment') ELSE true END;

-- Each spelling of a living contact’s address at a company that gets no mailings.
CREATE VIEW "blocked_address" AS SELECT e.email, e.hash, p.id AS person, b.stopped
FROM person_email e JOIN person p ON p.id = e.person JOIN blocked_company b ON b.id = p.company;

-- Each company that gets no mailings, and which company stopped them.
CREATE VIEW "blocked_company" AS WITH RECURSIVE down(id, stopped) AS (
    SELECT id, id FROM company WHERE blocked_at IS NOT NULL
    UNION SELECT c.id, down.stopped FROM down JOIN company c ON c.parent = down.id WHERE c.blocked_at IS NULL
) SELECT id, stopped FROM down;

-- Who is a candidate, for everybody who has to know.
CREATE VIEW "candidate" AS SELECT id FROM person WHERE candidate IS NOT NULL OR instr(known_as, '"recruitment"') > 0
  UNION ALL SELECT person FROM application_all WHERE person IS NOT NULL;

-- What each link leads to, and when that happened. A mail that never left did not happen.
CREATE VIEW "dated" AS SELECT l.target, l.item, coalesce((SELECT coalesce(n.happened, (SELECT a.at FROM record r JOIN act a ON a.id = r.made WHERE r.id = n.id)) FROM note n WHERE n.id = l.item AND (SELECT x.went FROM note_mail x WHERE x.id = n.id) IS NOT 'not_sent'),
  (SELECT k.finished_at FROM task k WHERE k.id = l.item AND k.state = 'done')) AS at FROM about l;
