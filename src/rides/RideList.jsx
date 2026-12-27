import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { filterRides, seatLabel } from "./model";

const formatTime = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit", minute: "2-digit",
});
const formatDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric",
});

function Ride({ ride }) {
  const start = new Date(ride.start_time);
  return (
    <li className="ride">
      <time dateTime={ride.start_time}>
        <strong>{formatTime.format(start)}</strong>
        {formatDate.format(start)}
      </time>
      <div>
        <h2>{ride.from_location} → {ride.to_location}</h2>
        <p>{ride.owner} · {ride.expected_time_hours} ч в пути</p>
        {ride.additional_comment && <p>{ride.additional_comment}</p>}
      </div>
      <span className="seats">{seatLabel(ride.max_applicants)}</span>
    </li>
  );
}

export default function RideList({ source }) {
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ loading: true });
  const query = params.get("q") || "";

  useEffect(() => {
    const controller = new AbortController();
    setResult({ loading: true });
    source.list(controller.signal).then(items => {
      if (!controller.signal.aborted) {
        const sorted = [...items].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time));
        setResult({ items: sorted });
      }
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ error: error.message });
    });
    return () => controller.abort();
  }, [source, attempt]);

  function reload() {
    setAttempt(current => current + 1);
  }

  const matches = filterRides(result.items || [], query);
  return (
    <section>
      <div className="title-row">
        <h1>Поездки</h1>
        <Link className="button" to="/search">Предложить поездку</Link>
      </div>
      {state?.created && !attempt && <p className="notice" role="status">Поездка создана.</p>}
      <label className="filter">
        Откуда или куда
        <input type="search" placeholder="Улица, район или ориентир" value={query}
          onChange={event => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
      </label>
      <p className="muted">Время по вашему часовому поясу · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
      {result.loading && <p role="status">Загружаем поездки…</p>}
      {result.error && (
        <div role="alert">
          <p>{result.error}</p>
          <button onClick={reload}>Повторить</button>
        </div>
      )}
      {result.items && (
        matches.length ? (
          <ul className="rides">{matches.map(ride => <Ride key={ride.id} ride={ride} />)}</ul>
        ) : (
          <div className="panel" role="status">
            <p>{query ? "Такого маршрута пока нет." : "Здесь пока нет поездок."}</p>
            {query && <button onClick={() => setParams({})}>Сбросить поиск</button>}
          </div>
        )
      )}
      {source.reset && (
        <button className="plain" onClick={() => {
          if (window.confirm("Удалить созданные в этом браузере демопоездки?")) {
            source.reset();
            setParams({});
            reload();
          }
        }}>Восстановить примеры</button>
      )}
    </section>
  );
}
