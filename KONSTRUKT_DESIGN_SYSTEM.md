# KONSTRUKT WEBAPP DESIGN SYSTEM
## Production-Ready Design System for Cursor Development

**Version:** 1.0  
**Purpose:** Complete design system for KONSTRUKT webapp development in Cursor  
**Status:** Production-Ready | Code-Ready | Copy-Paste Friendly

---

## TABLE OF CONTENTS

1. **Design Tokens** — CSS variables and values
2. **Typography System** — Font scales and utilities
3. **Color System** — Semantic color tokens
4. **Spacing System** — 8px grid system
5. **Layout System** — Responsive grid and containers
6. **Component Library** — Reusable UI patterns
7. **Utility Classes** — Tailwind-style utilities
8. **Design Principles** — Decision-making framework
9. **Implementation Guide** — Getting started with Cursor

---

# PART 1: DESIGN TOKENS (CSS VARIABLES)

## 1.1 ROOT VARIABLES

Copy this into your global CSS file (e.g., `globals.css` or `app.css`):

```css
:root {
  /* ============================================
     KONSTRUKT DESIGN SYSTEM v1.0
     Dark theme · Space Mono · Cyan + Amber
     ============================================ */

  /* === COLORS: BACKGROUNDS === */
  --bg-primary: #0A0A0A;        /* Ultra dark - primary background */
  --bg-surface-1: #1A1A1A;      /* Dark - elevated cards, panels */
  --bg-surface-2: #2A2A2A;      /* Mid-dark - modals, dropdowns */
  --bg-hover: #2A2A2A;          /* Hover state background */
  --bg-active: #1A1A1A;         /* Active/selected background */

  /* === COLORS: TEXT === */
  --text-primary: #FFFFFF;      /* Headings, maximum emphasis */
  --text-body: #E0E0E0;         /* Body text, paragraphs */
  --text-secondary: #888888;    /* Supporting text, captions */
  --text-disabled: #666666;     /* Disabled states */
  --text-inverse: #0A0A0A;      /* Text on light backgrounds (rare) */

  /* === COLORS: ACCENTS === */
  --accent-intelligence: #00E5CC;      /* Cyan - AI, interactive, intelligence */
  --accent-intelligence-hover: #00FFF0; /* Cyan lighter - hover state */
  --accent-intelligence-dim: #00A599;   /* Cyan dim - 70% opacity */
  --accent-mastery: #F5A623;           /* Amber - outcomes, achievements, CTAs */
  --accent-mastery-hover: #FFA500;     /* Amber lighter - hover state */
  --accent-mastery-dim: #C08419;       /* Amber dim - 70% opacity */

  /* === COLORS: SEMANTIC === */
  --color-success: #00E5CC;     /* Success state (using cyan) */
  --color-error: #FF4444;       /* Error state */
  --color-warning: #F5A623;     /* Warning state (using amber) */
  --color-info: #00E5CC;        /* Information (using cyan) */

  /* === COLORS: BORDERS === */
  --border-default: rgba(255, 255, 255, 0.1);    /* Subtle borders */
  --border-emphasis: rgba(0, 229, 204, 0.3);     /* Emphasized borders (cyan) */
  --border-divider: rgba(255, 255, 255, 0.05);   /* Section dividers */
  --border-focus: #00E5CC;                       /* Focus ring */

  /* === TYPOGRAPHY: FONT FAMILIES === */
  --font-primary: 'Space Mono', 'Courier New', monospace;
  --font-fallback: 'Courier New', monospace;

  /* === TYPOGRAPHY: FONT SIZES (1.25 ratio scale) === */
  --text-xs: 0.75rem;      /* 12px - Caption, metadata */
  --text-sm: 0.875rem;     /* 14px - Small body text */
  --text-base: 1rem;       /* 16px - Body text (MINIMUM) */
  --text-lg: 1.25rem;      /* 20px - Subheadings */
  --text-xl: 1.5rem;       /* 24px - Heading 3 */
  --text-2xl: 2rem;        /* 32px - Heading 2 */
  --text-3xl: 2.5rem;      /* 40px - Heading 1 */
  --text-4xl: 3rem;        /* 48px - Display small */
  --text-5xl: 4rem;        /* 64px - Display large */
  --text-6xl: 5rem;        /* 80px - Hero display */

  /* === TYPOGRAPHY: FONT WEIGHTS === */
  --font-regular: 400;
  --font-bold: 700;

  /* === TYPOGRAPHY: LINE HEIGHTS === */
  --leading-tight: 1.2;       /* Headings, display */
  --leading-normal: 1.5;      /* Body text */
  --leading-relaxed: 1.75;    /* Long-form reading */

  /* === TYPOGRAPHY: LETTER SPACING === */
  --tracking-tight: -0.02em;  /* Large headings (48px+) */
  --tracking-normal: 0;       /* Body text */
  --tracking-wide: 0.05em;    /* Uppercase labels, captions */

  /* === SPACING (8px grid) === */
  --space-0: 0;
  --space-1: 0.25rem;    /* 4px - Tight spacing */
  --space-2: 0.5rem;     /* 8px - Component spacing */
  --space-3: 0.75rem;    /* 12px - Button padding vertical */
  --space-4: 1rem;       /* 16px - Default element spacing */
  --space-5: 1.25rem;    /* 20px - Related elements */
  --space-6: 1.5rem;     /* 24px - Section internal */
  --space-8: 2rem;       /* 32px - Between sections */
  --space-10: 2.5rem;    /* 40px - Large gaps */
  --space-12: 3rem;      /* 48px - Page-level spacing */
  --space-16: 4rem;      /* 64px - Hero spacing */
  --space-20: 5rem;      /* 80px - Extra large */
  --space-24: 6rem;      /* 96px - Maximum spacing */

  /* === BORDERS: RADIUS === */
  --radius-none: 0;
  --radius-sm: 2px;      /* Subtle rounding (buttons, inputs) */
  --radius-md: 4px;      /* Cards, panels */
  --radius-lg: 8px;      /* Larger components */
  --radius-full: 9999px; /* Pills, badges */

  /* === BORDERS: WIDTH === */
  --border-width-default: 1px;
  --border-width-thick: 2px;
  --border-width-heavy: 4px;

  /* === SHADOWS (Functional only - prefer surface elevation) === */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --shadow-focus: 0 0 0 3px rgba(0, 229, 204, 0.3);

  /* === TRANSITIONS === */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);

  /* === Z-INDEX SCALE === */
  --z-base: 0;
  --z-dropdown: 1000;
  --z-sticky: 1100;
  --z-fixed: 1200;
  --z-modal-backdrop: 1300;
  --z-modal: 1400;
  --z-popover: 1500;
  --z-tooltip: 1600;

  /* === BREAKPOINTS (for JS - not used in CSS directly) === */
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;
}
```

