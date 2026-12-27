import { Link } from "react-router-dom";
import photo from "../../assets/images/homeImg.png";

export default function Home() {
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">Бишкек · Совместные поездки</p>
        <h1>Нам по пути</h1>
        <p>Посмотрите, кто едет в вашу сторону, или предложите свой маршрут попутчикам.</p>
        <div className="actions">
          <Link className="button" to="/poputka">Найти поездку</Link>
          <Link className="button secondary" to="/search">Предложить поездку</Link>
        </div>
      </div>
      <img src={photo} alt="" width="1200" height="675" />
    </section>
  );
}
