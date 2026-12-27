import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { localDateTime, toRide } from "./model";

export default function RideForm({ source }) {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    try {
      await source.create(toRide(Object.fromEntries(data)));
      navigate("/poputka", { replace: true, state: { created: true } });
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return (
    <section className="narrow">
      <Link to="/poputka">← Все поездки</Link>
      <h1>Предложить поездку</h1>
      <form className="panel" onSubmit={submit} aria-busy={pending}>
        <label>Откуда
          <input name="from_location" required maxLength={100} placeholder="Ала-Тоо" />
        </label>
        <label>Куда
          <input name="to_location" required maxLength={100} placeholder="Аэропорт Манас" />
        </label>
        <label>Отправление · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          <input name="start_time" type="datetime-local" min={localDateTime(new Date())} required />
        </label>
        <div className="fields">
          <label>Часов в пути
            <input type="number" name="expected_time_hours" required min="1" defaultValue="1" />
          </label>
          <label>Мест для попутчиков
            <input type="number" name="max_applicants" required min="1" defaultValue="1" />
          </label>
        </div>
        <label>Комментарий
          <textarea rows={3} name="additional_comment" placeholder="Где встретиться, сколько багажа поместится…" />
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={pending}>{pending ? "Сохраняем…" : "Создать поездку"}</button>
      </form>
    </section>
  );
}
