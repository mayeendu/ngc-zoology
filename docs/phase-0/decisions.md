# Decisions for the department

Development of a feature waits until the decision it depends on is answered. If a decision isn't answered by its due date, the **proposed default** is used and can be changed later.

**Decision maker:** Department head (unless noted)
**Due:** 27 December 2026 for 1–8; 3 January 2027 for the rest

## A. Decisions from the specification (section 16)

### 1. Programmes, sessions and years in the first release
- **Proposed default:** All programmes currently running, confirmed by the office.
- **Blocks:** Academics pages, courses, routine, the sign-up form, cohort permissions.
- **Information needed:** List of programmes (e.g. Honours, Masters), active sessions (e.g. 2021–22), and the years in each.
- **Answer:** ______________________________
- **Decided by / date:** ______________________________

### 2. Default language for first-time visitors
- **Proposed default:** Follow the visitor's browser language. Use Bangla if it's unknown.
- **Blocks:** Routing and homepage set-up.
- **Answer:** ☐ Proposed default ☐ Always Bangla ☐ Always English
- **Decided by / date:** ______________________________

### 3. Named content owners
- **Proposed default:** One admin per area, with a backup.
- **Blocks:** Editorial workflow and admin accounts.
- **Answer:** Fill in [content-owners.md](content-owners.md).

### 4. Professional photo session
- **Proposed default:** Yes, before Phase 2 (public website).
- **Blocks:** Homepage hero, teacher profiles, About, Gallery.
- **Answer:** ☐ Yes, date: __________ ☐ No, use existing photos ☐ Partly
- **Photographer:** ______________________________
- **Budget (if any):** ______________________________

### 5. Specimen collection
- **Proposed default:** Start with 20–30 highlight specimens.
- **Blocks:** Virtual Specimen Gallery (second release). It doesn't block launch.
- **Questions:** Is the collection catalogued? May it be photographed? Who can identify each specimen's scientific and Bangla names?
- **Answer:** ______________________________

### 6. Student notification channels
- **Proposed default:** In-app notifications always. Web push and email are optional, each student's choice.
- **Blocks:** Notification centre, email provider choice.
- **Answer:** ☐ Proposed default ☐ In-app only ☐ In-app + email ☐ In-app + push
- **Decided by / date:** ______________________________

### 7. Domain and who manages it
- **Proposed default:** A subdomain of the official college domain, e.g. `zoology.<college-domain>`, if available.
- **Blocks:** Production deployment, email sending, Google sign-in set-up.
- **Questions:** Who controls the college DNS? Will they add the records we need? If not, which domain should we buy?
- **Answer:** ______________________________
- **DNS contact:** ______________________________

### 8. Hosting budget
- **Proposed default:** Start on free or low-cost tiers. Review three months after launch.
- **Blocks:** Account set-up (see [accounts-setup.md](accounts-setup.md)).
- **Expected cost at launch:** about USD 0–25 per month, plus the domain if one has to be bought. The main costs that can grow later are the database tier and email volume.
- **Answer:** ☐ Free/low-cost tiers approved ☐ Monthly budget of: __________
- **Who pays and how:** ______________________________

### 9. How long to keep rejected applications and closed enquiries
- **Proposed default:** 90 days, then delete.
- **Answer:** ☐ 90 days ☐ Other: __________

### 10. How student names appear (Bright Students and Field Notes)
- **Proposed default:** Full name only with written permission. Otherwise, first name and year.
- **Answer:** ☐ Proposed default ☐ First name and year always ☐ Other: __________

## B. More decisions found while planning

### 11. Who is the first admin?
- **Why it matters:** The first admin account is created privately and can then approve everyone else.
- **Proposed default:** The department head, plus one office staff member as a second admin.
- **Answer:** ______________________________

### 12. How student identity is verified
- **Why it matters:** Every sign-up starts as "pending". An admin needs a reliable way to check it's a real student of that session.
- **Proposed default:** The office uploads the official class list (name + student ID). Sign-ups that match are flagged for quick approval.
- **Answer:** ☐ Class list match ☐ Manual check only ☐ Other: __________

### 13. Which student identifier to collect
- **Why it matters:** The spec forbids publishing roll numbers, but the portal needs an ID to tell students apart.
- **Proposed default:** College registration or class roll number, stored privately and never shown publicly.
- **Answer:** ______________________________

### 14. Who writes and approves translations
- **Why it matters:** Bangla and English are meant to be equal. Someone must translate and check content.
- **Proposed default:** Each content owner provides their content in one language. One named teacher checks translations for the main public pages.
- **Answer:** ______________________________

### 15. Which pages must be in both languages at launch
- **Proposed default:** Interface text, homepage, About, Academics and Contact in both. Notices and resources in whichever language they were written, marked with that language.
- **Answer:** ☐ Proposed default ☐ Everything in both ☐ Other: __________

### 16. Approval of college branding
- **Why it matters:** The header uses the college emblem.
- **Proposed default:** Ask the principal's office for permission and a high-quality emblem file (SVG or large PNG).
- **Answer:** ☐ Permission given ☐ Pending, contact: __________

## Summary table

| # | Decision | Default | Answered? | Date |
|---|----------|---------|-----------|------|
| 1 | Programmes and sessions | All running, office confirms | ☐ | |
| 2 | Default language | Browser language, else Bangla | ☐ | |
| 3 | Content owners | One admin per area + backup | ☐ | |
| 4 | Photo session | Yes, before Phase 2 | ☐ | |
| 5 | Specimen collection | 20–30 highlights | ☐ | |
| 6 | Notification channels | In-app; push/email optional | ☐ | |
| 7 | Domain | College subdomain | ☐ | |
| 8 | Hosting budget | Free/low-cost tiers | ☐ | |
| 9 | Data retention | 90 days | ☐ | |
| 10 | Student name display | Full name only with permission | ☐ | |
| 11 | First admin | Head + one office staff | ☐ | |
| 12 | Student verification | Match the office class list | ☐ | |
| 13 | Student identifier | Registration/roll no., private | ☐ | |
| 14 | Translation owner | One named teacher | ☐ | |
| 15 | Bilingual scope at launch | Core pages in both | ☐ | |
| 16 | College emblem | Ask the principal's office | ☐ | |

**Approved by (department head):** ______________________ **Date:** ____________
