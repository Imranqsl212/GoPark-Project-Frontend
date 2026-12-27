import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

const pages = {
  login: { title: "Вход", button: "Войти", fields: ["username", "password"] },
  register: { title: "Регистрация", button: "Создать аккаунт", fields: ["username", "email", "password", "confirm"] },
  forgot: { title: "Сброс пароля", button: "Отправить код", fields: ["email"] },
  otp: { title: "Код из письма", button: "Проверить код", fields: ["otp"] },
  reset: { title: "Новый пароль", button: "Сохранить пароль", fields: ["new_password", "confirm"] },
  change: { title: "Смена пароля", button: "Изменить пароль", fields: ["old_password", "new_password", "confirm"] },
};

const fields = {
  username: { label: "Имя пользователя", autoComplete: "username" },
  email: { label: "Электронная почта", type: "email", autoComplete: "email" },
  password: { label: "Пароль", type: "password", autoComplete: "current-password" },
  old_password: { label: "Текущий пароль", type: "password", autoComplete: "current-password" },
  new_password: { label: "Новый пароль", type: "password", autoComplete: "new-password" },
  confirm: { label: "Повторите пароль", type: "password", autoComplete: "new-password" },
  otp: { label: "Код подтверждения", inputMode: "numeric", autoComplete: "one-time-code" },
};

export default function Account({ api, mode, recovery, setRecovery, destination = "/poputka" }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const page = pages[mode];

  if (!api) return <Navigate to="/about-us" replace />;
  if ((mode === "otp" && !recovery.email) || (mode === "reset" && !recovery.otp)) {
    return <Navigate to="/forgot" replace />;
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const { confirm, ...values } = Object.fromEntries(new FormData(event.currentTarget));
    if (confirm && confirm !== (values.new_password || values.password)) {
      setError("Пароли не совпадают.");
      return;
    }
    setError("");
    setPending(true);
    try {
      switch (mode) {
        case "register":
          await api.account("register", values);
          navigate("/log", { replace: true, state: { notice: "Аккаунт создан. Теперь войдите." } });
          return;
        case "login":
          await api.login(values);
          navigate(destination, { replace: true });
          return;
        case "forgot":
          await api.account("send_email", values);
          setRecovery(values);
          navigate("/otp");
          return;
        case "otp":
          await api.account("check_otp", { ...recovery, ...values });
          setRecovery({ ...recovery, ...values });
          navigate("/reset-password");
          return;
        case "reset":
          await api.account("reset_password", { ...recovery, ...values });
          setRecovery({});
          break;
        case "change":
          await api.changePassword(values);
          await api.logout().catch(() => {});
          break;
        default:
          throw new Error("Неизвестная операция.");
      }
      navigate("/log", { replace: true, state: { notice: "Пароль изменён. Войдите снова." } });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="narrow">
      <h1>{page.title}</h1>
      <form className="panel" onSubmit={submit} aria-busy={pending}>
        {page.fields.map(name => {
          const { label, ...attributes } = fields[name];
          const isNewPassword = name === "new_password" || (name === "password" && mode === "register");
          return (
            <label key={name}>{label}
              <input required name={name} {...attributes}
                {...(isNewPassword ? { minLength: 8, autoComplete: "new-password" } : {})} />
            </label>
          );
        })}
        {page.fields.includes("confirm") && <p>Не менее 8 символов. Используйте буквы и цифры.</p>}
        {error && <p role="alert">{error}</p>}
        <button disabled={pending}>{pending ? "Отправляем…" : page.button}</button>
        <div className="actions">
          {mode === "login" ?
            <><Link to="/reg">Регистрация</Link><Link to="/forgot">Забыли пароль?</Link></> :
            <Link to="/log">Ко входу</Link>}
          {mode === "otp" && <Link to="/forgot">Отправить код ещё раз</Link>}
        </div>
      </form>
    </section>
  );
}
