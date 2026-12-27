# GoPark · Shared rides in Bishkek

A React client for offering and finding shared rides. Drivers enter a route, a local departure time and a seat count. Passengers can search either end of the route in Cyrillic and share a filtered URL.

**[Try the browser demo](https://imranqsl212.github.io/GoPark-Project-Frontend/) · [Django REST API](https://github.com/Imranqsl212/GoPark-Project-Backend) · [Form and list tests](src/rides/Rides.test.jsx)**

[![GoPark home page in Russian with links to find or offer a ride](docs/demo.jpg)](https://imranqsl212.github.io/GoPark-Project-Frontend/)

## Try a route in one minute

1. Choose **Предложить поездку**. Enter `Бишкек` and `Каракол`, a future departure, six hours and three seats.
2. Choose **Создать поездку**. In the list, search for `кара`. Reload the page to check persistence.
3. Choose **Восстановить примеры** below the list to clear locally created rides.

The demo runs in Russian. It generates three examples for tomorrow and saves new entries in this browser only. It does not contact a backend or require sign-in. The parking images and occupancy values are examples. Booking, payments and live parking feeds are outside this prototype.

## Run locally

Use Node.js 22 or newer with npm. The lockfile pins the React 18 and Create React App 5 toolchain.

```sh
git clone https://github.com/Imranqsl212/GoPark-Project-Frontend.git
cd GoPark-Project-Frontend
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). To connect the client to Django, follow the [backend setup](https://github.com/Imranqsl212/GoPark-Project-Backend#run-locally). Set this line in a local `.env.local` file and restart the client.

```dotenv
REACT_APP_API_URL=http://127.0.0.1:8000
```

Select **Войти → Регистрация** to create a local account. Sign in and repeat the route exercise. The API stores rides across accounts. Account tokens live in session storage for the tab. The development server prints password recovery emails in its terminal. Only the API origin goes in the frontend environment because React includes it in the built JavaScript.

## Implementation

| Area | Behaviour |
| --- | --- |
| [Ride model](src/rides/model.js) | Validates locations and positive integers, converts local date and time to an ISO timestamp in UTC and formats seat counts. |
| [Trip form](src/rides/RideForm.jsx) | Preserves fields on failure and navigates only after a successful save. |
| [Route list](src/rides/RideList.jsx) | Reloads after creation, aborts abandoned reads and keeps the local search in the URL. |
| [API adapter](src/services/api.js) | Sends authenticated requests to `POST /api/rides/create/` and `GET /api/rides/`. Shares one token refresh across concurrent requests. |
| [Demo adapter](src/rides/demo.js) | Implements the same list and create methods with local storage. An API failure never switches modes. |

## Verify and publish

```sh
npm test
npm run build
```

The tests exercise field mapping, invalid input, Cyrillic search, recovery after failed requests, persistence and the HTTP contract. A root deployment uses browser history. The included Vercel rewrite supports direct links. For a demo under a GitHub Pages project path, build with hash routing and publish only the contents of `build/`.

```sh
REACT_APP_API_URL= PUBLIC_URL=/GoPark-Project-Frontend GENERATE_SOURCEMAP=false npm run build
```

[MIT license](LICENSE)
