# Page inventory (sitemap)

Every public page exists in Bangla and English at a predictable address, e.g. `/bn/notices` and `/en/notices`. The routes below leave out the language prefix.

**Release:** P2 = public website launch (Phase 2) · P3 = portal (Phase 3) · R2 = second release · Later = after that
**Rendering:** Static = pre-built and refreshed when an admin publishes · Server = built on each request with a short cache

## Public website

| Route | Page | Content needed (see content-checklist.md) | Owner area | Rendering | Release |
|-------|------|-------------------------------------------|------------|-----------|---------|
| `/` | Homepage | A, F, plus featured items from B, C, I, J, K | Homepage | Static | P2 |
| `/about` | About the department | E | About | Static | P2 |
| `/teachers` | Teacher directory with search | B | Teachers | Static | P2 |
| `/teachers/[slug]` | Teacher profile with vCard | B | Teachers | Static | P2 |
| `/staff` | Staff directory | C | Staff | Static | P2 |
| `/bright-students` | Achievement stories with filters | I | Bright Students | Static | P2 |
| `/bright-students/[slug]` | Single story | I | Bright Students | Static | P2 |
| `/academics` | Choose programme and year | D | Academics | Static | P2 |
| `/academics/courses/[code]` | Course detail | D | Academics | Static | P2 |
| `/academics/routine` | Weekly grid / day agenda, print, .ics | D | Routine | Server | P2 |
| `/academics/calendar` | Academic calendar, .ics | D | Routine | Server | P2 |
| `/notices` | Notice board with filters | G | Notices | Server | P2 |
| `/notices/[slug]` | Notice detail with correction history | G | Notices | Server | P2 |
| `/resources` | Resource library with filters | H | Resources | Server | P2 |
| `/resources/[slug]` | Resource detail, preview, download | H | Resources | Server | P2 |
| `/events` | Events grouped by date | J | Gallery and events | Static | P2 |
| `/events/[slug]` | Event detail, .ics | J | Gallery and events | Static | P2 |
| `/gallery` | Field and event photography | J | Gallery and events | Static | P2 |
| `/contact` | Office details, map, enquiry form | A | Contact | Static + form | P2 |
| `/search` | Full search results | (uses everything) | — | Server | P2 |
| `/accessibility` | Accessibility statement | L | — | Static | P2 |
| `/privacy` | Privacy notice | L | — | Static | P2 |
| `/field-notes` | Approved student observations | K | Field Notes | Static | P3 |
| `/specimens` | Virtual Specimen Gallery | M | Specimens | Static | R2 |
| `/specimens/[slug]` | Specimen detail, zoom viewer | M | Specimens | Static | R2 |
| `/fauna` | Bangladesh Fauna Explorer | M | Specimens | Static | Later |
| 404, 403, 500, offline | Error pages with search and helpful links | — | — | Static | P2 |

## Account pages

| Route | Page | Release |
|-------|------|---------|
| `/sign-in` | Sign in (email/password, Google) | P2 (admin and teacher use) |
| `/sign-up` | Account creation, then step-by-step enrolment | P3 |
| `/forgot-password`, `/reset-password` | Password recovery | P2 |
| `/pending` | Approval tracker for pending students | P3 |

## Portal: Student (`/dashboard/student`)

| Route | Page | Release |
|-------|------|---------|
| `/dashboard/student` | Today view: classes, unread notices, deadlines, new materials | P3 |
| `…/courses` | My courses and materials | P3 |
| `…/routine` | My timetable (works offline) | P3 |
| `…/notices` | My notices, mark as read | P3 |
| `…/bookmarks` | Saved resources | P3 |
| `…/profile` | Language, theme, notifications, correction requests | P3 |
| `…/notifications` | Notification centre | P3 |
| `…/field-notes` | Submit and track my observations | P3 |

## Portal: Teacher (`/dashboard/teacher`)

| Route | Page | Release |
|-------|------|---------|
| `/dashboard/teacher` | Overview: courses, next class, items to review, downloads | P3 |
| `…/resources` | Upload, revise, archive materials | P3 |
| `…/notices` | Class reminders, propose official notices | P3 |
| `…/routine` | Propose timetable changes (clash warnings) | P3 |
| `…/field-notes` | Check student identifications | P3 |
| `…/profile` | Edit public profile, DOI import, preview | P3 |

## Portal: Admin (`/dashboard/admin`)

| Route | Page | Release |
|-------|------|---------|
| `/dashboard/admin` | Overview: pending applications, drafts, expiring notices, enquiries | P2 (basic) / P3 (full) |
| `…/users` | Approve students, invite teachers, change roles | P2 (invite) / P3 (full) |
| `…/academics` | Programmes, sessions, courses, assignments, routine conflicts | P2 |
| `…/homepage` | Reorder featured items with preview | P2 |
| `…/people` | Staff entries, profile reviews, student permissions | P2 |
| `…/notices` | Publish, schedule, correct, archive | P2 |
| `…/resources` | Manage all resources | P2 |
| `…/events`, `…/gallery` | Manage events and photos | P2 |
| `…/inbox` | Contact enquiries | P2 |
| `…/audit` | Audit log | P2 |
| `/styleguide` | Living style guide (admin only) | Phase 1 |

Admin tools are built in Phase 2, before the public pages are finished, so the office can enter real content while development continues.

## Counts

- Public page templates: about 22 for the first launch (P2), plus Field Notes (P3) and Specimens (R2).
- Portal pages: about 20 across three roles.
- Each template is designed in five states: loading, empty, partial, error, offline.
