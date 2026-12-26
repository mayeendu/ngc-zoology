# Website architecture and sitemap

Every page exists in Bangla (`/bn/...`) and English (`/en/...`). Addresses already used in the project stay the same, so nothing that works has to move. **[Verify]** marks anything the department must confirm before it is published.

## 1. Main navigation

| # | Menu item | Bangla | Dropdown |
|---|---|---|---|
| 1 | Home | হোম | None |
| 2 | About Us | পরিচিতি | History, Mission and vision, Message from the head, Facilities |
| 3 | Faculty Members | শিক্ষকবৃন্দ | None |
| 4 | Academic Programs | শিক্ষা কার্যক্রম | Honours, Master's **[Verify]**, Syllabus, Class routine, Academic calendar |
| 5 | Research | গবেষণা | Research areas, Projects, Field research |
| 6 | Publications | প্রকাশনা | None |
| 7 | Students' Corner | শিক্ষার্থী কর্নার | Resources, Achievements, Tours and field trips, Clubs and competitions |
| 8 | News & Events | সংবাদ ও ইভেন্ট | Notices, Exam updates, Events, Gallery |
| 9 | Contact | যোগাযোগ | None |

**Addresses:** Home `/`, About Us `/about`, Faculty Members `/teachers`, Academic Programs `/academics`, Research `/research`, Publications `/publications`, Students' Corner `/students`, News & Events `/notices`, Contact `/contact`. The current menu's Resources item moves into Students' Corner, and staff stay a tab on the Faculty page.

**Always visible:** search, language, theme and sign in. **Footer only:** accessibility, privacy, photo credits.

## 2. Homepage

The 13 sections keep your order. Three small additions:
- **Quick links** under the hero (routine, syllabus, practical guides, calendar). Already built, and useful to students every day.
- **A notice line** below them, because news sits ninth and students would otherwise scroll through eight sections.
- **Student sign-in band** just above the footer. Already built.

To stop 13 sections feeling long, each one shows a small selection and links to its full page, and no two neighbours share a layout.

| # | Section | Background | Layout |
|---|---|---|---|
| 01 | Hero | Forest with collage | Text left, animals right |
| + | Quick links, latest notice | White | Four links, then one line |
| 02 | Introduction | White | 7/5 split |
| 03 | Academics | Ivory | Large list |
| 04 | Faculty | White | Five portraits in a row |
| 05 | Research | Navy | Index with changing photo |
| 06 | Publications | Navy, continued | Citation list |
| 07 | Laboratory | White | Full photo plus specimen strip |
| 08 | Student activities | Ivory | One large story, three small |
| 09 | News and events | White | Two lists |
| 10 | Biodiversity | Habitat scenes | Full-screen transect |
| 11 | Gallery | White | Uneven photo grid |
| 12 | Contact | Ivory | Details, form, map |
| + | Student sign in | Forest | One line and a button |
| 13 | Footer | Forest | Four columns |

### 01. Hero
- **Objective:** show who this is and what is studied here, in one screen.
- **Headline:** Study the animal life of Bangladesh / বাংলাদেশের প্রাণিজগৎ নিয়ে পড়ুন
- **Supporting text:** The Department of Zoology at Narsingdi Government College teaches students to observe, identify and understand animals, in the laboratory and in the field.
- **Visual:** the existing animal collage, which is finished, fast and credited. The video in `shot-list.md` is an option to compare later, not a requirement.
- **Layout:** as built: text on the left, collage on the right from 1240 px.
- **Interaction:** "Explore the department" goes to section 02. "Meet our faculty" goes to Faculty (it replaces "Discover Our Academics"). A pause button is needed only if video is used.
- **Phone:** the existing 5:4 collage below the text, no video, buttons stacked.

**Notice line:** date, title of the newest pinned notice, and "All notices". Hidden if there is none.

