import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { api, rides } from "./services/client";
import Account from "./account/Account";
import Home from "./pages/HomePage/Home";
import Parking from "./components/Probki/Probki";
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
import RideForm from "./rides/RideForm";
import RideList from "./rides/RideList";
import logo from "./assets/images/logo2.svg";

const accountRoutes = {
  "/log": "login",
  "/reg": "register",
  "/forgot": "forgot",
  "/otp": "otp",
  "/reset-password": "reset",
  "/change": "change",
};
const noSession = () => () => {};
const guest = () => "";

export default function App() {
  const username = useSyncExternalStore(api?.subscribe || noSession, api?.getUsername || guest);
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    document.getElementById("content")?.focus();
    setNotice("");
  }, [pathname]);

  async function logout() {
    navigate("/");
    try {
      await api.logout();
    } catch {
      setNotice("Вы вышли на этом устройстве. Сервер не подтвердил выход.");
    }
  }

  function account(mode, destination) {
    return <Account key={mode} api={api} mode={mode} recovery={recovery}
      setRecovery={setRecovery} destination={destination} />;
  }

  function protectedView(view) {
    return api && !username ? account("login", pathname) : view;
  }

  return (
    <>
      <button className="skip" onClick={() => document.getElementById("content")?.focus()}>К содержанию</button>
      <header>
        <Link to="/"><img src={logo} width="135" height="42" alt="GoPark" /></Link>
        <nav aria-label="Основное меню">
          <NavLink to="/poputka">Поездки</NavLink>
          <NavLink to="/probki">Парковки</NavLink>
          <NavLink to="/about-us">О проекте</NavLink>
        </nav>
        {!api ? <Link to="/about-us" className="demo">Деморежим</Link> :
          username ? <div className="actions">
            <Link to="/change" aria-label={`Сменить пароль · ${username}`}>{username}</Link>
            <button className="plain" onClick={logout}>Выйти</button>
          </div> : <Link to="/log">Войти</Link>}
      </header>
      <main tabIndex={-1} id="content">
        {(state?.notice || notice) && <p role="status" className="notice">{state?.notice || notice}</p>}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/poputka" element={protectedView(<RideList source={rides} />)} />
          <Route path="/search" element={protectedView(<RideForm source={rides} />)} />
          <Route path="/probki" element={<Parking />} />
          <Route path="/about-us" element={<AboutUsPage demo={!api} />} />
          {Object.entries(accountRoutes).map(([path, mode]) => (
            <Route key={path} path={path} element={mode === "change"
              ? protectedView(account(mode)) : account(mode)} />
          ))}
          <Route path="*" element={<section><h1>Страница не найдена</h1><Link to="/">На главную</Link></section>} />
        </Routes>
      </main>
      <footer id="contacts">
        <span>{api ? "GoPark · Бишкек" : "Примеры поездок и ваши записи хранятся в этом браузере."}</span>
        <Link to="/about-us">О проекте</Link>
      </footer>
    </>
  );
}
