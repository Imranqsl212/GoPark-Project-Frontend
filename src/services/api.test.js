import { createApi } from "./api";

const initialFetch = global.fetch;
const origin = "http://localhost:8000";
const response = (data, status = 200) => ({
  status, ok: status < 400, json: async () => data,
});

afterEach(() => {
  global.fetch = initialFetch;
  sessionStorage.clear();
});

test("requests use the Django contract and logout clears the session", async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce(response({ access: "example", refresh: "fixture" }))
    .mockResolvedValueOnce(response({ id: 42 }, 201))
    .mockResolvedValueOnce(response([]))
    .mockResolvedValueOnce(response({}));
  const api = createApi(origin, sessionStorage);
  await api.login({ username: "test", password: "example" });
  const payload = { from_location: "Север", to_location: "Юг" };
  await api.create(payload);
  await api.list();
  await api.logout();
  expect(global.fetch.mock.calls.map(([url, options]) => [options.method, url])).toEqual([
    ["POST", origin + "/api-auth/login/"],
    ["POST", origin + "/api/rides/create/"],
    ["GET", origin + "/api/rides/"],
    ["POST", origin + "/api-auth/logout/"],
  ]);
  const sent = global.fetch.mock.calls[1][1];
  expect(sent.headers.Authorization).toBe("Bearer example");
  expect(JSON.parse(sent.body)).toEqual(payload);
  expect(createApi(origin, sessionStorage).getUsername()).toBe("");
});

test("a rejected write is never silently copied into demo storage", async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce(response({ access: "example", refresh: "fixture" }))
    .mockResolvedValueOnce(response({ from_location: ["Введите адрес"] }, 400));
  const api = createApi(origin, sessionStorage);
  await api.login({ username: "test", password: "example" });
  await expect(api.create({})).rejects.toThrow("Введите адрес");
  expect(global.fetch).toHaveBeenCalledTimes(2);
  expect(localStorage.length).toBe(0);
});
