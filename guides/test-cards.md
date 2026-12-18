# Test cards for the OWASP web testing lab

One card per test. Each says why it matters, how to test it safely in your lab, what proof is enough, and the usual fix. The four required areas are authentication, access control, input handling and security headers; logging is optional.

**Minimal proof:** the smallest harmless test that shows the problem, then stop. Use markers such as `<b>edvyro-test</b>` instead of scripts, your own project files instead of system files, and the lab accounts only. Restart the target after tests that change data: it keeps its data in memory, so a restart resets it. `node scripts/baseline.js verify practice-target` shows whether any file changed.

## AUTH-1 Account discovery through login answers

- **Area:** Authentication | **OWASP Top 10 (2021):** A07 Identification and Authentication Failures
- **Why it matters:** Different answers for "no such account" and "wrong password" let anyone build a list of real accounts.
- **Safe method:** Log in with a lab account and a wrong password, then with an address that does not exist (use `@example.com`). Compare status, message and timing.
- **Enough proof:** The two answers side by side: status code and message.
- **Usual fix:** One generic message and the same work for both cases.

## AUTH-2 Limits on failed logins

- **Area:** Authentication | **OWASP Top 10 (2021):** A07 Identification and Authentication Failures
- **Why it matters:** Without a limit, passwords can be guessed one after another.
- **Safe method:** Against one lab account only: 10 wrong passwords by hand or a short loop, then the right one. Never a word list.
- **Enough proof:** The ten answers (status only) and whether the eleventh, correct attempt still works.
- **Usual fix:** Lock or slow down after a few failures, per account and per address.

## AUTH-3 Default or documented passwords

- **Area:** Authentication | **OWASP Top 10 (2021):** A07 Identification and Authentication Failures
- **Why it matters:** Default accounts left in seed data or documentation are the first thing attackers try.
- **Safe method:** Read the README and seed data for accounts and passwords. Try only a default you actually found, once.
- **Enough proof:** Where the default is written (file and line) and the single login that proves it works.
- **Usual fix:** No default passwords: set them at install time or force a change.

## AUTH-4 Session cookie flags and expiry

- **Area:** Authentication | **OWASP Top 10 (2021):** A07 Identification and Authentication Failures
- **Why it matters:** Cookies without HttpOnly can be read by injected scripts; without SameSite they travel with cross-site requests; without expiry they live forever.
- **Safe method:** Log in and read the `Set-Cookie` header (Network tab or `curl -i`).
- **Enough proof:** The Set-Cookie line with the value cut to its first and last four characters.
- **Usual fix:** HttpOnly, SameSite, Secure on HTTPS, Max-Age, and server-side expiry.

## AUTH-5 Predictable or forgeable session values

- **Area:** Authentication | **OWASP Top 10 (2021):** A07 Identification and Authentication Failures
- **Why it matters:** If a session value is readable data (an email, a user ID) rather than a random token, anyone can make one.
- **Safe method:** Decode your own cookie value (is it base64? JSON?). If it is readable, build the value for the OTHER lab student account and send it with `curl`.
- **Enough proof:** Your own decoded value (redacted) and one request accepted as the other lab account. Nothing else.
- **Usual fix:** Long random session IDs kept on the server.

## ACC-1 Object IDs (IDOR)

- **Area:** Access control | **OWASP Top 10 (2021):** A01 Broken Access Control
- **Why it matters:** If the server trusts the ID in the request, users can read or change other people's records.
- **Safe method:** Log in as one lab student, find a request with an ID (path or query), change the ID to another lab account's.
- **Enough proof:** The request and the fields returned, with phone numbers and emails partly masked.
- **Usual fix:** Check on every request that the record belongs to the caller (or the caller is admin).

## ACC-2 Role-only functions called by a lower role

- **Area:** Access control | **OWASP Top 10 (2021):** A01 Broken Access Control
- **Why it matters:** Hiding a button is not access control: the server must check the role.
- **Safe method:** Find functions meant for faculty or admin (Task 2 inventory). Call them as a student with `curl`.
- **Enough proof:** Status code and the first line of the answer.
- **Usual fix:** A role check on the server for every privileged route.

## ACC-3 Extra fields in updates (mass assignment)

- **Area:** Access control | **OWASP Top 10 (2021):** A01 Broken Access Control
- **Why it matters:** If an update copies every field it receives, users can change fields they should never control.
- **Safe method:** Send your normal profile update plus one field you should not control (for example your role). Check the result, then restart the target to reset its data.
- **Enough proof:** The request body and the account answer afterwards.
- **Usual fix:** Copy only allowed fields, after validating them.

## ACC-4 Redirect targets

