import partOneSpec from "../../assets/part_one.txt?raw";
import type {ContentPack} from "../types";
import {contentPackRegistry} from "../registry";
/** The bundled physics specification exposed as the default content pack. Self-registers. */
export const defaultPhysicsPack: ContentPack = {
	id: "default-physics",
	title: "Default Physics",
	description: "The bundled physics question specification (part one).",
	version: "1.0.0",
	specText: partOneSpec,
};
contentPackRegistry.register(defaultPhysicsPack);
