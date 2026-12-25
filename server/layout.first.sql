-- How a new company's database is laid out. `server/base/layout_tests.blood` writes this down: do not change it by hand.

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
  stays TEXT
) STRICT;
CREATE INDEX act_call ON act (call) WHERE call IS NOT NULL;
CREATE INDEX act_whole ON act (whole) WHERE whole IS NOT NULL;

CREATE TABLE answer (
  act INTEGER PRIMARY KEY REFERENCES act,
  asked TEXT,
  said TEXT
) STRICT;

CREATE TABLE change (
  id INTEGER PRIMARY KEY,
  act INTEGER NOT NULL GENERATED ALWAYS AS (id / 1048576) VIRTUAL REFERENCES act,
  record INTEGER NOT NULL REFERENCES record ON DELETE CASCADE,
  was TEXT NOT NULL CHECK (json_valid(was))
) STRICT;
CREATE INDEX change_record ON change (record);

CREATE TABLE erased (
  id INTEGER PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  act INTEGER NOT NULL GENERATED ALWAYS AS (id / 1048576) VIRTUAL REFERENCES act
) STRICT;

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

CREATE TABLE once (
  name TEXT PRIMARY KEY,
  breaks INTEGER NOT NULL
) STRICT;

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

CREATE VIRTUAL TABLE search USING fts5 (name, title, reach, more, short, company, person, marked, content = '', contentless_delete = 1, detail = column, prefix = '1 2', tokenize = 'ascii');

-- What it is about
CREATE TABLE "about_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "item" INTEGER REFERENCES record,
  "target" INTEGER REFERENCES record
) STRICT;
CREATE VIEW "about" AS SELECT * FROM "about_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That is linked already." ON "about_all" ("item", "target", trashed, (1));
CREATE INDEX "about.target item" ON "about_all" ("target", "item");

-- Mail addresses
CREATE TABLE "address_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "key" TEXT,
  "stopped_at" TEXT,
  "stopped_why" TEXT,
  "blocked" INTEGER CHECK ("blocked" IN (0, 1)),
  "asked_at" TEXT
) STRICT;
CREATE VIEW "address" AS SELECT * FROM "address_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "address.key: Hash of the address is the same as on another record." ON "address_all" (lower("key"));

CREATE VIEW "apart" AS SELECT a.item FROM about a JOIN record r ON r.id = a.target WHERE CASE r.kind WHEN 'company' THEN false
  WHEN 'person' THEN EXISTS (SELECT 1 FROM candidate c WHERE c.id = r.id)
  WHEN 'deal' THEN EXISTS (SELECT 1 FROM deal d WHERE d.id = r.id AND d.sort = 'recruitment') ELSE true END;

-- Applications
CREATE TABLE "application_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "person" INTEGER REFERENCES "person_all",
  "opening" INTEGER REFERENCES "opening_all",
  "stage" TEXT,
  "place" ANY CHECK (typeof("place") <> 'text'),
  "owner" INTEGER REFERENCES "member_all",
  "review" TEXT,
  "review_task" INTEGER REFERENCES "task_all",
  "why_not" TEXT,
  "closed_on" TEXT,
  "confirmed_at" TEXT,
  "origin_owner" TEXT,
  "closed_at" TEXT,
  "merged_into" INTEGER REFERENCES "application_all"
) STRICT;
CREATE VIEW "application" AS SELECT * FROM "application_all" WHERE NOT trashed;
CREATE INDEX "application.merged_into" ON "application_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "application.opening" ON "application_all" ("opening") WHERE "opening" IS NOT NULL;
CREATE INDEX "application.owner stage" ON "application_all" ("owner", "stage");
CREATE INDEX "application.person" ON "application_all" ("person") WHERE "person" IS NOT NULL;
CREATE INDEX "application.review_task" ON "application_all" ("review_task");

-- Assignments
CREATE TABLE "assignment_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "role" TEXT,
  "area" TEXT,
  "company" INTEGER REFERENCES "company_all",
  "via" TEXT,
  "since" TEXT,
  "last" TEXT,
  "state" TEXT,
  "key" TEXT
) STRICT;
CREATE VIEW "assignment" AS SELECT * FROM "assignment_all" WHERE NOT trashed;
CREATE INDEX "assignment.company" ON "assignment_all" ("company") WHERE "company" IS NOT NULL;
CREATE UNIQUE INDEX "assignment.key: Kleer key is the same as on another record." ON "assignment_all" (lower("key"));

-- Brand
CREATE TABLE "brand_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "kit" TEXT CHECK (json_valid("kit"))
) STRICT;
CREATE VIEW "brand" AS SELECT * FROM "brand_all" WHERE NOT trashed;

CREATE VIEW "candidate" AS SELECT id FROM person WHERE candidate IS NOT NULL OR instr(known_as, '"recruitment"') > 0
  UNION ALL SELECT person FROM application_all WHERE person IS NOT NULL;

