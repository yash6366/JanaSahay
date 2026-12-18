# Final-year report outline

1. Introduction and background
2. Problem statement, objectives and scope
3. Existing and proposed systems
4. Requirements and feasibility
5. System architecture and security model
6. Relational database design
7. Implementation modules
8. Test plan, execution evidence and results
9. Conclusion and future scope
10. References to verified official scheme sources

## Diagrams
See `architecture.md` and `database-design.md`. Use cases: Citizen (profile, discover, evaluate, save); Officer (submit and revise); Admin (verify, publish, manage users/content, review analytics). DFD context: citizen/admin ? JanaSahay ? PostgreSQL and official government sources. Eligibility activity: load verified scheme and profile ? evaluate each rule ? separate match/fail/missing ? save explanation ? display informational result. Authentication sequence: browser credentials ? API validation/hash compare ? signed token ? role-protected requests. Deployment: browser ? Vercel HTTPS ? Railway/Render API ? managed PostgreSQL.
