import {isDesktop} from "../runtime/profile";
/** A single command exposed in the Ctrl/Cmd+K command palette. */
export interface Command {
	id: string;
	label: string;
	hint?: string;
	run: () => void;
}
/** Filter commands by a case-insensitive substring match on their label. */
export function filterCommands(commands: Command[], query: string): Command[] {
	const q = query.trim().toLowerCase();
	if (q.length === 0) return commands;
	return commands.filter(command => command.label.toLowerCase().includes(q));
}
/** Navigation targets available in the palette per runtime profile. */
export const NAVIGATION_COMMANDS: Array<{label: string; path: string; desktopOnly: boolean}> = [
	{label: "Go to Practice", path: "/practice", desktopOnly: false},
	{label: "Go to Dashboard", path: "/dashboard", desktopOnly: true},
	{label: "Go to Library", path: "/library", desktopOnly: true},
	{label: "Go to Stats", path: "/stats", desktopOnly: true},
	{label: "Go to Study Plans", path: "/study-plans", desktopOnly: true},
];
/** Navigation commands visible under the current runtime profile. */
export function navigationTargets(): Array<{label: string; path: string}> {
	return NAVIGATION_COMMANDS.filter(command => isDesktop || !command.desktopOnly).map(({label, path}) => ({label, path}));
}