-- Companies
CREATE TABLE "company_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "domain" TEXT,
  "street" TEXT,
  "street2" TEXT,
  "postcode" TEXT,
  "city" TEXT,
  "region" TEXT,
  "country" TEXT,
  "linkedin" TEXT,
  "owner" INTEGER REFERENCES "member_all",
  "sort" TEXT,
  "customer" TEXT,
  "parent" INTEGER REFERENCES "company_all",
  "technologies" TEXT CHECK (json_valid("technologies")),
  "interests" TEXT CHECK (json_valid("interests")),
  "talks" TEXT CHECK (json_valid("talks")),
  "origin_owner" TEXT,
  "logo" INTEGER REFERENCES "file_all",
  "logo_of" TEXT,
  "merged_into" INTEGER REFERENCES "company_all"
) STRICT;
CREATE VIEW "company" AS SELECT * FROM "company_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "company.domain: Domain name is the same as on another record." ON "company_all" (lower("domain"));
CREATE INDEX "company.logo" ON "company_all" ("logo") WHERE "logo" IS NOT NULL;
CREATE INDEX "company.merged_into" ON "company_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "company.owner" ON "company_all" ("owner") WHERE "owner" IS NOT NULL;
CREATE INDEX "company.parent" ON "company_all" ("parent") WHERE "parent" IS NOT NULL;

CREATE TABLE "company_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  said TEXT,
  trend ANY,
  last_invoice TEXT,
  unpaid_count INTEGER,
  overdue_count INTEGER,
  overdue_since TEXT,
  pays_after INTEGER,
  buys TEXT,
  invoiced_via TEXT,
  brokered_for TEXT,
  invoiced_this_year INTEGER,
  invoiced_this_year_in TEXT AS (iif(invoiced_this_year IS NULL, NULL, 'SEK')),
  invoiced_last_year INTEGER,
  invoiced_last_year_in TEXT AS (iif(invoiced_last_year IS NULL, NULL, 'SEK')),
  invoiced_three_months INTEGER,
  invoiced_three_months_in TEXT AS (iif(invoiced_three_months IS NULL, NULL, 'SEK')),
  brokered_this_year INTEGER,
  brokered_this_year_in TEXT AS (iif(brokered_this_year IS NULL, NULL, 'SEK')),
  brokered_last_year INTEGER,
  brokered_last_year_in TEXT AS (iif(brokered_last_year IS NULL, NULL, 'SEK')),
  unpaid INTEGER,
  unpaid_in TEXT AS (iif(unpaid IS NULL, NULL, 'SEK')),
  overdue INTEGER,
  overdue_in TEXT AS (iif(overdue IS NULL, NULL, 'SEK'))
) STRICT;

CREATE TABLE "company_money" (
  id INTEGER PRIMARY KEY REFERENCES "company_all" ON DELETE CASCADE,
  "revenue" INTEGER,
  "revenue_in" TEXT CHECK (("revenue" IS NULL) = ("revenue_in" IS NULL)),
  "kleer_numbers" TEXT CHECK (json_valid("kleer_numbers"))
) STRICT;

-- Gmail connections
CREATE TABLE "connection_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "purpose" TEXT,
  "account" TEXT,
  "changes" INTEGER CHECK ("changes" IN (0, 1)),
  "client" TEXT,
  "key" TEXT,
  "ended_at" TEXT,
  "over_at" TEXT,
  "sorts" INTEGER CHECK ("sorts" IN (0, 1)),
  "tried_at" TEXT,
  "failures" ANY CHECK (typeof("failures") <> 'text'),
  "stopped" TEXT
) STRICT;
CREATE VIEW "connection" AS SELECT * FROM "connection_all" WHERE NOT trashed;
CREATE INDEX "connection.member" ON "connection_all" ("member") WHERE "member" IS NOT NULL;

-- What people have said to mail
CREATE TABLE "consent_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "address" INTEGER REFERENCES "address_all",
  "about" TEXT,
  "said" TEXT,
  "source" TEXT,
  "told_by" TEXT,
  "happened" TEXT
) STRICT;
CREATE VIEW "consent" AS SELECT * FROM "consent_all" WHERE NOT trashed;
CREATE INDEX "consent.address about happened said" ON "consent_all" ("address", "about", "happened", "said");

-- Dashboards
CREATE TABLE "dashboard_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "layout" TEXT CHECK (json_valid("layout"))
) STRICT;
CREATE VIEW "dashboard" AS SELECT * FROM "dashboard_all" WHERE NOT trashed;

CREATE VIEW "dated" AS SELECT l.target, l.item, coalesce((SELECT coalesce(n.happened, (SELECT a.at FROM record r JOIN act a ON a.id = r.made WHERE r.id = n.id)) FROM note n WHERE n.id = l.item AND (SELECT x.went FROM note_mail x WHERE x.id = n.id) IS NOT 'not_sent'),
  (SELECT k.finished_at FROM task k WHERE k.id = l.item AND k.state = 'done')) AS at FROM about l;

-- Deals
CREATE TABLE "deal_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "company" INTEGER REFERENCES "company_all",
  "contact" INTEGER REFERENCES "person_all",
  "owner" INTEGER REFERENCES "member_all",
  "sort" TEXT,
  "stage" TEXT,
  "amount" INTEGER,
  "amount_in" TEXT CHECK (("amount" IS NULL) = ("amount_in" IS NULL)),
  "chance" ANY CHECK (typeof("chance") <> 'text'),
  "closes" TEXT,
  "place" ANY CHECK (typeof("place") <> 'text'),
  "origin_owner" TEXT,
  "merged_into" INTEGER REFERENCES "deal_all"
) STRICT;
CREATE VIEW "deal" AS SELECT * FROM "deal_all" WHERE NOT trashed;
CREATE INDEX "deal.company" ON "deal_all" ("company") WHERE "company" IS NOT NULL;
CREATE INDEX "deal.contact" ON "deal_all" ("contact") WHERE "contact" IS NOT NULL;
CREATE INDEX "deal.merged_into" ON "deal_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "deal.owner stage" ON "deal_all" ("owner", "stage");

