import {Books} from "@phosphor-icons/react";
import {EmptyState} from "../../components/ui";
/** Library screen (desktop only): browse and select physics content packs. */
export function LibraryScreen() {
	return (
		<section className="screen library-screen" aria-labelledby="library-title">
			<h2 id="library-title">Library</h2>
			<EmptyState
				icon={<Books weight="duotone" size={48} aria-hidden="true" />}
				title="Content packs are coming soon"
			/>
		</section>
	);
}