---

# PART 2: TYPOGRAPHY SYSTEM

## 2.1 BASE TYPOGRAPHY STYLES

```css
/* === BASE FONT LOADING === */
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap');

/* === BASE TYPOGRAPHY === */
* {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

html {
  font-size: 16px; /* Base font size - NEVER go smaller */
}

body {
  font-family: var(--font-primary);
  font-size: var(--text-base);
  font-weight: var(--font-regular);
  line-height: var(--leading-normal);
  letter-spacing: var(--tracking-normal);
  color: var(--text-body);
  background-color: var(--bg-primary);
}

/* === HEADING STYLES === */
h1, h2, h3, h4, h5, h6 {
  font-weight: var(--font-bold);
  line-height: var(--leading-tight);
  color: var(--text-primary);
  margin: 0;
}

.display-hero {
  font-size: var(--text-6xl);
  letter-spacing: var(--tracking-tight);
  line-height: var(--leading-tight);
}

.display-large {
  font-size: var(--text-5xl);
  letter-spacing: var(--tracking-tight);
  line-height: var(--leading-tight);
}

h1, .h1 {
  font-size: var(--text-3xl);
  letter-spacing: var(--tracking-normal);
}

h2, .h2 {
  font-size: var(--text-2xl);
  letter-spacing: var(--tracking-normal);
}

h3, .h3 {
  font-size: var(--text-xl);
  letter-spacing: var(--tracking-normal);
}

h4, .h4 {
  font-size: var(--text-lg);
  letter-spacing: var(--tracking-normal);
}

/* === BODY TEXT === */
p {
  margin: 0 0 var(--space-4) 0;
  max-width: 720px; /* Optimal reading length */
}

.text-lead {
  font-size: var(--text-lg);
  line-height: var(--leading-relaxed);
  color: var(--text-primary);
}

.text-small {
  font-size: var(--text-sm);
}

.text-caption {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
}

/* === LINKS === */
a {
  color: var(--accent-intelligence);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: border-color var(--transition-fast);
}

a:hover {
  border-bottom-color: var(--accent-intelligence);
}

a:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* === CODE === */
code {
  font-family: var(--font-primary);
  font-size: 0.875em;
  color: var(--accent-intelligence);
  background-color: var(--bg-surface-2);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-sm);
}

pre code {
  display: block;
  padding: var(--space-4);
  overflow-x: auto;
  font-size: var(--text-sm);
}
```