CREATE TABLE "deal_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  months_since_won INTEGER,
  invoiced_since_won INTEGER,
  invoiced_since_won_in TEXT AS (iif(invoiced_since_won IS NULL, NULL, 'SEK'))
) STRICT;

-- Mail designs
CREATE TABLE "design_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "content" TEXT CHECK (json_valid("content")),
  "saved" TEXT CHECK (json_valid("saved"))
) STRICT;
CREATE VIEW "design" AS SELECT * FROM "design_all" WHERE NOT trashed;

-- Domains of the company
CREATE TABLE "domain_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "proven_at" TEXT
) STRICT;
CREATE VIEW "domain" AS SELECT * FROM "domain_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "domain.name: Domain is the same as on another record." ON "domain_all" (lower("name"));

-- Mails to many
CREATE TABLE "draft_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "design" INTEGER REFERENCES "design_all",
  "list" INTEGER REFERENCES "list_all",
  "ground" TEXT,
  "content" TEXT CHECK (json_valid("content")),
  "saved" TEXT CHECK (json_valid("saved"))
) STRICT;
CREATE VIEW "draft" AS SELECT * FROM "draft_all" WHERE NOT trashed;
CREATE INDEX "draft.design" ON "draft_all" ("design") WHERE "design" IS NOT NULL;
CREATE INDEX "draft.list" ON "draft_all" ("list") WHERE "list" IS NOT NULL;

-- Menu
CREATE TABLE "entry_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "icon" TEXT,
  "color" TEXT,
  "kind" TEXT,
  "target" INTEGER REFERENCES record,
  "address" TEXT,
  "folder" INTEGER REFERENCES "entry_all",
  "place" ANY CHECK (typeof("place") <> 'text'),
  "member" INTEGER REFERENCES "member_all",
  "takes_away" TEXT CHECK (json_valid("takes_away"))
) STRICT;
CREATE VIEW "entry" AS SELECT * FROM "entry_all" WHERE NOT trashed;
CREATE INDEX "entry.folder" ON "entry_all" ("folder") WHERE "folder" IS NOT NULL;
CREATE INDEX "entry.member" ON "entry_all" ("member") WHERE "member" IS NOT NULL;
CREATE INDEX "entry.target" ON "entry_all" ("target") WHERE "target" IS NOT NULL;

-- Fields
CREATE TABLE "field_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "kind" TEXT,
  "name" TEXT,
  "words" TEXT,
  "icon" TEXT,
  "description" TEXT,
  "type" TEXT,
  "links" TEXT,
  "formula" TEXT,
  "reads" TEXT CHECK (json_valid("reads")),
  "one" INTEGER CHECK ("one" IN (0, 1)),
  "closed" INTEGER CHECK ("closed" IN (0, 1)),
  "needed" INTEGER CHECK ("needed" IN (0, 1)),
  "fixed" INTEGER CHECK ("fixed" IN (0, 1)),
  "program" INTEGER CHECK ("program" IN (0, 1)),
  "searched" INTEGER CHECK ("searched" IN (0, 1)),
  "choices" TEXT CHECK (json_valid("choices")),
  "goes_by" TEXT CHECK (json_valid("goes_by")),
  "shown" TEXT CHECK (json_valid("shown"))
) STRICT;
CREATE VIEW "field" AS SELECT * FROM "field_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a field called that already, maybe in the trash. Take it back or erase it." ON "field_all" ("kind", "name", (1));

-- Files
CREATE TABLE "file_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "on" INTEGER REFERENCES record,
  "type" TEXT,
  "size" ANY CHECK (typeof("size") <> 'text'),
  "picture" INTEGER CHECK ("picture" IN (0, 1))
) STRICT;
CREATE VIEW "file" AS SELECT * FROM "file_all" WHERE NOT trashed;
CREATE INDEX "file.on" ON "file_all" ("on");

-- Website forms
CREATE TABLE "form_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "source" TEXT,
  "sort" TEXT,
  "state" TEXT,
  "owner" INTEGER REFERENCES "member_all",
  "days" ANY CHECK (typeof("days") <> 'text'),
  "makes_people" INTEGER CHECK ("makes_people" IN (0, 1)),
  "deal_stage" TEXT,
  "stage" TEXT,
  "opening" INTEGER REFERENCES "opening_all",
  "yes_field" TEXT,
  "yes_words" TEXT,
  "measured_field" TEXT,
  "measured_words" TEXT,
  "made_in" TEXT
) STRICT;
CREATE VIEW "form" AS SELECT * FROM "form_all" WHERE NOT trashed;
CREATE INDEX "form.opening" ON "form_all" ("opening") WHERE "opening" IS NOT NULL;
CREATE INDEX "form.owner" ON "form_all" ("owner") WHERE "owner" IS NOT NULL;
CREATE UNIQUE INDEX "form.source: Source form id is the same as on another record." ON "form_all" (lower("source"));

-- Legal holds
CREATE TABLE "hold_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "held" INTEGER REFERENCES record,
  "why" TEXT
) STRICT;
CREATE VIEW "hold" AS SELECT * FROM "hold_all" WHERE NOT trashed;
CREATE INDEX "hold.held" ON "hold_all" ("held") WHERE "held" IS NOT NULL;

-- Roles held
CREATE TABLE "holds_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "role" TEXT
) STRICT;
CREATE VIEW "holds" AS SELECT * FROM "holds_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "They have that role already." ON "holds_all" ("member", "role", trashed, (1));

