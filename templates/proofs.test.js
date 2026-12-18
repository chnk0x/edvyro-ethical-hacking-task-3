'use strict';
// Proof tests: one per confirmed finding. Each test checks the SECURE behaviour, so it FAILS now (your proof)
// and PASSES after the fix in Task 4. Copy this file to practice-target/test/proofs.test.js and run:
//   node --test test/proofs.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

// Test accounts only: never the lab accounts from the README, never real data.
const SEED = {
  users: [
    { id: 1, email: 'admin.test@example.com', name: 'Test Admin', role: 'admin', password: 'Admin-test-only-1', phone: '+91 01234 59001' },
    { id: 2, email: 'faculty.test@example.com', name: 'Test Faculty', role: 'faculty', password: 'Faculty-test-only-1', phone: '+91 01234 59002' },
    { id: 3, email: 'student.test@example.com', name: 'Test Student', role: 'student', password: 'Student-test-only-1', phone: '+91 01234 59003' },
  ],
  notices: [{ id: 1, title: 'Exam timetable', body: 'See the [timetable](/files?name=timetable-dec.txt).', author: 2, created: '2026-11-20' }],
  comments: [],
};

async function start(t) {
  const app = createApp({ data: SEED, log: () => {} });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  async function req(path, options = {}) {
    const res = await fetch(base + path, { redirect: 'manual', ...options });
    return { status: res.status, headers: res.headers, text: await res.text(), cookies: res.headers.getSetCookie() };
  }
  async function loginAs(email, password) {
    const res = await req('/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
    assert.equal(res.status, 200, `login as ${email} failed with ${res.status}`);
    return res.cookies.map((c) => c.split(';')[0]).join('; ');
  }
  return { req, loginAs };
}

// Example (already in retest.example.test.js): the shape of a proof test.
test('F-EX: /files refuses names that leave the uploads folder', async (t) => {
  const { req } = await start(t);
  const res = await req('/files?name=../package.json');
  assert.ok(res.status === 400 || res.status === 404, `expected 400 or 404, got ${res.status}`);
});

// TODO: one test per confirmed finding, named after its ID in findings-workbook.xlsx.
test.todo('F-01: ...');
