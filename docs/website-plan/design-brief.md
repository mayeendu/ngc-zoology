# Design brief

Department of Zoology, Narsingdi Government College. Version 2, 26 December 2026. Evidence is in `research.md`.

This is a redesign **inside the existing NGC Zoology project**, not a second site. Section 12 shows how it maps to the current code.

## 1. Purpose and audience

| Audience | Main task |
|---|---|
| Current students | Find a notice, routine, syllabus or exam date quickly |
| Applicants and families | Judge the programs, teachers and facilities |
| Teachers and researchers | Show verified work and be contactable |
| The public | Learn about Bangladesh's animals |

**The page succeeds if** a student finds the latest notice within 10 seconds on a phone, and a visitor can tell from the first screen that this is a real department in Bangladesh.

## 2. Brand personality

**Observant. Rigorous. Curious. Rooted. Encouraging.**

| You asked for | Word | How it shows |
|---|---|---|
| Academic excellence | Rigorous | Sources, dates and exact names on everything |
| Scientific curiosity | Curious | Headlines about animals and questions, not slogans |
| Biodiversity and conservation | Rooted | Bangladesh's own habitats, with Bangla names first-class |
| Research and innovation | Observant | Field and lab evidence shown close up |
| Student development | Encouraging | Student work credited by name, with permission |

**Voice:** plain and specific. "Fourth-year students study entomology and fisheries biology", not "unlocking the wonders of life". Avoid "leading", "world-class" and "excellence" in copy unless a source proves it.

## 3. The signature idea: the field label

In zoology, a specimen without a label has little scientific value. So every animal photo on this site carries a small label:

```
শুশুক
Ganges river dolphin
Platanista gangetica            <- always true italic
[Place], [date]                 <- omit exact locations of sensitive species
Photo: [name]
```

The label carries information, so it is not decoration. It is the one repeated device. The one spectacular moment is the **habitat transect** in homepage section 10. Everything else stays quiet.

## 4. Color

| Name | HEX | Use | Do not use for |
|---|---|---|---|
| **Deep Forest** | `#16382B` | Headings, primary buttons, links, footer | Large areas next to Navy (contrast is only 1.16) |
| **Scientific Navy** | `#14283F` | Research and Publications sections only, focus ring on light backgrounds | General decoration |
| **Natural Ivory** | `#F6F6EC` | Alternate section background, text on dark | The background of every section |
| **Muted Sage** | `#A9BBA0` | Secondary text on dark, quiet panels, map shapes | Text or control borders on light (contrast 1.87) |
| **Earth Brown** | `#7A4E2D` | Field-label rule, current menu item, selected filter | Large panels or body text blocks |

White is the main background and ivory the second. An all-ivory page with a serif is a common generated look, so we avoid it.

**Working neutrals:** Ink `#1B2420` (body), Soft ink `#4C5A52` (captions), Control line `#7F8F80` (input borders), Error `#9B2C1F` (always with words, never color alone).

**Calculated contrast** (WCAG AA needs 4.5 for text, 3.0 for controls):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| Forest on ivory | 11.81 | | Earth on ivory | 6.54 |
| Ivory on navy | 13.74 | | Soft ink on ivory | 6.68 |
| Ink on ivory | 14.63 | | Control line on ivory | 3.14 |
| Sage on forest | 6.30 | | Error on ivory | 6.96 |
| Sage on navy | 7.33 | | Ink on sage | 7.81 |

## 5. Typography

