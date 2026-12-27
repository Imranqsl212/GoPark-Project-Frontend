import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App";
import "./styles/main.css";

// A Pages project is served from a subdirectory without history rewrites.
const Router = process.env.PUBLIC_URL && process.env.PUBLIC_URL !== "/" ? HashRouter : BrowserRouter;

createRoot(document.getElementById("root")).render(
  <Router>
    <App />
  </Router>
);
