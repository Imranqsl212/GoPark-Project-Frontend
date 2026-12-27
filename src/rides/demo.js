const key = "gopark.demo.rides.v1";

function examples() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return [
    ["Ала-Тоо", "Аэропорт Манас", "Айжан", 8, 2, "Встречаемся у фонтана."],
    ["Политех", "Азия Молл", "Данияр", 13, 3, "Есть место для багажа."],
    ["Орто-Сай", "Бишкек Парк", "Мээрим", 17, 1, "Старт у главного входа."],
  ].map(([from, to, owner, hour, seats, comment]) => ({
    id: owner,
    owner,
    from_location: from,
    to_location: to,
    start_time: new Date(tomorrow.setHours(hour, 0, 0, 0)).toISOString(),
    expected_time_hours: 1,
    max_applicants: seats,
    additional_comment: comment,
  }));
}

export function createDemo(storage) {
  function savedRides() {
    const saved = JSON.parse(storage.getItem(key) || "[]");
    if (!Array.isArray(saved)) throw new Error("Сбросьте примеры, чтобы восстановить список.");
    return saved;
  }
  return {
    async list() {
      return [...savedRides(), ...examples()];
    },
    async create(ride) {
      const saved = savedRides();
      const next = { ...ride, id: saved.length + 1, owner: "Вы" };
      storage.setItem(key, JSON.stringify([next, ...saved]));
      return next;
    },
    reset: () => storage.removeItem(key),
  };
}
