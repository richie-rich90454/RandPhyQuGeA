import {MentalControls} from "../components/practice/MentalControls";
import type {PracticeModeExtension} from "./types";
import {practiceModeRegistry} from "./registry";
/** Mental mode: timed drill session with auto-advance. Self-registers. */
export const mentalMode: PracticeModeExtension = {
	id: "Mental",
	label: "Mental",
	description: "Timed mental math session",
	Controls: MentalControls,
};
practiceModeRegistry.register(mentalMode);