## 2.2 RESPONSIVE TYPOGRAPHY

```css
/* === RESPONSIVE TYPOGRAPHY === */
@media (max-width: 768px) {
  .display-hero {
    font-size: var(--text-5xl); /* 80px -> 64px */
  }
  
  .display-large {
    font-size: var(--text-4xl); /* 64px -> 48px */
  }
  
  h1, .h1 {
    font-size: var(--text-2xl); /* 40px -> 32px */
  }
  
  h2, .h2 {
    font-size: var(--text-xl); /* 32px -> 24px */
  }
}
```

---

# PART 3: COLOR SYSTEM

## 3.1 SEMANTIC COLOR CLASSES

```css
/* === TEXT COLOR UTILITIES === */
.text-primary { color: var(--text-primary); }
.text-body { color: var(--text-body); }
.text-secondary { color: var(--text-secondary); }
.text-disabled { color: var(--text-disabled); }

.text-cyan { color: var(--accent-intelligence); }
.text-amber { color: var(--accent-mastery); }
.text-success { color: var(--color-success); }
.text-error { color: var(--color-error); }
.text-warning { color: var(--color-warning); }

/* === BACKGROUND COLOR UTILITIES === */
.bg-primary { background-color: var(--bg-primary); }
.bg-surface-1 { background-color: var(--bg-surface-1); }
.bg-surface-2 { background-color: var(--bg-surface-2); }

.bg-cyan { 
  background-color: var(--accent-intelligence); 
  color: var(--text-inverse);
}
.bg-amber { 
  background-color: var(--accent-mastery); 
  color: var(--text-inverse);
}

/* === BORDER COLOR UTILITIES === */
.border-default { border-color: var(--border-default); }
.border-emphasis { border-color: var(--border-emphasis); }
.border-cyan { border-color: var(--accent-intelligence); }
.border-amber { border-color: var(--accent-mastery); }
```

## 3.2 COLOR USAGE GUIDELINES

```css
/* === INTERACTIVE STATES (Cyan) === */
.interactive-cyan {
  color: var(--accent-intelligence);
  transition: color var(--transition-fast);
}

.interactive-cyan:hover {
  color: var(--accent-intelligence-hover);
}

/* === OUTCOME STATES (Amber) === */
.outcome-amber {
  color: var(--accent-mastery);
  transition: color var(--transition-fast);
}

.outcome-amber:hover {
  color: var(--accent-mastery-hover);
}
```

---

# PART 4: SPACING SYSTEM

## 4.1 SPACING UTILITIES

```css
/* === MARGIN UTILITIES === */
.m-0 { margin: var(--space-0); }
.m-1 { margin: var(--space-1); }
.m-2 { margin: var(--space-2); }
.m-3 { margin: var(--space-3); }
.m-4 { margin: var(--space-4); }
.m-6 { margin: var(--space-6); }
.m-8 { margin: var(--space-8); }
.m-12 { margin: var(--space-12); }
.m-16 { margin: var(--space-16); }

/* Directional margins */
.mt-4 { margin-top: var(--space-4); }
.mb-4 { margin-bottom: var(--space-4); }
.ml-4 { margin-left: var(--space-4); }
.mr-4 { margin-right: var(--space-4); }
.mx-4 { margin-left: var(--space-4); margin-right: var(--space-4); }
.my-4 { margin-top: var(--space-4); margin-bottom: var(--space-4); }

/* === PADDING UTILITIES === */
.p-0 { padding: var(--space-0); }
.p-1 { padding: var(--space-1); }
.p-2 { padding: var(--space-2); }
.p-3 { padding: var(--space-3); }
.p-4 { padding: var(--space-4); }
.p-6 { padding: var(--space-6); }
.p-8 { padding: var(--space-8); }
.p-12 { padding: var(--space-12); }

/* Directional padding */
.pt-4 { padding-top: var(--space-4); }
.pb-4 { padding-bottom: var(--space-4); }
.pl-4 { padding-left: var(--space-4); }
.pr-4 { padding-right: var(--space-4); }
.px-4 { padding-left: var(--space-4); padding-right: var(--space-4); }
.py-4 { padding-top: var(--space-4); padding-bottom: var(--space-4); }

/* === GAP UTILITIES (for flexbox/grid) === */
.gap-1 { gap: var(--space-1); }
.gap-2 { gap: var(--space-2); }
.gap-3 { gap: var(--space-3); }
.gap-4 { gap: var(--space-4); }
.gap-6 { gap: var(--space-6); }
.gap-8 { gap: var(--space-8); }
```

