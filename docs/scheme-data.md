# Official-source scheme catalogue

The API seed adds four records based on primary government sources. It is safe to run repeatedly: existing scheme
records are not overwritten. Three source-checked records are published; Gruha Jyothi is left in the admin
verification queue for a local review before publication.

| Scheme | Source | Data included |
| --- | --- | --- |
| PM-KISAN | [Official portal](https://pmkisan.gov.in/) | ₹6,000 per year in three instalments for eligible landholding farmer families, subject to exclusions. |
| AB PM-JAY | [National Health Authority](https://hospitals.pmjay.gov.in/LandingPage.htm) | Up to ₹5 lakh per eligible family per year for covered hospitalization at empanelled hospitals. |
| PMAY-U 2.0 | [Ministry of Housing and Urban Affairs](https://pmay-urban.gov.in/) | Housing support through applicable scheme verticals; eligibility differs by vertical. |
| Gruha Jyothi | [Karnataka Energy Department](https://energy.karnataka.gov.in/141/gruha-jyothi-/en) | Monthly electricity-unit benefit varies by category and usage; registration is through Seva Sindhu. |

These are source summaries, not complete eligibility rules. No automated eligibility rules are created for these
records because the official requirements require additional scheme-specific verification. The checker therefore
returns “needs more information” rather than guessing. Applicants should verify current requirements and apply
only through the linked official channels.

Sources checked: 18 December 2026.
