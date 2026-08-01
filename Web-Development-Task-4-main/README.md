# Task 4 — Mobile-Friendly Website Using CSS Media Queries

> Web Development Internship · Task 4

## 🎯 Objective
Convert a desktop-only webpage into a fully responsive, mobile-friendly layout using CSS Media Queries.

---

## 📁 Files
| File | Description |
|------|-------------|
| `index.html` | Semantic HTML structure |
| `style.css` | Desktop styles + responsive media queries |
| `script.js` | Hamburger menu toggle for mobile nav |

---

## 🔑 Key Concepts Applied

### 1. Viewport Meta Tag
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```
Tells mobile browsers to render at the device's actual width.

### 2. Media Queries
```css
/* Tablet & Mobile */
@media (max-width: 768px) { ... }

/* Extra Small */
@media (max-width: 480px) { ... }
```
Overrides desktop styles for smaller screens.

### 3. Responsive Techniques Used
- **CSS Grid** — 4-column services → 1-column stack on mobile
- **Flexbox** — navbar, hero actions, footer layout
- **Hamburger Menu** — replaces nav links on mobile
- **Fluid Typography** — `clamp()` for headings that scale with viewport
- **Relative Units** — `rem`, `%`, `vw` instead of fixed `px`
- **Fluid Images** — `max-width: 100%; height: auto`

### 4. Desktop → Mobile Changes

| Element | Desktop | Mobile |
|---------|---------|--------|
| Navbar | Horizontal links | Hamburger → dropdown |
| Hero title | 8rem font | Scales down via `clamp()` |
| Services grid | 4 columns | 1 column |
| Work grid | 2 columns | 1 column |
| About section | 2 columns side-by-side | Stacked vertically |
| Contact form row | 2 inputs side-by-side | Stacked vertically |
| Buttons | Inline | Full-width |
| Footer | Horizontal row | Stacked vertically |

---

## 🛠 Tools Used
- VS Code
- Chrome DevTools (Device Toolbar for testing)
- Google Fonts (Syne + DM Sans)

---

## 📱 How to Test
1. Open `index.html` in Chrome
2. Press `F12` → click the **device toolbar** icon (Ctrl+Shift+M)
3. Switch between `iPhone SE`, `iPad`, and `Desktop` presets

---

## 💡 Interview Answers (Quick Reference)

## 1. What are Media Queries?

Media queries are CSS techniques used to apply different styles based on device characteristics such as screen width, height, orientation, or resolution.

**Example:**

```css
@media (max-width: 768px) {
  .container {
    flex-direction: column;
  }
}
```

This changes the layout when the screen width is 768px or less.

---

## 2. Explain Mobile-First vs Desktop-First CSS Design.

### Mobile-First

* Design starts for mobile devices.
* Use `min-width` media queries for larger screens.
* Preferred approach because most users access websites via mobile.

**Example:**

```css
.card {
  width: 100%;
}

@media (min-width: 768px) {
  .card {
    width: 50%;
  }
}
```

### Desktop-First

* Design starts for desktop screens.
* Use `max-width` media queries for smaller screens.

**Example:**

```css
.card {
  width: 50%;
}

@media (max-width: 768px) {
  .card {
    width: 100%;
  }
}
```

---

## 3. How Do You Test Responsiveness?

I test responsiveness by:

1. Using Chrome DevTools Device Toolbar.
2. Checking multiple screen sizes (mobile, tablet, desktop).
3. Testing orientation changes.
4. Using real devices whenever possible.
5. Verifying layouts, fonts, images, and navigation menus.

**Shortcut:** Press `F12` → Toggle Device Toolbar (`Ctrl + Shift + M`).

---

## 4. What Units Are Best for Responsive Layouts?

| Unit      | Usage                  |
| --------- | ---------------------- |
| `%`       | Flexible widths        |
| `rem`     | Font sizes and spacing |
| `em`      | Relative sizing        |
| `vw`      | Viewport width         |
| `vh`      | Viewport height        |
| `fr`      | CSS Grid columns       |
| `clamp()` | Fluid typography       |

**Example:**

```css
font-size: clamp(1rem, 2vw, 2rem);
```

---

## 5. What is the Viewport Meta Tag?

The viewport meta tag tells the browser how to control the page's dimensions and scaling on mobile devices.

**Example:**

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

### Benefits:

* Matches page width to device width.
* Prevents unwanted zooming.
* Improves mobile responsiveness.

---

## 6. How Does Flexbox Help in Responsive Design?

Flexbox provides a flexible layout system that automatically adjusts elements according to available space.

### Features:

* Align items easily.
* Distribute space efficiently.
* Supports wrapping.
* Works well for one-dimensional layouts.

**Example:**

```css
.container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
```

Items move to the next row when space is limited.

---

## 7. Difference Between Absolute and Relative Units?

| Absolute Units | Relative Units                |
| -------------- | ----------------------------- |
| Fixed size     | Depends on parent or viewport |
| px, cm, mm     | %, rem, em, vw, vh            |
| Not flexible   | Responsive and scalable       |

### Example:

```css
width: 300px;   /* Absolute */
width: 50%;     /* Relative */
```

Responsive designs generally prefer relative units.

---

## 8. How Do You Handle Images in Responsive Design?

### Method 1: Flexible Images

```css
img {
  max-width: 100%;
  height: auto;
}
```

### Method 2: Responsive Images

```html
<picture>
  <source media="(max-width: 768px)" srcset="mobile.jpg">
  <img src="desktop.jpg" alt="image">
</picture>
```

### Benefits:

* Prevents overflow.
* Loads optimized images for different devices.
* Improves performance.

---

## 9. What is Adaptive vs Responsive Design?

### Responsive Design

* Layout changes continuously based on screen size.
* Uses flexible grids and media queries.

### Adaptive Design

* Uses predefined layouts for specific screen sizes.
* Switches between fixed layouts.

| Responsive            | Adaptive            |
| --------------------- | ------------------- |
| Fluid layout          | Fixed layouts       |
| Continuous adjustment | Breakpoint-based    |
| Easier maintenance    | More design control |

**Example:**

* Responsive: One layout scales smoothly.
* Adaptive: Separate layouts for mobile, tablet, desktop.

---

## 10. Explain CSS Grid Responsiveness.

CSS Grid is a two-dimensional layout system that controls rows and columns simultaneously.

### Responsive Grid Example:

```css
.container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}
```

### How It Works:

* `auto-fit` automatically fits columns.
* `minmax(250px, 1fr)` ensures columns never shrink below 250px.
* Cards automatically adjust and wrap.

### Advantages:

* Less media query usage.
* Flexible layouts.
* Better control over complex designs.

**Interview One-Liner:**
"Flexbox is best for one-dimensional layouts (row or column), while CSS Grid is best for two-dimensional layouts involving both rows and columns."