-- Invitations
CREATE TABLE "invitation_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "email" TEXT,
  "role" TEXT,
  "ends_at" TEXT,
  "came" INTEGER REFERENCES "member_all"
) STRICT;
CREATE VIEW "invitation" AS SELECT * FROM "invitation_all" WHERE NOT trashed;
CREATE INDEX "invitation.came" ON "invitation_all" ("came") WHERE "came" IS NOT NULL;

-- Kinds
CREATE TABLE "kind_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "words" TEXT,
  "single" TEXT,
  "icon" TEXT,
  "description" TEXT,
  "opens" TEXT,
  "label" TEXT,
  "mine" TEXT,
  "on" TEXT,
  "whose" TEXT,
  "stays" TEXT
) STRICT;
CREATE VIEW "kind" AS SELECT * FROM "kind_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a kind called that already, maybe in the trash. Take it back or erase it." ON "kind_all" ("name", (1));

-- Labels in Gmail
CREATE TABLE "label_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "key" TEXT,
  "name" TEXT,
  "on" INTEGER CHECK ("on" IN (0, 1)),
  "leaves" INTEGER CHECK ("leaves" IN (0, 1)),
  "gmail" TEXT,
  "called" TEXT,
  "rules" TEXT CHECK (json_valid("rules")),
  "asks" TEXT
) STRICT;
CREATE VIEW "label" AS SELECT * FROM "label_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "You have that label already." ON "label_all" ("member", "key", trashed, (1));

CREATE TABLE "latest" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT,
  again TEXT,
  candidate INTEGER NOT NULL
) STRICT;

-- Letters
CREATE TABLE "letter_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "subject" TEXT,
  "recipient" TEXT,
  "copies" TEXT CHECK (json_valid("copies")),
  "hidden_copy" TEXT,
  "sender" TEXT,
  "sender_name" TEXT,
  "reply_to" TEXT,
  "goes_by" TEXT,
  "handed_at" TEXT,
  "sent_at" TEXT,
  "said" TEXT,
  "known_as" TEXT,
  "held" TEXT
) STRICT;
CREATE VIEW "letter" AS SELECT * FROM "letter_all" WHERE NOT trashed;
CREATE INDEX "letter.known_as" ON "letter_all" ("known_as") WHERE goes_by = 'reply.send';

CREATE TABLE "letter_content" (
  id INTEGER PRIMARY KEY REFERENCES "letter_all" ON DELETE CASCADE,
  "content" TEXT
) STRICT;

CREATE TABLE "letter_delivered" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- Mailing lists
CREATE TABLE "list_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "description" TEXT,
  "view" INTEGER REFERENCES "view_all",
  "merged_into" INTEGER REFERENCES "list_all"
) STRICT;
CREATE VIEW "list" AS SELECT * FROM "list_all" WHERE NOT trashed;
CREATE INDEX "list.merged_into" ON "list_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "list.view" ON "list_all" ("view") WHERE "view" IS NOT NULL;

-- On a mailing list
CREATE TABLE "listed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "list" INTEGER REFERENCES "list_all",
  "person" INTEGER REFERENCES "person_all"
) STRICT;
CREATE VIEW "listed" AS SELECT * FROM "listed_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "They are on that list already." ON "listed_all" ("list", "person", trashed, (1));
CREATE INDEX "listed.person list" ON "listed_all" ("person", "list");

CREATE TABLE mail_mark (
  id INTEGER NOT NULL REFERENCES message_all ON DELETE CASCADE,
  mark TEXT NOT NULL,
  PRIMARY KEY (mark, id)
) STRICT, WITHOUT ROWID;
CREATE INDEX mail_mark_id ON mail_mark (id);

CREATE TABLE "mail_turn" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- Shared mailboxes
CREATE TABLE "mailbox_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "address" TEXT,
  "forwards_to" TEXT
) STRICT;
CREATE VIEW "mailbox" AS SELECT * FROM "mailbox_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "mailbox.address: Address that customers write to is the same as on another record." ON "mailbox_all" (lower("address"));
CREATE UNIQUE INDEX "mailbox.forwards_to: Address that it forwards to is the same as on another record." ON "mailbox_all" (lower("forwards_to"));

-- Copies of mailings
CREATE TABLE "mailed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "mailing" INTEGER REFERENCES "mailing_all",
  "person" INTEGER REFERENCES "person_all",
  "address" INTEGER REFERENCES "address_all",
  "letter" INTEGER REFERENCES "letter_all",
  "held" TEXT,
  "values" TEXT CHECK (json_valid("values"))
) STRICT;
CREATE VIEW "mailed" AS SELECT * FROM "mailed_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "Nobody gets the same mailing twice." ON "mailed_all" ("mailing", "address", trashed, (1));
CREATE INDEX "mailed.address" ON "mailed_all" ("address");
CREATE INDEX "mailed.letter" ON "mailed_all" ("letter");
CREATE INDEX "mailed.person" ON "mailed_all" ("person");

-- Mailings
CREATE TABLE "mailing_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "draft" INTEGER REFERENCES "draft_all",
  "subject" TEXT,
  "ground" TEXT,
  "test" INTEGER CHECK ("test" IN (0, 1)),
  "ours" INTEGER CHECK ("ours" IN (0, 1)),
  "sender" TEXT,
  "sender_name" TEXT,
  "list" INTEGER REFERENCES "list_all",
  "list_name" TEXT,
  "people" ANY CHECK (typeof("people") <> 'text'),
  "goes_at" TEXT,
  "stopped_at" TEXT,
  "stopped_by" INTEGER REFERENCES "member_all",
  "content" TEXT CHECK (json_valid("content"))
) STRICT;
CREATE VIEW "mailing" AS SELECT * FROM "mailing_all" WHERE NOT trashed;
CREATE INDEX "mailing.draft" ON "mailing_all" ("draft");
CREATE INDEX "mailing.list" ON "mailing_all" ("list") WHERE "list" IS NOT NULL;
CREATE INDEX "mailing.stopped_by" ON "mailing_all" ("stopped_by") WHERE "stopped_by" IS NOT NULL;

