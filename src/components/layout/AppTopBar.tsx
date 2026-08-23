import {Link, NavLink} from "react-router-dom";
import {Atom} from "@phosphor-icons/react";
import {UtilityButtons} from "../practice/UtilityButtons";
import {isDesktop} from "../../runtime/profile";
const NAV_LINKS = [
	{to: "/practice", label: "Practice"},
	{to: "/dashboard", label: "Dashboard"},
	{to: "/library", label: "Library"},
	{to: "/stats", label: "Stats"},
	{to: "/study-plans", label: "Study Plans"},
];
/**
 * Top navigation bar for the application shell.
 *
 * Renders the app wordmark on the left, the screen navigation links in the
 * middle (desktop profile only; the web profile is a plain practice surface),
 * and the global utility actions on the right.
 */
export function AppTopBar() {
	return (
		<header className="app-top-bar">
			<div className="app-top-bar-inner">
				<Link to="/practice" className="app-wordmark" aria-label="RandPhyQuGeA home">
					<Atom weight="fill" className="app-wordmark-icon" aria-hidden="true" />
					<span className="app-wordmark-text">RandPhyQuGeA</span>
				</Link>
				{isDesktop && (
					<nav className="app-top-nav" aria-label="App navigation">
						{NAV_LINKS.map(link => (
							<NavLink
								key={link.to}
								to={link.to}
								className={({isActive}) => (isActive ? "app-nav-link active" : "app-nav-link")}
							>
								{link.label}
							</NavLink>
						))}
					</nav>
				)}
				<nav className="app-top-actions" aria-label="Primary actions">
					<UtilityButtons />
				</nav>
			</div>
		</header>
	);
}
