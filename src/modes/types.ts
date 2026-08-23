import type {ComponentType} from "react";
import type {PracticeMode} from "../types/models";
/**
 * A self-contained practice mode. Registering one makes it appear in the mode
 * selector and render its controls on the practice surface. Adding a new mode
 * is one file plus one `register()` call.
 */
export interface PracticeModeExtension {
	id: PracticeMode;
	label: string;
	description: string;
	Controls: ComponentType;
}
