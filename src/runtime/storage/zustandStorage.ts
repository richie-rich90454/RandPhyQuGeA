import type {StateStorage} from "zustand/middleware";
import {storage} from "./index";
/** Adapts the profile-aware {@link storage} adapter to Zustand's persist `StateStorage` interface. */
export const profileAwareZustandStorage: StateStorage = {
	getItem: name => storage.get(name),
	setItem: (name, value) => {
		void storage.set(name, value);
	},
	removeItem: name => {
		void storage.remove(name);
	},
};
