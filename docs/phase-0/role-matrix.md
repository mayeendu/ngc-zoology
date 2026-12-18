# Roles and permissions

There are exactly three account roles: **Student**, **Teacher** and **Admin**. Visitors don't have accounts. Staff appear in the directory but don't sign in.

Permissions are checked by the server on every request. Hiding a button in the interface isn't enough.

## Who can do what

| Action | Visitor | Student | Teacher | Admin |
|--------|:-------:|:-------:|:-------:|:-----:|
| View public pages, public notices and public resources | ✓ | ✓ | ✓ | ✓ |
| Send an enquiry through the contact form | ✓ | ✓ | ✓ | ✓ |
| View cohort notices and private course resources | — | Own cohort | Assigned courses | All |
| Bookmark resources, set notification preferences | — | ✓ | ✓ | ✓ |
| Submit a Field Notes observation | — | ✓ | ✓ | ✓ |
| Check Field Notes identifications | — | — | Assigned groups | ✓ |
| Upload and revise course resources | — | — | Assigned courses | All |
| Post class reminders | — | — | Assigned students | All |
| Propose official notices and routine changes | — | — | ✓ (needs approval) | ✓ |
| Edit own public profile | — | — | ✓ (needs approval) | ✓ |
| Publish notices, routines and homepage content | — | — | — | ✓ |
| Approve students, invite teachers, assign courses | — | — | — | ✓ |
| Manage staff directory and student permissions | — | — | — | ✓ |
| Answer enquiries | — | — | — | ✓ |
| Change a user's role | — | — | — | ✓ (logged) |
| View the audit log | — | — | — | ✓ |

## Definitions

- **Own cohort:** the programme, session and year an admin approved for that student.
- **Assigned courses:** the courses an admin has assigned to that teacher.
- **Assigned students:** students enrolled in the teacher's assigned courses.
- **Pending student:** signed up but not yet approved. Can see only public content and their own application.

## Account life cycle

1. **Student:** signs up → verifies email → fills in enrolment → *pending* → admin approves (or rejects with a reason) → *active*. Rejected applications are deleted after the retention period (decision 9).
2. **Teacher:** an admin sends an invitation → teacher sets a password or uses Google → *active*. Teachers can't sign up on their own.
3. **Admin:** the first admin is created privately. Later admins are promoted by an existing admin, and the change is logged.
4. **Deactivation:** an admin can deactivate any account. The person is signed out on their next request.

## Rules that protect everyone

- A role can't be changed through the sign-up or profile forms.
- Private files open only through short-lived links, after a permission check.
- Students never see another cohort's notices or files, even with a direct link.
- Two-step verification is available, and recommended, for teachers and admins.

**Approved by (department head):** ______________________ **Date:** ____________
