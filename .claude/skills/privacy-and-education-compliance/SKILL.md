---
name: privacy-and-education-compliance
description: "Privacy and student-data compliance (FERPA, COPPA, GDPR/CCPA): cookieless analytics, privacy notice, research consent. Use when adding analytics, user research, forms or classroom features. Flags issues for a qualified professional; not legal advice."
---

# Privacy and education compliance

> Guidance for planning only, **not legal advice**. Flag material questions for a qualified attorney or the school's privacy office.

## Position for v1
The app collects **no personal data**: no accounts, no forms, no cookies. "Explain this score" sends two vocabulary words and up to five sentences from the novel to Anthropic, never user text or identifiers. Keep it that way unless the owner decides otherwise.

## Analytics
- Use cookieless, aggregate analytics only (e.g. Netlify Analytics, which works from server logs, or a privacy-first counter). No fingerprinting.
- Store no IP addresses in the app and no query text tied to a person. Aggregate events only (queries per session, share-link opens, tab use).
- A cookieless setup generally avoids a consent banner. Confirm this for EU visitors under GDPR/ePrivacy.

## Students
- **FERPA** (US): the app holds no education records as long as there are no accounts, uploads or grades. Instructors linking to it is fine.
- **COPPA** (US, under 13): don't knowingly collect personal information from children; no accounts.
- **User research** with students: informed consent, pseudonyms, no recordings stored in the repo, and parental consent for minors.

## Deliverables
A short privacy notice page (what is collected: aggregate stats only; who the host is: Netlify; contact). Have a professional review it before launch.