CREATE TABLE "mailing_result" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  state TEXT,
  "gone" INTEGER,
  "delivered" INTEGER,
  "bounced" INTEGER,
  "complained" INTEGER,
  "left" INTEGER,
  "measured" INTEGER,
  "opened" INTEGER,
  "clicked" INTEGER,
  links TEXT
) STRICT;

-- Marks in the inbox
CREATE TABLE "mark_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "what" TEXT,
  "read_at" TEXT,
  "until" TEXT,
  "dismissed_as" TEXT
) STRICT;
CREATE VIEW "mark" AS SELECT * FROM "mark_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is one mark for each thing." ON "mark_all" ("member", "what", trashed, (1));

-- Measured mail
CREATE TABLE "measured_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "note" INTEGER REFERENCES "note_all",
  "mailed" INTEGER REFERENCES "mailed_all",
  "address" INTEGER REFERENCES "address_all",
  "opened_at" TEXT,
  "scanned_at" TEXT,
  "clicks" TEXT CHECK (json_valid("clicks"))
) STRICT;
CREATE VIEW "measured" AS SELECT * FROM "measured_all" WHERE NOT trashed;
CREATE INDEX "measured.address" ON "measured_all" ("address");
CREATE INDEX "measured.mailed" ON "measured_all" ("mailed");
CREATE INDEX "measured.note" ON "measured_all" ("note");
CREATE INDEX "measured.trashed note" ON "measured_all" ("trashed", "note") WHERE note IS NOT NULL AND clicks IS NOT NULL;

-- Colleagues
CREATE TABLE "member_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "given" TEXT,
  "family" TEXT,
  "email" TEXT,
  "zone" TEXT,
  "left_at" TEXT,
  "picture" INTEGER REFERENCES "file_all",
  "title" TEXT,
  "language" TEXT,
  "look" TEXT,
  "size" TEXT,
  "opens" TEXT,
  "week" TEXT,
  "dates" TEXT,
  "times" TEXT,
  "numbers" TEXT,
  "google" TEXT
) STRICT;
CREATE VIEW "member" AS SELECT * FROM "member_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "member.email: E-mail is the same as on another record." ON "member_all" (lower("email"));
CREATE UNIQUE INDEX "member.google: Google's number for them is the same as on another record." ON "member_all" (lower("google"));
CREATE INDEX "member.picture" ON "member_all" ("picture") WHERE "picture" IS NOT NULL;

-- Messages
CREATE TABLE "message_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "thread" INTEGER REFERENCES "thread_all",
  "subject" TEXT,
  "message_id" TEXT,
  "refers" TEXT CHECK (json_valid("refers")),
  "direction" TEXT,
  "at" TEXT,
  "sender" TEXT,
  "sender_name" TEXT,
  "answer_to" TEXT,
  "answer_name" TEXT,
  "left_out" TEXT CHECK (json_valid("left_out")),
  "others" TEXT CHECK (json_valid("others")),
  "body" TEXT,
  "quoted" TEXT
) STRICT;
CREATE VIEW "message" AS SELECT * FROM "message_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "message.message_id: Message id is the same as on another record." ON "message_all" (lower("message_id"));
CREATE INDEX "message.thread" ON "message_all" ("thread");

-- Invoicing by month
CREATE TABLE "month_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "company" INTEGER REFERENCES "company_all",
  "month" TEXT,
  "area" TEXT,
  "amount" INTEGER,
  "amount_in" TEXT CHECK (("amount" IS NULL) = ("amount_in" IS NULL))
) STRICT;
CREATE VIEW "month" AS SELECT * FROM "month_all" WHERE NOT trashed;
CREATE INDEX "month.company" ON "month_all" ("company") WHERE "company" IS NOT NULL;

-- News
CREATE TABLE "news_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "day" TEXT,
  "title" TEXT,
  "link" TEXT,
  "link_words" TEXT,
  "body" TEXT
) STRICT;
CREATE VIEW "news" AS SELECT * FROM "news_all" WHERE NOT trashed;

-- Nights with Kleer
CREATE TABLE "night_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "day" TEXT,
  "trial" INTEGER CHECK ("trial" IN (0, 1)),
  "invoices" ANY CHECK (typeof("invoices") <> 'text'),
  "customers" ANY CHECK (typeof("customers") <> 'text'),
  "paired" ANY CHECK (typeof("paired") <> 'text'),
  "unmatched" ANY CHECK (typeof("unmatched") <> 'text'),
  "unknown" TEXT CHECK (json_valid("unknown")),
  "changed" ANY CHECK (typeof("changed") <> 'text'),
  "unpaired" TEXT CHECK (json_valid("unpaired")),
  "held" TEXT CHECK (json_valid("held"))
) STRICT;
CREATE VIEW "night" AS SELECT * FROM "night_all" WHERE NOT trashed;

