import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "App";
import { MaterialUIControllerProvider } from "context";

const container = document.getElementById("app");
const root = createRoot(container);

root.render(
  React.createElement(
    HashRouter,
    null,
    React.createElement(
      MaterialUIControllerProvider,
      null,
      React.createElement(App)
    )
  )
);
