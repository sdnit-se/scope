# How Scope keeps what it knows

A company is one SQLite file with one writer: an object at Cloudflare, or a file on a server of one's own.
[layout.sql](layout.sql) has every table, field, index and view of a new company, each with what it is for. Nobody writes that file by hand. The areas say what kinds and fields there are (`b.kind`, `b.field`, `b.index`, `b.works_out`), base makes the tables, and `base/layout_tests.blood` writes the file and fails when it was another one before. So take it along in the change that moves it.

## Six sentences

1. **`act`** says who did what, when, through what and why. Nothing else says so.
2. **`record`** is the register: every record's address (`uid`), kind, name, the act that made it, the act that last changed it, and the one that threw it away.
3. **A kind is a table** with its own fields and nothing else. `company_all` has them all, and `company` is the same without the trash.
4. **`change`** is what stood in a record before. What came instead is what the next line has, or what stands there now.
5. **What is worked out** stands in tables of its own, which no history hears of.
6. **What few may see, what is long and what few records have** stands beside its kind: `company_money`, `submission_said`, `letter_content`, `note_text`, `note_mail`.

## Numbers and values

Inside, everything has a whole number. That of a record, of a line in `change` and of one in `erased` is `act * 1048576 + n`: the n-th thing that the act wrote. So the order of numbers is the order in which things happened, none comes twice, and "who made it, and when" needs neither a column nor a line. `record.made` and `change.act` are read out of the number. What a rule does because of a call is an act beside it, and `call` leads from there to the first.
A UUID stands once, in `record.uid` or `act.uid`, and is what links and the door know. Times are UTC in 27 characters, days have 10, money is in hundredths with its currency beside it in `NAME_in`, yes and no are 1 and 0, and several values are a JSON list.

## What there is

**The floor** (`base/floor.blood`) is there before any kind: `act`, `record`, `change`, `erased`, `answer` (what a call answered, for a week), `job` (work that nobody waits for), `search` and `search_long` (which words stand in what, without the texts), `once` and `self`.

**Kinds**
- *The house*: `kind` `field` `role` `rights` `setting` have only what this company has said otherwise than the program, or filled in. `member` a colleague, `holds` their roles, `pass` a way in, `second` their second factor, `invitation`, `domain`.
- *Customers*: `company`, `person`, `deal`, and `unlike`, the pairs that are not the same.
- *What happens*: `note`, `task`, `file`, and `about (item, target)`, what one of them or a conversation is about.
- *Recruitment*: `opening`, `application`, `sealed` the confidential notes, `hold` a legal hold.
- *Mail out*: `letter` is each mail that Scope sends, and the one place that says to whom, from whom, when it went and how it ended. A `mailing` goes to many, `mailed` is one copy of it and `reply` an answer from a shared mailbox, and both have their `letter` and repeat nothing of it. `report` is what the mail service said became of a letter, `measured` who opened and clicked.
- *Mail in*: `mailbox`, `thread` a conversation, `message` a mail in it.
- *May we*: `address` by its hash, `consent` what was said of it and when, `list` and `listed (list, person)`.
- *Somebody's Gmail*: `connection`, `label`, `sorted`. *Drawing mail*: `brand`, `design`, `draft`, `section`, `picture`, `phrase`.
- *From the website*: `form`, `submission`. *From the books*: `month`, `assignment`, `night`.
- *The screens*: `view`, `page`, `entry` the menu, `dashboard`, `news`, `mark` in the inbox, `pause`, `wrong`.

**Worked out**: `latest` when something last happened with somebody, `person_email` every address of everybody, `thread_now` how a conversation stands, `mail_mark` what a mail is found by, `submission_shown` what of a form may be read: `scope anew` makes all of these again. `company_books` `person_books` `deal_books` are what a night came to, and the next night makes them again, all but `company_books.said`. The rest nobody can make again, and nobody empties them: `mailing_result`, `pass_used`, `letter_delivered`, `mail_turn`, `sorting_place`, `sent` (a file that is on its way in) and `way_out` (the links to say no).

**Questions with a name**: `candidate`, `apart` (what concerns recruitment, and so never stands on a customer) and `dated` (when that which leads somewhere happened).

## How to write a question

- **Say the plain name.** `FROM company` never gives what is thrown away. `company_all` is for whoever means the trash.
- **`NOT trashed`, never `= 0`.** SQLite takes `= 0` for a sharp test and passes over the right index. No `ANALYZE` either: without it a question has the same plan in every company and in every test.
- **Join by number**, and hold an `Id` in Blood. When and by whom: `JOIN record r ON r.id = n.id JOIN act a ON a.id = r.made`. In the order of making: `ORDER BY n.id`.
- **What was there before**: `was ->> '$.stage'`.
- **An index on `lower(x)` is taken only when the other side is a value or `lower(..)` too.** `lower(a.key) = e.hash` walks all of `address`, and `lower(a.key) = lower(e.hash)` finds it at once.
- **An index with `WHERE` is taken only by a question that has the same words in it.** `state = 'going'` walks the table where the index says `state IN ('meant', 'undoing', 'going')`: say both.
- **`ORDER BY` and `GROUP BY` lead SQLite astray**: it walks a whole table that has the right order, for three rows of it. `CROSS JOIN` says where to begin.
- **`EXISTS (SELECT 1 .. WHERE c.id = x)` and not `x IN (SELECT id FROM a_view)`**, which makes the whole list first.
- **Not more than five SELECTs in a UNION, and nothing in TEMP.** A question over all kinds asks `record`.
- **Look at what it reads.** `SCOPE_BILL=FILE ./try server/AREA` writes for each question how many rows were read and written and which tables were walked from end to end. `base/quick_tests.blood` holds what is done all day to a number of rows, in a company of some years.

An index costs a row written for each record that is in it, so it has to have a question, and `b.index` wants to be told which. Every link has its own by itself, `WHERE x IS NOT NULL`.

## What holds by itself, and what somebody has to do

A link leads to a record of the right kind that is there, or to nothing. When a record is erased, base walks what leads to it, so that rules and history hear of it, and the database refuses what was forgotten. Nobody is on a list twice, has a role twice or gets a mailing twice. A legal hold holds its record by that same link.

- **Nothing changes a field without a line in `change`**, or history tells what never was. What changes at each look stands in a table of its own.
- **A release adds to a kind and never makes its table anew**, since that empties or refuses what leads to it. What has to be otherwise gets a new column. So nothing that a company may switch stands in a table: "no two alike" is an index, whose name is what somebody is told, and "never empty" is Blood's.
- **`trashed` stands twice**, in `record` and in the kind. One function writes both.
- **What was erased** leaves the search at once, and the bytes of a file go by a job that the erasing leaves.

## Changing the floor

Write the result for a new company in `base/floor.blood`. Append the way there for existing companies in `ground`, for example
`b.floor("jobs by lane", "ALTER TABLE job ADD COLUMN lane TEXT;\nCREATE INDEX job_lane ON job (lane);")`.
Give each step a permanent name. Never edit or remove it. End each SQL statement on its own line.
Only rebuild a table that nothing points to. Copy its rows, drop the old table, rename the copy and restore its indexes.
Each step checks links and row counts. Only `takes: "table_name"` permits that table to shrink. Failure undoes the whole release.
Keep old reads and writes working for `./deploy back`, or say `breaks: true` so older programs refuse. Check `over/back.ts` too.
Run `./try server/base/layout_tests.blood` twice, review and commit `layout.sql`. Leave `layout.live.sql` alone until it goes live.
`bun cloud/floor.ts` tries the steps on the live layout. Run `cloud/prove/floor` for a full invented company and crashes.
