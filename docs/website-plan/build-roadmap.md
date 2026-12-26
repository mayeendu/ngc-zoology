# Build roadmap: one part at a time

**Decided 26 December 2026:** this work happens inside the existing NGC Zoology project (`mayeendu/ngc-zoology`). There is no second site.

**Progress:** Part 1 (foundation) and Part 2 (header, menu, footer) are built. Part 3 (hero area) is next.

Pages in the menu that are not built yet show a short "not ready" page. They are listed in `apps/web/src/lib/upcoming.ts`; remove a line when its page is built. The search button is hidden until the search page exists.

Each part ends with you looking at it on a phone and a computer. The next part starts only after you approve.

## 1. Before any code: protect your work

**The copy on your computer is ahead of GitHub.** Checked on 26 December 2026:

| Work | Where it is |
|---|---|
| Foundation, sign-in, mobile menu | GitHub `main` |
| Homepage with animal banner | GitHub branch `fix-bangla-layout-shift`, not merged |
| Notices, events, teachers, staff, contact, admin pages | Only on your computer, on branch `phase-2-notices` |

Commit and push `phase-2-notices` first, then merge it. Otherwise a disk failure could lose that work, and the redesign would start from old code.

## 2. What already exists

| Homepage section | Today | What the redesign does |
|---|---|---|
| 01 Hero | Built: animal collage | Keep; test a clearer headline |
| + Quick links | Built | Keep; add one notice line |
| 02 Introduction | Link only | New section |
| 03 Academics | Link only | New section |
| 04 Faculty | Built, no photos | Move up, show all five, add portraits |
| 05 Research | Missing | New; opens with the existing size strip |
| 06 Publications | Profile page only | New section and page |
| 07 Laboratory | Missing | New section |
| 08 Student activities | Missing | New section |
| 09 News and events | Built as separate blocks | Combine into one section |
| 10 Biodiversity | Missing | New section |
| 11 Gallery | Missing | New section and page |
| 12 Contact | Page built | Add a homepage version and map |
| + Student sign in | Built | Keep |
| 13 Footer | Basic | Expand to four columns |

**Other pages still to build:** About, Academics, Routine, Calendar, Resources, Students' Corner, Search, Privacy, Accessibility. Some homepage links already point to pages that do not exist yet.

**Keep unchanged:** sign-in, roles, admin tools, both languages, API and automated tests.

## 3. Where the brief and the project differed

| Topic | Project now | Your brief | Plan |
|---|---|---|---|
| Menu | 7 items | 9 items | 9 items; existing addresses stay |
| Colors | Greens, ivory, amber, clay | Forest, navy, ivory, sage, brown | The brief's five, set in shared tokens |
| Fonts | Fraunces, Inter, two Noto Bengali | Two fonts for both scripts | Tiro Bangla and Hind Siliguri, applied in Part 1 |
| Hero | Real animal collage | Video | Keep collage; video optional |
| Cards | 16 px rounded corners | Avoid excess rounding | Square photos, 8 px panels |
| Header | Blurred background | Avoid excess glass effects | Solid background |
| Dark mode | Yes | Not mentioned | Keep |

## 4. Problems found in the original brief

| Issue | What we did |
|---|---|
| The text stops at "Seamless first and last" | Assumed "frames". Anything after that is missing and not planned. |
| "Leading" department has no evidence | Left out of the copy |
| News is ninth of 13 sections | Quick links and a notice line under the hero |
| Nine menu items are a lot, especially in Bangla | Two-row header, full menu from 1240 px |
| Eight research areas may exceed actual activity | Labelled "field of study" until a teacher confirms |
| Real text and photos are not ready | Marked [Verify]; unverified sections stay hidden |

## 5. Build order

| Part | What you will see | Needed from you | Done when |
|---|---|---|---|
| **1. Foundation** | New colors and fonts on every page, plus the style guide with buttons, field label, fixed focus ring | Work pushed to GitHub | You approve the look |
| **2. Header, menu, footer** | Nine-item menu, two-row header, full footer | Emblem, official names | Works by keyboard; Bangla menu fits |
| **3. Hero area** | Headline choice, quick links, notice line | One published notice | First screen approved on a phone |
| **4. Introduction and academics** | Sections 02, 03, About and Academics pages | History, mission, program list | Office confirms the facts |
| **5. Faculty** | Section 04 with portraits, updated profiles | Portraits, forms, consent | Each teacher approves their profile |
| **6. Research and publications** | Sections 05, 06 and pages | Confirmed fields, papers with links | Every link opens the right paper |
| **7. Laboratory and students** | Sections 07, 08, Students' Corner, Resources | Lab, specimen and activity photos | Consents recorded |
| **8. News and events** | Section 09, exam filter, attachments | Five real notices | A student finds an exam notice in 10 seconds |
| **9. Habitat journey** | Section 10, species pages | Licensed wildlife photos | A teacher approves names and statuses |
| **10. Gallery and contact** | Sections 11, 12 | Photos, office details | A test message reaches the inbox |
| **11. Remaining pages** | Routine, calendar, search, policies | Remaining text | No broken links |
| **12. Final check and launch** | Whole site | Final approval | Accessibility, speed and Bangla review pass |

Parts 1 to 3 need little content, so they can start first. **Teacher portraits and lab photos usually take longest, so arrange them now.** The forms are ready in [`../phase-0/forms`](../phase-0/forms/README.md).

## 6. Decisions needed

| # | Question | Suggested answer |
|---|---|---|
| 1 | Is the Part 1 look approved? | Check the homepage and style guide in both languages |
| 2 | Hero headline: current, or "Study the animal life of Bangladesh"? | The second, because it is specific |
| 3 | Does the college offer a zoology Master's, and in which branches? | Ask the office |
| 4 | What was in the missing end of the brief? | Send it if you have it |

Decisions already listed in [`../phase-0/decisions.md`](../phase-0/decisions.md), such as default language and content owners, stay there.

## 7. Check for every part

- `pnpm check`, `pnpm test:e2e` and `pnpm test:speed` pass.
- Works at 360, 768, 1240 and 1440 px, in Bangla and English, light and dark.
- Works by keyboard, with visible focus, at 200% zoom and with reduced motion.
- No unverified facts, missing credits or filler text.
- Within the limits in [`design-brief.md`](design-brief.md), section 9.
- One branch and one pull request per part.
