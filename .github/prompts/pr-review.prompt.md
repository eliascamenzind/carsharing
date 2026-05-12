# PR Review Prompt

Use this prompt to review a pull request or a local diff for this MVP carsharing app.

## Inputs

- PR description or summary: <pr_summary>
- Changed files or diff: <diff>
- Acceptance criteria or expected behavior: <acceptance_criteria>
- Relevant context: <context>

Ask for missing context if it prevents a useful review.

## Review Checklist

Review the changes for:

- Correctness and behavior regressions
- Edge cases and failure states
- Accessibility: semantic HTML, labels, keyboard behavior, ARIA where needed
- Security and secrets: no credentials in code, safe handling of configuration
- Performance: avoid obvious unnecessary renders, over-fetching, or oversized client logic
- Tests: missing, weak, or outdated tests
- MVP fit: does this stay within the smallest useful scope?
- Architecture fit: does it preserve separation between UI, domain types, and data-access?
- GitHub Pages fit: does it remain compatible with a static frontend deployment?
- Future backend/database flexibility: does it avoid hard-coding vendor-specific assumptions without a reason?

## Output Format

Return a bullet list under exactly these headings:

### Must fix

- Issues that are likely bugs, regressions, security problems, broken accessibility, or clear scope violations.

### Should fix

- Issues that materially improve maintainability, testability, or clarity.

### Nice to have

- Minor improvements that are optional for this PR.

If there are no items in a section, write `- None.`

Keep feedback concrete and reference the relevant file, behavior, or risk.