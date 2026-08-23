import {CalendarCheck} from "@phosphor-icons/react";
import {EmptyState} from "../../components/ui";
/** Study plans screen (desktop only): SM-2 spaced-repetition scheduling. */
export function StudyPlansScreen() {
	return (
		<section className="screen study-plans-screen" aria-labelledby="study-plans-title">
			<h2 id="study-plans-title">Study Plans</h2>
			<EmptyState
				icon={<CalendarCheck weight="duotone" size={48} aria-hidden="true" />}
				title="Spaced-repetition study plans are coming soon"
			/>
		</section>
	);
}
