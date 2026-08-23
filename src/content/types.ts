/**
 * A content pack: a self-contained set of question content for one subject
 * area. Packs hold raw specification text (the same format the bundled spec
 * uses) and are plain serializable data, so a future non-developer editor can
 * author them without touching code.
 */
export interface ContentPack {
	/** Unique pack identifier. */
	id: string;
	/** Display title shown in the Library. */
	title: string;
	/** Short description of what the pack covers. */
	description: string;
	/** Semver-style version of the pack content. */
	version: string;
	/** Raw specification text parsed through the SpecService when selected. */
	specText: string;
}
