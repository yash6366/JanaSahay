# Software Requirements Specification

## Purpose and scope
JanaSahay helps citizens discover Central and Karnataka welfare schemes and understand potential fit. It is an independent academic awareness system; official departments determine entitlement and applications are submitted through official channels.

## Actors
Citizen, Officer/Content Manager and Administrator. Citizens manage consented profiles, search verified published schemes, save schemes, check eligibility and read notifications. Officers submit sourced scheme records for review. Administrators verify and publish records, maintain rules, manage content and view aggregate analytics.

## Functional requirements
FR-01 Consent-based citizen registration and secure sign-in. FR-02 Edit minimum needed profile attributes and language. FR-03 Search/filter/paginate published verified scheme data. FR-04 Show benefits, documents and authoritative links. FR-05 Evaluate deterministic eligibility rules and explain matches, failures and missing profile data. FR-06 Persist check history and bookmarks. FR-07 Officers submit sourced schemes to verification. FR-08 Admin manages and publishes content with audit trail. FR-09 In-app notifications and announcements. FR-10 Aggregate analytics from persisted data.

## Nonfunctional requirements
TLS in deployment, salted password hashes, input validation, server-side authorization, no Aadhaar or banking credentials, responsive semantic UI, indexed paginated queries, auditability, database backups and environment-only secrets.

## Acceptance and constraints
Potential eligibility never represents official approval. Eligibility recommendations only use published verified schemes. Scheme facts must be verified against primary government sources. PostgreSQL and Neon configuration are deployment prerequisites.
