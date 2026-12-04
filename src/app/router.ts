import { createSignal, type Accessor } from "solid-js";

export interface RouteState {
	readonly path: string;
	readonly segments: readonly string[];
	readonly query: Readonly<Record<string, string>>;
}

function parseHash(hash: string): RouteState {
	const raw = hash.replace(/^#/, "") || "/";
	const [pathPart = "/", queryPart = ""] = raw.split("?");
	const path = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
	const segments = path.split("/").filter(Boolean).map(decodeURIComponent);
	const query: Record<string, string> = {};
	if (queryPart) {
		for (const pair of queryPart.split("&")) {
			const [key, value = ""] = pair.split("=");
			if (key) query[decodeURIComponent(key)] = decodeURIComponent(value);
		}
	}
	return { path, segments, query };
}

const initial = typeof location === "undefined" ? parseHash("#/") : parseHash(location.hash);
const [route, setRoute] = createSignal<RouteState>(initial);

if (typeof window !== "undefined") {
	window.addEventListener("hashchange", () => setRoute(parseHash(location.hash)));
	if (!location.hash) history.replaceState(null, "", "#/");
}

export const currentRoute: Accessor<RouteState> = route;

export function navigate(path: string, query?: Record<string, string | number | boolean>): void {
	const search = query
		? "?" +
			Object.entries(query)
				.map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
				.join("&")
		: "";
	const target = path.startsWith("/") ? path : `/${path}`;
	if (typeof location !== "undefined") {
		location.hash = target + search;
	}
}

export function linkTo(path: string): string {
	return `#${path.startsWith("/") ? path : `/${path}`}`;
}

export function routeKey(path: RouteState): string {
	return path.segments.join("/");
}

export function isActive(prefix: string): boolean {
	const current = `/${route().segments.join("/")}`;
	return current === prefix || current.startsWith(`${prefix}/`);
}