-- Notes
CREATE TABLE "note_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "heading" TEXT,
  "sort" TEXT,
  "happened" TEXT,
  "origin" TEXT,
  "origin_owner" TEXT,
  "merged_into" INTEGER REFERENCES "note_all"
) STRICT;
CREATE VIEW "note" AS SELECT * FROM "note_all" WHERE NOT trashed;
CREATE INDEX "note.happened" ON "note_all" ("happened");
CREATE INDEX "note.merged_into" ON "note_all" ("merged_into") WHERE "merged_into" IS NOT NULL;

CREATE TABLE "note_mail" (
  id INTEGER PRIMARY KEY REFERENCES "note_all" ON DELETE CASCADE,
  "sender" TEXT,
  "direction" TEXT,
  "message_id" TEXT,
  "thread_id" TEXT,
  "mailed_at" TEXT,
  "went" TEXT,
  "went_why" TEXT
) STRICT;
CREATE UNIQUE INDEX "note.message_id: Email message ID is the same as on another record." ON "note_mail" (lower("message_id"));
CREATE INDEX "note.went" ON "note_mail" ("went") WHERE went IN ('sending', 'unsure');

CREATE TABLE "note_text" (
  id INTEGER PRIMARY KEY REFERENCES "note_all" ON DELETE CASCADE,
  "body" TEXT,
  "blocks" TEXT
) STRICT;

-- Jobs
CREATE TABLE "opening_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "company" INTEGER REFERENCES "company_all",
  "owner" INTEGER REFERENCES "member_all",
  "state" TEXT,
  "place" ANY CHECK (typeof("place") <> 'text'),
  "merged_into" INTEGER REFERENCES "opening_all"
) STRICT;
CREATE VIEW "opening" AS SELECT * FROM "opening_all" WHERE NOT trashed;
CREATE INDEX "opening.company" ON "opening_all" ("company") WHERE "company" IS NOT NULL;
CREATE INDEX "opening.merged_into" ON "opening_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "opening.owner" ON "opening_all" ("owner") WHERE "owner" IS NOT NULL;

-- Pages
CREATE TABLE "page_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "sort" TEXT,
  "kind" TEXT,
  "layout" TEXT CHECK (json_valid("layout"))
) STRICT;
CREATE VIEW "page" AS SELECT * FROM "page_all" WHERE NOT trashed;

-- Ways in
CREATE TABLE "pass_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "hash" TEXT,
  "member" INTEGER REFERENCES "member_all",
  "role" TEXT,
  "ends_at" TEXT,
  "browser" TEXT,
  "address" TEXT,
  "why" TEXT
) STRICT;
CREATE VIEW "pass" AS SELECT * FROM "pass_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "pass.hash: Hash is the same as on another record." ON "pass_all" (lower("hash"));
CREATE INDEX "pass.member" ON "pass_all" ("member") WHERE "member" IS NOT NULL;

CREATE TABLE "pass_used" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  at TEXT NOT NULL
) STRICT;

-- Planned pauses
CREATE TABLE "pause_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "starts_at" TEXT,
  "ends_at" TEXT,
  "link" TEXT
) STRICT;
CREATE VIEW "pause" AS SELECT * FROM "pause_all" WHERE NOT trashed;

-- People
CREATE TABLE "person_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "given" TEXT,
  "family" TEXT,
  "email" TEXT,
  "more_emails" TEXT CHECK (json_valid("more_emails")),
  "phone" TEXT,
  "more_phones" TEXT CHECK (json_valid("more_phones")),
  "title" TEXT,
  "linkedin" TEXT,
  "company" INTEGER REFERENCES "company_all",
  "picked" INTEGER REFERENCES "member_all",
  "known_as" TEXT CHECK (json_valid("known_as")),
  "buys_as" TEXT,
  "interests" TEXT CHECK (json_valid("interests")),
  "subcontractor" INTEGER CHECK ("subcontractor" IN (0, 1)),
  "skills" TEXT CHECK (json_valid("skills")),
  "competences" TEXT CHECK (json_valid("competences")),
  "origin_owner" TEXT,
  "blocked_at" TEXT,
  "blocked_why" TEXT,
  "not_measured" INTEGER CHECK ("not_measured" IN (0, 1)),
  "picture" INTEGER REFERENCES "file_all",
  "merged_into" INTEGER REFERENCES "person_all",
  "candidate" TEXT,
  "came_from" TEXT,
  "pool_consent" TEXT,
  "pool_evidence" TEXT
) STRICT;
CREATE VIEW "person" AS SELECT * FROM "person_all" WHERE NOT trashed;
CREATE INDEX "person.company" ON "person_all" ("company") WHERE "company" IS NOT NULL;
CREATE UNIQUE INDEX "person.email: E-mail is the same as on another record." ON "person_all" (lower("email"));
CREATE INDEX "person.merged_into" ON "person_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "person.picked" ON "person_all" ("picked") WHERE "picked" IS NOT NULL;
CREATE INDEX "person.picture" ON "person_all" ("picture") WHERE "picture" IS NOT NULL;

CREATE TABLE "person_books" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  last_ordered TEXT NOT NULL
) STRICT;

CREATE TABLE person_email (
  email TEXT NOT NULL,
  person INTEGER NOT NULL REFERENCES record ON DELETE CASCADE,
  hash TEXT NOT NULL,
  PRIMARY KEY (email, person)
) STRICT, WITHOUT ROWID;
CREATE INDEX person_email_hash ON person_email (hash);
CREATE INDEX person_email_person ON person_email (person);

-- Saved texts
CREATE TABLE "phrase_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "subject" TEXT,
  "text" TEXT
) STRICT;
CREATE VIEW "phrase" AS SELECT * FROM "phrase_all" WHERE NOT trashed;

