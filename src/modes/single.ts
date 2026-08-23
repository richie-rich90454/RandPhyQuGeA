import {SingleControls} from "../components/practice/SingleControls";
import type {PracticeModeExtension} from "./types";
import {practiceModeRegistry} from "./registry";
/** Single mode: practice one generated question at a time. Self-registers. */
export const singleMode: PracticeModeExtension = {
	id: "Single",
	label: "Single",
	description: "Practice one question at a time",
	Controls: SingleControls,
};
practiceModeRegistry.register(singleMode);
