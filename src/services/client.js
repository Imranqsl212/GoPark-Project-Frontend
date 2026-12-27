import { apiOrigin, createApi } from "./api";
import { createDemo } from "../rides/demo";

// Both adapters expose list(signal) and create(ride). Never silently switch to
// demo after an API error: the user needs to know whether their POST succeeded.
export const api = apiOrigin ? createApi(apiOrigin, window.sessionStorage) : null;
export const rides = api || createDemo(window.localStorage);
