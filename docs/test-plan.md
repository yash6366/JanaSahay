# Test plan and status

## Coverage
- Unit: eligibility operators, profile-missing behavior and validation
- API: registration/login, role restrictions, scheme filters, eligibility persistence and bookmark ownership
- Browser: scheme discovery, language switching, login outage feedback, desktop and mobile layouts
- Security: invalid/expired token, privilege escalation, malformed body, injection strings, private data exposure

## Execution status
- `npm.cmd run test --workspace @janasahay/api`: 10 tests pass.
- `npm.cmd run test:e2e`: 4 Playwright desktop/mobile tests pass.
- Prisma migrations are applied and 12 categories are seeded.
- No verified scheme records are seeded until official sources are reviewed.
