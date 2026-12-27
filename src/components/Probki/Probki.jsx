import { useState } from "react";
import asia from "../../assets/images/probka1.png";
import polytech from "../../assets/images/probka2.png";
import market from "../../assets/images/probka3.png";

const parking = [
  { name: "Азия Молл", info: "Платно · Нет мест", image: asia },
  { name: "Политех", info: "Бесплатно · Нет мест", image: polytech },
  { name: "Рынок Орто-Сай", info: "250 сом · 90 мест", image: market },
];

export default function Parking() {
  const [selected, setSelected] = useState(parking[0]);
  return (
    <section>
      <h1>Парковки</h1>
      <p>Демонстрационные снимки. Данные о свободных местах приведены для примера.</p>
      <div className="parking">
        <div>
          {parking.map(place =>
            <button key={place.name} aria-pressed={selected === place} onClick={() => setSelected(place)}>
              <strong>{place.name}</strong>{place.info}
            </button>)}
        </div>
        <img src={selected.image} alt={`Парковка · ${selected.name}`} />
      </div>
    </section>
  );
}