---

# PART 5: LAYOUT SYSTEM

## 5.1 CONTAINER

```css
.container {
  width: 100%;
  margin-left: auto;
  margin-right: auto;
  padding-left: var(--space-4);
  padding-right: var(--space-4);
}

@media (min-width: 640px) {
  .container {
    max-width: 640px;
  }
}

@media (min-width: 768px) {
  .container {
    max-width: 768px;
    padding-left: var(--space-6);
    padding-right: var(--space-6);
  }
}

@media (min-width: 1024px) {
  .container {
    max-width: 1024px;
    padding-left: var(--space-8);
    padding-right: var(--space-8);
  }
}

@media (min-width: 1280px) {
  .container {
    max-width: 1280px;
  }
}

@media (min-width: 1536px) {
  .container {
    max-width: 1440px; /* KONSTRUKT max width */
  }
}
```

## 5.2 GRID SYSTEM

```css
/* === RESPONSIVE GRID === */
.grid {
  display: grid;
  gap: var(--space-6);
}

/* Mobile: 4 columns */
.grid-cols-4 {
  grid-template-columns: repeat(4, 1fr);
}

/* Tablet: 8 columns */
@media (min-width: 640px) {
  .grid-cols-8 {
    grid-template-columns: repeat(8, 1fr);
  }
}

/* Desktop: 12 columns */
@media (min-width: 1024px) {
  .grid-cols-12 {
    grid-template-columns: repeat(12, 1fr);
  }
}

/* === COMMON GRID PATTERNS === */
.grid-auto-fit {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--space-6);
}

.grid-2-col {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
}

@media (min-width: 768px) {
  .grid-2-col {
    grid-template-columns: repeat(2, 1fr);
  }
}

.grid-3-col {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
}

@media (min-width: 768px) {
  .grid-3-col {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid-3-col {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

## 5.3 FLEXBOX UTILITIES

```css
/* === FLEX CONTAINERS === */
.flex { display: flex; }
.inline-flex { display: inline-flex; }

/* === FLEX DIRECTION === */
.flex-row { flex-direction: row; }
.flex-col { flex-direction: column; }

/* === FLEX WRAP === */
.flex-wrap { flex-wrap: wrap; }
.flex-nowrap { flex-wrap: nowrap; }

/* === JUSTIFY CONTENT === */
.justify-start { justify-content: flex-start; }
.justify-center { justify-content: center; }
.justify-end { justify-content: flex-end; }
.justify-between { justify-content: space-between; }
.justify-around { justify-content: space-around; }

/* === ALIGN ITEMS === */
.items-start { align-items: flex-start; }
.items-center { align-items: center; }
.items-end { align-items: flex-end; }
.items-stretch { align-items: stretch; }

/* === FLEX GROW/SHRINK === */
.flex-1 { flex: 1 1 0%; }
.flex-auto { flex: 1 1 auto; }
.flex-none { flex: none; }
```

---

# PART 6: COMPONENT LIBRARY

## 6.1 BUTTONS

```css
/* === BASE BUTTON === */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-primary);
  font-weight: var(--font-bold);
  font-size: var(--text-base);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-sm);
  border: none;
  cursor: pointer;
  transition: all var(--transition-fast);
  text-decoration: none;
  letter-spacing: var(--tracking-normal);
}

.btn:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* === PRIMARY BUTTON (Amber CTA) === */
.btn-primary {
  background-color: var(--accent-mastery);
  color: var(--text-inverse);
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--accent-mastery-hover);
}

/* === SECONDARY BUTTON (Cyan Outline) === */
.btn-secondary {
  background-color: transparent;
  color: var(--accent-intelligence);
  border: 2px solid var(--accent-intelligence);
  padding: calc(var(--space-3) - 2px) calc(var(--space-6) - 2px);
}

