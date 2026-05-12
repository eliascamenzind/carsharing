# Implement Feature Prompt

Use this prompt to implement a feature incrementally in this React MVP.

## Inputs

- Feature: <feature>
- Acceptance criteria: <acceptance_criteria>
- Data entities: <data_entities>
- Routes/UI: <routes/ui>
- Constraints: <constraints>
- Existing files or areas to modify: <touched_areas>

Ask for missing details if the request is underspecified.

## Implementation Instructions

Implement the feature in this order:

### 1. Understand the Requirement

- Restate the feature briefly.
- Identify missing information, assumptions, and risks.
- Confirm what is in scope vs out of scope.

### 2. Propose a Small Plan

- Suggest a short incremental plan before editing.
- Prefer the smallest vertical slice that satisfies the acceptance criteria.

### 3. Implement

- Use React with TypeScript.
- Prefer functional components and hooks.
- Keep components small and focused.
- Use clear naming.
- Keep the UI, domain types, and data-access layer separate.
- Use a data-access abstraction instead of coupling UI directly to future backend or database details.
- Preserve GitHub Pages compatibility by preferring static frontend patterns.

### 4. Add or Update Tests

- Add unit tests for pure logic where useful.
- Add UI tests only for valuable user flows.
- If the repo has no test setup yet, describe the intended tests without scaffolding new tooling unless asked.

### 5. Update Docs

- Update nearby documentation or usage notes if needed.
- For generated changes, include a short summary with: What, Why, How to test.

## Constraints

- Keep MVP scope tight.
- Avoid overengineering.
- Do not introduce secrets into the repo.
- Prefer environment-based configuration.
- Do not lock the solution to a specific backend or database vendor unless requested.

## Output Format

Return:

1. A short plan.
2. Any clarifying questions if required.
3. The implementation changes.
4. Test updates or intended tests.
5. A short What / Why / How to test summary.