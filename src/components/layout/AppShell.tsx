import type {ReactNode} from "react";
import pkg from "../../../package.json";
import {AppTopBar} from "./AppTopBar";
export interface AppShellProps {
	/** Screen content rendered inside the main landmark. */
	children?: ReactNode;
}
/**
 * Application shell layout.
 *
 * Renders a skip-link, a subtle fixed mesh/gradient background, the top
 * navigation bar with the app wordmark and global actions, the
 * `<main id="main-content">` landmark, and a compact footer. Screens own
 * their full layout (including any toolbars) inside the main landmark.
 */
export function AppShell({children}: AppShellProps) {
	return (
		<>
			<a href="#main-content" className="skip-link">
				Skip to main content
			</a>
			<div className="app-background" aria-hidden="true">
				<div className="app-background-gradient" />
				<div className="app-background-mesh" />
			</div>
			<div className="app-container">
				<AppTopBar />
				<div className="app-content">
					<main id="main-content" className="app-main" tabIndex={-1} aria-label="Main content">
						{children}
					</main>
				</div>
				<footer className="app-footer">
					<span className="footer-text">RandPhyQuGeA v{pkg.version}</span>
					<span className="footer-dot" aria-hidden="true">·</span>
					<span className="footer-text">© 2026 Richard&apos;s Blogs</span>
				</footer>
			</div>
		</>
	);
}