# MVP Scope Prompt

Use this prompt to turn a vague feature idea into a minimal MVP plan.

## Goal

Given a rough feature idea for this carsharing app, produce a small, implementation-ready scope that keeps context clean and avoids unnecessary complexity.

## Inputs

- Feature idea: <feature_idea>
- Target user or role: <user_role>
- Constraints: <constraints>
- Known business rules: <business_rules>
- Existing UI/routes/data notes: <existing_context>

If any critical input is missing, ask concise follow-up questions before planning.

## Instructions

- Keep scope minimal and context clean.
- Prefer the smallest useful version for an MVP used by a group of friends.
- Avoid locking the solution to a backend or database vendor unless explicitly requested.
- Favor a frontend shape that remains compatible with GitHub Pages.
- Separate UI concerns from domain types and data-access concerns.

## Output

Return the result in this structure:

### 1. Scope

- What is included in this MVP slice?
- What is explicitly out of scope for now?

### 2. Assumptions

- List assumptions you are making.
- Mark any assumption that should be confirmed by the user.

### 3. User Stories

- Write 2-5 small user stories in the format:
  - As a <user>, I want <goal>, so that <benefit>.

### 4. Acceptance Criteria

- Provide a short, testable checklist.

### 5. Data Model Sketch

- List likely entities.
- For each entity, list core fields only.
- Note relationships briefly.
- Call out which fields are likely frontend-only vs persisted later.

### 6. UI / Route Sketch

- Proposed routes, screens, or components.
- Keep this minimal.

### 7. Technical Notes

- Mention any GitHub Pages constraints.
- Mention where a data-access abstraction should exist for future backend/database integration.

### 8. Task Breakdown

- Break the work into small steps that can be implemented incrementally.
- Keep the list short and ordered.

## Response Style

- Be concrete.
- Prefer bullets over long prose.
- Ask for missing inputs instead of inventing product decisions when they matter.