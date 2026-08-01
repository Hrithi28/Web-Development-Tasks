/**
 * BOOKS REST API — server.js
 * Web Development Internship — Task 3
 *
 * Concepts demonstrated:
 *  - Express.js server setup
 *  - REST architecture (stateless, resource-based URLs)
 *  - HTTP methods: GET, POST, PUT, DELETE
 *  - Middleware: express.json(), custom logger, error handler
 *  - Route parameters (:id)
 *  - HTTP status codes for CRUD
 *  - JSON request/response handling
 *  - In-memory data store (array)
 *  - CORS headers
 *  - Error handling middleware
 */

'use strict';

const express = require('express');
const app     = express();
const PORT    = 3000;

// ════════════════════════════════════════════════════
// IN-MEMORY DATA STORE
// No database needed — books stored in this array.
// Data resets on server restart (by design for this task).
// ════════════════════════════════════════════════════

let books = [
  { id: 1, title: 'The Pragmatic Programmer', author: 'David Thomas',     genre: 'Technology', year: 1999 },
  { id: 2, title: 'Clean Code',               author: 'Robert C. Martin', genre: 'Technology', year: 2008 },
  { id: 3, title: 'You Don\'t Know JS',        author: 'Kyle Simpson',     genre: 'Technology', year: 2015 },
  { id: 4, title: 'Atomic Habits',            author: 'James Clear',      genre: 'Self-Help',  year: 2018 },
  { id: 5, title: 'Deep Work',                author: 'Cal Newport',      genre: 'Self-Help',  year: 2016 },
];

// Auto-incrementing ID counter (starts after seed data)
let nextId = books.length + 1;

// ════════════════════════════════════════════════════
// MIDDLEWARE
// Middleware = functions that run between request and
// response. Registered with app.use().
// Order matters — runs top to bottom.
// ════════════════════════════════════════════════════

/**
 * 1. express.json()
 *    Parses incoming requests with JSON bodies.
 *    Populates req.body with the parsed object.
 *    Without this, req.body would be undefined.
 */
app.use(express.json());

/**
 * 2. CORS Middleware (Cross-Origin Resource Sharing)
 *    Allows browsers from other origins (domains/ports)
 *    to call this API. Required for frontend-backend
 *    communication on different ports.
 */
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight OPTIONS request (sent by browsers before CORS requests)
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204); // No Content
  }

  next(); // Pass control to the next middleware/route
});

/**
 * 3. Custom Request Logger Middleware
 *    Logs every incoming request with timestamp,
 *    method, URL, and response status.
 */
app.use((req, res, next) => {
  const start = Date.now();

  // Hook into the 'finish' event — fires after response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    const status   = res.statusCode;
    const colour   = status >= 500 ? '\x1b[31m'  // red
                   : status >= 400 ? '\x1b[33m'  // yellow
                   : status >= 200 ? '\x1b[32m'  // green
                   : '\x1b[0m';

    console.log(
      `${colour}[${new Date().toISOString()}] ${req.method} ${req.url} → ${status} (${duration}ms)\x1b[0m`
    );
  });

  next();
});

// ════════════════════════════════════════════════════
// HELPER: Input Validation
// ════════════════════════════════════════════════════

/**
 * Validates book fields from the request body.
 * Returns { valid: true } or { valid: false, message: '...' }
 */
const validateBook = (body, requireAll = true) => {
  const { title, author, genre, year } = body;

  if (requireAll) {
    if (!title || !author) {
      return { valid: false, message: '`title` and `author` are required fields.' };
    }
  }

  if (title !== undefined && typeof title !== 'string') {
    return { valid: false, message: '`title` must be a string.' };
  }
  if (author !== undefined && typeof author !== 'string') {
    return { valid: false, message: '`author` must be a string.' };
  }
  if (year !== undefined && (!Number.isInteger(year) || year < 1000 || year > new Date().getFullYear())) {
    return { valid: false, message: `\`year\` must be an integer between 1000 and ${new Date().getFullYear()}.` };
  }

  return { valid: true };
};

// ════════════════════════════════════════════════════
// ROUTES — CRUD ENDPOINTS
// REST convention:
//   Collection → /books         (operate on all)
//   Resource   → /books/:id     (operate on one)
// ════════════════════════════════════════════════════

// ── ROOT ─────────────────────────────────────────────
/**
 * GET /
 * API welcome + endpoint overview
 */
