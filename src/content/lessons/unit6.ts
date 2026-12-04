import type { Lesson } from "../types";
export const unit6Lessons: readonly Lesson[] = [
	{
		id: "ap1.u6.l1",
		unitId: "ap1.u6",
		topicIds: ["ap1.u6.t1"],
		title: "Rotational Kinetic Energy and Rolling",
		summary: "Calculate the kinetic energy stored in rotation, combine it with translational kinetic energy for rolling objects, and explain why shape determines the winner of a rolling race.",
		readingMinutes: 11,
		objectiveIds: ["ap1.u6.t1.o1", "ap1.u6.t1.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Energy of a Spinning Body" },
			{ kind: "paragraph", text: "A spinning flywheel can store energy even though its center of mass does not move. Each small piece of the body has kinetic energy ½mv², and for a point at radius r the speed is v = rω. Adding the contributions of all the pieces produces a simple result: the rotational kinetic energy depends on the rotational inertia and the square of the angular speed. Doubling the angular speed stores four times as much rotational energy." },
			{ kind: "equation", latex: "K_{\\text{rot}} = \\frac{1}{2}I\\omega^2", caption: "Rotational kinetic energy of a rigid body about a fixed axis. I must be computed about the same axis as the rotation, and ω must be in radians per second." },
			{ kind: "paragraph", text: "A rolling object has both kinds of kinetic energy. Its center of mass translates, and the body rotates about that center of mass. For rolling without slipping, the angular speed is tied to the translational speed by ω = v/R. The total kinetic energy is therefore the sum of a translational term and a rotational term. Static friction at the contact point is essential for starting and maintaining rolling, but in ideal rolling without slipping the contact point is instantaneously at rest, so static friction does no work on the object and mechanical energy is conserved." },
			{ kind: "definition", term: "Rolling without slipping", text: "Rolling motion in which the contact point between a round object and the surface is instantaneously at rest. The center-of-mass speed and angular speed are then linked by v_cm = Rω, and the tangential acceleration is linked by a_cm = Rα. Static friction enforces the condition but does no work at the stationary contact point." },
			{ kind: "equation", latex: "K_{\\text{total}} = \\frac{1}{2}mv_{\\text{cm}}^2 + \\frac{1}{2}I_{\\text{cm}}\\omega^2", caption: "Total kinetic energy of a rolling body. Use I about the center of mass and ω = v_cm/R for rolling without slipping." },
			{ kind: "table", caption: "Kinetic energy of round objects rolling without slipping at speed v", headers: ["Object", "Rotational inertia", "Rotational kinetic energy", "Fraction of total energy that is rotational"], rows: [["Hoop", "MR²", "½Mv²", "1/2"], ["Solid disk", "½MR²", "¼Mv²", "1/3"], ["Solid sphere", "⅖MR²", "⅕Mv²", "2/7"]] },
			{ kind: "example", title: "Energy of a rolling sphere", problem: "A solid sphere of mass 2.0 kg and radius 0.10 m rolls without slipping along a horizontal surface at 3.0 m/s. Find its translational kinetic energy, rotational kinetic energy, total kinetic energy, and the fraction of the total that is rotational.", steps: [{ text: "Use the rotational inertia of a solid sphere.", latex: "I = \\frac{2}{5}MR^2 = \\frac{2}{5}(2.0)(0.10)^2 = 0.0080\\ \\text{kg}\\cdot\\text{m}^2" }, { text: "Rolling without slipping gives ω = v/R.", latex: "\\omega = \\frac{3.0}{0.10} = 30\\ \\text{rad/s}" }, { text: "Compute the translational kinetic energy.", latex: "K_{\\text{trans}} = \\frac{1}{2}(2.0)(3.0)^2 = 9.0\\ \\text{J}" }, { text: "Compute the rotational kinetic energy.", latex: "K_{\\text{rot}} = \\frac{1}{2}(0.0080)(30)^2 = 3.6\\ \\text{J}" }, { text: "Add the two contributions and find the rotational fraction.", latex: "K_{\\text{total}} = 12.6\\ \\text{J},\\qquad \\frac{3.6}{12.6} = 0.286" }], answer: "K_trans = 9.0 J, K_rot = 3.6 J, K_total = 12.6 J, and about 29% of the energy is rotational." },
			{ kind: "diagram", spec: { kind: "incline", caption: "A round object rolling down an incline without slipping. Static friction acts uphill at the contact point and provides the torque that makes the object rotate, but it does no work at the instantaneously stationary contact point.", angleDeg: 20, massLabel: "Rolling sphere", friction: true } },
			{ kind: "paragraph", text: "The shape of a rolling object controls how quickly it descends an incline. Applying Newton's second law to translation and rotation, and eliminating the friction force with the no-slip condition, gives a = g sin θ/(1 + I/(mR²)). Mass and radius cancel from the ratio I/(mR²), so a large sphere and a small sphere of the same solid shape roll together. A hoop has the largest ratio and the smallest acceleration; a solid sphere has the smallest ratio and reaches the bottom first. This result assumes rolling without slipping and negligible rolling resistance." },
			{ kind: "equation", latex: "a_{\\text{cm}} = \\frac{g\\sin\\theta}{1 + I_{\\text{cm}}/(mR^2)}", caption: "Acceleration of a round object rolling without slipping down an incline. A larger rotational inertia relative to mR² means a smaller acceleration." },
			{ kind: "callout", tone: "warning", title: "Static friction can enable rolling without removing energy", text: "It is tempting to say that friction always turns mechanical energy into thermal energy. In ideal rolling without slipping, the contact point is instantaneously at rest, so static friction does no work. It changes the split between translational and rotational kinetic energy while the total remains constant. Energy is removed only when the object slips or when other dissipative forces act." },
			{ kind: "simulation", simulationId: "spin", title: "Spin: compare rolling objects with different mass distributions" },
			{ kind: "practice", familyIds: [], title: "Practice: rotational and rolling kinetic energy" }
		],
		keyEquations: [
			{ latex: "K_{\\text{rot}} = \\frac{1}{2}I\\omega^2", description: "Rotational kinetic energy about a fixed axis.", conditions: "Rigid body; I about the rotation axis; ω in rad/s." },
			{ latex: "K_{\\text{total}} = \\frac{1}{2}mv_{\\text{cm}}^2 + \\frac{1}{2}I_{\\text{cm}}\\omega^2", description: "Total kinetic energy of a rolling body.", conditions: "I about the center of mass; use ω = v_cm/R for rolling without slipping." },
			{ latex: "v_{\\text{cm}} = R\\omega", description: "Rolling without slipping condition.", conditions: "Stationary surface; no slipping at the contact point." },
			{ latex: "a_{\\text{cm}} = \\frac{g\\sin\\theta}{1 + I_{\\text{cm}}/(mR^2)}", description: "Acceleration down an incline for a rolling object.", conditions: "Rolling without slipping; negligible rolling resistance." },
			{ latex: "K_{\\text{rot}} = \\frac{1}{2}Mv^2\\ \\text{(hoop)},\\quad \\frac{1}{4}Mv^2\\ \\text{(disk)},\\quad \\frac{1}{5}Mv^2\\ \\text{(sphere)}", description: "Rotational kinetic energy at rolling speed v for three standard shapes.", conditions: "Rolling without slipping." }
		],
		misconceptions: [
			{ statement: "Static friction always removes mechanical energy from a rolling object.", correction: "In ideal rolling without slipping, the contact point is instantaneously at rest and static friction does no work. It can transfer energy between translation and rotation, but the total mechanical energy stays constant unless the object slips or another dissipative force acts." },
			{ statement: "The kinetic energy of a rolling object is just ½mv².", correction: "A rolling object also spins, so it has rotational kinetic energy. The total is ½mv² plus ½Iω², with ω = v/R for rolling without slipping." },
			{ statement: "A heavier round object rolls down an incline faster than a lighter one of the same shape.", correction: "For the same shape and mass distribution, mass and radius cancel from the acceleration. The race depends on the ratio I/(mR²), not on weight. A solid sphere beats a disk, which beats a hoop, regardless of their masses." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 6, Rotational Kinetic Energy.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.4 and 10.5.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 10."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u6.l2",
		unitId: "ap1.u6",
		topicIds: ["ap1.u6.t2"],
		title: "Torque, Work, and Power in Rotational Motion",
		summary: "Relate torque and angular displacement to work, connect rotational work to changes in rotational kinetic energy, and calculate mechanical power delivered by a torque.",
		readingMinutes: 10,
		objectiveIds: ["ap1.u6.t2.o1", "ap1.u6.t2.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Work Done by a Torque" },
			{ kind: "paragraph", text: "A force does work when it moves an object through a displacement along the force. For rotation, the analogous displacement is angular. If a constant torque acts on a body while it turns through an angular displacement, the torque does work equal to the product of the torque and the angular displacement. Only the component of torque along the rotation matters, and the sign of the work follows the sign of the torque relative to the rotation." },
			{ kind: "definition", term: "Work done by a torque", text: "The energy transferred to or from a rotating body by a torque acting through an angular displacement, W = τΔθ for constant torque. Positive work increases rotational kinetic energy; negative work decreases it. If the torque varies, the work is the area under the torque-versus-angle graph." },
			{ kind: "equation", latex: "W = \\tau\\Delta\\theta", caption: "Work done by a constant torque about a fixed axis. If torque and angular displacement have the same sign, the work is positive; if they oppose, the work is negative." },
			{ kind: "paragraph", text: "When the torque varies with angle, the work is the area under a graph of torque versus angular displacement. You do not need calculus for the AP Physics 1 treatment: rectangular and triangular areas, or an average torque, are enough for the situations you will meet. Positive work adds rotational kinetic energy; negative work removes it. For a rigid body with no other energy transfers, the rotational work-energy theorem is W_net = ΔK_rot." },
			{ kind: "equation", latex: "W_{\\text{net}} = \\Delta K_{\\text{rot}} = \\frac{1}{2}I\\omega_f^2 - \\frac{1}{2}I\\omega_i^2", caption: "Rotational work-energy theorem for a rigid body about a fixed axis. Internal torques do not change the total kinetic energy of a rigid body." },
			{ kind: "paragraph", text: "Power is the rate at which work is done. For rotation at angular speed ω under a torque τ, the mechanical power is P = τω. A motor with a large torque but a small angular speed may deliver less power than a low-torque motor spinning rapidly. At stall, where ω = 0, a motor delivers zero mechanical power even though it exerts a torque." },
			{ kind: "equation", latex: "P = \\tau\\omega", caption: "Instantaneous rotational power delivered by a torque. The result is in watts when torque is in N·m and angular speed is in rad/s." },
			{ kind: "table", caption: "Translational and rotational work-energy relationships", headers: ["Concept", "Translational form", "Rotational form"], rows: [["Work", "W = Fd cos θ", "W = τΔθ"], ["Power", "P = Fv", "P = τω"], ["Kinetic energy", "K = ½mv²", "K_rot = ½Iω²"], ["Work-energy theorem", "W_net = ΔK", "W_net = ΔK_rot"]] },
			{ kind: "example", title: "A grinding wheel brought up to speed", problem: "A grinding wheel with rotational inertia 0.50 kg·m² starts from rest. A constant torque of 6.0 N·m acts through an angular displacement of 8.0 rad. Find the work done, the final angular speed, and the power delivered at the final angular speed.", steps: [{ text: "Compute the work done by the constant torque.", latex: "W = \\tau\\Delta\\theta = (6.0)(8.0) = 48\\ \\text{J}" }, { text: "The work becomes rotational kinetic energy.", latex: "48 = \\frac{1}{2}(0.50)\\omega^2" }, { text: "Solve for the final angular speed.", latex: "\\omega^2 = 192 \\quad\\Rightarrow\\quad \\omega = 13.9\\ \\text{rad/s}" }, { text: "Compute the instantaneous power at that angular speed.", latex: "P = \\tau\\omega = (6.0)(13.9) = 83\\ \\text{W}" }], answer: "The torque does 48 J of work, the wheel reaches about 14 rad/s, and the power at that instant is about 83 W." },
			{ kind: "diagram", spec: { kind: "motion-graph", caption: "Torque versus angular displacement for the grinding wheel. The torque is constant, so the work is the rectangular area under the line: 6.0 N·m times 8.0 rad equals 48 J.", xLabel: "Angular displacement (rad)", yLabel: "Torque (N·m)", series: [{ label: "τ", points: [{ x: 0, y: 6 }, { x: 2, y: 6 }, { x: 4, y: 6 }, { x: 6, y: 6 }, { x: 8, y: 6 }] }] } },
			{ kind: "callout", tone: "warning", title: "A torque can exist without doing work", text: "Holding a heavy object steady requires an upward force, but the object does not move, so the force does no mechanical work on it. Likewise, a torque applied to a body that does not rotate through any angle transfers no mechanical energy to that body. Your muscles may consume chemical energy while holding a position, but that is a biological process, not mechanical work on the object." },
			{ kind: "simulation", simulationId: "spin", title: "Spin: apply a torque through an angle and track energy" },
			{ kind: "practice", familyIds: [], title: "Practice: rotational work, energy, and power" }
		],
		keyEquations: [
			{ latex: "W = \\tau\\Delta\\theta", description: "Work done by a constant torque through an angular displacement.", conditions: "Constant torque; angle in radians; torque and displacement about the same axis." },
			{ latex: "W_{\\text{net}} = \\Delta K_{\\text{rot}}", description: "Rotational work-energy theorem.", conditions: "Rigid body about a fixed axis; no other energy transfers." },
			{ latex: "P = \\tau\\omega", description: "Instantaneous mechanical power delivered by a torque.", conditions: "Torque and angular speed about the same axis." },
			{ latex: "P_{\\text{avg}} = \\frac{\\Delta W}{\\Delta t}", description: "Average power over a time interval.", conditions: "Work and time interval are known." },
			{ latex: "K_{\\text{rot}} = \\frac{1}{2}I\\omega^2", description: "Rotational kinetic energy used in the work-energy theorem.", conditions: "I about the rotation axis." }
		],
		misconceptions: [
			{ statement: "Applying a torque to an object always does work on it.", correction: "Work requires an angular displacement. A torque that holds an object in a fixed orientation, or a torque on an object that does not turn, does no mechanical work on that object." },
			{ statement: "The mechanical power of a motor depends only on its torque.", correction: "Power is P = τω, so it depends on both torque and angular speed. A motor held at stall can produce a large torque while delivering zero mechanical power because its angular speed is zero." },
			{ statement: "A net torque always increases an object's rotational kinetic energy.", correction: "A net torque in the direction of rotation increases rotational kinetic energy, but a net torque opposite the rotation decreases it. Brakes use exactly this kind of negative work." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 6, Torque and Work.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.4 and 10.5.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 10."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u6.l3",
		unitId: "ap1.u6",
		topicIds: ["ap1.u6.t3"],
		title: "Angular Momentum and Its Conservation",
		summary: "Define angular momentum and angular impulse, then use conservation of angular momentum when the net external torque on a system is zero.",
		readingMinutes: 11,
		objectiveIds: ["ap1.u6.t3.o1", "ap1.u6.t3.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "The Rotational Analog of Momentum" },
			{ kind: "paragraph", text: "Linear momentum measures how difficult it is to stop a moving object. Angular momentum measures how difficult it is to stop a rotating one. For a rigid body about a fixed axis, angular momentum is the product of rotational inertia and angular velocity. A figure skater spinning with arms extended has a large rotational inertia; pulling the arms in reduces that inertia, and the skater spins faster. The quantity that remains constant during the pull is angular momentum." },
			{ kind: "equation", latex: "L = I\\omega", caption: "Angular momentum of a rigid body about a fixed axis. The direction is along the axis, with a sign given by the right-hand rule; counterclockwise rotation is positive in the usual convention." },
			{ kind: "paragraph", text: "A net external torque changes angular momentum, just as a net force changes linear momentum. The change equals the angular impulse, the product of the net torque and the time interval over which it acts. If the torque varies, the angular impulse is the area under a torque-versus-time graph. This relationship is useful when a brief torque acts, such as a hand pushing a merry-go-round or a motor exerting a torque for a short time." },
			{ kind: "equation", latex: "\\Delta L = \\tau_{\\text{net}}\\Delta t", caption: "Angular impulse-momentum theorem for a constant net torque. With a varying torque, use the area under the τ-versus-t graph." },
			{ kind: "paragraph", text: "If the net external torque on a system about an axis is zero, the angular momentum about that axis is conserved. Internal torques can redistribute angular momentum among parts of the system, but they cannot change the total. This is why a skater can change angular speed by changing body shape, and why a dropped disk can slow a turntable while the total angular momentum stays fixed. The condition is zero net external torque, not zero net force: a planet in a circular orbit has a changing linear momentum because of gravity, but gravity produces no torque about the orbit's center." },
			{ kind: "equation", latex: "I_1\\omega_1 = I_2\\omega_2", caption: "Conservation of angular momentum for a system whose rotational inertia changes while the net external torque about the axis is zero." },
			{ kind: "example", title: "A disk dropped onto a rotating turntable", problem: "A turntable with rotational inertia 2.0 kg·m² spins at 3.0 rad/s about a frictionless vertical axle. A stationary disk with rotational inertia 1.0 kg·m² is dropped gently onto it and they rotate together. Find the final angular speed and the kinetic energy lost.", steps: [{ text: "Before the drop, the angular momentum is due only to the turntable.", latex: "L_i = I_1\\omega_1 = (2.0)(3.0) = 6.0\\ \\text{kg}\\cdot\\text{m}^2/\\text{s}" }, { text: "After the drop, both rotate together with total inertia I_1 + I_2.", latex: "L_f = (2.0 + 1.0)\\omega_f = 3.0\\omega_f" }, { text: "The axle is frictionless and external torques about it are negligible, so angular momentum is conserved.", latex: "3.0\\omega_f = 6.0 \\quad\\Rightarrow\\quad \\omega_f = 2.0\\ \\text{rad/s}" }, { text: "Compare the initial and final rotational kinetic energies.", latex: "K_i = \\frac{1}{2}(2.0)(3.0)^2 = 9.0\\ \\text{J},\\qquad K_f = \\frac{1}{2}(3.0)(2.0)^2 = 6.0\\ \\text{J}" }], answer: "The final angular speed is 2.0 rad/s, and 3.0 J of kinetic energy becomes thermal energy as the surfaces rub while coming to a common speed." },
			{ kind: "diagram", spec: { kind: "motion-graph", caption: "Angular velocity of the turntable versus time. While the dropped disk slips, friction briefly changes the angular speed. The external torque about the axle is negligible, so the area under a torque-time graph is zero and total angular momentum is constant.", xLabel: "Time (s)", yLabel: "Angular velocity (rad/s)", series: [{ label: "Turntable", points: [{ x: 0, y: 3 }, { x: 0.8, y: 3 }, { x: 1.0, y: 2 }, { x: 2.0, y: 2 }] }] } },
			{ kind: "definition", term: "Angular momentum of a particle", text: "For a particle moving along a straight line, angular momentum about a reference point is L = mvr sin θ, where θ is the angle between the position vector and the velocity. For circular motion this reduces to L = mvr = mr²ω. A particle moving directly toward or away from the reference point has zero angular momentum about that point because the position and velocity vectors are parallel or antiparallel." },
			{ kind: "paragraph", text: "Conservation of angular momentum does not imply conservation of kinetic energy. When a skater pulls her arms inward, her angular speed rises and her rotational kinetic energy increases; the extra energy comes from work done by her muscles. When two surfaces rub together and reach a common angular speed, as in the dropped-disk example, kinetic energy decreases and becomes thermal energy. Angular momentum is conserved in both cases because the net external torque is negligible, but kinetic energy is not." },
			{ kind: "callout", tone: "warning", title: "Conserved angular momentum does not mean conserved kinetic energy", text: "A system can conserve angular momentum while losing or gaining rotational kinetic energy. Internal torques can redistribute angular momentum and dissipative forces can convert kinetic energy to thermal energy. Always check the energy separately; do not assume that a collision or a shape change preserves both quantities." },
			{ kind: "simulation", simulationId: "spin", title: "Spin: change rotational inertia and watch angular speed" },
			{ kind: "practice", familyIds: [], title: "Practice: angular impulse and conservation of angular momentum" }
		],
		keyEquations: [
			{ latex: "L = I\\omega", description: "Angular momentum of a rigid body about a fixed axis.", conditions: "I about the same axis; sign convention for direction." },
			{ latex: "\\Delta L = \\tau_{\\text{net}}\\Delta t", description: "Angular impulse-momentum theorem for a constant net torque.", conditions: "Net external torque about the chosen axis." },
			{ latex: "I_1\\omega_1 = I_2\\omega_2", description: "Conservation of angular momentum when rotational inertia changes.", conditions: "Net external torque about the axis is zero." },
			{ latex: "L = mvr\\sin\\theta", description: "Angular momentum of a particle about a reference point.", conditions: "θ is the angle between the position vector and velocity; r is the distance to the reference point." },
			{ latex: "K_{\\text{rot}} = \\frac{L^2}{2I}", description: "Rotational kinetic energy expressed in terms of angular momentum.", conditions: "Rigid body with angular momentum L about the rotation axis." }
		],
		misconceptions: [
			{ statement: "Angular momentum is conserved whenever the net force on a system is zero.", correction: "The conservation condition is zero net external torque, not zero net force. A force can change linear momentum without changing angular momentum if its line of action passes through the axis." },
			{ statement: "A rotational collision that conserves angular momentum also conserves kinetic energy.", correction: "Angular momentum and kinetic energy are separate quantities. Two disks that rub together and reach a common angular speed conserve angular momentum but lose kinetic energy to thermal energy." },
			{ statement: "Angular momentum depends only on how fast an object spins.", correction: "Angular momentum is L = Iω, so it depends on both rotational inertia and angular speed. A massive, slowly spinning flywheel can have more angular momentum than a light object spinning rapidly." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 6, Angular Momentum and Angular Impulse.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.5-10.6.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 11."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	}
];
