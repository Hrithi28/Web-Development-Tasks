# Task 6 — Contact Form with JS Validation

A stylised contact form with full client-side validation built with vanilla HTML, CSS, and JavaScript. No frameworks, no libraries.

## Features
- **Three fields**: Name, Email, Message
- **Regex email validation**: `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`
- **Inline error messages** that appear/disappear dynamically per field
- **Live validation on blur** + re-clears on input
- **`event.preventDefault()`** stops submission when any field is invalid
- **Success banner** shown on valid submission (no actual data sent)
- **Reset button** restores the form to its initial state
- Edge cases handled: empty fields, whitespace-only input, short name/message, malformed email, special characters

## File Structure
```
contact-form/
├── index.html   # Form markup, semantic HTML, aria attributes
├── style.css    # Dark-theme design with CSS custom properties
└── script.js    # All validation logic, event handlers, DOM manipulation
```

## Key Concepts Demonstrated
| Concept | Where |
|---|---|
| Form elements & `novalidate` | `index.html` |
| `event.preventDefault()` | `script.js` → submit handler |
| Regex email check | `EMAIL_REGEX` constant |
| DOM manipulation | `showError` / `clearError` helpers |
| Event handling (submit, blur, input) | Bottom of `script.js` |
| User feedback (errors + success) | CSS `.has-error`, `.success-banner` |
| Accessibility (`aria-live`, `focus()`) | `index.html` + submit handler |
| Form reset | `form.reset()` in reset handler |

## How to Run
Open `index.html` in any browser — no build step needed.