- **Area:** Access control | **OWASP Top 10 (2021):** A01 Broken Access Control
- **Why it matters:** A redirect that goes anywhere lets attackers use your trusted address in phishing links.
- **Safe method:** Ask the redirect route for `https://example.com` with `curl -I`. Do not follow it: the `Location` header is the proof.
- **Enough proof:** The `Location` header.
- **Usual fix:** Allow only local paths (one leading slash) or a fixed list.

## INP-1 Reflected output

- **Area:** Input handling | **OWASP Top 10 (2021):** A03 Injection
- **Why it matters:** Input printed back into a page without escaping lets attackers run script in victims' browsers.
- **Safe method:** Use a harmless marker, for example `<b>edvyro-test</b>`, in each input that is shown back (Task 2 list).
- **Enough proof:** A screenshot where the marker shows as bold, and the line of page source.
- **Usual fix:** Escape output for the place it goes (HTML, attribute, URL).

## INP-2 Stored output

- **Area:** Input handling | **OWASP Top 10 (2021):** A03 Injection
- **Why it matters:** Stored input shown to other users without escaping attacks everyone who opens the page.
- **Safe method:** Post the harmless marker where users can leave text; view it as another lab account. Delete it afterwards, or restart the target (that resets its data).
- **Enough proof:** The marker rendered on another account's view.
- **Usual fix:** Escape on output everywhere user text appears.

## INP-3 File names and paths

- **Area:** Input handling | **OWASP Top 10 (2021):** A01 Broken Access Control
- **Why it matters:** A file name with `../` can climb out of the intended folder.
- **Safe method:** In any parameter that names a file, ask for `../package.json` (a file in your own project). Never system files.
- **Enough proof:** Status code and the first line of the file.
- **Usual fix:** Allow simple names only and check the resolved path stays inside the folder.

## INP-4 Link schemes in rich text

- **Area:** Input handling | **OWASP Top 10 (2021):** A06 Vulnerable and Outdated Components
- **Why it matters:** Markdown or rich-text renderers that allow `javascript:` links turn notices into traps.
- **Safe method:** As the lab faculty account, post a notice with a link to `javascript:void(0)`. Look at the rendered `href` in the page source. Do not add code that does anything.
- **Enough proof:** The rendered `<a href="javascript:void(0)">` in the page source.
- **Usual fix:** Allow only http, https, mailto and relative links; update the library.

## INP-5 Malformed input and error answers

- **Area:** Input handling | **OWASP Top 10 (2021):** A05 Security Misconfiguration
- **Why it matters:** Unhandled errors leak stack traces, file paths and versions.
- **Safe method:** Send broken JSON to a JSON route and ask for an ID that does not exist.
- **Enough proof:** Status code and the first line of the answer only.
- **Usual fix:** Return short generic errors; log the details on the server.

## HDR-1 Security headers and banners

- **Area:** Security headers | **OWASP Top 10 (2021):** A05 Security Misconfiguration
- **Why it matters:** Missing headers remove browser protections; banners tell attackers what to look up.
- **Safe method:** `curl -sI` on the home page, a logged-in page and an API answer.
- **Enough proof:** The header list.
- **Usual fix:** CSP, `X-Content-Type-Options`, frame protection, `Referrer-Policy`; remove `X-Powered-By`.

## HDR-2 Cross-origin rules (CORS)

- **Area:** Security headers | **OWASP Top 10 (2021):** A05 Security Misconfiguration
- **Why it matters:** A server that echoes any Origin with credentials lets any website read logged-in answers.
- **Safe method:** `curl -i` with `-H "Origin: https://example.org"` and your lab session cookie on an API route.
- **Enough proof:** The `Access-Control-*` lines.
- **Usual fix:** No CORS for a same-site app, or a fixed allow-list without credentials for others.

## HDR-3 Debug and diagnostic routes

- **Area:** Security headers | **OWASP Top 10 (2021):** A05 Security Misconfiguration
- **Why it matters:** Debug routes left on show secrets and internals.
- **Safe method:** Request each diagnostic route you found in Task 2 without logging in.
- **Enough proof:** Status code and the names of the fields returned, values redacted.
- **Usual fix:** Remove them, or allow them only locally and only for admins.

## LOG-1 What the server logs

- **Area:** Logging (optional) | **OWASP Top 10 (2021):** A09 Security Logging and Monitoring Failures
- **Why it matters:** Passwords in logs and missing security events both hurt an investigation.
- **Safe method:** Watch the terminal running the target while you log in with a wrong and a right password.
- **Enough proof:** The log lines, with the password redacted.
- **Usual fix:** Structured events (login success and failure, exports, role changes) without secrets.