### 02. Department introduction
- **Objective:** establish the history and purpose of the department.
- **Headline:** Learning zoology by looking closely
- **Supporting text:** two short paragraphs on history and teaching approach. Founding year and milestones **[Verify]**.
- **Visual:** one portrait-format photo of a student at a microscope.
- **Layout:** text in 7 columns, photo in 5. Mission and vision sit below as two plain paragraphs, not icon cards.
- **Interaction:** link to About Us. The photo has the first image wipe.
- **Phone:** headline, photo, text, mission, vision.

### 03. Academic excellence
- **Objective:** help applicants and students reach the right program page.
- **Headline:** What you can study
- **Supporting text:** Programs follow the National University syllabus. **[Verify current sessions]**
- **Visual:** type only, a rest between two photo sections.
- **Layout:** full-width rows: Honours, Master's, Syllabus and resources, Teaching facilities. Each has a line of detail.
- **Interaction:** whole row is a link. Syllabus rows show PDF size.
- **Phone:** the same rows, stacked.

### 04. Faculty members
- **Objective:** put real people at the center.
- **Headline:** The people who will teach you
- **Supporting text:** Find each teacher's subject, research interests and contact hours.
- **Visual:** matching 4:5 portraits in the same light and background.
- **Layout:** five equal portraits in one row. The college site lists exactly five zoology teachers, so show all of them, in order of official seniority. The homepage code currently shows only the first four featured teachers.
- **Interaction:** the whole item opens the profile. Name, designation and specialization are always visible, not revealed on hover.
- **Phone:** a list with a small portrait on the left. No carousel.

