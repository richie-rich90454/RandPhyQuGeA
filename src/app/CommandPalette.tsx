import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, For, Show } from "solid-js";
import { navigate } from "./router";
import { SearchIcon } from "../ui/icons";
import { searchContent } from "./search";

export interface Command {
	readonly id: string;
	readonly label: string;
	readonly hint?: string;
	readonly path?: string;
	readonly action?: () => void;
	readonly group: string;
}

export interface CommandPaletteProps {
	readonly open: boolean;
	readonly onClose: () => void;
	readonly commands: readonly Command[];
}

export function CommandPalette(props: CommandPaletteProps): JSX.Element {
	const [query, setQuery] = createSignal("");
	const [activeIndex, setActiveIndex] = createSignal(0);
	let input: HTMLInputElement | undefined;

	const filtered = () => {
		const term = query().trim().toLowerCase();
		const base = props.commands.filter((command) => !term || `${command.label} ${command.hint ?? ""} ${command.group}`.toLowerCase().includes(term));
		const content: Command[] =
			term.length > 1
				? searchContent(term)
						.slice(0, 10)
						.map((result) => ({
							id: `content.${result.id}`,
							label: result.title,
							hint: result.kind,
							path: result.href,
							group: "Content"
						}))
				: [];
		return [...base, ...content].slice(0, 30);
	};

	const run = (command: Command | undefined) => {
		if (!command) return;
		props.onClose();
		if (command.action) command.action();
		else if (command.path) navigate(command.path);
	};

	createEffect(
		() => props.open,
		(open) => {
			if (open) {
				setQuery("");
				setActiveIndex(0);
				queueMicrotask(() => input?.focus());
			}
		}
	);

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === "Escape") {
			event.preventDefault();
			props.onClose();
			return;
		}
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActiveIndex((index) => Math.min(index + 1, filtered().length - 1));
			return;
		}
		if (event.key === "ArrowUp") {
			event.preventDefault();
			setActiveIndex((index) => Math.max(index - 1, 0));
			return;
		}
		if (event.key === "Enter") {
			event.preventDefault();
			run(filtered()[activeIndex()]);
		}
	};

	return (
		<Show when={props.open}>
			<div class="command-backdrop" onClick={() => props.onClose()}>
				<div
					class="command-panel"
					role="dialog"
					aria-modal="true"
					aria-label="Command palette"
					onClick={(event) => event.stopPropagation()}
					onKeyDown={onKeyDown}
				>
					<div style={{ display: "flex", "align-items": "center", gap: "10px", "padding-left": "14px" }}>
						<SearchIcon size={17} />
						<input
							ref={input}
							class="command-input"
							type="search"
							placeholder="Search pages, curriculum, and commands"
							aria-label="Search commands"
							value={query()}
							onInput={(event) => {
								setQuery(event.currentTarget.value);
								setActiveIndex(0);
							}}
						/>
					</div>
					<div class="command-results" role="listbox" aria-label="Command results">
						<Show when={filtered().length > 0} fallback={<div class="empty-state">No matching commands.</div>}>
							<For each={filtered()}>
								{(command, index) => (
									<button
										type="button"
										class="command-item"
										role="option"
										aria-selected={index() === activeIndex() ? "true" : "false"}
										data-active={index() === activeIndex() ? "true" : "false"}
										onMouseEnter={() => setActiveIndex(index())}
										onClick={() => run(command)}
									>
										<span>{command.label}</span>
										<small>{command.hint ?? command.group}</small>
									</button>
								)}
							</For>
						</Show>
					</div>
				</div>
			</div>
		</Show>
	);
}
