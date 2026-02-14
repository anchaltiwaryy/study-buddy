# Study-Buddy

Study-Buddy is a minimalist micro-SaaS style dashboard for tracking daily routines, study protocols, and productivity habits. It is designed as a local-first Personal Productivity & Routine Optimization Engine, with no database, no authentication, and no backend complexity.

The app is built with React and Vite, stores progress in the browser using localStorage, and can be hosted as a static site on GitHub Pages.

## Live Product Concept

Most beginner productivity projects look like simple to-do lists. Study-Buddy reframes the idea as a high-performance routine dashboard for students, athletes, founders, and focused learners who want to track execution quality across repeated daily protocols.

Users can:

- Track daily protocols such as deep work, revision, recovery, and reflection
- Select any day from the current 7-day window
- Mark protocols complete for the selected day
- View completion percentage and weekly trends
- Filter protocols by category
- Add custom protocols
- Delete protocols
- Reset a selected day
- Export progress as JSON
- Keep all data locally in the browser

## Features

- React single-page application
- Vite development and production build setup
- localStorage state persistence
- Interactive 7-day timeline
- Daily completion ring
- Protocol category filters
- Smooth hover, focus, and completion states
- Responsive dashboard layout
- Simple analytics panel
- JSON export support
- Static hosting friendly configuration

## Tech Stack

- React
- Vite
- JavaScript
- CSS
- lucide-react icons
- Browser localStorage

## Why This Project Matters

Study-Buddy demonstrates practical frontend engineering without unnecessary backend overhead. It focuses on the parts recruiters and interviewers can quickly understand:

- Component-based UI architecture
- Browser-native data persistence
- Interactive state management
- Data visualization
- Responsive design
- Product thinking
- Clean static deployment flow

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## GitHub Pages Hosting

The Vite config uses:

```js
base: "./"
```

This makes the generated production files easier to host from static environments such as GitHub Pages.

After building, the production output is created in:

```text
dist/
```

## Project Structure

```text
study-buddy/
  src/
    main.jsx
    styles.css
  index.html
  package.json
  vite.config.js
  README.md
```

## Resume Description

Personal Productivity & Routine Optimization Engine built with React, featuring localStorage persistence, interactive protocol tracking, 7-day performance visualization, category filtering, responsive UI design, and static deployment support.

## Interview Talking Points

- Built a local-first dashboard without database or authentication overhead
- Used localStorage for persistent client-side state
- Designed reusable UI sections for metrics, protocols, filters, and analytics
- Implemented interactive day selection and completion tracking
- Created a responsive product-style interface suitable for static hosting
- Focused on product framing rather than a generic to-do list

## License

This project is open for learning, portfolio use, and personal customization.

<!-- Last updated: Feb 2026 -->
