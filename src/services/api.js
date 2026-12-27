// The demo never opens a network connection. API mode is an explicit build choice.
export const apiOrigin = (process.env.REACT_APP_API_URL || "").trim().replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function send(url, options = {}) {
  const { body, access, signal } = options;
  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";
  if (access) headers.Authorization = `Bearer ${access}`;

  let response;
  try {
    response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers,
      body: body && JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Не удалось подключиться к серверу. Проверьте соединение.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const first = Object.values(data || {}).flat().find(value => typeof value === "string");
    const message = response.status >= 500 ? "Сервер временно недоступен." : first;
    throw new ApiError(message || "Проверьте введённые данные.", response.status);
  }
  return response.status === 204 ? null : response.json();
}

export function createApi(origin, storage) {
  const key = `gopark.session:${origin}`;
  const saved = storage.getItem(key);
  let session = null;
  try {
    if (saved) session = JSON.parse(saved);
  } catch {
    storage.removeItem(key);
  }
  const listeners = new Set();
  let refreshing;

  function update(next) {
    if (next) storage.setItem(key, JSON.stringify(next));
    else storage.removeItem(key);
    session = next;
    listeners.forEach(listener => listener());
  }

  async function account(action, body) {
    return send(`${origin}/api-auth/${action}/`, { body });
  }

  async function renew(previous) {
    try {
      const next = await account("token/refresh", { refresh: previous.refresh });
      if (session === previous) update({ ...previous, ...next });
    } catch (error) {
      if (session === previous && [400, 401].includes(error.status)) update(null);
      throw error;
    } finally {
      refreshing = null;
    }
  }

  async function request(path, options) {
    const current = session;
    if (!current) throw new ApiError("Войдите в аккаунт.", 401);
    try {
      return await send(origin + path, { ...options, access: current.access });
    } catch (error) {
      if (error.status !== 401 || current !== session) throw error;
      // Concurrent requests must share a single refresh when tokens rotate.
      if (!refreshing) refreshing = renew(current);
      await refreshing;
      if (!session || session.username !== current.username) throw error;
      return send(origin + path, { ...options, access: session.access });
    }
  }

  return {
    account,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getUsername: () => session?.username || "",
    async login({ username, password }) {
      const tokens = await account("login", { username, password });
      update({ ...tokens, username });
    },
    async logout() {
      const refresh = session?.refresh;
      update(null);
      if (refresh) await account("logout", { refresh });
    },
    changePassword: body => request("/api-auth/change-password/", { body }),
    list: signal => request("/api/rides/", { signal }),
    create: body => request("/api/rides/create/", { body }),
  };
}
