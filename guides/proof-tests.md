# Turning a finding into a proof test

A screenshot proves a finding once. A test proves it every time, and in Task 4 the same test proves the fix.

The practice target already shows the pattern in `practice-target/test/retest.example.test.js`: each test describes the
**secure** behaviour, so it **fails now** (that failure is your proof) and **passes after the fix**.

1. Copy `templates/proofs.test.js` to `practice-target/test/proofs.test.js`.
2. Write one test per confirmed finding. Name it after the finding: `F-03: a student cannot read another user's record`.
3. Run it: `node --test test/proofs.test.js`. Save the output as `evidence/proofs-before.txt`.
4. Do not fix anything yet. Task 4 is where fixes happen.

Rules for proof tests:

- Use `createApp({ data: SEED })` with test accounts, as the examples do: the test never touches your running server.
- Assert the secure result (403, escaped output, no stack trace), not the insecure one.
- Keep evidence minimal: check a status code or the presence of a marker, never print other users' data.
