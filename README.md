<!--
  File: README.md
  Purpose: Project overview, page map, palette, run & reset instructions
           for the Super Ice Creams wireframe portal.
-->

# Super Ice Creams — Wireframe Portal

A lightweight, dependency-free wireframe portal for **Super Ice Creams**.
Built with plain HTML, CSS, and vanilla JavaScript — no frameworks, no build
tools, no CDNs. Just open `index.html` in any modern browser.

## Purpose

Ice-cream lovers can browse the menu of available flavors at Super Ice Creams,
read recipes, and learn about the shop. This is a **wireframe** intended for
demo and handoff — content is mock data and visuals are intentionally simple.

## Page Map

| Page       | File                       | Description                                  |
|------------|----------------------------|----------------------------------------------|
| Home       | `index.html`               | Landing page with hero + featured flavors    |
| Menu       | `pages/menu.html`          | Full flavor menu with live search filter     |
| Recipes    | `pages/recipes.html`       | Mock recipe cards (wireframe stub)           |
| About Us   | `pages/about.html`         | Mock about / story content (wireframe stub)  |

## Color Palette (Pastel)

Defined as CSS custom properties in `css/styles.css` for easy retheming.

| Token                 | Hex       | Use                                |
|-----------------------|-----------|------------------------------------|
| `--color-bg`          | `#FFF7F2` | Page background (warm cream)       |
| `--color-surface`     | `#FFFFFF` | Cards / surfaces                   |
| `--color-primary`     | `#FF8FAB` | Pastel pink — buttons, accents     |
| `--color-primary-ink` | `#7A2A44` | Dark pink — text on light bg       |
| `--color-secondary`   | `#A0E7E5` | Pastel mint                        |
| `--color-accent`      | `#FFD6A5` | Pastel peach                       |
| `--color-accent-2`    | `#CDB4DB` | Pastel lavender                    |
| `--color-text`        | `#2B2B3A` | Body text                          |
| `--color-muted`       | `#6B6B7B` | Secondary text                     |
| `--color-border`      | `#F1E4DA` | Subtle borders                     |

## How to Run

1. Open the `portal-demo` folder in VS Code (or any editor).
2. Double-click `index.html` — or right-click → *Open With* → your browser.
3. That's it. No install step, no server required.

> Tip: For best results use a current Chrome, Edge, Firefox, or Safari.

## Folder Structure

```
portal-demo/
├── index.html
├── pages/
│   ├── menu.html
│   ├── recipes.html
│   └── about.html
├── css/
│   ├── styles.css
│   └── components.css
├── js/
│   ├── main.js
│   ├── menu.js
│   └── home.js
├── assets/
│   └── images/
│       └── placeholder.svg
└── README.md
```

## How to Reset

To remove this demo entirely, **delete the `/portal-demo` folder**.
Nothing is installed globally and no other files are touched.

## Accessibility & Responsiveness

- Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
- Mobile-first CSS, breakpoints at 600px and 960px.
- WCAG AA contrast for body text on background surfaces.
- Visible focus states on all interactive elements.
- Search input has an associated `<label>` (visually hidden where appropriate).

## Mock Data

All placeholder content is marked in source with `<!-- MOCK -->` comments
(HTML) or `// MOCK` comments (JS) so it's easy to find and replace.
