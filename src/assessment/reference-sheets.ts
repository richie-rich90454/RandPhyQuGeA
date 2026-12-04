import type { ReferenceSheet } from "./types";

export const AP_PHYSICS_1_REFERENCE_SHEET_ID = "ap-physics-1.reference";

export const AP_PHYSICS_1_REFERENCE_SHEET: ReferenceSheet = {
	id: AP_PHYSICS_1_REFERENCE_SHEET_ID,
	title: "AP Physics 1 Equations and Constants",
	sections: [
		{
			heading: "Kinematics",
			equations: [
				{ latex: "v_x = v_{0x} + a_x t", description: "Velocity as a function of time for constant acceleration." },
				{ latex: "x = x_0 + v_{0x} t + \\tfrac{1}{2} a_x t^2", description: "Position as a function of time for constant acceleration." },
				{ latex: "v_x^2 = v_{0x}^2 + 2 a_x (x - x_0)", description: "Velocity as a function of position for constant acceleration." },
				{ latex: "v_y = v_{0y} - gt", description: "Vertical velocity for projectile motion near Earth's surface." },
				{ latex: "y = y_0 + v_{0y} t - \\tfrac{1}{2} g t^2", description: "Vertical position for projectile motion near Earth's surface." }
			]
		},
		{
			heading: "Force and Translational Dynamics",
			equations: [
				{ latex: "\\sum \\vec{F} = m \\vec{a}", description: "Newton's second law for a system of constant mass." },
				{ latex: "F_g = mg", description: "Gravitational force near Earth's surface." },
				{ latex: "F_f \\le \\mu F_N", description: "Maximum static friction; kinetic friction uses the coefficient of kinetic friction." },
				{ latex: "F_s = -k \\Delta x", description: "Ideal spring force, directed opposite the displacement." },
				{ latex: "F_g = G \\frac{m_1 m_2}{r^2}", description: "Universal gravitation between two point masses." },
				{ latex: "a_c = \\frac{v^2}{r}", description: "Centripetal acceleration for uniform circular motion." }
			]
		},
		{
			heading: "Work, Energy, and Power",
			equations: [
				{ latex: "W = F d \\cos\\theta", description: "Work done by a constant force." },
				{ latex: "K = \\tfrac{1}{2} m v^2", description: "Translational kinetic energy." },
				{ latex: "\\Delta U_g = mg \\Delta h", description: "Change in gravitational potential energy near Earth's surface." },
				{ latex: "U_s = \\tfrac{1}{2} k x^2", description: "Elastic potential energy of an ideal spring." },
				{ latex: "W_{net} = \\Delta K", description: "Work-energy theorem." },
				{ latex: "E_{mech} = K + U", description: "Mechanical energy of a system." },
				{ latex: "P = \\frac{\\Delta E}{\\Delta t} = F v \\cos\\theta", description: "Average power delivered by a force." }
			]
		},
		{
			heading: "Linear Momentum",
			equations: [
				{ latex: "\\vec{p} = m \\vec{v}", description: "Linear momentum." },
				{ latex: "\\Delta \\vec{p} = \\vec{F}_{net} \\Delta t", description: "Impulse-momentum theorem." },
				{ latex: "\\sum \\vec{p}_i = \\sum \\vec{p}_f", description: "Conservation of linear momentum for an isolated system." },
				{ latex: "K = \\frac{p^2}{2m}", description: "Kinetic energy in terms of momentum." }
			]
		},
		{
			heading: "Torque and Rotational Dynamics",
			equations: [
				{ latex: "\\theta = \\theta_0 + \\omega_0 t + \\tfrac{1}{2} \\alpha t^2", description: "Angular position for constant angular acceleration." },
				{ latex: "\\omega = \\omega_0 + \\alpha t", description: "Angular velocity for constant angular acceleration." },
				{ latex: "\\omega^2 = \\omega_0^2 + 2 \\alpha (\\theta - \\theta_0)", description: "Angular velocity as a function of angular position." },
				{ latex: "\\tau = r F \\sin\\theta", description: "Torque about an axis." },
				{ latex: "I = \\sum m r^2", description: "Rotational inertia for a system of point masses." },
				{ latex: "\\sum \\tau = I \\alpha", description: "Newton's second law in rotational form." },
				{ latex: "L = I \\omega", description: "Angular momentum of a rigid system." },
				{ latex: "\\Delta L = \\tau \\Delta t", description: "Angular impulse-angular momentum theorem." },
				{ latex: "K_{rot} = \\tfrac{1}{2} I \\omega^2", description: "Rotational kinetic energy." }
			]
		},
		{
			heading: "Oscillations",
			equations: [
				{ latex: "T = \\frac{1}{f}", description: "Period and frequency." },
				{ latex: "T = 2\\pi \\sqrt{\\frac{m}{k}}", description: "Period of a mass-spring oscillator." },
				{ latex: "T = 2\\pi \\sqrt{\\frac{L}{g}}", description: "Period of a simple pendulum for small angular amplitudes." },
				{ latex: "x(t) = A \\cos(2\\pi f t + \\phi)", description: "Position of a simple harmonic oscillator." }
			]
		},
		{
			heading: "Fluids",
			equations: [
				{ latex: "\\rho = \\frac{m}{V}", description: "Density." },
				{ latex: "P = \\frac{F}{A}", description: "Pressure." },
				{ latex: "P = P_0 + \\rho g h", description: "Pressure at depth in a static fluid." },
				{ latex: "F_b = \\rho V g", description: "Buoyant force on a submerged or floating object." },
				{ latex: "A_1 v_1 = A_2 v_2", description: "Continuity equation for an incompressible fluid." },
				{ latex: "P_1 + \\tfrac{1}{2}\\rho v_1^2 + \\rho g y_1 = P_2 + \\tfrac{1}{2}\\rho v_2^2 + \\rho g y_2", description: "Bernoulli's equation for steady, incompressible, nonviscous flow." }
			]
		}
	],
	constants: [
		{ symbol: "g", value: "9.8", unit: "m/s²" },
		{ symbol: "G", value: "6.67 × 10⁻¹¹", unit: "N·m²/kg²" },
		{ symbol: "ρ_water", value: "1.0 × 10³", unit: "kg/m³" },
		{ symbol: "P_atm", value: "1.0 × 10⁵", unit: "Pa" }
	]
};

export const REFERENCE_SHEETS: readonly ReferenceSheet[] = [AP_PHYSICS_1_REFERENCE_SHEET];

export function getReferenceSheet(id: string): ReferenceSheet | null {
	return REFERENCE_SHEETS.find((sheet) => sheet.id === id) ?? null;
}
