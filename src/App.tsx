/**
 * Root application component.
 *
 * The whole tree lives inside a HashRouter so routed screens work in both
 * the Tauri desktop build and the storage-less web build. The default
 * specification is loaded once on mount; loading and error branches render
 * inside the same router because the top bar contains router links. The
 * onboarding overlay auto-opens on first launch (when `onboardingCompleted`
 * is still false).
 */
import {useEffect} from "react";
import {HashRouter} from "react-router-dom";
import {AppShell} from "./components/layout/AppShell";
import {AppRoutes} from "./app/AppRoutes";
import {CommandPalette} from "./app/CommandPalette";
import {OnboardingModal} from "./components/modals/OnboardingModal";
import {ShortcutsModal} from "./components/modals/ShortcutsModal";
import {SettingsModal} from "./components/modals/SettingsModal";
import {PrintModal} from "./components/modals/PrintModal";
import {RecommendModal} from "./components/modals/RecommendModal";
import {ManageDataModal} from "./components/modals/ManageDataModal";
import {ResumeSessionModal} from "./components/modals/ResumeSessionModal";
import {useTheme, useGlobalShortcuts, useSessionSnapshot, useMcqHotReconfig} from "./hooks";
import {useSpecLoader} from "./hooks/useSpecLoader";
import {useSpecStore, useSettingsStore, useUiStore} from "./stores";
function App() {
	useTheme();
	useGlobalShortcuts();
	useMcqHotReconfig();
	let {snapshot, resume, discard}=useSessionSnapshot();
	let {load}=useSpecLoader();
	let specLoading=useSpecStore(state => state.loading);
	let specError=useSpecStore(state => state.error);
	let onboardingCompleted=useSettingsStore(state => state.onboardingCompleted);
	let openModal=useUiStore(state => state.openModal);
	useEffect(() => {
		void load();
	}, [load]);
	useEffect(() => {
		if (!onboardingCompleted) {
			openModal("onboarding");
		}
	}, [onboardingCompleted, openModal]);
	return (
		<HashRouter>
			{specError ? (
				<AppShell>
					<div className="spec-error" role="alert">
						<h2>Failed to load specification</h2>
						<p>{specError.message}</p>
						<button type="button" className="primary-button" onClick={() => void load()}>
							Retry
						</button>
					</div>
				</AppShell>
			) : specLoading ? (
				<AppShell>
					<div className="spec-skeleton" role="status" aria-live="polite" aria-busy="true">
						<span className="visually-hidden">Loading specification…</span>
						<div className="skeleton skeleton-bar skeleton-bar--lg" aria-hidden="true" />
						<div className="skeleton skeleton-bar" aria-hidden="true" />
						<div className="skeleton skeleton-bar" aria-hidden="true" />
						<div className="skeleton skeleton-bar skeleton-bar--sm" aria-hidden="true" />
					</div>
				</AppShell>
			) : (
				<>
					<AppShell>
						<AppRoutes />
					</AppShell>
					<OnboardingModal />
					<ShortcutsModal />
					<SettingsModal />
					<PrintModal />
					<RecommendModal />
					<ManageDataModal />
					<ResumeSessionModal snapshot={snapshot} onResume={resume} onDiscard={discard} />
					<CommandPalette />
				</>
			)}
		</HashRouter>
	);
}
export default App;
