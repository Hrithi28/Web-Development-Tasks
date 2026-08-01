/**
 * DOIT — To-Do App
 * Web Dev Internship Task 2 — Vanilla JavaScript
 *
 * Concepts demonstrated:
 *  - DOM selection (getElementById, querySelector, querySelectorAll)
 *  - Event listeners (addEventListener)
 *  - Event delegation (single listener on parent)
 *  - Arrow functions (const fn = () => {})
 *  - let / const / var differences
 *  - Closures (functions that capture outer scope variables)
 *  - Class manipulation (classList.add / remove / toggle / contains)
 *  - Array methods (filter, find, map, forEach)
 *  - Template literals
 *  - Preventing default behaviour (e.preventDefault())
 *  - Dynamic DOM creation (createElement, appendChild, removeChild)
 */

'use strict';

/* ══════════════════════════════════════════════
   1. STATE
   `const` for references that don't change;
   `let` for values that will be reassigned.
   Arrays power filtering — no page reloads needed.
   ══════════════════════════════════════════════ */

// const: reference to array never changes, contents do
const tasks = [];       // Array of task objects: { id, text, done, createdAt }
let   nextId = 1;       // let: will be incremented
let   activeFilter = 'all'; // let: will change on filter click

/* ══════════════════════════════════════════════
   2. DOM REFERENCES
   Selecting elements once and caching them
   is faster than querying the DOM each time.
   ══════════════════════════════════════════════ */

// getElementById — fastest selector, returns single element
const taskInput        = document.getElementById('taskInput');
const addBtn           = document.getElementById('addBtn');
const taskList         = document.getElementById('taskList');
const emptyState       = document.getElementById('emptyState');
const charCount        = document.getElementById('charCount');
const statTotal        = document.getElementById('statTotal');
const statDone         = document.getElementById('statDone');
const statLeft         = document.getElementById('statLeft');
const progressBar      = document.getElementById('progressBar');
const clearCompleted   = document.getElementById('clearCompletedBtn');
const clearAll         = document.getElementById('clearAllBtn');
const toast            = document.getElementById('toast');
const appDate          = document.getElementById('appDate');

// querySelectorAll — returns a NodeList of all matching elements
const filterBtns = document.querySelectorAll('.filter-btn');

/* ══════════════════════════════════════════════
   3. UTILITY: SHOW DATE
   ══════════════════════════════════════════════ */

// Arrow function — concise function expression
const showDate = () => {
  const now = new Date();
  // toLocaleDateString returns a locale-aware date string
  appDate.textContent = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day:     'numeric',
    month:   'long',
    year:    'numeric',
  });
};

showDate();

/* ══════════════════════════════════════════════
   4. TOAST NOTIFICATION
   Closure example: toastTimer is captured in the
   arrow function's outer scope across multiple calls.
   ══════════════════════════════════════════════ */

let toastTimer = null; // let — reassigned each call

// Arrow function with closure over `toastTimer`
const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add('show');          // classList.add

  // Clear any previous timer before setting a new one
  if (toastTimer) clearTimeout(toastTimer);

  // toastTimer is a closure variable — lives beyond this call
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');     // classList.remove
  }, 2400);
};

/* ══════════════════════════════════════════════
   5. STATS UPDATE
   ══════════════════════════════════════════════ */

// Arrow function — updates the stats strip and progress bar
const updateStats = () => {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;  // Array.filter + arrow fn
  const left  = total - done;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);

  // Bump animation — add class, then remove after animation ends
  const bump = (el, val) => {
    el.textContent = val;
    el.classList.remove('bump');
    // Force reflow to restart animation (browser trick)
    void el.offsetWidth;
    el.classList.add('bump');           // classList.add
  };

  bump(statTotal, total);
  bump(statDone,  done);
  bump(statLeft,  left);

  progressBar.style.width = pct + '%'; // direct style manipulation
};

/* ══════════════════════════════════════════════
   6. EMPTY STATE TOGGLE
   ══════════════════════════════════════════════ */

const updateEmptyState = () => {
  const visible = getFilteredTasks().length === 0;
  // classList.toggle(class, force) — adds if true, removes if false
  emptyState.classList.toggle('visible', visible);
};

/* ══════════════════════════════════════════════
   7. FILTER TASKS
   Array.filter — returns a new array (non-mutating)
   ══════════════════════════════════════════════ */

const getFilteredTasks = () => {
  if (activeFilter === 'active')    return tasks.filter(t => !t.done);
  if (activeFilter === 'completed') return tasks.filter(t =>  t.done);
  return tasks; // 'all'
};

