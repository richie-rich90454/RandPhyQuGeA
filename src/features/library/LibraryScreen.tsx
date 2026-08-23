import {Books} from "@phosphor-icons/react";
import {EmptyState} from "../../components/ui";
import {contentPackRegistry} from "../../content";
/** Library screen (desktop only): browse registered physics content packs. */
export function LibraryScreen() {
	const packs = contentPackRegistry.list();
	return (
		<section className="screen library-screen" aria-labelledby="library-title">
			<h2 id="library-title">Library</h2>
			{packs.length === 0 ? (
				<EmptyState
					icon={<Books weight="duotone" size={48} aria-hidden="true" />}
					title="No content packs installed"
				/>
			) : (
				<ul className="pack-list" aria-label="Content packs">
					{packs.map(pack => (
						<li key={pack.id} className="pack-card card">
							<div className="card-content">
								<h3>{pack.title}</h3>
								<p>{pack.description}</p>
								<span className="pack-meta">v{pack.version}</span>
							</div>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
