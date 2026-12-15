import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { installTheme } from "../design/themes";
import { installVisitCounter } from "../visitCounter";
import { MoodPage } from "./MoodPage";
import "../index.css";

installTheme();
if (import.meta.env.PROD && import.meta.env.MODE === "demo") installVisitCounter();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MoodPage />
  </StrictMode>,
);