-- Pictures in mail
CREATE TABLE "picture_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "sha" TEXT,
  "type" TEXT,
  "size" ANY CHECK (typeof("size") <> 'text')
) STRICT;
CREATE VIEW "picture" AS SELECT * FROM "picture_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "picture.sha: Hash of its bytes is the same as on another record." ON "picture_all" (lower("sha"));

-- Replies
CREATE TABLE "reply_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "thread" INTEGER REFERENCES "thread_all",
  "answers" INTEGER REFERENCES "message_all",
  "letter" INTEGER REFERENCES "letter_all",
  "after" TEXT,
  "body" TEXT
) STRICT;
CREATE VIEW "reply" AS SELECT * FROM "reply_all" WHERE NOT trashed;
CREATE INDEX "reply.answers" ON "reply_all" ("answers") WHERE "answers" IS NOT NULL;
CREATE INDEX "reply.letter" ON "reply_all" ("letter");
CREATE INDEX "reply.thread" ON "reply_all" ("thread");

-- What became of letters
CREATE TABLE "report_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "what" TEXT,
  "letter" INTEGER REFERENCES "letter_all",
  "address" INTEGER REFERENCES "address_all",
  "happened" TEXT,
  "words" TEXT,
  "body" TEXT
) STRICT;
CREATE VIEW "report" AS SELECT * FROM "report_all" WHERE NOT trashed;
CREATE INDEX "report.address" ON "report_all" ("address");
CREATE INDEX "report.letter what" ON "report_all" ("letter", "what");

-- Rights
CREATE TABLE "rights_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "role" TEXT,
  "kind" TEXT,
  "may" TEXT CHECK (json_valid("may")),
  "opens" TEXT CHECK (json_valid("opens"))
) STRICT;
CREATE VIEW "rights" AS SELECT * FROM "rights_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That role has a line for that already, maybe in the trash. Change that one." ON "rights_all" ("role", "kind", (1));

-- Roles
CREATE TABLE "role_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "words" TEXT,
  "program" INTEGER CHECK ("program" IN (0, 1))
) STRICT;
CREATE VIEW "role" AS SELECT * FROM "role_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "There is a role called that already, maybe in the trash. Take it back or erase it." ON "role_all" ("name", (1));

-- Confidential notes
CREATE TABLE "sealed_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "about" INTEGER REFERENCES record,
  "text" TEXT,
  "written" TEXT
) STRICT;
CREATE VIEW "sealed" AS SELECT * FROM "sealed_all" WHERE NOT trashed;
CREATE INDEX "sealed.about" ON "sealed_all" ("about");

-- Second factors
CREATE TABLE "second_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "secret" TEXT,
  "codes" TEXT CHECK (json_valid("codes")),
  "recovery" TEXT CHECK (json_valid("recovery"))
) STRICT;
CREATE VIEW "second" AS SELECT * FROM "second_all" WHERE NOT trashed;
CREATE INDEX "second.member" ON "second_all" ("member") WHERE "member" IS NOT NULL;
CREATE UNIQUE INDEX "second.member: Colleague is the same as on another record." ON "second_all" (lower("member"));

-- Kept sections
CREATE TABLE "section_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "content" TEXT CHECK (json_valid("content"))
) STRICT;
CREATE VIEW "section" AS SELECT * FROM "section_all" WHERE NOT trashed;

CREATE TABLE self (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE "sent" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  parts TEXT NOT NULL,
  type TEXT
) STRICT;

-- Settings
CREATE TABLE "setting_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "words" TEXT,
  "type" TEXT,
  "secret" TEXT,
  "value" TEXT CHECK (json_valid("value"))
) STRICT;
CREATE VIEW "setting" AS SELECT * FROM "setting_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "setting.name: Permanent name is the same as on another record." ON "setting_all" (lower("name"));

-- Sorted mail
CREATE TABLE "sorted_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "member" INTEGER REFERENCES "member_all",
  "message" TEXT,
  "thread" TEXT,
  "sender" TEXT,
  "subject" TEXT,
  "keys" TEXT CHECK (json_valid("keys")),
  "names" TEXT CHECK (json_valid("names")),
  "leaves" INTEGER CHECK ("leaves" IN (0, 1)),
  "added" TEXT CHECK (json_valid("added")),
  "left" INTEGER CHECK ("left" IN (0, 1)),
  "held" TEXT,
  "known" TEXT,
  "source" TEXT,
  "state" TEXT,
  "why" TEXT CHECK (json_valid("why"))
) STRICT;
CREATE VIEW "sorted" AS SELECT * FROM "sorted_all" WHERE NOT trashed;
CREATE INDEX "sorted.member" ON "sorted_all" ("member") WHERE "member" IS NOT NULL;
CREATE INDEX "sorted.message" ON "sorted_all" ("message");
CREATE INDEX "sorted.state" ON "sorted_all" ("state") WHERE state IN ('meant', 'undoing', 'going');

CREATE TABLE "sorting_place" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  place TEXT,
  checked_at TEXT,
  watched_until TEXT
) STRICT;