.btn-secondary:hover:not(:disabled) {
  background-color: rgba(0, 229, 204, 0.1);
}

/* === TERTIARY BUTTON (Text Only) === */
.btn-tertiary {
  background-color: transparent;
  color: var(--text-primary);
  padding: var(--space-2) var(--space-4);
}

.btn-tertiary:hover:not(:disabled) {
  color: var(--accent-intelligence);
}

/* === BUTTON SIZES === */
.btn-sm {
  font-size: var(--text-sm);
  padding: var(--space-2) var(--space-4);
}

.btn-lg {
  font-size: var(--text-lg);
  padding: var(--space-4) var(--space-8);
}

/* === BUTTON FULL WIDTH === */
.btn-block {
  width: 100%;
}
```

## 6.2 CARDS

```css
/* === BASE CARD === */
.card {
  background-color: var(--bg-surface-1);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-default);
  padding: var(--space-6);
  transition: all var(--transition-base);
}

.card:hover {
  background-color: var(--bg-surface-2);
  border-color: var(--border-emphasis);
}

/* === CARD HEADER === */
.card-header {
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--border-divider);
}

.card-title {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin: 0;
}

/* === CARD BODY === */
.card-body {
  color: var(--text-body);
}

/* === CARD FOOTER === */
.card-footer {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border-divider);
}

/* === CARD VARIANTS === */
.card-interactive {
  cursor: pointer;
}

.card-achievement {
  border: 2px solid var(--accent-mastery);
  border-top-width: 4px;
}
```

## 6.3 FORM INPUTS

```css
/* === BASE INPUT === */
.input {
  width: 100%;
  font-family: var(--font-primary);
  font-size: var(--text-base);
  color: var(--text-primary);
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: var(--space-3) var(--space-4);
  transition: all var(--transition-fast);
}

.input::placeholder {
  color: var(--text-secondary);
}

.input:hover {
  border-color: var(--border-emphasis);
}

.input:focus {
  outline: none;
  border-color: var(--accent-intelligence);
  box-shadow: var(--shadow-focus);
}

.input:disabled {
  background-color: var(--bg-surface-1);
  color: var(--text-disabled);
  cursor: not-allowed;
}

/* === INPUT STATES === */
.input-error {
  border-color: var(--color-error);
}

.input-error:focus {
  border-color: var(--color-error);
  box-shadow: 0 0 0 3px rgba(255, 68, 68, 0.3);
}

/* === LABEL === */
.label {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--text-body);
  margin-bottom: var(--space-2);
  letter-spacing: var(--tracking-wide);
}

/* === HELPER TEXT === */
.helper-text {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-top: var(--space-2);
}

.error-text {
  font-size: var(--text-xs);
  color: var(--color-error);
  margin-top: var(--space-2);
}
```

## 6.4 BADGES

```css
/* === BASE BADGE === */
.badge {
  display: inline-flex;
  align-items: center;
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  letter-spacing: var(--tracking-wide);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  text-transform: uppercase;
}

/* === BADGE VARIANTS === */
.badge-cyan {
  background-color: rgba(0, 229, 204, 0.2);
  color: var(--accent-intelligence);
  border: 1px solid var(--accent-intelligence);
}

.badge-amber {
  background-color: rgba(245, 166, 35, 0.2);
  color: var(--accent-mastery);
  border: 1px solid var(--accent-mastery);
}

.badge-outline {
  background-color: transparent;
  color: var(--text-primary);
  border: 1px solid var(--border-default);
}
```

## 6.5 NAVIGATION

```css
/* === HEADER === */
.header {
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-default);
  padding: var(--space-4) 0;
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-links {
  display: flex;
  gap: var(--space-6);
  align-items: center;
}

.nav-link {
  color: var(--text-body);
  font-weight: var(--font-bold);
  font-size: var(--text-base);
  padding: var(--space-2) var(--space-3);
  border-bottom: 2px solid transparent;
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--text-primary);
  border-bottom-color: var(--accent-intelligence);
}

