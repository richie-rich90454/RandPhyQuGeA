import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/noto-sans-mono/400.css";
import "@fontsource/noto-sans-mono/500.css";
import "@fontsource/noto-serif/400.css";
import "@fontsource/noto-serif/600.css";
import "@fontsource/noto-serif/700.css";
import {ErrorBoundary} from "./components/ErrorBoundary";
import {ToastProvider} from "./components/ui";
import {ServiceProvider} from "./components/providers/ServiceProvider";
import App from "./App";
import "./styles/globals.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
	<React.StrictMode>
		<ErrorBoundary>
			<ToastProvider>
				<ServiceProvider>
					<App />
				</ServiceProvider>
			</ToastProvider>
		</ErrorBoundary>
	</React.StrictMode>,
);