-- What visitors sent
CREATE TABLE "submission_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "key" TEXT,
  "outside_id" TEXT,
  "source" TEXT,
  "received" TEXT,
  "state" TEXT,
  "form" INTEGER REFERENCES "form_all",
  "person" INTEGER REFERENCES "person_all",
  "task" INTEGER REFERENCES "task_all",
  "deal" INTEGER REFERENCES "deal_all",
  "application" INTEGER REFERENCES "application_all",
  "agreed" INTEGER CHECK ("agreed" IN (0, 1)),
  "why" TEXT
) STRICT;
CREATE VIEW "submission" AS SELECT * FROM "submission_all" WHERE NOT trashed;
CREATE UNIQUE INDEX "That has been sent already." ON "submission_all" ("key", "outside_id", trashed, (1));
CREATE INDEX "submission.application" ON "submission_all" ("application") WHERE "application" IS NOT NULL;
CREATE INDEX "submission.deal" ON "submission_all" ("deal") WHERE "deal" IS NOT NULL;
CREATE INDEX "submission.form" ON "submission_all" ("form") WHERE "form" IS NOT NULL;
CREATE INDEX "submission.person" ON "submission_all" ("person") WHERE "person" IS NOT NULL;
CREATE INDEX "submission.received" ON "submission_all" ("received");
CREATE INDEX "submission.state" ON "submission_all" ("state") WHERE state IN ('held', 'new', 'open');
CREATE INDEX "submission.task" ON "submission_all" ("task") WHERE "task" IS NOT NULL;

CREATE TABLE "submission_said" (
  id INTEGER PRIMARY KEY REFERENCES "submission_all" ON DELETE CASCADE,
  "body" TEXT CHECK (json_valid("body"))
) STRICT;

CREATE TABLE "submission_shown" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  caught INTEGER NOT NULL,
  page TEXT,
  said TEXT
) STRICT;

-- Tasks
CREATE TABLE "task_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "title" TEXT,
  "owner" INTEGER REFERENCES "member_all",
  "due" TEXT,
  "state" TEXT,
  "finished_at" TEXT,
  "origin" TEXT,
  "origin_owner" TEXT,
  "merged_into" INTEGER REFERENCES "task_all",
  "body" TEXT,
  "blocks" TEXT
) STRICT;
CREATE VIEW "task" AS SELECT * FROM "task_all" WHERE NOT trashed;
CREATE INDEX "task.merged_into" ON "task_all" ("merged_into") WHERE "merged_into" IS NOT NULL;
CREATE INDEX "task.owner state" ON "task_all" ("owner", "state");

-- Conversations
CREATE TABLE "thread_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "mailbox" INTEGER REFERENCES "mailbox_all",
  "subject" TEXT,
  "done_at" TEXT
) STRICT;
CREATE VIEW "thread" AS SELECT * FROM "thread_all" WHERE NOT trashed;
CREATE INDEX "thread.mailbox" ON "thread_all" ("mailbox") WHERE "mailbox" IS NOT NULL;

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

-- Pairs that are not the same
CREATE TABLE "unlike_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "one" INTEGER REFERENCES record,
  "other" INTEGER REFERENCES record
) STRICT;
CREATE VIEW "unlike" AS SELECT * FROM "unlike_all" WHERE NOT trashed;
CREATE INDEX "unlike.one" ON "unlike_all" ("one") WHERE "one" IS NOT NULL;
CREATE INDEX "unlike.other" ON "unlike_all" ("other") WHERE "other" IS NOT NULL;

-- Views
CREATE TABLE "view_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "name" TEXT,
  "icon" TEXT,
  "looks" TEXT,
  "place" ANY CHECK (typeof("place") <> 'text'),
  "owner" INTEGER REFERENCES "member_all",
  "ask" TEXT CHECK (json_valid("ask")),
  "columns" TEXT CHECK (json_valid("columns")),
  "groups" TEXT CHECK (json_valid("groups"))
) STRICT;
CREATE VIEW "view" AS SELECT * FROM "view_all" WHERE NOT trashed;
CREATE INDEX "view.owner" ON "view_all" ("owner") WHERE "owner" IS NOT NULL;

CREATE TABLE way_out (
  token TEXT PRIMARY KEY,
  address INTEGER NOT NULL REFERENCES address_all
) STRICT, WITHOUT ROWID;

-- What is wrong
CREATE TABLE "wrong_all" (
  id INTEGER PRIMARY KEY REFERENCES record ON DELETE CASCADE,
  trashed INTEGER NOT NULL DEFAULT 0,
  "page" TEXT,
  "version" TEXT,
  "browser" TEXT,
  "looked_at" TEXT,
  "lost" TEXT CHECK (json_valid("lost"))
) STRICT;
CREATE VIEW "wrong" AS SELECT * FROM "wrong_all" WHERE NOT trashed;

INSERT INTO once (name, breaks) VALUES ('works out company_books', 0);
INSERT INTO once (name, breaks) VALUES ('works out deal_books', 0);
INSERT INTO once (name, breaks) VALUES ('works out latest', 0);
INSERT INTO once (name, breaks) VALUES ('works out letter_delivered', 0);
INSERT INTO once (name, breaks) VALUES ('works out mail_mark', 0);
INSERT INTO once (name, breaks) VALUES ('works out mail_turn', 0);
INSERT INTO once (name, breaks) VALUES ('works out mailing_result', 0);
INSERT INTO once (name, breaks) VALUES ('works out pass_used', 0);
INSERT INTO once (name, breaks) VALUES ('works out person_books', 0);
INSERT INTO once (name, breaks) VALUES ('works out person_email', 0);
INSERT INTO once (name, breaks) VALUES ('works out sent', 0);
INSERT INTO once (name, breaks) VALUES ('works out sorting_place', 0);
INSERT INTO once (name, breaks) VALUES ('works out submission_shown', 0);
INSERT INTO once (name, breaks) VALUES ('works out thread_now', 0);
INSERT INTO once (name, breaks) VALUES ('works out way_out', 0);
