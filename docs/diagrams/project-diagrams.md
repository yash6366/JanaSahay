# Project diagrams

## Use cases
```mermaid
flowchart LR
 Citizen --> Profile[Manage profile]
 Citizen --> Browse[Browse verified schemes]
 Citizen --> Check[Check potential eligibility]
 Citizen --> Save[Save scheme and view history]
 Officer --> Submit[Submit sourced scheme]
 Admin --> Verify[Verify and publish]
 Admin --> Content[Manage rules, categories, announcements]
 Admin --> Analytics[View actual aggregate analytics]
```

## Data flow level 0
```mermaid
flowchart LR
 C[Citizen / Officer / Admin] <--> J[JanaSahay]
 J <--> DB[(Neon PostgreSQL)]
 J --> O[Official government sources]
```

## Data flow level 1
```mermaid
flowchart LR
 UI[React client] --> API[Express REST API]
 API --> Auth[Auth and role middleware]
 API --> Catalog[Scheme catalog]
 API --> Engine[Eligibility engine]
 API --> Admin[Admin and officer content]
 Auth --> DB[(Prisma / PostgreSQL)]
 Catalog --> DB
 Engine --> DB
 Admin --> DB
```

## Entity relationship overview
```mermaid
erDiagram
 USER ||--o| CITIZEN_PROFILE : owns
 USER ||--o{ GOVERNMENT_SCHEME : creates
 CATEGORY ||--o{ GOVERNMENT_SCHEME : categorizes
 DEPARTMENT ||--o{ GOVERNMENT_SCHEME : administers
 GOVERNMENT_SCHEME ||--o{ ELIGIBILITY_RULE : defines
 GOVERNMENT_SCHEME ||--o{ SCHEME_DOCUMENT : requires
 GOVERNMENT_SCHEME ||--o{ ELIGIBILITY_RESULT : evaluated
 GOVERNMENT_SCHEME ||--o{ BOOKMARK : saved
 USER ||--o{ ELIGIBILITY_RESULT : checks
 USER ||--o{ NOTIFICATION : receives
 USER ||--o{ AUDIT_LOG : performs
```

## Authentication sequence
```mermaid
sequenceDiagram
 actor Citizen
 participant Web
 participant API
 participant DB
 Citizen->>Web: email and password
 Web->>API: POST /auth/login
 API->>DB: load user hash and role
 DB-->>API: user record
 API-->>Web: signed short-lived bearer token
 Web->>API: protected request + bearer token
 API->>API: verify signature and role
 API-->>Web: authorized response
```

## Eligibility activity
```mermaid
flowchart TD
 A[Load profile and verified published schemes] --> B{Rule has profile value?}
 B -- No --> M[Mark missing]
 B -- Yes --> C[Evaluate allowlisted operator]
 C --> D{Mandatory rules pass?}
 D -- Failed --> N[Not eligible]
 D -- Missing --> I[Needs more information]
 D -- All pass --> E[Potentially eligible]
 M --> S[Persist result snapshot and explain]
 N --> S
 I --> S
 E --> S
 S --> U[Show non-official recommendation and sources]
```

## Deployment diagram
```mermaid
flowchart LR
 Browser -->|HTTPS| Vercel[Vercel React app]
 Vercel -->|HTTPS API| Host[Railway or Render Express]
 Host -->|TLS pooled URL| NeonPool[(Neon pooled endpoint)]
 Release[Migration release job] -->|TLS direct URL| NeonDirect[(Neon direct endpoint)]
 NeonPool --- Neon[(Neon PostgreSQL branch)]
 NeonDirect --- Neon
```