/* ══════════════════════════════════════════════
   8. RENDER LIST
   Builds the DOM from the tasks array each time.
   Event delegation is used on the list container
   instead of adding listeners to every item.
   ══════════════════════════════════════════════ */

const render = () => {
  // Clear current DOM list
  taskList.innerHTML = '';

  const filtered = getFilteredTasks();

  filtered.forEach(task => {
    // createElement — creates a new DOM element (not yet in DOM)
    const li = document.createElement('li');
    li.className = `task-item${task.done ? ' task-item--done' : ''}`;
    li.dataset.id = task.id; // store task id in data attribute

    // Template literal — readable HTML string with embedded values
    li.innerHTML = `
      <input
        type="checkbox"
        class="task-check"
        aria-label="Mark '${escapeHtml(task.text)}' as complete"
        ${task.done ? 'checked' : ''}
      />
      <span class="task-text" title="${escapeHtml(task.text)}">
        ${escapeHtml(task.text)}
      </span>
      <button
        class="task-delete"
        aria-label="Delete task '${escapeHtml(task.text)}'"
        title="Delete"
      >✕</button>
    `;

    // appendChild — adds the element to the DOM
    taskList.appendChild(li);
  });

  updateEmptyState();
  updateStats();
};

/* ══════════════════════════════════════════════
   9. ADD TASK
   ══════════════════════════════════════════════ */

const addTask = () => {
  const text = taskInput.value.trim(); // trim removes whitespace

  if (!text) {
    // Shake animation feedback
    taskInput.style.animation = 'none';
    void taskInput.offsetWidth;
    taskInput.style.animation = 'shake 0.4s ease';
    return; // early return — prevent empty tasks
  }

  // const for object that won't be reassigned
  const task = {
    id:        nextId++,   // post-increment: use then add
    text,                   // shorthand property (text: text)
    done:      false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);        // Array.push — mutates array
  taskInput.value = '';    // clear input
  charCount.textContent = '120';
  charCount.classList.remove('warning');

  render();
  showToast('Task added ✓');
  taskInput.focus();       // return focus to input (UX)
};

/* ══════════════════════════════════════════════
   10. TOGGLE TASK DONE
   ══════════════════════════════════════════════ */

const toggleTask = (id) => {
  // Array.find — returns first matching element or undefined
  const task = tasks.find(t => t.id === id); // === strict equality
  if (!task) return;

  task.done = !task.done; // toggle boolean
  render();
  showToast(task.done ? 'Task completed 🎉' : 'Task reopened');
};

/* ══════════════════════════════════════════════
   11. DELETE TASK
   ══════════════════════════════════════════════ */

const deleteTask = (id, liElement) => {
  // Add exit animation class
  liElement.classList.add('task-item--removing');  // classList.add

  // Wait for animation, then remove from array and re-render
  liElement.addEventListener('animationend', () => {
    // Array.filter — creates new array excluding deleted task
    // This is non-mutating; we replace the reference
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) tasks.splice(idx, 1);          // Array.splice
    render();
    showToast('Task deleted');
  }, { once: true }); // `once: true` auto-removes listener after first fire
};

/* ══════════════════════════════════════════════
   12. EVENT DELEGATION
   Instead of adding a listener to every button/checkbox,
   we add ONE listener to the parent `taskList`.
   Events bubble up from child → parent (bubbling).
   We inspect e.target to know what was clicked.
   ══════════════════════════════════════════════ */

taskList.addEventListener('click', (e) => {
  // e.target — the element that was actually clicked
  // .closest() — walks up the DOM tree to find matching ancestor
  const li   = e.target.closest('.task-item');
  if (!li) return;

  // parseInt converts string data attribute to number
  const id = parseInt(li.dataset.id, 10);

  if (e.target.classList.contains('task-check')) {
    // classList.contains — returns true/false
    toggleTask(id);
  } else if (e.target.classList.contains('task-delete')) {
    deleteTask(id, li);
  } else if (e.target.classList.contains('task-text')) {
    // Clicking text also toggles
    const checkbox = li.querySelector('.task-check');
    if (checkbox) {
      // Programmatically toggle checked state
      checkbox.checked = !checkbox.checked;
      toggleTask(id);
    }
  }
});

/* ══════════════════════════════════════════════
   13. ADD BUTTON & KEYBOARD EVENTS
   ══════════════════════════════════════════════ */

// Button click
addBtn.addEventListener('click', addTask);

// Keyboard: Enter key to submit, Escape to clear
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    // e.preventDefault() — stops any default browser action for Enter
    e.preventDefault();
    addTask();
  }
  if (e.key === 'Escape') {
    taskInput.value = '';
    charCount.textContent = '120';
    charCount.classList.remove('warning');
  }
});

