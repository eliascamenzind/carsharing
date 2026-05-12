# Copilot Instructions

- This repository is an MVP carsharing web app for a group of friends.
- The repository is private. Do not expose private data, credentials, or internal-only assumptions.
- Prefer a static frontend architecture that can be published to GitHub Pages.
- Keep the backend and database choice flexible. Do not lock the codebase to a specific vendor unless explicitly requested.

## Coding Style

- Prefer React with TypeScript.
- Use functional components and hooks.
- Keep components small and focused.
- Use clear, descriptive names for files, components, props, and functions.
- Prefer simple composition over complex abstractions.

## Architecture

- Keep the MVP simple and easy to change.
- Separate UI, domain types, and data-access code.
- Add a data-access abstraction so a backend and database can be introduced later without rewriting UI logic.
- Prefer static-friendly patterns for frontend features intended for GitHub Pages.

## Quality

- Include basic accessibility support: semantic HTML, labels, keyboard support, and ARIA only where needed.
- Do not store secrets in the repository.
- Prefer environment variables for configuration and secrets.
- Avoid unnecessary dependencies and overengineering.

## Testing

- Add unit tests for pure logic where it provides value.
- Add UI tests only for important user flows.
- If tests are added, React Testing Library and Vitest are likely defaults unless the repo already uses something else.

## GitHub Workflow

- Write clear commit messages and PR descriptions.
- When asked to generate changes, include a short: What, Why, How to test.