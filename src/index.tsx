import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/noto-sans/400-italic.css";
import "katex/dist/katex.min.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/components.css";
import { render } from "@solidjs/web";
import { App } from "./app/App";
import { initializeAppearance } from "./app/theme";

const root = document.getElementById("root");
if (!root) throw new Error("Application root element is missing.");

initializeAppearance();

render(() => <App />, root);
