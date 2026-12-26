/**
 * Pages that the menu already shows but that are not built yet, with the text key of their title.
 * Delete a line here when its page gets its own folder in src/app/[locale].
 */
export const upcomingPages = {
  about: "Nav.about",
  academics: "Nav.academics",
  "academics/routine": "Home.quick.routine.title",
  "academics/calendar": "Home.quick.calendar.title",
  research: "Nav.research",
  publications: "Nav.publications",
  students: "Nav.students",
  resources: "Nav.resources",
} as const;

export type UpcomingPath = keyof typeof upcomingPages;

export function upcomingTitle(path: string) {
  return Object.hasOwn(upcomingPages, path) ? upcomingPages[path as UpcomingPath] : null;
}
