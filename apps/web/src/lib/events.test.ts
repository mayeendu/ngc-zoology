import { createFormatter } from "next-intl";
import { expect, it } from "vitest";
import { eventDays, eventTimes, groupByMonth } from "./events";

const format = createFormatter({ locale: "en", timeZone: "Asia/Dhaka" });
const event = { startsOn: "2027-01-10", startTime: "10:00", endsOn: "2027-01-10", endTime: null };

it("shows one day or a range of days", () => {
  expect(eventDays(format, event)).toBe("Sunday, January 10, 2027");
  const visit = { ...event, endsOn: "2027-01-12" };
  expect(eventDays(format, visit).replace(/\s/g, " ")).toBe("January 10 – 12, 2027");
});

it("shows times only when they are set", () => {
  const plain = (e: typeof event | (Omit<typeof event, "endTime"> & { endTime: string })) =>
    eventTimes(format, e)?.replace(/\s/g, " ");
  expect(plain(event)).toBe("10:00 AM");
  expect(plain({ ...event, endTime: "14:30" })).toBe("10:00 AM – 2:30 PM");
  expect(eventTimes(format, { ...event, startTime: null })).toBeNull();
});

it("groups events by month without changing their order", () => {
  const days = ["2027-01-10", "2027-01-20", "2027-02-01"].map((startsOn) => ({ startsOn }));
  expect(groupByMonth(days).map((g) => [g.month, g.events.length])).toEqual([
    ["2027-01", 2],
    ["2027-02", 1],
  ]);
});
