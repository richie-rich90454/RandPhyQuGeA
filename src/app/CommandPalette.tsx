import {useEffect, useMemo, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";
import {MagnifyingGlass} from "@phosphor-icons/react";
import {Modal, Input} from "../components/ui";
import {useUiStore} from "../stores/uiStore";
import {filterCommands, navigationTargets, type Command} from "./commands";
/**
 * Ctrl/Cmd+K command palette. Lists navigation targets (profile-gated) and
 * modal actions; filters as the user types and runs the highlighted command
 * on Enter.
 */
export function CommandPalette() {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [highlight, setHighlight] = useState(0);
	const navigate = useNavigate();
	const inputRef = useRef<HTMLInputElement | null>(null);
	const openModal = useUiStore(state => state.openModal);
	useEffect(() => {
		if (open) {
			inputRef.current?.focus();
		}
	}, [open]);
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if ((event.ctrlKey || event.metaKey) && (event.key === "k" || event.key === "K")) {
				event.preventDefault();
				setOpen(previous => !previous);
				setQuery("");
				setHighlight(0);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);
	const commands = useMemo<Command[]>(() => {
		const items: Command[] = navigationTargets().map(target => ({
			id: `nav:${target.path}`,
			label: target.label,
			run: () => navigate(target.path),
		}));
		items.push({id: "modal:settings", label: "Open Settings", run: () => openModal("settings")});
		items.push({id: "modal:shortcuts", label: "Show Keyboard Shortcuts", run: () => openModal("shortcuts")});
		return items;
	}, [navigate, openModal]);
	const filtered = filterCommands(commands, query);
	const close = () => {
		setOpen(false);
		setQuery("");
		setHighlight(0);
	};
	const runCommand = (command: Command | undefined) => {
		if (!command) return;
		close();
		command.run();
	};
	return (
		<Modal open={open} onClose={close} title="Command palette" ariaLabel="Command palette">
			<div className="command-palette">
				<div className="command-palette-input">
					<MagnifyingGlass weight="regular" size={16} aria-hidden="true" />
					<Input
						ref={inputRef}
						value={query}
						onChange={event => {
							setQuery(event.target.value);
							setHighlight(0);
						}}
						onKeyDown={event => {
							if (event.key === "ArrowDown") {
								event.preventDefault();
								setHighlight(index => Math.min(index + 1, filtered.length - 1));
							} else if (event.key === "ArrowUp") {
								event.preventDefault();
								setHighlight(index => Math.max(index - 1, 0));
							} else if (event.key === "Enter") {
								event.preventDefault();
								runCommand(filtered[highlight]);
							}
						}}
						placeholder="Type a command…"
						aria-label="Search commands"
					/>
				</div>
				<ul className="command-palette-list" aria-label="Commands">
					{filtered.map((command, index) => (
						<li key={command.id}>
							<button
								type="button"
								aria-pressed={index === highlight}
								className={index === highlight ? "command-palette-item active" : "command-palette-item"}
								onMouseEnter={() => setHighlight(index)}
								onClick={() => runCommand(command)}
							>
								{command.label}
							</button>
						</li>
					))}
					{filtered.length === 0 && <li className="command-palette-empty">No matching commands</li>}
				</ul>
			</div>
		</Modal>
	);
}
