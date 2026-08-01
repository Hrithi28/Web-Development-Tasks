/**
 * Contact Form — Client-Side Validation
 * Concepts: DOM Manipulation, Event Handling, Regex, User Feedback
 */

// ── Selectors ──────────────────────────────────────────────
const form        = document.getElementById('contactForm');
const nameInput   = document.getElementById('name');
const emailInput  = document.getElementById('email');
const msgInput    = document.getElementById('message');
const successBanner = document.getElementById('successBanner');
const resetBtn    = document.getElementById('resetBtn');

// ── Regex ───────────────────────────────────────────────────
// RFC-5321-inspired email pattern: local@domain.tld
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ── Helpers ─────────────────────────────────────────────────

/**
 * Show an error message under a field and mark it invalid.
 * @param {string} fieldId  - wrapper div id  (e.g. "field-name")
 * @param {string} errId    - error <p> id    (e.g. "err-name")
 * @param {string} message  - text to display
 */
function showError(fieldId, errId, message) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  field.classList.add('has-error');
  err.textContent = message;
  err.classList.add('visible');
}

/**
 * Clear error state for a field.
 */
function clearError(fieldId, errId) {
  const field = document.getElementById(fieldId);
  const err   = document.getElementById(errId);
  field.classList.remove('has-error');
  err.textContent = '';
  err.classList.remove('visible');
}

// ── Per-field validators ─────────────────────────────────────

function validateName() {
  const val = nameInput.value.trim();
  if (!val) {
    showError('field-name', 'err-name', 'Name is required.');
    return false;
  }
  if (val.length < 2) {
    showError('field-name', 'err-name', 'Name must be at least 2 characters.');
    return false;
  }
  clearError('field-name', 'err-name');
  return true;
}

function validateEmail() {
  const val = emailInput.value.trim();
  if (!val) {
    showError('field-email', 'err-email', 'Email is required.');
    return false;
  }
  if (!EMAIL_REGEX.test(val)) {
    showError('field-email', 'err-email', 'Please enter a valid email address.');
    return false;
  }
  clearError('field-email', 'err-email');
  return true;
}

function validateMessage() {
  const val = msgInput.value.trim();
  if (!val) {
    showError('field-message', 'err-message', 'Message cannot be empty.');
    return false;
  }
  if (val.length < 10) {
    showError('field-message', 'err-message', 'Message is too short (min 10 characters).');
    return false;
  }
  clearError('field-message', 'err-message');
  return true;
}

// ── Live validation (on blur) ────────────────────────────────
nameInput.addEventListener('blur',  validateName);
emailInput.addEventListener('blur', validateEmail);
msgInput.addEventListener('blur',   validateMessage);

// Clear error as user types again
nameInput.addEventListener('input',  () => clearError('field-name',    'err-name'));
emailInput.addEventListener('input', () => clearError('field-email',   'err-email'));
msgInput.addEventListener('input',   () => clearError('field-message', 'err-message'));

// ── Submit handler ───────────────────────────────────────────
form.addEventListener('submit', function (event) {
  // Always prevent default to avoid page reload
  event.preventDefault();

  const isNameOk  = validateName();
  const isEmailOk = validateEmail();
  const isMsgOk   = validateMessage();

  if (!isNameOk || !isEmailOk || !isMsgOk) {
    // Focus first invalid input for accessibility
    if (!isNameOk)       nameInput.focus();
    else if (!isEmailOk) emailInput.focus();
    else                 msgInput.focus();
    return; // stop — do not show success
  }

  // ✅ All valid — show success, hide form
  form.style.display = 'none';
  successBanner.removeAttribute('hidden');
});

// ── Reset handler ────────────────────────────────────────────
resetBtn.addEventListener('click', function () {
  form.reset();                       // clear field values
  form.style.display = '';            // show form again
  successBanner.setAttribute('hidden', '');

  // Clear any residual error states
  ['field-name', 'field-email', 'field-message'].forEach(id => {
    document.getElementById(id).classList.remove('has-error');
  });
  ['err-name', 'err-email', 'err-message'].forEach(id => {
    const el = document.getElementById(id);
    el.textContent = '';
    el.classList.remove('visible');
  });

  nameInput.focus();
});
