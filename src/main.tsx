import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

const root = createRoot(document.getElementById("root")!);
async function openDesk() {
  const classic =
    new URLSearchParams(location.search).get("mode") === "classic";
  if (classic) await import("./index.css");
  else await import("./studio.css");
  const { default: App } = classic
    ? await import("./App")
    : await import("./Studio");
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
openDesk().catch(() => {
  root.render(
    <main>
      Unable to open the workspace. <a href="./">Return to Version 2</a>
    </main>,
  );
});
