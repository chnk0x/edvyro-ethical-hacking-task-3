# Example findings from a different app

**Shelfwise** is a fictional library app (reserve books, write reviews). These three findings show the level of detail
expected in your findings table. Your findings are about the practice target.

## SW-03 Any reader can see and cancel other readers' reservations

| Field | Entry |
|---|---|
| OWASP Top 10 (2021) | A01 Broken Access Control |
| Affected | `GET /reservations/:id`, `DELETE /reservations/:id` |
| Severity | L4 x I3 = 12 **High**: any logged-in reader can do it by changing a number; one reader's loans and name are exposed or cancelled per request |
| Minimal proof | Logged in as `reader1@example.com`, `GET /reservations/1042` (owned by `reader2@example.com`) returned 200 with the book list and the name "R... Two" (masked). No other IDs were tried. |
| Business impact | Readers' borrowing history is personal data; anyone could cancel popular reservations before exams. |
| Root cause | The handler loads the reservation by ID and never compares its `reader_id` with the logged-in reader. |
| Remediation | Load reservations with `WHERE id = ? AND reader_id = ?` (or allow librarians); return 404 otherwise. Add the same check to the DELETE route. |
| Proof test | `SW-03: a reader cannot open another reader's reservation` (fails now: 200 instead of 404). |

## SW-07 Review text is shown as HTML

| Field | Entry |
|---|---|
| OWASP Top 10 (2021) | A03 Injection (cross-site scripting) |
| Affected | `POST /books/:id/reviews`, review list on the book page |
| Severity | L3 x I4 = 12 **High**: needs readers to open the book page, which most do; script would run as each of them |
| Minimal proof | A review containing `<b>edvyro-test</b>` shows in bold for another lab reader (screenshot, page source line 88). No script was used. |
| Business impact | Anyone who opens a popular book page could have actions taken in their name. |
| Root cause | The review template marks review text as safe HTML "to allow line breaks", which switches escaping off. |
| Remediation | Escape review text; convert line breaks after escaping. Check the two other templates that switch escaping off the same way. |
| Proof test | `SW-07: review markup is escaped` (fails now: the page contains `<b>edvyro-test</b>`). |

## SW-09 No limit on failed logins

| Field | Entry |
|---|---|
| OWASP Top 10 (2021) | A07 Identification and Authentication Failures |
| Affected | `POST /login` |
| Severity | L3 x I3 = 9 **Medium**: guessing needs time and a weak password; one account per success |
| Minimal proof | 10 wrong passwords for `reader1@example.com` all returned 401; the 11th attempt with the right password returned 200. |
| Business impact | Weak passwords will eventually be guessed; librarians' accounts can renew and waive fines. |
| Root cause | No failure counter exists for accounts or addresses. |
| Remediation | Lock or slow down after 5 failures per account in 15 minutes, and 20 per address; generic messages. |
| Proof test | `SW-09: the sixth failed login is refused with 429` (fails now: 401). |