app.get('/', (req, res) => {
  res.status(200).json({
    message:  '📚 Books REST API — Web Dev Internship Task 3',
    version:  '1.0.0',
    endpoints: {
      'GET    /books':        'Retrieve all books (supports ?genre= and ?author= filters)',
      'GET    /books/:id':    'Retrieve a single book by ID',
      'POST   /books':        'Add a new book',
      'PUT    /books/:id':    'Replace a book by ID (full update)',
      'PATCH  /books/:id':    'Partially update a book by ID',
      'DELETE /books/:id':    'Delete a book by ID',
      'DELETE /books':        'Delete ALL books',
    },
  });
});

// ════════════════════════════════════════════════════
// READ — GET /books
// HTTP GET: safe + idempotent (doesn't change state)
// Status 200 OK
// ════════════════════════════════════════════════════

/**
 * GET /books
 * Returns all books.
 * Supports optional query params:
 *   ?genre=Technology
 *   ?author=Kyle
 *   ?sort=year&order=desc
 */
app.get('/books', (req, res) => {
  let result = [...books]; // shallow copy — don't mutate original

  // ── Query param filters ──────────────────────────
  const { genre, author, sort, order } = req.query;

  if (genre) {
    result = result.filter(b =>
      b.genre?.toLowerCase().includes(genre.toLowerCase())
    );
  }
  if (author) {
    result = result.filter(b =>
      b.author.toLowerCase().includes(author.toLowerCase())
    );
  }

  // ── Sorting ──────────────────────────────────────
  if (sort) {
    const dir = order === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      if (a[sort] < b[sort]) return -1 * dir;
      if (a[sort] > b[sort]) return  1 * dir;
      return 0;
    });
  }

  res.status(200).json({
    success: true,
    count:   result.length,
    data:    result,
  });
});

// ════════════════════════════════════════════════════
// READ ONE — GET /books/:id
// :id is a route parameter — accessed via req.params.id
// Status 200 OK  |  404 Not Found
// ════════════════════════════════════════════════════

/**
 * GET /books/:id
 * Returns a single book by its numeric ID.
 */
app.get('/books/:id', (req, res) => {
  // req.params.id comes in as a STRING — convert to number
  const id   = parseInt(req.params.id, 10);

  // Validate that :id is actually a number
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: 'ID must be a valid integer.',
    });
  }

  const book = books.find(b => b.id === id);

  if (!book) {
    // 404 Not Found — resource doesn't exist
    return res.status(404).json({
      success: false,
      message: `Book with ID ${id} not found.`,
    });
  }

  // 200 OK
  res.status(200).json({ success: true, data: book });
});

// ════════════════════════════════════════════════════
// CREATE — POST /books
// HTTP POST: not idempotent (each call creates new resource)
// Reads body from req.body (populated by express.json())
// Status 201 Created  |  400 Bad Request
// ════════════════════════════════════════════════════

/**
 * POST /books
 * Creates a new book from the JSON request body.
 *
 * Expected body:
 * {
 *   "title":  "Book Title",    (required)
 *   "author": "Author Name",   (required)
 *   "genre":  "Technology",    (optional)
 *   "year":   2024             (optional)
 * }
 */
app.post('/books', (req, res) => {
  const validation = validateBook(req.body, true);
  if (!validation.valid) {
    // 400 Bad Request — client sent invalid data
    return res.status(400).json({
      success: false,
      message: validation.message,
    });
  }

  const { title, author, genre = 'General', year = null } = req.body;

  const newBook = {
    id:     nextId++,   // assign and increment
    title:  title.trim(),
    author: author.trim(),
    genre,
    year,
  };

  books.push(newBook);

  // 201 Created — new resource created
  // Location header tells client WHERE the new resource lives
  res.status(201)
     .header('Location', `/books/${newBook.id}`)
     .json({
       success: true,
       message: 'Book created successfully.',
       data:    newBook,
     });
});

// ════════════════════════════════════════════════════
// UPDATE (full) — PUT /books/:id
// PUT replaces the ENTIRE resource with new data.
// Idempotent — same call = same result.
// Status 200 OK  |  400 Bad Request  |  404 Not Found
// ════════════════════════════════════════════════════

/**
 * PUT /books/:id
 * Full replacement — all fields must be provided.
 */