.nav-link.active {
  color: var(--text-primary);
  border-bottom-color: var(--accent-intelligence);
}
```

---

# PART 7: UTILITY CLASSES

## 7.1 DISPLAY UTILITIES

```css
.hidden { display: none; }
.block { display: block; }
.inline { display: inline; }
.inline-block { display: inline-block; }
```

## 7.2 POSITION UTILITIES

```css
.relative { position: relative; }
.absolute { position: absolute; }
.fixed { position: fixed; }
.sticky { position: sticky; }
```

## 7.3 OVERFLOW UTILITIES

```css
.overflow-auto { overflow: auto; }
.overflow-hidden { overflow: hidden; }
.overflow-scroll { overflow: scroll; }
.overflow-x-auto { overflow-x: auto; }
.overflow-y-auto { overflow-y: auto; }
```

## 7.4 TEXT UTILITIES

```css
.text-left { text-align: left; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-justify { text-align: justify; }

.uppercase { text-transform: uppercase; }
.lowercase { text-transform: lowercase; }
.capitalize { text-transform: capitalize; }

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
```

## 7.5 WIDTH/HEIGHT UTILITIES

```css
.w-full { width: 100%; }
.w-auto { width: auto; }
.w-screen { width: 100vw; }

.h-full { height: 100%; }
.h-auto { height: auto; }
.h-screen { height: 100vh; }

.min-h-screen { min-height: 100vh; }
```

---

# PART 8: DESIGN PRINCIPLES

## 8.1 FIVE CORE PRINCIPLES

```
1. STUDENT AGENCY FIRST
   Statement: K leads. Always.
   Application: Visual hierarchy, content structure, language
   Trade-off: AI capability showcased as supporting, not hero

2. CLARITY OVER DECORATION
   Statement: If it does not encode meaning, remove it.
   Application: No gradients, no unnecessary effects, restraint
   Trade-off: Simplicity over trendy aesthetics

3. DARK THEME NON-NEGOTIABLE
   Statement: Dark backgrounds establish brand identity.
   Application: #0A0A0A primary, surface elevation, no light mode
   Trade-off: No flexibility for user preference

4. PRECISION OVER SPEED
   Statement: Quality matters more than fast shipping.
   Application: Review all outputs, test all states, brand alignment
   Trade-off: Longer development cycles

5. EVIDENCE-BASED COMMUNICATION
   Statement: Show outcomes, not promises.
   Application: Real builds, actual data, concrete examples
   Trade-off: Harder to create content (requires real proof)
```

## 8.2 DECISION FRAMEWORK

When in doubt, ask:
1. Does this reinforce student agency?
2. Does this encode meaning or is it decoration?
3. Does this maintain dark theme identity?
4. Is this production-quality?
5. Can we prove this claim?

If "no" to any: Reconsider the decision.

---

# PART 9: IMPLEMENTATION GUIDE FOR CURSOR

## 9.1 GETTING STARTED

### Step 1: Create Global Styles
Create `styles/globals.css` and paste the entire design token section (Part 1).

### Step 2: Import in Root Layout
```jsx
// app/layout.jsx or pages/_app.jsx
import './styles/globals.css';
```

### Step 3: Add Typography Styles
Append Parts 2.1 and 2.2 to `globals.css`.

### Step 4: Add Component Styles
Create `styles/components.css` and paste Parts 6.1-6.5.
Import in root layout:
```jsx
import './styles/components.css';
```

### Step 5: Use Utility Classes
All utility classes from Part 7 are ready to use.

---

## 9.2 CURSOR AI PROMPTS

Use these prompts in Cursor to generate components:

### **Generate a Button**
```
Create a KONSTRUKT button component using the design system.
- Use btn, btn-primary, btn-secondary, or btn-tertiary classes
- Include all states (hover, focus, disabled)
- Use Space Mono font
- Follow dark theme (#0A0A0A background)
```

### **Generate a Card**
```
Create a KONSTRUKT card component.
- Use card class with bg-surface-1
- Include card-header, card-body, card-footer
- Hover state changes to bg-surface-2
- Border color changes to border-emphasis on hover
```

### **Generate a Form**
```
Create a KONSTRUKT form with inputs and labels.
- Use label and input classes
- Include helper-text and error-text
- Focus state shows cyan border with shadow
- All inputs use Space Mono font
```

### **Generate a Layout**
```
Create a KONSTRUKT responsive layout.
- Use container class
- Use grid-3-col for card grids
- Mobile: stack, Tablet: 2 columns, Desktop: 3 columns
- Gap spacing: var(--space-6)
```

---

## 9.3 COMPONENT EXAMPLE: Button Component (React)

```jsx
// components/Button.jsx
import React from 'react';

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'base',
  disabled = false,
  onClick,
  className = '',
  ...props 
}) => {
  const baseClass = 'btn';
  const variantClass = `btn-${variant}`;
  const sizeClass = size !== 'base' ? `btn-${size}` : '';
  
  return (
    <button
      className={`${baseClass} ${variantClass} ${sizeClass} ${className}`.trim()}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

// Usage:
// <Button variant="primary">Start Building</Button>
// <Button variant="secondary">Learn More</Button>
// <Button variant="tertiary" size="sm">Cancel</Button>
```

---

## 9.4 COMPONENT EXAMPLE: Card Component (React)

```jsx
// components/Card.jsx
import React from 'react';

export const Card = ({ 
  children, 
  variant = 'default',
  interactive = false,
  className = '',
  ...props 
}) => {
  const baseClass = 'card';
  const variantClass = variant !== 'default' ? `card-${variant}` : '';
  const interactiveClass = interactive ? 'card-interactive' : '';
  
  return (
    <div
      className={`${baseClass} ${variantClass} ${interactiveClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`card-header ${className}`.trim()}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`card-title ${className}`.trim()}>
    {children}
  </h3>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`card-body ${className}`.trim()}>
    {children}
  </div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`card-footer ${className}`.trim()}>
    {children}
  </div>
);

// Usage:
// <Card>
//   <CardHeader>
//     <CardTitle>Design a Robot</CardTitle>
//   </CardHeader>
//   <CardBody>
//     <p>Students conceptualize their robotic system...</p>
//   </CardBody>
//   <CardFooter>
//     <Button variant="primary">Start Project</Button>
//   </CardFooter>
// </Card>
```

---

## 9.5 QUALITY CHECKLIST

Before committing any component:

### **Visual**
- [ ] Uses #0A0A0A background
- [ ] Text uses var(--text-body) or var(--text-primary)
- [ ] Only cyan (#00E5CC) and amber (#F5A623) accent colors
- [ ] Space Mono font applied
- [ ] Spacing follows 8px grid

### **Accessibility**
- [ ] All text meets WCAG AA contrast (4.5:1 minimum)
- [ ] Focus states visible (cyan outline)
- [ ] Keyboard navigable
- [ ] ARIA labels where needed
- [ ] Semantic HTML used

### **Responsive**
- [ ] Mobile tested (375px)
- [ ] Tablet tested (768px)
- [ ] Desktop tested (1280px)
- [ ] No horizontal scroll
- [ ] Touch targets 44x44px minimum

### **Performance**
- [ ] CSS variables used (not hard-coded values)
- [ ] No unnecessary renders
- [ ] Images optimized
- [ ] Smooth transitions (< 300ms)

---

# APPENDIX A: QUICK REFERENCE

## Color Variables
```
Backgrounds: --bg-primary, --bg-surface-1, --bg-surface-2
Text: --text-primary, --text-body, --text-secondary
Accents: --accent-intelligence (cyan), --accent-mastery (amber)
```

## Spacing Scale
```
4px: --space-1
8px: --space-2
12px: --space-3
16px: --space-4
24px: --space-6
32px: --space-8
48px: --space-12
64px: --space-16
```

## Typography Scale
```
12px: --text-xs (captions)
14px: --text-sm (small text)
16px: --text-base (body - MINIMUM)
20px: --text-lg (subheadings)
24px: --text-xl (H3)
32px: --text-2xl (H2)
40px: --text-3xl (H1)
```

## Common Classes
```
Buttons: .btn-primary, .btn-secondary, .btn-tertiary
Cards: .card, .card-header, .card-body, .card-footer
Inputs: .input, .label, .helper-text, .error-text
Layout: .container, .grid-3-col, .flex, .justify-between
```

---

# FINAL STATEMENT

This design system is your **source of truth** for KONSTRUKT webapp development.

**Every component, every color, every spacing value is documented here.**

When Cursor asks "what should this look like?" — reference this file.
When you're unsure about spacing — check the 8px grid.
When you need a button — use the `.btn` classes.
When you build a form — follow the input patterns.

**The system is restrictive by design.**
**Constraints create consistency.**
**Consistency creates the brand.**

Copy. Paste. Build.

**KONSTRUKT Design System v1.0 for Cursor**  
**Status: Production-Ready | Code-Ready | Copy-Paste Friendly**
