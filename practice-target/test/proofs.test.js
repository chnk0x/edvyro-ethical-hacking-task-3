
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { createApp } = require('../src/app')

const SEED = {
  users: [
    { id: 1, name: 'Test Admin', email: 'admin@test.local', password: 'AdminPass123!', role: 'admin' },
    { id: 2, name: 'Test Student', email: 'student@test.local', password: 'StudentPass123!', role: 'student' },
    { id: 3, name: 'Test Faculty', email: 'faculty@test.local', password: 'FacultyPass123!', role: 'faculty' }
  ],
  notices: [
    { id: 1, title: 'Test notice', body: 'Test body', author: 1, created: '2026-12-18' }
  ],
  comments: []
}

let server
let base

test.before(async () => {
  const app = createApp({ data: SEED, log: () => {} })
  server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}`
})

test.after(async () => {
  if (server) await new Promise(resolve => server.close(resolve))
})

async function request(route, options = {}) {
  const response = await fetch(base + route, {
    redirect: 'manual',
    ...options
  })
  return {
    status: response.status,
    headers: response.headers,
    text: await response.text()
  }
}

async function login(email, password) {
  const response = await request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  const cookie = response.headers.get('set-cookie')
  return { ...response, cookie: cookie ? cookie.split(';')[0] : '' }
}

test('F-01 AUTH-1 login errors should be identical', async () => {
  const a = await request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@test.local', password: 'wrong' })
  })
  const b = await request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'missing@test.local', password: 'wrong' })
  })
  assert.equal(a.text, b.text)
})

test('F-02 AUTH-2 repeated failed logins should trigger a limit', async () => {
  for (let i = 0; i < 10; i++) {
    await request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@test.local', password: 'wrong' })
    })
  }
  const result = await login('student@test.local', 'StudentPass123!')
  assert.notEqual(result.status, 200)
})

test('F-03 AUTH-3 source should not contain a hardcoded default password', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/data.js'), 'utf8')
  assert.doesNotMatch(source, /password\s*:\s*['"][^'"]+['"]/i)
})

test('F-04 AUTH-4 session cookie should have security flags', async () => {
  const result = await login('student@test.local', 'StudentPass123!')
  assert.ok(result.cookie)
  assert.match(result.headers.get('set-cookie') || '', /httponly/i)
  assert.match(result.headers.get('set-cookie') || '', /samesite/i)
})

test('F-05 AUTH-5 forged Base64 identity should not authenticate', async () => {
  const forged = Buffer.from('admin@test.local').toString('base64')
  const result = await request('/api/me', {
    headers: { Cookie: `session=${forged}` }
  })
  assert.doesNotMatch(result.text, /Test Admin/)
})

test('F-06 ACC-1 student should not access another user profile', async () => {
  const user = await login('student@test.local', 'StudentPass123!')
  const result = await request('/api/users/3', {
    headers: { Cookie: user.cookie }
  })
  assert.ok([403, 404].includes(result.status))
})

test('F-07 ACC-2 student should not access admin export', async () => {
  const user = await login('student@test.local', 'StudentPass123!')
  const result = await request('/admin/export', {
    headers: { Cookie: user.cookie }
  })
  assert.ok([403, 404].includes(result.status))
})

test('F-08 ACC-3 profile update should reject role changes', async () => {
  const user = await login('student@test.local', 'StudentPass123!')
  const result = await request('/api/profile', {
    method: 'PATCH',
    headers: {
      Cookie: user.cookie,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ role: 'admin' })
  })
  assert.doesNotMatch(result.text, /"role"\s*:\s*"admin"/)
})

test('F-09 ACC-4 external redirect should be rejected', async () => {
  const result = await request('/go?to=https://example.invalid')
  assert.notEqual(result.headers.get('location'), 'https://example.invalid')
})

test('F-10 INP-1 search output should escape HTML', async () => {
  const result = await request('/search?q=%3Cb%3Emarker%3C%2Fb%3E')
  assert.doesNotMatch(result.text, /<b>marker<\/b>/)
})

test('F-11 INP-2 stored comments should escape HTML', async () => {
  const user = await login('student@test.local', 'StudentPass123!')
  await request('/notices/1/comments', {
    method: 'POST',
    headers: {
      Cookie: user.cookie,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ text: '<b>proof-marker</b>' })
  })
  const result = await request('/notices/1')
  assert.doesNotMatch(result.text, /<b>proof-marker<\/b>/)
})

test('F-12 INP-3 file access should reject traversal', async () => {
  const result = await request('/files?name=..%2Fpackage.json')
  assert.ok([400, 403, 404].includes(result.status))
})

test('F-13 INP-4 Markdown should reject javascript links', async () => {
  const user = await login('faculty@test.local', 'FacultyPass123!')
  const created = await request('/notices', {
    method: 'POST',
    headers: {
      Cookie: user.cookie,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: 'Proof notice',
      body: '[proof link](javascript:void(0))'
    })
  })

  assert.equal(created.status, 201)

  const notice = JSON.parse(created.text)
  const result = await request(`/notices/${notice.id}`, {
    headers: { Cookie: user.cookie }
  })

  assert.doesNotMatch(result.text, /href=["']javascript:/i)
})

test('F-14 INP-5 malformed JSON should return a safe client error', async () => {
  const result = await request('/api/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: '{"name":'
  })
  assert.equal(result.status, 400)
  assert.doesNotMatch(result.text, /SyntaxError|node_modules|at .*:\d+:\d+/i)
})

test('F-15 HDR-1 security response headers should be present', async () => {
  const result = await request('/')
  for (const header of [
    'content-security-policy',
    'x-content-type-options',
    'referrer-policy'
  ]) {
    assert.ok(result.headers.get(header), `Missing ${header}`)
  }
})

test('F-16 HDR-2 untrusted origins should not receive credentialed CORS access', async () => {
  const result = await request('/api/me', {
    headers: { Origin: 'https://evil.example' }
  })
  assert.ok(
    result.headers.get('access-control-allow-origin') !== 'https://evil.example' ||
    result.headers.get('access-control-allow-credentials') !== 'true'
  )
})

test('F-17 HDR-3 debug configuration should not be public', async () => {
  const result = await request('/debug/config')
  assert.notEqual(result.status, 200)
})