| Role | Font | Why |
|---|---|---|
| Headings, scientific names | **[Tiro Bangla](https://fonts.google.com/specimen/Tiro+Bangla)** | One design covering Bangla and Latin, **with a real italic**. Scientific names must be italic, and Hind Siliguri has none. |
| Text, menus, buttons | **[Hind Siliguri](https://fonts.google.com/specimen/Hind+Siliguri)** | Clear Bangla and Latin at small sizes, five weights |

Both scripts were rendered side by side with Anek Bangla and Noto Serif Bengali, including conjuncts such as ক্ষ and ত্ত্ব. This pair had the clearest heading and text contrast.

Tiro Bangla has one weight (400). Turn off artificial bold. Emphasis in headings comes from size.

| Style | Phone | Desktop | Latin line height | Bangla line height | Font |
|---|---|---|---|---|---|
| Hero H1 | 38 px | 68 px | 1.08 | 1.30 | Tiro 400 |
| H1 (inner page) | 34 px | 52 px | 1.12 | 1.32 | Tiro 400 |
| H2 | 28 px | 40 px | 1.18 | 1.35 | Tiro 400 |
| H3 | 22 px | 26 px | 1.25 | 1.40 | Tiro 400 |
| H4 | 18 px | 19 px | 1.35 | 1.50 | Hind 600 |
| Lead paragraph | 19 px | 22 px | 1.50 | 1.65 | Hind 400 |
| Body | 17 px | 18 px | 1.65 | 1.75 | Hind 400 |
| Navigation | 18 px (menu) | 16 px | 1.30 | 1.45 | Hind 500 |
| Button | 17 px | 17 px | 1.20 | 1.40 | Hind 600 |
| Caption, label | 15 px | 15 px | 1.45 | 1.55 | Hind 400 |
| Smallest allowed | 14 px | 14 px | 1.45 | 1.55 | Hind 500 |

**Bangla rules**
- Set the page language to `bn` or `en`, and mark mixed passages.
- Never add letter-spacing to Bangla; it breaks the headline stroke.
- Reduce Bangla display headings by about 8% so both languages look equal in size.
- Use Unicode Bangla only. Convert old Bijoy (SutonnyMJ) text before upload.
- Use Bangla numerals on Bangla pages, except course codes, DOIs and phone links.
- Load Bangla files only when a page contains Bangla. Each weight is roughly 70 to 80 KB.

Text lines stay under 68 characters. Headings use sentence case, with no all-capitals labels and no single highlighted word.

## 6. Layout

**Mobile first.** Design at 360 px, then expand.

| Width | Columns | Gutter | Side margin |
|---|---|---|---|
| 360 to 599 | 4 | 16 px | 20 px |
| 600 to 899 | 8 | 24 px | 32 px |
| 900 to 1199 | 12 | 24 px | 40 px |
| 1200 and up | 12 | 32 px | 24 px minimum |

- **Maximum content width:** 1200 px, as in the current project. Reading text: 68 characters. Photos may fill the screen up to 1920 px.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Sections: 64 px on phones, 96 to 128 px on desktop.
- **Alignment:** left. Center only short system messages.
- **Corners:** photos 0, buttons and inputs 4 px, menus and dialogs 8 px. Nothing is pill-shaped.
- **Shadow:** only on things that float, such as an open menu.

**Image ratios**

| Use | Ratio |
|---|---|
| Hero | 16:9 desktop, 4:5 phone |
| Faculty portrait | 4:5 |
| News, events, labs | 3:2 |
| Habitat scenes | 21:9 desktop, 4:5 phone |
| Specimens | 1:1 on a plain background |

**Cards.** Use a card only when the whole item is one link. No shadow and no border around a photo; the photo and text align to the grid. Notices, publications and programs are **lists**, because people scan them.

**Buttons**

| Type | Look | Hover | Use |
|---|---|---|---|
| Primary | Forest fill, ivory text | Darkens | One per section |
| Primary on photo | Ivory fill, forest text | Turns sage | Hero |
| Secondary | 2 px forest outline | Fills forest | Second choice |
| Text link | Underlined | Underline thickens | Everything else |

All are at least 48 px tall. Labels say what happens: "Download syllabus (PDF, 1.2 MB)". Focus is a 3 px ring, navy on light and ivory on dark.

## 7. Navigation

- **Two rows on desktop.** Row 1: emblem, college and department names, search, language, theme, sign in. Row 2: the nine menu items.
- **The full menu appears from 1240 px,** the width the project already uses. Below that, a button labelled "Menu" / "মেনু" opens a full-height panel. Test the Bangla menu separately.
- **Dropdowns** open on click, tap, Enter or Space, not hover alone. Escape closes them and returns focus. One level only, with at most seven links.
- **Research and Publications stay separate,** as you asked. If the menu does not fit in testing, move Publications under Research first.
- After scrolling, only row 2 stays fixed, at 56 px.
- The language switch opens the same page in the other language.

## 8. Motion

| Item | Rule |
|---|---|
| Smooth scrolling | Only for links within a page. No scroll hijacking. |
| Hover | 150 ms color or underline change. Photos do not zoom. |
| Image reveal | One 500 ms wipe, on the two feature photos only. All other images just appear. |
| Section transitions | Only in the habitat transect, where the scene fades as the text moves to a new habitat. |
| Page transitions | 180 ms cross-fade where the browser supports it, otherwise none. |
| Loading | Space is reserved so nothing jumps. Lists show still grey outlines. No full-page loader. |
| Reduced motion | Video, wipes and fades are off. All content stays visible. |

**Hero video:** muted, loops, visible pause button (needed because it moves for more than five seconds). Phones, slow connections and data-saver users get the still image.

## 9. Quality limits

| Item | Limit |
|---|---|
| Accessibility | WCAG 2.2 AA, checked by keyboard and screen reader in both languages |
| Main content visible | Under 2.5 s on a mid-range phone over 4G |
| Homepage on phone | Under 1 MB before scrolling |
| Hero still | Under 150 KB (the current banner files are 35 to 109 KB in AVIF) |
| Hero video | Under 2.5 MB, desktop only |
| JavaScript | Under 150 KB. The README says React and Next.js already use about 132 KB, so the habitat section must rely on CSS. |

## 10. Not allowed

Purple or pink gradients, and any decorative gradient. Glass effects. Generic generated layouts. Emoji as icons. Identical rounded cards. Centered-everything pages. Unnecessary animation. Corporate stock photos. The same section layout twice in a row. Invented statistics, testimonials, awards, papers or partners.

Also not allowed:
- Generated images of animals, people, labs or events presented as real.
- Small capitals labels above every heading, decorative 01/02/03 numbers, or an arrow on every link.
- Empty sections. **If content is not verified, the section stays hidden.**
- Student phone numbers, roll numbers, marks or home addresses.

## 11. Self-check

The brief's palette and a serif heading could easily look like a template. These choices keep it specific: white leads and ivory supports, the field label carries real data, the type is a Bangla design from the start, and the most ambitious section is about Bangladesh's habitats.

## 12. How this maps to the existing project

Change values once in the shared tokens. Do not add colors inside pages.

### Color tokens (`packages/ui/src/styles/tokens.css`)

| Token | Now | Light mode | Dark mode |
|---|---|---|---|
| `--background` | `#FAF8F1` | `#FFFFFF` | `#0F1A17` |
| `--surface` | `#FFFFFF` | `#F6F6EC` | `#16241F` |
| `--foreground` | `#162C30` | `#1B2420` | `#F6F6EC` |
| `--muted-foreground` | `#5B6B66` | `#4C5A52` | `#A9BBA0` |
| `--heading`, `--link`, `--primary` | Forest 900 and 700 | `#16382B` | `#A9BBA0`, with `#0F1A17` text on buttons |
| `--accent` | Amber `#E4AD45` | `#7A4E2D` | `#C9986F` (brown is too dark here) |
| `--hero-panel` | `#0E3A2D` | `#16382B` | `#0B2A20` |
| `--focus-ring` | Amber | `#14283F` | `#F6F6EC` |
| New: `--research-panel` | None | `#14283F` | `#14283F` |

**Fix the focus ring first.** Amber on the current ivory has a contrast of only 1.91; at least 3 is needed. Navy on ivory gives 13.74. On dark panels the ring must be ivory in both modes.

**Re-render the banner with the new green.** The collage image has the old `#0E3A2D` background built in, so changing only the token would leave a visible seam. Run `node art/render-banner.mjs` in `apps/web` after updating its color.

The accent currently fills the hero button. Once the accent is brown, that button becomes ivory with forest text.

Dark mode contrast on `#0F1A17`: ivory 16.36, sage 8.73, light brown 6.95.

### Fonts (`apps/web/src/app/fonts.ts`)

| | Now | This brief |
|---|---|---|
| Headings | Fraunces plus Noto Serif Bengali | Tiro Bangla |
| Text | Inter plus Noto Sans Bengali | Hind Siliguri |

- The current pages have careful work to stop text moving while fonts load. Changing fonts means rebuilding the small Bangla files with `art/build-fonts.mjs` and passing the same test.
- **So compare both sets on the style guide page before replacing anything.** Keeping the current four fonts is a reasonable choice if you prefer them.
- Whichever set wins, load a true italic for scientific names. The current setup loads no italic files, so browsers slant the normal letters artificially.

### Components

| Component | Change |
|---|---|
| `Card` | 16 px corners become 0 for photos and 8 px for panels |
| Buttons and inputs | 8 px corners become 4 px; body buttons use the 48 px size |
| `SiteHeader` | Solid background instead of the blurred one; two rows |
| Interest and filter chips | Pill shape becomes 4 px corners |
| `StatTile` | Stays unused until the office verifies each number |
| `TeacherList` | Add portraits; keep initials when there is no photo |
| Hero headline | "Explore Life. Discover Nature. Shape the Future." could belong to any science department. Test it against "Study the animal life of Bangladesh". |
