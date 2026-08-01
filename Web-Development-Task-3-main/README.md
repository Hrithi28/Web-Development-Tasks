# 📚 Books REST API — Node.js + Express
### Web Development Internship — Task 3

A fully functional REST API for managing a books collection, built with Node.js and Express. No database — data is stored in memory.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
# → Server running at http://localhost:3000

# 3. (Optional) Run automated tests
node test.js
```

---

## 📁 Project Structure

```
books-api/
├── server.js      ← Express server + all route handlers
├── test.js        ← Automated test runner (no Postman needed)
├── package.json   ← Project metadata + dependencies
└── README.md      ← This file
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description | Status Code |
|--------|----------|-------------|-------------|
| GET | `/` | API info + all endpoints | 200 |
| GET | `/books` | Get all books | 200 |
| GET | `/books?genre=Tech` | Filter by genre | 200 |
| GET | `/books?author=Cal` | Filter by author | 200 |
| GET | `/books?sort=year&order=desc` | Sort results | 200 |
| GET | `/books/:id` | Get one book by ID | 200 / 404 |
| POST | `/books` | Create a new book | 201 / 400 |
| PUT | `/books/:id` | Full update (replace) | 200 / 404 |
| PATCH | `/books/:id` | Partial update (merge) | 200 / 404 |
| DELETE | `/books/:id` | Delete one book | 200 / 404 |
| DELETE | `/books` | Delete all books | 200 |

---

## 📨 Request & Response Examples

### GET /books
```json
// Response 200
{
  "success": true,
  "count": 5,
  "data": [
    { "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "genre": "Technology", "year": 2008 }
  ]
}
```

### POST /books
```json
// Request body
{ "title": "The Alchemist", "author": "Paulo Coelho", "genre": "Fiction", "year": 1988 }

// Response 201
{ "success": true, "message": "Book created successfully.", "data": { "id": 6, ... } }
```

### PUT /books/:id (full replace)
```json
// Request body — ALL fields required
{ "title": "New Title", "author": "New Author", "genre": "Drama", "year": 2020 }
```

### PATCH /books/:id (partial update)
```json
// Request body — only changed fields
{ "genre": "World Literature" }
```

### DELETE /books/:id
```json
// Response 200
{ "success": true, "message": "Book \"Clean Code\" deleted successfully.", "data": { ... } }
```

---

## 🧱 Middleware Stack

| Middleware | Purpose |
|---|---|
| `express.json()` | Parses JSON request bodies → `req.body` |
| CORS middleware | Allows cross-origin browser requests |
| Logger middleware | Logs every request with status + timing |
| 404 handler | Catches unknown routes |
| Error handler | Global 500 error handling (4-arg middleware) |

---

## 📊 HTTP Status Codes Used

| Code | Meaning | When used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (new resource created) |
| 204 | No Content | CORS preflight OPTIONS response |
| 400 | Bad Request | Invalid input / missing required fields |
| 404 | Not Found | Book ID doesn't exist / unknown route |
| 500 | Internal Server Error | Unhandled exceptions |

---

## 🧪 Testing with Postman

1. Open Postman → New Request
2. Set method (GET/POST/PUT/DELETE) and URL `http://localhost:3000/books`
3. For POST/PUT/PATCH: Body → raw → JSON → paste request body
4. Click Send

**Or run the automated test suite:**
```bash
# Terminal 1
node server.js

# Terminal 2
node test.js
```

---

## 💡 Interview Q&A

**1. What is REST?**
Representational State Transfer — an architectural style using stateless HTTP requests. Resources are identified by URLs, operations are performed via HTTP methods (GET/POST/PUT/DELETE).

**2. HTTP methods and their use?**
- `GET` — Read (safe, idempotent)
- `POST` — Create (not idempotent)
- `PUT` — Full replace (idempotent)
- `PATCH` — Partial update (idempotent)
- `DELETE` — Remove (idempotent)

**3. How do you handle routes in Express?**
`app.get('/path', handler)`, `app.post(...)` etc. Route params via `:id`, query strings via `req.query`.

**4. What is middleware in Express?**
Functions with `(req, res, next)` signature that run between request and response. Registered with `app.use()`. Executes in order; must call `next()` to pass control forward.

**5. How do you parse JSON in Express?**
`app.use(express.json())` — this built-in middleware parses `Content-Type: application/json` bodies and populates `req.body`.

**6. Status codes for CRUD?**
POST→201, GET→200, PUT/PATCH→200, DELETE→200, Not Found→404, Bad Input→400, Server Error→500.

**7. Error handling in Express?**
A 4-argument middleware `(err, req, res, next)` catches errors passed via `next(err)`. Place it after all routes.

**8. What is CORS?**
Cross-Origin Resource Sharing — browsers block requests from different origins by default. The server sends `Access-Control-Allow-Origin` headers to permit them.

**9. req and res objects?**
`req` (request) — `req.body`, `req.params`, `req.query`, `req.method`, `req.url`. `res` (response) — `res.status()`, `res.json()`, `res.send()`, `res.setHeader()`.

**10. How to test API endpoints?**
Postman (GUI), curl (CLI), or a Node.js test script using `fetch()`. This project includes `test.js` which tests every endpoint automatically.
