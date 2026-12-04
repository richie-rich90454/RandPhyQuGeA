import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { linkTo } from "../app/router";

export interface BreadcrumbItem {
	readonly label: string;
	readonly href?: string;
}

export function Breadcrumbs(props: { items: readonly BreadcrumbItem[] }): JSX.Element {
	return (
		<nav class="breadcrumbs" aria-label="Breadcrumb">
			{props.items.map((item, index) => (
				<>
					<Show when={index > 0}>
						<span class="breadcrumb-separator" aria-hidden="true">
							/
						</span>
					</Show>
					<Show when={item.href} fallback={<span aria-current="page">{item.label}</span>}>
						<a href={linkTo(item.href!)}>{item.label}</a>
					</Show>
				</>
			))}
		</nav>
	);
}

export interface PageHeaderProps {
	readonly eyebrow?: string;
	readonly title: string;
	readonly lede?: string;
	readonly breadcrumbs?: readonly BreadcrumbItem[];
	readonly actions?: JSX.Element;
}

export function PageHeader(props: PageHeaderProps): JSX.Element {
	return (
		<header class="page-header">
			<Show when={props.breadcrumbs}>
				<Breadcrumbs items={props.breadcrumbs!} />
			</Show>
			<div class="page-header-row">
				<div style={{ display: "flex", "flex-direction": "column", gap: "8px", "min-width": "0" }}>
					<Show when={props.eyebrow}>
						<div class="eyebrow">{props.eyebrow}</div>
					</Show>
					<h1 class="page-title">{props.title}</h1>
				</div>
				<Show when={props.actions}>
					<div class="no-print" style={{ display: "flex", gap: "8px", "flex-wrap": "wrap" }}>
						{props.actions}
					</div>
				</Show>
			</div>
			<Show when={props.lede}>
				<p class="page-lede">{props.lede}</p>
			</Show>
		</header>
	);
}
