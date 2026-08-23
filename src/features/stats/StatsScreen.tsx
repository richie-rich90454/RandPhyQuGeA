import {ChartLine} from "@phosphor-icons/react";
import {EmptyState} from "../../components/ui";
/** Stats screen (desktop only): rich performance analytics across sessions. */
export function StatsScreen() {
	return (
		<section className="screen stats-screen" aria-labelledby="stats-title">
			<h2 id="stats-title">Stats</h2>
			<EmptyState
				icon={<ChartLine weight="duotone" size={48} aria-hidden="true" />}
				title="Detailed analytics are coming soon"
			/>
		</section>
	);
}
