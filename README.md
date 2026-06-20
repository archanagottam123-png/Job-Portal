# CareerFlow - Job Opportunities Portal Front-End

A premium, highly-interactive, responsive, and accessible Job Opportunities Portal designed for software engineers, UX designers, and product leaders.

Live Demo features include a SaaS-themed hero section, multi-facet filtering, dynamic search queries, local mock API data extraction, animated skeleton loading states, complete dark theme toggle (with persistence), and newsletter form validation.

## 🚀 Features

### 1. Structure & Modern Layout
- **Hero Banner:** Premium header utilizing modern CSS gradient overlays, backdrop-filters (glassmorphism), custom keyframe glow orbs, and visual stats.
- **Search Panel:** Seamlessly search by job title, description, or tags with live updates.
- **Dynamic Filters:** Dynamically extracts and displays unique lists of locations and companies from the database. Also supports job-type checkbox groups and filter clearing.
- **Semantic Layout:** Designed with semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<footer>`) to promote SEO crawlability and structure.

### 2. Dark Mode Toggle
- Includes a smooth dark theme transition.
- Intelligently aligns to system preferences (`prefers-color-scheme`) when visiting for the first time.
- Remembers client preference using browser `localStorage`.

### 3. Responsive Adaptability
- **Mobile (< 768px):** Navigation transitions into a slide-down drawer triggered by an accessible hamburger button. The filter panels, search bars, and cards collapse into elegant single-column stacks.
- **Tablet (768px - 1024px):** Reorganizes search and filter grids into multi-column rows, featuring a double-column job list.
- **Desktop (> 1024px):** Fully expanded multi-column display with sticky sidebar filters.

### 4. Performance & Simulated Network Latency
- Simulated **800ms API fetch latency** demonstrates custom CSS-animated skeleton load states that gracefully pulse before rendering content.
- Uses inline lightweight **SVG vector icons** to completely avoid external asset dependencies or heavy web-icon fonts.
- Handles fetch failure modes with a styled alert banner and a functional "Retry" button.

### 5. Accessibility (A11y)
- **Keyboard Navigation:** Includes active `:focus-visible` focus rings. All job cards have `tabindex="0"` and can be focused and triggered (e.g. keyboard click event) using the `Space` or `Enter` keys.
- **ARIA Roles & State Indicators:** Utilizes standard attributes like `aria-expanded`, `aria-hidden`, `aria-live="polite"` (for result summaries and pagination states), and `aria-invalid` (for error states).

### 6. Interactive Form Validation
- Standard newsletter/job alert validation.
- Sanitizes input data, validates length constraints, and tests email formats with regular expressions.
- Features real-time validation feedback during input `blur` events.

---

## 📁 File Structure

```
jobportal/
├── index.html          # Main HTML structure with ARIA tags & semantic layouts
├── data/
│   └── jobs.json       # Mock DB representing 12 developer, designer, and PM roles
├── css/
│   ├── style.css       # Core layout stylesheet, theme variables, and keyframes
│   └── responsive.css  # Viewport adaptation media queries & hamburger menu rules
├── js/
│   └── app.js          # Controller handles theme settings, fetches, filters, & forms
└── README.md           # Documentation
```

---

## 🛠️ How to Run Locally

Since this app performs browser `fetch()` requests to load `data/jobs.json`, modern browsers restrict requests from the raw file system (e.g., double-clicking `index.html` from `file://` might trigger a CORS blocking warning).

To run the application, serve the directory from a local web server:

### Option A: Using Python (Simple)
If you have Python installed, open your command prompt, navigate to the folder, and run:
```bash
# Python 3
python -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

### Option B: Using Node.js (npm `serve` or VS Code Live Server)
If you have Node.js:
```bash
npx serve .
```
Or, if you use Visual Studio Code, simply click **Go Live** on the bottom right toolbar via the *Live Server* extension.
