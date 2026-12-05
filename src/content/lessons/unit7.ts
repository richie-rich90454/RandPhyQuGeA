import type { Lesson } from "../types";
export const unit7Lessons: readonly Lesson[] = [
	{
		id: "ap1.u7.l1",
		unitId: "ap1.u7",
		topicIds: ["ap1.u7.t1"],
		title: "Defining Simple Harmonic Motion",
		summary: "Identify the restoring-force condition that produces simple harmonic motion, distinguish it from other oscillations, and analyze the acceleration and velocity at key points in a cycle.",
		readingMinutes: 10,
		objectiveIds: ["ap1.u7.t1.o1", "ap1.u7.t1.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Motion Around a Stable Equilibrium" },
			{ kind: "paragraph", text: "Many systems settle into a stable equilibrium and, when disturbed, oscillate around it. A mass on a spring, a pendulum, a vibrating guitar string, and a floating buoy all return toward equilibrium because a restoring force or torque pushes them back. Simple harmonic motion is the special case in which the restoring influence is directly proportional to the displacement from equilibrium and points in the opposite direction. That linear relationship produces a sinusoidal motion with a constant period." },
			{ kind: "definition", term: "Simple harmonic motion (SHM)", text: "Oscillatory motion in which the acceleration is proportional to the displacement from equilibrium and oppositely directed: a = −ω²x, where ω is a positive constant called the angular frequency. For an ideal mass-spring system, ω² = k/m." },
			{ kind: "equation", latex: "F_{\\text{restore}} = -kx", caption: "Hooke's law for an ideal spring. The minus sign means the force always points toward the equilibrium position x = 0. The spring constant k measures stiffness." },
			{ kind: "equation", latex: "a = -\\frac{k}{m}x = -\\omega^2 x", caption: "Newton's second law for a mass on an ideal spring. Acceleration is largest at the turning points and zero at equilibrium, and it always points opposite the displacement." },
			{ kind: "paragraph", text: "At the turning points x = ±A, the mass momentarily stops, so its speed is zero, but the restoring force is at its maximum magnitude. At equilibrium x = 0, the restoring force and acceleration are zero, while the speed is maximum. Between those points, velocity and acceleration generally point in opposite directions while the mass slows down, or in the same direction while it speeds up. The amplitude A is the maximum displacement; it is not the same as the total distance traveled in one cycle, which is 4A." },
			{ kind: "diagram", spec: { kind: "spring", caption: "An ideal mass-spring oscillator with amplitude 0.10 m. The mass moves horizontally on a frictionless surface. At the endpoints the spring force is largest; at the center it is zero and the speed is largest.", amplitude: 0.1, phase: 0 } },
			{ kind: "example", title: "Force and acceleration at the release point", problem: "A 0.50 kg mass on a frictionless horizontal surface is attached to a spring with k = 32 N/m. It is pulled 0.10 m from equilibrium and released from rest. Find the initial restoring force, the initial acceleration, the angular frequency, and the maximum speed.", steps: [{ text: "At x = 0.10 m, the spring force is opposite the displacement.", latex: "F = -kx = -(32)(0.10) = -3.2\\ \\text{N}" }, { text: "Use Newton's second law to find the initial acceleration.", latex: "a = \\frac{F}{m} = \\frac{-3.2}{0.50} = -6.4\\ \\text{m/s}^2" }, { text: "The angular frequency of an ideal mass-spring system is set by k and m.", latex: "\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{32}{0.50}} = 8.0\\ \\text{rad/s}" }, { text: "The maximum speed occurs at equilibrium and equals Aω.", latex: "v_{\\text{max}} = A\\omega = (0.10)(8.0) = 0.80\\ \\text{m/s}" }], answer: "The initial force is 3.2 N toward equilibrium, the initial acceleration is 6.4 m/s² toward equilibrium, ω = 8.0 rad/s, and the maximum speed is 0.80 m/s." },
			{ kind: "callout", tone: "warning", title: "SHM does not have constant acceleration", text: "Constant-acceleration kinematics applies when the net force is constant. In SHM the restoring force changes with position, so acceleration changes continuously. You cannot use v = v₀ + at or Δx = v₀t + ½at² for the whole oscillation. Energy relationships and the sinusoidal description are the appropriate tools." },
			{ kind: "paragraph", text: "A simple pendulum is approximately simple harmonic only for small angles. The component of weight along the circular path is mg sin θ, and the restoring torque about the pivot is mgL sin θ. For small θ, sin θ is approximately θ in radians, so the torque becomes approximately mgLθ, which is proportional to the angular displacement and opposite to it. At large angles that proportionality fails, and the motion is periodic but not simple harmonic. The small-angle approximation is the boundary between the simple pendulum model and a more complicated nonlinear oscillator." },
			{ kind: "simulation", simulationId: "spring-oscillator", title: "Spring Oscillator: explore amplitude, force, and acceleration" },
			{ kind: "practice", familyIds: [], title: "Practice: identifying and describing simple harmonic motion" }
		],
		keyEquations: [
			{ latex: "F_{\\text{restore}} = -kx", description: "Hooke's law restoring force for an ideal spring.", conditions: "Ideal spring; x measured from equilibrium." },
			{ latex: "a = -\\frac{k}{m}x", description: "Acceleration of a mass on an ideal spring.", conditions: "Frictionless horizontal surface or vertical motion analyzed from equilibrium." },
			{ latex: "a = -\\omega^2 x", description: "Defining condition for simple harmonic motion.", conditions: "ω is constant and positive; x measured from equilibrium." },
			{ latex: "\\omega = \\sqrt{\\frac{k}{m}}", description: "Angular frequency of an ideal mass-spring oscillator.", conditions: "Massless spring, no friction, small oscillations if vertical." },
			{ latex: "v_{\\text{max}} = A\\omega", description: "Maximum speed of a simple harmonic oscillator.", conditions: "Speed is maximum at the equilibrium position." }
		],
		misconceptions: [
			{ statement: "Simple harmonic motion means motion with constant acceleration.", correction: "In SHM the acceleration is proportional to displacement and changes continuously. It is maximum at the turning points and zero at equilibrium. Constant acceleration describes free fall or sliding under a constant force, not a spring oscillation." },
			{ statement: "At the equilibrium position, both velocity and acceleration are zero.", correction: "At equilibrium the net force and acceleration are zero, but the speed is maximum. The oscillator coasts through equilibrium and begins to slow only after it passes." },
			{ statement: "Every oscillation is simple harmonic motion.", correction: "SHM requires a restoring force or torque proportional to displacement. A large-angle pendulum oscillates, but its restoring torque is proportional to sin θ rather than θ, so its motion is not simple harmonic." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 7, Defining Simple Harmonic Motion.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 16.1-16.3.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 15."],
		simulationIds: ["spring-oscillator"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u7.l2",
		unitId: "ap1.u7",
		topicIds: ["ap1.u7.t2", "ap1.u7.t3"],
		title: "Period, Frequency, and Representing SHM",
		summary: "Relate period, frequency, and angular frequency, derive the scaling of spring and pendulum periods, and interpret sinusoidal position, velocity, and acceleration graphs.",
		readingMinutes: 12,
		objectiveIds: ["ap1.u7.t2.o1", "ap1.u7.t2.o2", "ap1.u7.t3.o1", "ap1.u7.t3.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Timing One Complete Cycle" },
			{ kind: "definition", term: "Period, frequency, and angular frequency", text: "The period T is the time for one complete oscillation, from one point in the cycle back to the same point moving in the same direction. The frequency f is the number of cycles per second, so period and frequency are reciprocals. The angular frequency ω is 2π times the frequency. Although ω uses the word angular, it is not the physical angular velocity of the oscillator; it measures how quickly the phase of the oscillation advances." },
			{ kind: "equation", latex: "f = \\frac{1}{T},\\qquad \\omega = 2\\pi f = \\frac{2\\pi}{T}", caption: "Relations among period, frequency, and angular frequency. Period is in seconds, frequency in hertz, and angular frequency in radians per second." },
			{ kind: "paragraph", text: "For a mass on an ideal spring, the period depends on the mass and the spring constant but not on the amplitude. A stiffer spring exerts a larger restoring force at the same displacement, giving a larger acceleration and a quicker return, so increasing k decreases T. A larger mass is harder to accelerate, so increasing m increases T. These trends point to T proportional to the square root of m/k. Solving the motion gives the exact factor 2π." },
			{ kind: "equation", latex: "T = 2\\pi\\sqrt{\\frac{m}{k}}", caption: "Period of an ideal mass-spring oscillator. The period is independent of amplitude in the ideal Hooke's-law model." },
			{ kind: "paragraph", text: "For a simple pendulum, the restoring influence comes from gravity. A longer pendulum swings through a larger arc for the same angle, so it takes longer to return; a stronger gravitational field produces a larger restoring acceleration and shortens the period. The mass of the bob cancels because gravitational force and inertia both scale with mass. For small angles, the period is proportional to the square root of L/g." },
			{ kind: "equation", latex: "T = 2\\pi\\sqrt{\\frac{L}{g}}", caption: "Period of a simple pendulum for small angular amplitudes. The period is independent of the bob's mass and, in the small-angle limit, independent of amplitude." },
			{ kind: "example", title: "A pendulum on Earth and on the Moon", problem: "A simple pendulum has a period of 1.6 s on Earth, where g = 9.8 m/s². Find its length, its frequency, and its period on the Moon, where g = 1.6 m/s².", steps: [{ text: "Solve the pendulum period formula for length.", latex: "L = \\frac{gT^2}{4\\pi^2} = \\frac{(9.8)(1.6)^2}{4\\pi^2} = 0.636\\ \\text{m}" }, { text: "The frequency is the reciprocal of the period.", latex: "f = \\frac{1}{T} = \\frac{1}{1.6} = 0.625\\ \\text{Hz}" }, { text: "On the Moon, use the same length with the smaller g.", latex: "T_{\\text{Moon}} = 2\\pi\\sqrt{\\frac{0.636}{1.6}} = 3.96\\ \\text{s}" }, { text: "Equivalently, the period scales as 1/√g.", latex: "T_{\\text{Moon}} = T_{\\text{Earth}}\\sqrt{\\frac{9.8}{1.6}} = 3.96\\ \\text{s}" }], answer: "The pendulum is 0.636 m long, its frequency on Earth is 0.625 Hz, and its period on the Moon is about 4.0 s." },
			{ kind: "paragraph", text: "Simple harmonic motion is represented by a sinusoidal position graph. With the motion starting at positive maximum displacement, x(t) = A cos(2πt/T). The velocity is the slope of the position graph, and the acceleration is related to the curvature. The velocity reaches its maximum magnitude as the oscillator passes equilibrium, while the acceleration reaches its maximum magnitude at the turning points. Velocity and acceleration are a quarter cycle out of phase with position." },
			{ kind: "table", caption: "Position, velocity, and acceleration at four points in an SHM cycle", headers: ["Position", "Velocity", "Acceleration", "Energy state"], rows: [["x = +A", "0", "maximum toward −x", "all potential"], ["x = 0 moving toward −A", "maximum toward −A", "0", "all kinetic"], ["x = −A", "0", "maximum toward +x", "all potential"], ["x = 0 moving toward +A", "maximum toward +A", "0", "all kinetic"]] },
			{ kind: "diagram", spec: { kind: "motion-graph", caption: "Position versus time for one cycle of an oscillator with amplitude 0.10 m and period 2.0 s. The slope of this graph is the velocity. The slope is steepest at the equilibrium crossings and zero at the turning points.", xLabel: "Time (s)", yLabel: "Position (m)", series: [{ label: "x(t)", points: [{ x: 0, y: 0.1 }, { x: 0.25, y: 0.0707 }, { x: 0.5, y: 0 }, { x: 0.75, y: -0.0707 }, { x: 1, y: -0.1 }, { x: 1.25, y: -0.0707 }, { x: 1.5, y: 0 }, { x: 1.75, y: 0.0707 }, { x: 2, y: 0.1 }] }] } },
			{ kind: "callout", tone: "warning", title: "A pendulum's period does not depend on the bob's mass", text: "Gravity pulls harder on a more massive bob, but the bob also has more inertia. The two effects cancel exactly in the small-angle model. Changing the mass changes the forces and the tension, not the period. The period does depend on length and on the local gravitational field." },
			{ kind: "simulation", simulationId: "pendulum", title: "Pendulum: vary length, gravity, and amplitude" },
			{ kind: "practice", familyIds: [], title: "Practice: period, frequency, and SHM representations" }
		],
		keyEquations: [
			{ latex: "f = \\frac{1}{T}", description: "Frequency is the reciprocal of period.", conditions: "Period in seconds; frequency in hertz." },
			{ latex: "\\omega = 2\\pi f = \\frac{2\\pi}{T}", description: "Angular frequency of an oscillator.", conditions: "ω in rad/s." },
			{ latex: "T = 2\\pi\\sqrt{\\frac{m}{k}}", description: "Period of an ideal mass-spring oscillator.", conditions: "Ideal spring; independent of amplitude." },
			{ latex: "T = 2\\pi\\sqrt{\\frac{L}{g}}", description: "Period of a simple pendulum.", conditions: "Small angular amplitude; massless string; point mass bob." },
			{ latex: "x(t) = A\\cos\\!\\left(\\frac{2\\pi t}{T} + \\phi\\right)", description: "Sinusoidal position for SHM with phase constant φ.", conditions: "Motion starts at x = A when φ = 0." },
			{ latex: "v_{\\text{max}} = A\\omega", description: "Maximum speed during SHM.", conditions: "Occurs at the equilibrium position." }
		],
		misconceptions: [
			{ statement: "The period of a pendulum depends on the mass of the bob.", correction: "In the small-angle model, the mass cancels from the period formula. A heavier bob experiences a larger gravitational force but also has more inertia, so the acceleration at a given angle is the same." },
			{ statement: "Frequency and period are the same quantity measured in different units.", correction: "They are reciprocals. Period is the time per cycle; frequency is the number of cycles per second. A long period means a low frequency." },
			{ statement: "The period of every pendulum grows substantially as its amplitude grows.", correction: "For small amplitudes the period is nearly independent of amplitude. At large amplitudes the small-angle approximation fails and the period does increase, but that is a departure from the ideal SHM model rather than a general feature of all oscillations." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 7, Frequency and Period of Simple Harmonic Motion; Representing and Analyzing Simple Harmonic Motion.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 16.2-16.4.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 15."],
		simulationIds: ["pendulum"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u7.l3",
		unitId: "ap1.u7",
		topicIds: ["ap1.u7.t4"],
		title: "Energy in Simple Harmonic Motion",
		summary: "Track the exchange between elastic potential energy and kinetic energy, use energy graphs and equations to find speed at any position, and identify the turning points of an oscillator.",
		readingMinutes: 11,
		objectiveIds: ["ap1.u7.t4.o1", "ap1.u7.t4.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Energy Sloshes Between Spring and Motion" },
			{ kind: "paragraph", text: "An ideal oscillator has no friction, so its total mechanical energy stays constant while energy alternates between elastic potential energy and kinetic energy. When the mass is at a turning point, the spring is maximally stretched or compressed and all the energy is potential. As the mass moves toward equilibrium, the spring does positive work, potential energy falls, and kinetic energy rises. At equilibrium the potential energy is zero and the kinetic energy is maximum. Past equilibrium, the spring compresses or stretches in the other direction and the transfer reverses." },
			{ kind: "definition", term: "Total mechanical energy of an oscillator", text: "The sum of elastic potential energy and kinetic energy, E = ½kx² + ½mv². In an ideal oscillator with no damping, E is constant and equals ½kA², where A is the amplitude. Energy is continuously exchanged between potential and kinetic forms, but the total stays fixed." },
			{ kind: "equation", latex: "E = \\frac{1}{2}kA^2 = \\frac{1}{2}kx^2 + \\frac{1}{2}mv^2", caption: "Total mechanical energy of an ideal horizontal mass-spring oscillator. The total is set by the amplitude and remains constant; the split between potential and kinetic energy changes with position." },
			{ kind: "paragraph", text: "The energy equation gives the speed at any position without needing time. Solving for v produces v = ±ω√(A² − x²), where the sign indicates direction. The speed is zero at x = ±A and maximum at x = 0. This expression is consistent with the sinusoidal description: the oscillator spends more time near the turning points, where it moves slowly, and passes quickly through equilibrium." },
			{ kind: "diagram", spec: { kind: "motion-graph", caption: "Energy versus position for an oscillator with k = 32 N/m and A = 0.10 m. The potential energy is a parabola opening upward, the kinetic energy is the complementary parabola, and the total energy is the horizontal line at 0.16 J.", xLabel: "Position (m)", yLabel: "Energy (J)", series: [{ label: "Potential U", points: [{ x: -0.1, y: 0.16 }, { x: -0.05, y: 0.04 }, { x: 0, y: 0 }, { x: 0.05, y: 0.04 }, { x: 0.1, y: 0.16 }] }, { label: "Kinetic K", points: [{ x: -0.1, y: 0 }, { x: -0.05, y: 0.12 }, { x: 0, y: 0.16 }, { x: 0.05, y: 0.12 }, { x: 0.1, y: 0 }] }, { label: "Total E", points: [{ x: -0.1, y: 0.16 }, { x: -0.05, y: 0.16 }, { x: 0, y: 0.16 }, { x: 0.05, y: 0.16 }, { x: 0.1, y: 0.16 }] }] } },
			{ kind: "equation", latex: "v = \\pm\\omega\\sqrt{A^2 - x^2}", caption: "Speed of a simple harmonic oscillator at position x. The sign is chosen from the direction of motion. The expression follows from conservation of energy." },
			{ kind: "example", title: "Speed at an intermediate position", problem: "A 0.50 kg mass oscillates on a spring with k = 32 N/m and amplitude 0.10 m. Find the total energy, the maximum speed, and the speed when the mass is 0.060 m from equilibrium.", steps: [{ text: "The total energy is set by the amplitude.", latex: "E = \\frac{1}{2}kA^2 = \\frac{1}{2}(32)(0.10)^2 = 0.16\\ \\text{J}" }, { text: "The maximum speed occurs at equilibrium, where all energy is kinetic.", latex: "\\frac{1}{2}mv_{\\text{max}}^2 = 0.16 \\quad\\Rightarrow\\quad v_{\\text{max}} = 0.80\\ \\text{m/s}" }, { text: "At x = 0.060 m, first find the potential energy.", latex: "U = \\frac{1}{2}(32)(0.060)^2 = 0.0576\\ \\text{J}" }, { text: "The remaining energy is kinetic.", latex: "K = 0.16 - 0.0576 = 0.1024\\ \\text{J}" }, { text: "Solve for the speed and check with the energy formula.", latex: "v = \\sqrt{\\frac{2(0.1024)}{0.50}} = 0.64\\ \\text{m/s}" }], answer: "The total energy is 0.16 J, the maximum speed is 0.80 m/s, and the speed at x = 0.060 m is 0.64 m/s." },
			{ kind: "paragraph", text: "A vertical spring also has gravitational potential energy, but the bookkeeping simplifies if you measure displacement from the new equilibrium position where the spring force balances the weight. Around that equilibrium, the combined effect of gravity and the spring is still a restoring force proportional to displacement, and the same ½kx² energy description applies, with x measured from the equilibrium point. The equilibrium position shifts downward by mg/k, but the oscillation period and the energy exchange have the same form as in the horizontal case." },
			{ kind: "paragraph", text: "The energy graph makes the turning points visible. The potential-energy parabola meets the total-energy line at x = ±A, where kinetic energy is zero and the mass reverses direction. Between those intersections, the vertical gap between the total-energy line and the potential-energy curve is the kinetic energy. That gap is largest at equilibrium and shrinks to zero at the turning points. The oscillator cannot move beyond x = ±A for a given total energy because doing so would require negative kinetic energy." },
			{ kind: "callout", tone: "warning", title: "Doubling the amplitude quadruples the energy", text: "Total mechanical energy is proportional to A², not to A. Doubling the amplitude doubles the maximum speed, because v_max = Aω, but it multiplies the total energy by four. This squared dependence is easy to miss when comparing two oscillations." },
			{ kind: "simulation", simulationId: "spring-oscillator", title: "Spring Oscillator: watch kinetic and potential energy trade" },
			{ kind: "practice", familyIds: [], title: "Practice: energy in simple harmonic motion" }
		],
		keyEquations: [
			{ latex: "U = \\frac{1}{2}kx^2", description: "Elastic potential energy of an ideal spring.", conditions: "x measured from the spring's equilibrium length." },
			{ latex: "K = \\frac{1}{2}mv^2", description: "Kinetic energy of the oscillating mass.", conditions: "Nonrelativistic speed." },
			{ latex: "E = \\frac{1}{2}kA^2", description: "Total mechanical energy of an ideal oscillator.", conditions: "No damping; amplitude A." },
			{ latex: "v = \\pm\\omega\\sqrt{A^2 - x^2}", description: "Speed at position x from conservation of energy.", conditions: "Ideal SHM; ω = √(k/m)." },
			{ latex: "E = \\frac{1}{2}kx^2 + \\frac{1}{2}mv^2", description: "Conservation of mechanical energy at any position.", conditions: "Ideal oscillator with no nonconservative work." }
		],
		misconceptions: [
			{ statement: "The total energy of an oscillator is proportional to its amplitude.", correction: "Total energy is proportional to the square of the amplitude, E = ½kA². Doubling A doubles the maximum speed but quadruples the energy." },
			{ statement: "Potential energy is maximum at the equilibrium position.", correction: "At equilibrium the spring is neither stretched nor compressed, so elastic potential energy is zero and kinetic energy is maximum. Potential energy is maximum at the turning points." },
			{ statement: "At a turning point the oscillator has no energy because it stops.", correction: "At a turning point the kinetic energy is zero, but the potential energy is maximum and equal to the total energy. The mass is momentarily at rest, not out of energy; the spring immediately pulls it back toward equilibrium." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 7, Energy of Simple Harmonic Oscillators.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 16.4-16.5.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 15."],
		simulationIds: ["spring-oscillator"],
		practiceFamilyIds: []
	}
];
