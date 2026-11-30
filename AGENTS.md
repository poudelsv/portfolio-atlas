# Repository Guidelines

## Project Structure

Portfolio Atlas is a static portfolio built with HTML, CSS, vanilla JavaScript, and Canvas. Edit the site directly in `dist/`. The main entry points are `index.html`, `resume.html`, `projects.html`, and `creative.html`. Update portfolio content and project tags in `dist/landing-data.js`. The sapo chat draws from that content, `dist/behance-works.js`, and the `dist/sapo-*.js` files. Store site media in `dist/assets/` and gallery media in `dist/assets/creative/`. Automated tests live in `tests/`.

## Local Development and Tests

- Run `python3 -m http.server 8765 --bind 127.0.0.1 --directory dist` from the repository root. Open `http://127.0.0.1:8765/` to preview the site. The files in `dist/` are ready to serve without a build step.
- Run `node --test tests/sapo-search.test.cjs` to check chat answer routing, follow-up context, privacy handling, and source links. The suite uses Node’s built-in test and assertion modules.
- When changing sapo behavior, add a descriptive test or extend the existing question examples. Check both the answer and the destination link where applicable. For UI changes, preview the affected pages at desktop and mobile widths. Check reduced-motion behavior when editing an animation.

## Coding Style and Naming

Use two-space indentation in HTML, CSS, and JavaScript. Follow adjacent code for formatting. Use camelCase for JavaScript functions and variables and kebab-case for filenames and CSS classes, such as `project-explorer.js`. Use relative paths for local assets and page links so they work under the GitHub Pages project path. Keep field and tool tags current when editing case studies so the relationship map stays accurate.

## Commits and Pull Requests

Use short, imperative commit subjects, following recent history such as “Improve sapo question matching and project tree links.” In pull requests, summarize what changed, list verification steps, link related issues when available, and include screenshots for visible changes. The `gh-pages` branch publishes a snapshot of `dist/` at its root.

When the user asks for a Portfolio Atlas change, verify the completed changes, commit only the work in scope, and push the commit to the corresponding branch on `origin` before reporting completion. For work on `main`, push to `origin/main`. If the push fails, report the failure and the local commit. Never force-push.
