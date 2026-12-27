import { filterRides, localDateTime, seatLabel, toRide } from "./model";
import { createDemo } from "./demo";

const values = {
  from_location: " Ала-Тоо ",
  to_location: "Аэропорт Манас",
  start_time: "2030-11-01T11:15",
  expected_time_hours: "2",
  max_applicants: "3",
  additional_comment: " Возле фонтана ",
};

test("a local form maps to one API payload without a price", () => {
  const ride = toRide(values, 0);
  expect(ride).toEqual({
    from_location: "Ала-Тоо",
    to_location: "Аэропорт Манас",
    start_time: new Date(values.start_time).toISOString(),
    expected_time_hours: 2,
    max_applicants: 3,
    additional_comment: "Возле фонтана",
  });
  expect(localDateTime(new Date(ride.start_time))).toBe(values.start_time);
});

test.each([
  { to_location: "ала-тоо" },
  { from_location: " " },
  { start_time: "invalid" },
  { expected_time_hours: "1.5" },
  { max_applicants: "0" },
])("invalid input %p is rejected before publishing", patch => {
  expect(() => toRide({ ...values, ...patch }, 0)).toThrow();
});

test("a ride cannot leave in the past", () => {
  expect(() => toRide(values, Date.parse("2040-01-01"))).toThrow(/будущем/);
});

test("Cyrillic searches match both endpoints, ignoring whitespace and case", () => {
  const rides = [toRide(values, 0)];
  expect(filterRides(rides, "  мАНАс  ")).toEqual(rides);
  expect(filterRides(rides, "АЛА")).toEqual(rides);
  expect(filterRides(rides, "Политех")).toEqual([]);
});

test("Russian seat labels include the exception for 11", () => {
  expect([1, 3, 11, 21].map(seatLabel)).toEqual(["1 место", "3 места", "11 мест", "21 место"]);
});

test("demo records survive a new client and reset only removes its own key", async () => {
  localStorage.setItem("other", "keep");
  const source = createDemo(localStorage);
  const count = (await source.list()).length;
  const ride = await source.create(toRide(values, 0));
  const reloaded = createDemo(localStorage);
  expect(await reloaded.list()).toContainEqual(ride);
  reloaded.reset();
  expect(await reloaded.list()).toHaveLength(count);
  expect(localStorage.getItem("other")).toBe("keep");
});
