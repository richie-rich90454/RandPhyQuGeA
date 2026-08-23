import {Routes, Route, Navigate} from "react-router-dom";
import {isDesktop} from "../runtime/profile";
import {PracticeScreen} from "../features/practice/PracticeScreen";
import {LibraryScreen} from "../features/library/LibraryScreen";
import {DashboardScreen} from "../features/dashboard/DashboardScreen";
import {StatsScreen} from "../features/stats/StatsScreen";
import {StudyPlansScreen} from "../features/studyplans/StudyPlansScreen";
/**
 * App routes. The web profile exposes only the plain practice surface; the
 * desktop profile additionally exposes Library, Dashboard, Stats, and Study
 * Plans. Unknown paths fall back to Practice.
 */
export function AppRoutes() {
	return (
		<Routes>
			<Route path="/" element={<Navigate to="/practice" replace />} />
			<Route path="/practice" element={<PracticeScreen />} />
			{isDesktop ? (
				<>
					<Route path="/library" element={<LibraryScreen />} />
					<Route path="/dashboard" element={<DashboardScreen />} />
					<Route path="/stats" element={<StatsScreen />} />
					<Route path="/study-plans" element={<StudyPlansScreen />} />
				</>
			) : null}
			<Route path="*" element={<Navigate to="/practice" replace />} />
		</Routes>
	);
}
