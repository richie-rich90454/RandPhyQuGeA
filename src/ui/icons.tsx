import type { JSX } from "@solidjs/web";

export interface IconProps {
	readonly size?: number;
	readonly class?: string;
}

function icon(render: () => JSX.Element) {
	return (props: IconProps): JSX.Element => (
		<svg
			width={props.size ?? 20}
			height={props.size ?? 20}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			class={props.class}
			aria-hidden="true"
		>
			{render()}
		</svg>
	);
}

export const HomeIcon = icon(() => (
	<>
		<path d="M3.5 10.5 12 3.5l8.5 7" />
		<path d="M5.5 9.5v10h13v-10" />
	</>
));

export const BookIcon = icon(() => (
	<>
		<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" />
		<path d="M4 5.5v16" />
		<path d="M8 7h8M8 11h6" />
	</>
));

export const PencilIcon = icon(() => (
	<>
		<path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10z" />
		<path d="m14 7 3 3" />
	</>
));

export const ClipboardIcon = icon(() => (
	<>
		<rect x="5" y="4" width="14" height="17" rx="2" />
		<path d="M9 4V2.8h6V4M9 9h6M9 13h6M9 17h3" />
	</>
));

export const CompassIcon = icon(() => (
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="m15.5 8.5-2 5-5 2 2-5z" />
	</>
));

export const LibraryIcon = icon(() => (
	<>
		<path d="M4 4h5v16H4zM15 4h5v16h-5zM9 4h6v16H9z" />
	</>
));

export const CreateIcon = icon(() => (
	<>
		<path d="M12 3v18M3 12h18" />
	</>
));

export const SearchIcon = icon(() => (
	<>
		<circle cx="10.5" cy="10.5" r="6.5" />
		<path d="m15.5 15.5 5 5" />
	</>
));

export const MenuIcon = icon(() => (
	<>
		<path d="M4 7h16M4 12h16M4 17h16" />
	</>
));

export const CloseIcon = icon(() => <path d="m6 6 12 12M18 6 6 18" />);

export const CheckIcon = icon(() => <path d="m5 12.5 4.5 4.5L19 7" />);

export const ArrowRightIcon = icon(() => <path d="M4 12h15m-5-5 5 5-5 5" />);

export const ArrowLeftIcon = icon(() => <path d="M20 12H5m5-5-5 5 5 5" />);

export const ChevronDownIcon = icon(() => <path d="m6 9 6 6 6-6" />);

export const ChevronRightIcon = icon(() => <path d="m9 6 6 6-6 6" />);

export const FlagIcon = icon(() => (
	<>
		<path d="M5 21V4" />
		<path d="M5 4c4-2 7 2 11 0v9c-4 2-7-2-11 0" />
	</>
));

export const TimerIcon = icon(() => (
	<>
		<circle cx="12" cy="13" r="8" />
		<path d="M12 9v4l2.5 2M9 2h6" />
	</>
));

export const PlayIcon = icon(() => <path d="M7 4.5v15l12-7.5z" />);

export const PauseIcon = icon(() => (
	<>
		<path d="M8 4.5v15M16 4.5v15" />
	</>
));

export const ResetIcon = icon(() => (
	<>
		<path d="M4 4v6h6" />
		<path d="M5.5 9.5A8 8 0 1 1 4.8 15" />
	</>
));

export const SettingsIcon = icon(() => (
	<>
		<path d="M4 7h8M17 7h3M4 17h3M11 17h9" />
		<circle cx="14.5" cy="7" r="2.2" />
		<circle cx="8.5" cy="17" r="2.2" />
	</>
));

export const DownloadIcon = icon(() => (
	<>
		<path d="M12 3v12m-4-4 4 4 4-4M4 20h16" />
	</>
));

export const UploadIcon = icon(() => (
	<>
		<path d="M12 16V4M8 8l4-4 4 4M4 20h16" />
	</>
));

export const TrashIcon = icon(() => (
	<>
		<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
	</>
));

export const PlusIcon = icon(() => <path d="M12 5v14M5 12h14" />);

export const InfoIcon = icon(() => (
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="M12 11v6M12 7.5v.5" />
	</>
));

export const BookmarkIcon = icon(() => <path d="M6 3h12v18l-6-4-6 4z" />);

export const NotebookIcon = icon(() => (
	<>
		<path d="M5 4h14v16H5zM9 4v16" />
		<path d="M12 8h4M12 12h4" />
	</>
));

export const ContrastIcon = icon(() => (
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" stroke="none" />
	</>
));

export const SunIcon = icon(() => (
	<>
		<circle cx="12" cy="12" r="4" />
		<path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
	</>
));

export const MoonIcon = icon(() => <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z" />);
