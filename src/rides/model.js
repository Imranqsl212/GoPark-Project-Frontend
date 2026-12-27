export function toRide(values, now = Date.now()) {
  const from = values.from_location.trim();
  const to = values.to_location.trim();
  const start = new Date(values.start_time);
  const duration = Number(values.expected_time_hours);
  const seats = Number(values.max_applicants);

  if (!from || !to) throw new Error("Укажите оба адреса.");
  if (from.toLowerCase() === to.toLowerCase()) {
    throw new Error("Выберите разные адреса отправления и прибытия.");
  }
  if (!Number.isFinite(start.getTime()) || start.getTime() <= now) {
    throw new Error("Выберите время отправления в будущем.");
  }
  if (![duration, seats].every(value => Number.isInteger(value) && value > 0)) {
    throw new Error("Укажите длительность и число мест целыми положительными числами.");
  }

  return {
    from_location: from,
    to_location: to,
    start_time: start.toISOString(),
    expected_time_hours: duration,
    max_applicants: seats,
    additional_comment: values.additional_comment.trim(),
  };
}

export function filterRides(rides, query) {
  const needle = query.trim().toLowerCase();
  return rides.filter(ride =>
    [ride.from_location, ride.to_location].some(place => place.toLowerCase().includes(needle))
  );
}

export function seatLabel(count) {
  const word = new Intl.PluralRules("ru").select(count);
  return count + " " + ({ one: "место", few: "места" }[word] || "мест");
}

export function localDateTime(date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
