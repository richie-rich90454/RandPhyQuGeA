import type {Variants} from "framer-motion";
export const fadeIn: Variants = {
	hidden: {opacity: 0},
	visible: {
		opacity: 1,
		transition: {duration: 0.2, ease: [0.2, 0, 0, 1]},
	},
};
export const fadeSlideUp: Variants = {
	hidden: {opacity: 0, y: 12},
	visible: {
		opacity: 1,
		y: 0,
		transition: {duration: 0.25, ease: [0.2, 0, 0, 1]},
	},
};
export const scaleIn: Variants = {
	hidden: {opacity: 0, scale: 0.96},
	visible: {
		opacity: 1,
		scale: 1,
		transition: {duration: 0.2, ease: [0.2, 0, 0, 1]},
	},
};
export const staggerContainer: Variants = {
	hidden: {opacity: 1},
	visible: {
		opacity: 1,
		transition: {staggerChildren: 0.04},
	},
};
export const modalBackdrop: Variants = {
	hidden: {opacity: 0},
	visible: {
		opacity: 1,
		transition: {duration: 0.15, ease: [0.2, 0, 0, 1]},
	},
	exit: {opacity: 0, transition: {duration: 0.12, ease: [0.2, 0, 0, 1]}},
};
/** Chrome surfaces (modals, drawers) use playful springs; hot paths stay instant. */
export const modalPanel: Variants = {
	hidden: {opacity: 0, scale: 0.95, y: 8},
	visible: {
		opacity: 1,
		scale: 1,
		y: 0,
		transition: {type: "spring", stiffness: 380, damping: 26},
	},
	exit: {opacity: 0, scale: 0.97, y: 4, transition: {duration: 0.12, ease: [0.2, 0, 0, 1]}},
};
/** Question card swap: near-instant so pacing stays snappy (no exit-wait). */
export const questionSwap: Variants = {
	hidden: {opacity: 0, y: 8},
	visible: {
		opacity: 1,
		y: 0,
		transition: {duration: 0.1, ease: [0.2, 0, 0, 1]},
	},
	exit: {
		opacity: 0,
		transition: {duration: 0.08, ease: [0.2, 0, 0, 1]},
	},
};
/** Feedback panel swap: spring entrance, instant exit. */
export const feedbackSwap: Variants = {
	hidden: {opacity: 0, scale: 0.94},
	visible: {
		opacity: 1,
		scale: 1,
		transition: {type: "spring", stiffness: 420, damping: 24},
	},
	exit: {
		opacity: 0,
		scale: 0.98,
		transition: {duration: 0.12, ease: [0.2, 0, 0, 1]},
	},
};
/** Gentle horizontal shake for incorrect answers. */
export const shake: Variants = {
	initial: {x: 0},
	shake: {
		x: [0, -6, 6, -6, 6, -3, 3, 0],
		transition: {duration: 0.45, ease: "easeInOut"},
	},
};
