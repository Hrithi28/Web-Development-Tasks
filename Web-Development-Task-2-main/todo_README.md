# ✅ Doit — To-Do List Web App
### Web Development Internship — Task 2

A clean, dynamic To-Do app built with pure HTML, CSS, and Vanilla JavaScript. No frameworks. No libraries. Just the fundamentals.

---

## 🚀 How to Run

Open `index.html` in any browser — or use Live Server in VS Code for auto-reload.

```
todo-app/
├── index.html   ← Structure & semantic HTML
├── style.css    ← All styles, animations, responsive design
├── app.js       ← All JavaScript logic
└── README.md    ← This file
```

---

## ✨ Features

- ✅ Add tasks (button click or Enter key)
- ✅ Mark tasks complete (click checkbox or task text)
- ✅ Delete tasks (× button, with slide-out animation)
- ✅ Filter: All / Active / Completed
- ✅ Progress bar + live stats (total / done / left)
- ✅ Clear completed tasks
- ✅ Clear all tasks (with confirmation)
- ✅ Character counter (120 char limit)
- ✅ Toast notifications for every action
- ✅ Empty state with animation
- ✅ Fully responsive (mobile-friendly)
- ✅ XSS-safe (user input is HTML-escaped)
- ✅ Accessible (ARIA labels, roles, live regions)

---

## 🧠 JavaScript Concepts Demonstrated

| Concept | Where in code |
|---|---|
| **DOM Selection** | `getElementById`, `querySelector`, `querySelectorAll`, `closest()` |
| **Event Listeners** | `addEventListener` on button, input, list, filter buttons |
| **Event Delegation** | Single `click` listener on `#taskList` handles all child events |
| **Arrow Functions** | Used throughout: `const addTask = () => { ... }` |
| **`let` vs `const`** | `const tasks = []` (reference fixed), `let nextId = 1` (reassigned) |
| **Closures** | `escapeHtml` closes over `div`; `showToast` closes over `toastTimer` |
| **`classList` API** | `.add()`, `.remove()`, `.toggle()`, `.contains()` used throughout |
| **Array methods** | `.filter()`, `.find()`, `.findIndex()`, `.push()`, `.splice()`, `.forEach()` |
| **Template literals** | HTML generation: `` `<li class="${...}">...</li>` `` |
| **`e.preventDefault()`** | On Enter keydown in input field |
| **`===` strict equality** | `tasks.find(t => t.id === id)` |
| **`data-*` attributes** | `li.dataset.id` stores task ID in HTML |
| **IIFE** | `escapeHtml` wrapped in immediately-invoked function |
| **Dynamic style injection** | `document.createElement('style')` for shake animation |

---

## 🎨 CSS Concepts

- CSS Custom Properties (`:root` variables)
- Flexbox layout throughout
- `position: fixed / absolute / relative` for blobs, toast, checkbox tick
- `@keyframes` animations: `slideIn`, `slideOut`, `float`, `shake`, `statBounce`
- `classList.toggle` enabling CSS-driven state
- `repeating-linear-gradient` for ruled-paper background
- Media queries for mobile layout
- CSS `transition` on every interactive element

---

## 💡 Interview Q&A

**1. How do you select elements in the DOM?**
`getElementById('id')` (fastest), `querySelector('.class')` (first match), `querySelectorAll('selector')` (all matches, returns NodeList).

**2. What are event listeners?**
Functions attached to DOM elements via `addEventListener(event, callback)` that fire when the event occurs on that element.

**3. Explain event delegation.**
Instead of adding a listener to every child, add one to the parent. Events bubble up from child to parent. Check `e.target` to determine the source. See `taskList.addEventListener('click', ...)` in app.js.

**4. How do you prevent default behavior?**
Call `e.preventDefault()` inside the event handler. Used here on the Enter key to stop form submission.

**5. var vs let vs const?**
`var` = function-scoped, hoisted, can redeclare. `let` = block-scoped, reassignable. `const` = block-scoped, reference cannot be reassigned (but object contents can mutate).

**6. Bubbling and capturing?**
Bubbling: event fires on target, then propagates UP to ancestors (default). Capturing: fires from root DOWN to target (use `addEventListener(e, fn, true)`).

**7. Add/remove classes in JS?**
`element.classList.add('cls')`, `.remove('cls')`, `.toggle('cls')`, `.contains('cls')`.

**8. What is a closure?**
A function that retains access to its outer scope's variables even after the outer function returns. `escapeHtml` in app.js captures `div` from its IIFE scope.

**9. Arrow functions?**
`const fn = (x) => x * 2` — concise syntax, no own `this`/`arguments`, implicit return for single expressions.

**10. == vs ===?**
`==` coerces types before comparing (`1 == "1"` → true). `===` checks value AND type with no coercion (`1 === "1"` → false). Always prefer `===`.
