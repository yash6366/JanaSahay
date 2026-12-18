# JanaSahay architecture

## System
Browser ? React/Vite client ? Express REST API ? Prisma ? PostgreSQL. The API is a modular monolith. JWT bearer tokens carry user ID and role; route middleware enforces role checks. Production deployment should terminate HTTPS at the hosting platform and set a unique 32+ character `JWT_SECRET`.

## Modules
- Identity: registration, bcrypt password hashing, signed token, role middleware
- Citizen: profile, scheme discovery, eligibility, saved schemes and notifications
- Content: scheme, category, department, requirements, verification and publishing
- Operations: audit log, aggregate counts and announcements

## Trust boundary
Only published and verified schemes appear in citizen search and eligibility. Official approval remains the responsible department's decision. Do not publish scheme content until the official source and dates are reviewed.