// Character counter — updates on every keystroke
taskInput.addEventListener('input', () => {
  const remaining = 120 - taskInput.value.length;
  charCount.textContent = remaining;
  // classList.toggle(class, condition) — adds/removes based on boolean
  charCount.classList.toggle('warning', remaining <= 20);
});

/* ══════════════════════════════════════════════
   14. FILTER BUTTONS
   ══════════════════════════════════════════════ */

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter; // read data attribute

    // Update active class on all filter buttons
    filterBtns.forEach(b => {
      b.classList.remove('filter-btn--active');        // classList.remove
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('filter-btn--active');           // classList.add
    btn.setAttribute('aria-selected', 'true');

    render();
  });
});

/* ══════════════════════════════════════════════
   15. CLEAR BUTTONS
   ══════════════════════════════════════════════ */

clearCompleted.addEventListener('click', () => {
  const before = tasks.length;
  // Remove all done tasks (filter returns new array, assign to tasks[])
  tasks.length = 0;
  tasks.push(...tasks.filter ? [] : []); // reset trick
  // Simpler: splice out done tasks in reverse order
  for (let i = tasks.length - 1; i >= 0; i--) {
    if (tasks[i].done) tasks.splice(i, 1);
  }
  const removed = before - tasks.length;
  render();
  if (removed > 0) showToast(`Cleared ${removed} completed task${removed > 1 ? 's' : ''}`);
  else showToast('No completed tasks to clear');
});

clearAll.addEventListener('click', () => {
  if (tasks.length === 0) { showToast('List is already empty!'); return; }
  // Confirm using native browser confirm dialog
  if (!confirm(`Delete all ${tasks.length} task${tasks.length > 1 ? 's' : ''}? This cannot be undone.`)) return;
  tasks.length = 0;         // Empty array in-place
  render();
  showToast('All tasks cleared');
});

/* ══════════════════════════════════════════════
   16. SECURITY: HTML ESCAPE
   Always escape user input before injecting into
   innerHTML to prevent XSS (cross-site scripting).
   ══════════════════════════════════════════════ */

// Closure: `div` is created once and reused via closure
const escapeHtml = (() => {
  const div = document.createElement('div');  // created once in outer scope
  return (text) => {                           // returned arrow fn closes over `div`
    div.textContent = text;                   // browser escapes for us
    return div.innerHTML;
  };
})(); // IIFE — Immediately Invoked Function Expression

/* ══════════════════════════════════════════════
   17. KEYBOARD SHAKE ANIMATION
   Add to stylesheet dynamically
   ══════════════════════════════════════════════ */

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(styleSheet);

/* ══════════════════════════════════════════════
   18. INITIAL SEED TASKS (demo data)
   ══════════════════════════════════════════════ */

const seedTasks = [
  { text: 'Review JavaScript notes',  done: true  },
  { text: 'Build the To-Do app',      done: true  },
  { text: 'Push code to GitHub',       done: false },
  { text: 'Write README.md',           done: false },
];

seedTasks.forEach(({ text, done }) => {
  tasks.push({ id: nextId++, text, done, createdAt: new Date().toISOString() });
});

// Initial render
render();

/* ══════════════════════════════════════════════
   CONCEPT SUMMARY (for interview reference)
   ══════════════════════════════════════════════

   DOM Selection:
     getElementById()      → fastest, by ID
     querySelector()       → first match, CSS selector
     querySelectorAll()    → all matches, CSS selector
     closest()             → nearest ancestor matching selector

   Event Listeners:
     addEventListener(event, callback, options)
     removeEventListener(event, callback)

   Event Delegation:
     One listener on a parent catches events from
     all children via bubbling. Check e.target to
     determine which child was interacted with.

   Arrow Functions:
     const fn = (param) => expression;   // implicit return
     const fn = (param) => { ... };      // explicit block

   var vs let vs const:
     var   — function-scoped, hoisted, can re-declare
     let   — block-scoped, not hoisted, can reassign
     const — block-scoped, not hoisted, cannot reassign (reference)

   Closures:
     A function that retains access to variables in its
     outer scope even after the outer function returns.
     Example: escapeHtml() closes over `div`.

   == vs ===:
     == performs type coercion  (1 == "1" → true)
     === strict equality, no coercion (1 === "1" → false)

   Event Bubbling vs Capturing:
     Bubbling:   event fires on target, then bubbles UP to ancestors
     Capturing:  event fires from root DOWN to target (addEventListener 3rd arg: true)

══════════════════════════════════════════════ */
