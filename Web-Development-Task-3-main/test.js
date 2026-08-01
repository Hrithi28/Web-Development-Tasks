/**
 * test.js — Automated API Test Runner
 * Tests all CRUD endpoints without Postman.
 * Run: node test.js  (while server is running in another terminal)
 *
 * Uses the built-in fetch API (Node.js 18+)
 */

'use strict';

const BASE = 'http://localhost:3000';

// ── Colour helpers ──────────────────────────────────
const green  = s => `\x1b[32m${s}\x1b[0m`;
const red    = s => `\x1b[31m${s}\x1b[0m`;
const cyan   = s => `\x1b[36m${s}\x1b[0m`;
const yellow = s => `\x1b[33m${s}\x1b[0m`;
const bold   = s => `\x1b[1m${s}\x1b[0m`;

let passed = 0, failed = 0;

const assert = (label, condition, detail = '') => {
  if (condition) {
    console.log(`  ${green('✓')} ${label}`);
    passed++;
  } else {
    console.log(`  ${red('✗')} ${label} ${detail ? red('→ ' + detail) : ''}`);
    failed++;
  }
};

// ── Helper: HTTP requests ───────────────────────────
const api = async (method, path, body) => {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(BASE + path, opts);
  const json = await res.json().catch(() => ({}));
  return { status: res.status, body: json };
};

// ════════════════════════════════════════════════════
// TEST SUITE
// ════════════════════════════════════════════════════
const run = async () => {
  console.log(cyan(bold('\n  📚 Books REST API — Test Suite\n')));

  // ── 1. Root ────────────────────────────────────────
  console.log(yellow('  [1] GET / — API root'));
  const root = await api('GET', '/');
  assert('Returns 200', root.status === 200);
  assert('Has endpoints key', !!root.body.endpoints);

  // ── 2. GET all books ────────────────────────────────
  console.log(yellow('\n  [2] GET /books — list all'));
  const all = await api('GET', '/books');
  assert('Returns 200',          all.status === 200);
  assert('Success flag is true', all.body.success === true);
  assert('Returns array',        Array.isArray(all.body.data));
  assert('Has 5 seed books',     all.body.data.length === 5);
  assert('Has count field',      all.body.count === 5);

  // ── 3. GET one book ─────────────────────────────────
  console.log(yellow('\n  [3] GET /books/:id — single book'));
  const one = await api('GET', '/books/1');
  assert('Returns 200',       one.status === 200);
  assert('ID matches',        one.body.data.id === 1);
  assert('Has title',         !!one.body.data.title);
  assert('Has author',        !!one.body.data.author);

  const notFound = await api('GET', '/books/999');
  assert('Returns 404 for missing ID', notFound.status === 404);

  const badId = await api('GET', '/books/abc');
  assert('Returns 400 for non-numeric ID', badId.status === 400);

  // ── 4. POST — Create ────────────────────────────────
  console.log(yellow('\n  [4] POST /books — create'));
  const created = await api('POST', '/books', {
    title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', year: 1988,
  });
  assert('Returns 201 Created',   created.status === 201);
  assert('Returns new book',      created.body.data.title === 'The Alchemist');
  assert('Auto-assigned ID',      typeof created.body.data.id === 'number');

  const newId = created.body.data.id;

  // Validation: missing required fields
  const noTitle = await api('POST', '/books', { author: 'Someone' });
  assert('400 when title missing', noTitle.status === 400);

  const noAuthor = await api('POST', '/books', { title: 'No Author Book' });
  assert('400 when author missing', noAuthor.status === 400);

  // Bad JSON body (simulate by sending empty object)
  const empty = await api('POST', '/books', {});
  assert('400 for empty body', empty.status === 400);

  // ── 5. PUT — Full update ─────────────────────────────
  console.log(yellow('\n  [5] PUT /books/:id — full update'));
  const updated = await api('PUT', `/books/${newId}`, {
    title: 'The Alchemist (Updated)', author: 'Paulo Coelho', genre: 'Classic Fiction', year: 1988,
  });
  assert('Returns 200',           updated.status === 200);
  assert('Title was updated',     updated.body.data.title === 'The Alchemist (Updated)');
  assert('ID preserved',          updated.body.data.id === newId);
  assert('Genre updated',         updated.body.data.genre === 'Classic Fiction');

  const putMissing = await api('PUT', '/books/999', {
    title: 'Ghost', author: 'Nobody', genre: 'None', year: 2020,
  });
  assert('404 for non-existent PUT', putMissing.status === 404);

  // ── 6. PATCH — Partial update ────────────────────────
  console.log(yellow('\n  [6] PATCH /books/:id — partial update'));
  const patched = await api('PATCH', `/books/${newId}`, { genre: 'World Literature' });
  assert('Returns 200',          patched.status === 200);
  assert('Genre updated',        patched.body.data.genre === 'World Literature');
  assert('Title unchanged',      patched.body.data.title === 'The Alchemist (Updated)');

  // ── 7. Query params ──────────────────────────────────
  console.log(yellow('\n  [7] GET /books?genre=... — filtering'));
  const filtered = await api('GET', '/books?genre=Technology');
  assert('Filters by genre',     filtered.body.data.every(b => b.genre === 'Technology'));

  const byAuthor = await api('GET', '/books?author=Cal');
  assert('Filters by author',    byAuthor.body.data.some(b => b.author.includes('Cal')));

  const sorted = await api('GET', '/books?sort=year&order=desc');
  const years = sorted.body.data.filter(b => b.year).map(b => b.year);
  const isSorted = years.every((y, i) => i === 0 || years[i - 1] >= y);
  assert('Sorted by year desc',  isSorted);

  // ── 8. DELETE one ───────────────────────────────────
  console.log(yellow('\n  [8] DELETE /books/:id — delete one'));
  const deleted = await api('DELETE', `/books/${newId}`);
  assert('Returns 200',          deleted.status === 200);
  assert('Returns deleted book', deleted.body.data.id === newId);

  // Confirm it's gone
  const gone = await api('GET', `/books/${newId}`);
  assert('Book no longer exists (404)', gone.status === 404);

  // Delete non-existent
  const delMissing = await api('DELETE', '/books/999');
  assert('404 for non-existent DELETE', delMissing.status === 404);

  // ── 9. 404 route ────────────────────────────────────
  console.log(yellow('\n  [9] 404 — unknown routes'));
  const unknown = await api('GET', '/unknown-route');
  assert('Returns 404',          unknown.status === 404);
  assert('Has error message',    !!unknown.body.message);

  // ── Summary ─────────────────────────────────────────
  const total = passed + failed;
  console.log('\n' + '─'.repeat(42));
  console.log(bold(`  Results: ${passed}/${total} tests passed`));
  if (failed === 0) {
    console.log(green(`  ✅ All tests passed!\n`));
  } else {
    console.log(red(`  ❌ ${failed} test(s) failed.\n`));
  }
};

run().catch(err => {
  console.error(red('\n  ❌ Could not connect to server.'));
  console.error(red('  Make sure the server is running: node server.js\n'));
  process.exit(1);
});