app.put('/books/:id', (req, res) => {
  const id  = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ success: false, message: 'ID must be a valid integer.' });
  }

  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${id} not found.`,
    });
  }

  const validation = validateBook(req.body, true); // full validation
  if (!validation.valid) {
    return res.status(400).json({ success: false, message: validation.message });
  }

  const { title, author, genre = 'General', year = null } = req.body;

  // Replace the book completely (keep the same id)
  const updatedBook = { id, title: title.trim(), author: author.trim(), genre, year };
  books[idx] = updatedBook;

  res.status(200).json({
    success: true,
    message: 'Book updated successfully (full replace).',
    data:    updatedBook,
  });
});

// ════════════════════════════════════════════════════
// UPDATE (partial) — PATCH /books/:id
// PATCH updates only the fields provided.
// Merges with existing data rather than replacing it.
// ════════════════════════════════════════════════════

/**
 * PATCH /books/:id
 * Partial update — only send the fields you want to change.
 */
app.patch('/books/:id', (req, res) => {
  const id  = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ success: false, message: 'ID must be a valid integer.' });
  }

  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${id} not found.`,
    });
  }

  const validation = validateBook(req.body, false); // partial validation
  if (!validation.valid) {
    return res.status(400).json({ success: false, message: validation.message });
  }

  // Merge: spread existing, then overwrite with incoming fields
  const updatedBook = { ...books[idx], ...req.body, id }; // id cannot be changed
  books[idx] = updatedBook;

  res.status(200).json({
    success: true,
    message: 'Book updated successfully (partial update).',
    data:    updatedBook,
  });
});

// ════════════════════════════════════════════════════
// DELETE ONE — DELETE /books/:id
// HTTP DELETE: removes a resource.
// Idempotent — deleting something that doesn't exist
// can return 404 or 204 depending on your convention.
// Status 200 OK  |  404 Not Found
// ════════════════════════════════════════════════════

/**
 * DELETE /books/:id
 * Removes the book with the given ID.
 */
app.delete('/books/:id', (req, res) => {
  const id  = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ success: false, message: 'ID must be a valid integer.' });
  }

  const idx = books.findIndex(b => b.id === id);
  if (idx === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${id} not found.`,
    });
  }

  const deleted = books.splice(idx, 1)[0]; // remove 1 element at idx

  res.status(200).json({
    success: true,
    message: `Book "${deleted.title}" deleted successfully.`,
    data:    deleted,
  });
});

// ════════════════════════════════════════════════════
// DELETE ALL — DELETE /books
// ════════════════════════════════════════════════════

/**
 * DELETE /books
 * Clears the entire books collection.
 */
app.delete('/books', (req, res) => {
  const count = books.length;
  books  = [];
  nextId = 1;

  res.status(200).json({
    success: true,
    message: `All ${count} books deleted.`,
  });
});

// ════════════════════════════════════════════════════
// 404 HANDLER — unknown routes
// Must be after all valid routes.
// ════════════════════════════════════════════════════
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found. Visit GET / for available endpoints.`,
  });
});

// ════════════════════════════════════════════════════
// GLOBAL ERROR HANDLING MIDDLEWARE
// Express recognises a 4-argument middleware as an
// error handler. Call next(err) from any route to
// reach this handler.
// ════════════════════════════════════════════════════
app.use((err, req, res, next) => {  // eslint-disable-line no-unused-vars
  console.error('\x1b[31m[ERROR]\x1b[0m', err.stack || err.message);

  // Handle JSON parse errors from express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body.',
    });
  }

  // Generic 500
  res.status(500).json({
    success: false,
    message: 'Internal server error. Please try again.',
  });
});

// ════════════════════════════════════════════════════
// START SERVER
// app.listen() starts the HTTP server.
// The callback fires once the server is ready.
// ════════════════════════════════════════════════════
const server = app.listen(PORT, () => {
  console.log('\x1b[36m');
  console.log('  ╔══════════════════════════════════════╗');
  console.log('  ║   📚  Books REST API  is running     ║');
  console.log(`  ║   http://localhost:${PORT}              ║`);
  console.log('  ║   Press Ctrl+C to stop               ║');
  console.log('  ╚══════════════════════════════════════╝');
  console.log('\x1b[0m');
  console.log('  Available endpoints:');
  console.log('  GET    /books');
  console.log('  GET    /books/:id');
  console.log('  POST   /books');
  console.log('  PUT    /books/:id');
  console.log('  PATCH  /books/:id');
  console.log('  DELETE /books/:id');
  console.log('  DELETE /books');
  console.log('');
});

// Graceful shutdown on Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\x1b[33m  Shutting down server...\x1b[0m');
  server.close(() => {
    console.log('\x1b[32m  Server closed. Goodbye!\x1b[0m\n');
    process.exit(0);
  });
});

module.exports = app; // export for testing