Names on the [college page](https://narsingdigovcollege.edu.bd/department_info/zoology), all **[Verify spelling, title and current posting]**:

| Name | Designation listed |
|---|---|
| Rowshan Ara Mahmud | Professor |
| Shahela Bilkis Luna | Associate Professor |
| Mayeen Uddin | Assistant Professor |
| Md Nasif Sadat | Lecturer |
| Shifat Ara | Lecturer |

### 05. Research and scientific exploration
- **Objective:** show the fields of zoology studied here without claiming active labs that may not exist.
- **Headline:** Eight ways to study an animal
- **Supporting text:** From the genes in a cell to the wildlife of a whole landscape.
- **Visual:** one photo per field, each with a field label.
- **Layout:** large list of names on the left, one photo on the right.
- **Opening:** the existing size strip (Paramecium to Ganges river dolphin) introduces this section, since it shows the full range of zoology.
- **Interaction:** hover, focus or tap changes the photo and shows a sentence. The link opens the field's page.
- **Phone:** an accordion, first item open.

| Field | One-line description | Status |
|---|---|---|
| Wildlife Ecology | How wild animals live, feed and share space | NU Master's paper |
| Biodiversity and Conservation | What lives here and how to protect it | NU Master's topic |
| Animal Taxonomy and Systematics | How animals are named and grouped | Closest paper: Animal Diversity |
| Entomology | Insects as pollinators, pests and disease carriers | NU year four |
| Fisheries and Aquatic Biology | Fish, rivers, ponds and food | NU year four |
| Parasitology | Animals that live on or in others | NU year four |
| Ecology and Environmental Biology | How living things depend on their surroundings | **[Verify]** |
| Molecular Biology and Genetics | How traits are carried and expressed | NU Master's-level paper on genetic engineering **[Verify]** |

National University (NU) sources: [year four](https://saadatcollege.gov.bd/public/academic/1695615341.pdf), [year one](https://rajbarigovtcollege.edu.bd/syllabus/syllabus.1722400839.docx), [Master's wildlife branch](https://saadatcollege.gov.bd/public/academic/1695615449.pdf) and [preliminary Master's](https://saadatcollege.gov.bd/public/academic/1695615421.pdf). These are older versions; a [newer first-year syllabus](https://bgc.edu.bd/wp-content/uploads/2026/01/Zoology_First_Year_Pub_Date_12112025.pdf) starts from session 2024-2025. Call a field a **research area** only when a teacher confirms work in it. Otherwise label it **field of study**.

### 06. Research publications
- **Objective:** give verifiable evidence of scholarship.
- **Headline:** Published work
- **Supporting text:** Articles, projects and conference presentations by members of the department.
- **Visual:** citations, with a figure only when reuse is permitted.
- **Layout:** continues on navy. Year in the margin, then title, authors, journal and DOI. Four newest items.
- **Interaction:** filter by articles, projects or presentations. The title opens the DOI.
- **Phone:** year above each item.
- **If there are no verified items, hide the section.**

### 07. Laboratory and learning facilities
- **Objective:** show how practical learning happens.
- **Headline:** From the microscope to the riverbank
- **Supporting text:** Students prepare slides, study specimens and record what they see in the field.
- **Visual:** one wide, real lab photo, then square specimen photos.
- **Layout:** full-width photo with a caption, then four specimens and three short text entries (laboratory, collection, field work).
- **Interaction:** a specimen opens larger with its full label. Second image wipe.
- **Phone:** specimens in a two-by-two grid.

### 08. Student activities
- **Objective:** show what student life adds to the degree.
- **Headline:** What our students do beyond the classroom
- **Supporting text:** Tours, field trips, competitions, seminars and projects led by students.
- **Visual:** candid photos, with consent.
- **Layout:** one large story in 8 columns, three text-led stories in 4.
- **Interaction:** each opens its story. No carousel.
- **Phone:** large story first, then the list.

### 09. Department news and events
- **Objective:** let students find what is new at a glance.
- **Headline:** Notices and events
- **Supporting text:** none. The content should start at once.
- **Visual:** dates set large. No photos beside notices.
- **Layout:** notices in 7 columns (academic, exam, general), upcoming events in 5.
- **Interaction:** filter by type. New notices say "New" for seven days. Changed notices show the change date.
- **Phone:** notices first, then events. Filters wrap onto new lines.

### 10. Biodiversity and conservation showcase
- **Objective:** connect the department to Bangladesh's animals. This is the page's one big moment.
- **Headline:** Walk across Bangladesh
- **Supporting text:** Start on campus and travel to the mangroves. Meet the animals that live in each place, and see how threatened they are.
- **Visual:** one full-screen scene per habitat, with field labels.
- **Layout:** a journey through five habitats:

| Stop | Habitat | Animals | National status, 2015 |
|---|---|---|---|
| 1 | On campus | Butterflies, dragonflies, other invertebrates | Identify from the department's own photos |
| 2 | Rivers | Gangetic dolphin, *Platanista gangetica* | Vulnerable |
| 3 | Wetlands | Fishing cat, *Prionailurus viverrinus* | Endangered |
| 4 | Hill forests | Asian elephant, *Elephas maximus* | Critically Endangered |
|   |   | Western hoolock gibbon, *Hoolock hoolock* | Critically Endangered |
|   |   | Asiatic black bear, *Ursus thibetanus* | Critically Endangered |
| 5 | Mangroves | Bengal tiger, *Panthera tigris* | Critically Endangered |

- **Interaction:** the scene fades as each text panel arrives. Five buttons jump between habitats. Scrolling stays normal.
- **Phone:** five stacked scenes with text below, no fixed background.

**Sources:** [IUCN Bangladesh Red List, Volume 2: Mammals](https://portals.iucn.org/library/sites/library/files/documents/RL-549.3-003-v.2.pdf) and this [summary of the lists](https://www.thefinancialexpress.com.bd/views/protecting-biodiversity-for-the-future-1591287521).
- Always write "National status, 2015". Global status can differ, so never mix the two.
- **The bear needs care:** the [online database](https://nationalredlist.org/node/51259?page=8) shows Least Concern, but the published volume lists it as Critically Endangered. We follow the book. A teacher should confirm.
- Do not imply that the department studies these animals or that they occur in Narsingdi, unless a teacher confirms it.

### 11. Photo gallery
- **Objective:** show genuine campus life.
- **Headline:** A year in the department
- **Supporting text:** Campus, laboratory, field and events, photographed by our students and teachers.
- **Visual:** seven documentary photos in mixed ratios.
- **Layout:** uneven grid, one dominant photo.
- **Interaction:** opens a viewer with caption, date and credit. Works with keyboard and swipe.
- **Phone:** two columns, five photos.

### 12. Contact and location
- **Objective:** make it easy to reach the right person.
- **Headline:** Visit or write to us
- **Supporting text:** who answers, and office hours **[Verify]**.
- **Visual:** photo of the building entrance, so visitors recognise it.
- **Layout:** details in 4 columns, form in 5, entrance photo in 3. Map below.
- **Interaction:** the map loads only after "Show map", to save data. Form: name, email or phone, topic, message. Errors appear beside the field in plain words.
- **Phone:** details, tap-to-call, map link, form.

Address on the [college site](https://narsingdigovcollege.edu.bd/): 205/3 West Brahmondi, Narsingdi 1602. **[Verify]**: another [listing](https://honoursadmission.com/details-university-college-public/5401/Narsingdi/Narsingdi-Govt--College) gives postcode 1600. The published phone and email belong to the college, so the department needs its own.

### 13. Footer
- **Objective:** confirm identity and give a last route to key pages.
- **Headline:** none. Department and college names in both languages.
- **Supporting text:** address, phone, email.
- **Visual:** forest background, emblem **[permission needed]**.
- **Layout:** four columns: identity, department links, academic links, contact and social.
- **Interaction:** links to the college, National University and the department's [Facebook page](https://www.facebook.com/ZoologyNgc/) **[Verify it is official]**.
- **Phone:** one column, all links open, nothing hidden.
- **Copyright:** © [year] Department of Zoology, Narsingdi Government College. Photo credits on a linked page.

## 3. Internal pages

| Page | Address | Content, in order |
|---|---|---|
| About Us | `/about` | Overview, history timeline, mission and vision, head's message, facilities |
| Faculty list | `/teachers`, `/staff` | All teachers, filter by field, support staff |
| Faculty profile | `/teachers/[slug]` | Portrait, designation, contact hours, biography, specialization, courses, education, publications |
| Programs | `/academics` | Comparison of programs, entry route, structure |
| Course | `/academics/courses/[code]` | Overview, credits, practicals, teacher, syllabus |
| Routine, calendar | `/academics/routine`, `/academics/calendar` | Today first, full week, print version, exam dates |
| Research | `/research` | Fields, projects, field research |
| Research field | `/research/[field]` | Explanation, related courses, teachers, papers, species |
| Publications | `/publications` | Search, filter by year, type, author and field |
| Students' Corner | `/students` | Find what you need, resources, achievements, activities |
| Resources | `/resources` | Filters, file size, language, download |
| Achievements | `/bright-students` | Stories published with signed permission |
| Notices | `/notices` | Filters including exams, archive |
| Events | `/events` | Upcoming and past |
| Notice | `/notices/[slug]` | Date, issuer, text, attachment, correction history |
| Event | `/events/[slug]` | Date, place, speaker, summary, photos afterwards |
| Species | `/fauna/[species]` | Names, classification, habitat, status with source, photos |
| Gallery | `/gallery` | Filter by the five themes |
| Contact | `/contact` | Details, map, form |
| Support | `/search`, `/accessibility`, `/privacy`, `/photo-credits`, 404 | |

Portal and admin pages stay as planned in [`../phase-0/page-inventory.md`](../phase-0/page-inventory.md). They are outside this redesign, apart from the new colors and fonts.

**A subject-specific idea for Students' Corner:** present "Find what you need" as an identification key, the tool zoologists use to name an animal.

```
1  I am a current student ............ go to 2
   I want to apply ................... Programs
2  I need a date or notice ........... go to 3
   I need study material ............. Resources
3  It is about an exam ............... Exam updates
   It is about classes ............... Routine
```

Each choice is a normal link. Ordinary menus and search always remain available.

## 4. Content types

| Type | Required fields |
|---|---|
| Teacher | Name in both languages, designation, portrait, field, consent, last checked |
| Notice | Title, date, issuer, type, language, text, file |
| Event | Title, start, place, type, summary |
| Publication | Title, authors, year, journal or event, DOI or link, field |
| Species | Bangla, English and scientific names, habitat, national status, source and year |
| Photo | File, alt text, caption, photographer, date, permission |
| Student story | Text, year, signed permission, photo |
