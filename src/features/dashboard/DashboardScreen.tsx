import {SquaresFour} from "@phosphor-icons/react";
import {EmptyState} from "../../components/ui";
/** Dashboard screen (desktop only): overview, streaks, and quick start. */
export function DashboardScreen() {
	return (
		<section className="screen dashboard-screen" aria-labelledby="dashboard-title">
			<h2 id="dashboard-title">Dashboard</h2>
			<EmptyState
				icon={<SquaresFour weight="duotone" size={48} aria-hidden="true" />}
				title="Your practice overview is coming soon"
			/>
		</section>
	);
}
