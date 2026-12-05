import type { Lesson } from "../types";
export const unit5Lessons: readonly Lesson[] = [
	{
		id: "ap1.u5.l1",
		unitId: "ap1.u5",
		topicIds: ["ap1.u5.t1", "ap1.u5.t2"],
		title: "Rotational Kinematics and the Linear-Rotational Connection",
		summary: "Describe rotation with angular displacement, angular velocity, and angular acceleration, then connect those quantities to the tangential motion of points on a rigid body.",
		readingMinutes: 11,
		objectiveIds: ["ap1.u5.t1.o1", "ap1.u5.t1.o2", "ap1.u5.t2.o1", "ap1.u5.t2.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Rotation as a Single Coordinate" },
			{ kind: "paragraph", text: "A rigid body is a system whose parts keep fixed distances from one another. When such a body turns about a fixed axis, every point moves along a circle centered on that axis, but all points share one angular motion. Instead of tracking each point separately, we describe the whole body with an angle. This is the rotational version of using a single position coordinate for an object that translates." },
			{ kind: "definition", term: "Angular displacement", text: "The change in angular position, Δθ = θ_f − θ_i, measured in radians. By convention, counterclockwise rotation is positive and clockwise rotation is negative. One complete revolution is 2π rad." },
			{ kind: "equation", latex: "\\omega_{\\text{avg}} = \\frac{\\Delta\\theta}{\\Delta t}", caption: "Average angular velocity is the rate at which the angle changes. The instantaneous angular velocity is the value this ratio approaches as Δt becomes very small." },
			{ kind: "equation", latex: "\\alpha_{\\text{avg}} = \\frac{\\Delta\\omega}{\\Delta t}", caption: "Average angular acceleration is the rate at which angular velocity changes. A positive α means the rotation is becoming more counterclockwise, or less clockwise." },
			{ kind: "paragraph", text: "When angular acceleration is constant, rotation follows the same four patterns as constant linear acceleration. The symbols change, but the mathematical structure does not. Choosing the rotational equation that omits the quantity you neither know nor need is usually the fastest route to an answer." },
			{ kind: "table", caption: "Constant-acceleration relationships in linear and rotational form", headers: ["Quantity", "Linear", "Rotational"], rows: [["Velocity", "v = v₀ + at", "ω = ω₀ + αt"], ["Position", "Δx = v₀t + ½at²", "Δθ = ω₀t + ½αt²"], ["Velocity squared", "v² = v₀² + 2aΔx", "ω² = ω₀² + 2αΔθ"]] },
			{ kind: "callout", tone: "warning", title: "Same angular speed does not mean same speed", text: "All points on a rigid body share the same ω and α, but they do not share the same tangential speed. A point twice as far from the axis travels twice as far in one revolution, so its tangential speed is twice as large. The hub of a wheel and its rim turn together, yet the rim moves much faster." },
			{ kind: "example", title: "A wheel spinning up from rest", problem: "A wheel of radius 0.32 m starts from rest and reaches an angular speed of 12 rad/s in 4.0 s with constant angular acceleration. Find its angular acceleration, angular displacement, tangential acceleration at the rim, and the final speed of a point on the rim.", steps: [{ text: "List the known quantities: ω₀ = 0, ω = 12 rad/s, t = 4.0 s, and r = 0.32 m." }, { text: "Use the angular velocity equation to find α.", latex: "\\alpha = \\frac{\\omega - \\omega_0}{t} = \\frac{12 - 0}{4.0} = 3.0\\ \\text{rad/s}^2" }, { text: "Find the angular displacement with the constant-α position equation.", latex: "\\Delta\\theta = \\omega_0 t + \\frac{1}{2}\\alpha t^2 = 0 + \\frac{1}{2}(3.0)(4.0)^2 = 24\\ \\text{rad}" }, { text: "Convert angular displacement to revolutions.", latex: "\\frac{24\\ \\text{rad}}{2\\pi\\ \\text{rad/rev}} = 3.8\\ \\text{rev}" }, { text: "The tangential acceleration at the rim is rα.", latex: "a_t = r\\alpha = (0.32)(3.0) = 0.96\\ \\text{m/s}^2" }, { text: "The final tangential speed at the rim is rω.", latex: "v_t = r\\omega = (0.32)(12) = 3.84\\ \\text{m/s}" }], answer: "α = 3.0 rad/s², Δθ = 24 rad (about 3.8 revolutions), a_t = 0.96 m/s², and v_t = 3.8 m/s." },
			{ kind: "diagram", spec: { kind: "motion-graph", caption: "Angular velocity versus time for the wheel. The constant slope is the angular acceleration, 3.0 rad/s²; the area under the line is the angular displacement, 24 rad.", xLabel: "Time (s)", yLabel: "Angular velocity (rad/s)", series: [{ label: "ω", points: [{ x: 0, y: 0 }, { x: 1, y: 3 }, { x: 2, y: 6 }, { x: 3, y: 9 }, { x: 4, y: 12 }] }] } },
			{ kind: "paragraph", text: "For a point at distance r from the axis, arc length, tangential speed, and tangential acceleration are s = rθ, v_t = rω, and a_t = rα, with θ in radians. The point also has a centripetal acceleration a_c = v_t²/r = ω²r directed toward the axis. That centripetal acceleration changes the direction of the point's velocity, not its speed." },
			{ kind: "simulation", simulationId: "spin", title: "Spin: compare angular and tangential motion" },
			{ kind: "practice", familyIds: [], title: "Practice: rotational kinematics and linear-rotational relationships" }
		],
		keyEquations: [
			{ latex: "\\omega_{\\text{avg}} = \\frac{\\Delta\\theta}{\\Delta t}", description: "Average angular velocity; instantaneous ω is the small-time limit.", conditions: "Angle measured in radians." },
			{ latex: "\\alpha_{\\text{avg}} = \\frac{\\Delta\\omega}{\\Delta t}", description: "Average angular acceleration.", conditions: "Angle measured in radians." },
			{ latex: "\\omega = \\omega_0 + \\alpha t", description: "Angular velocity after time t at constant angular acceleration.", conditions: "Constant α." },
			{ latex: "\\Delta\\theta = \\omega_0 t + \\frac{1}{2}\\alpha t^2", description: "Angular displacement at constant angular acceleration.", conditions: "Constant α." },
			{ latex: "\\omega^2 = \\omega_0^2 + 2\\alpha\\Delta\\theta", description: "Relation between angular speed and angular displacement when time is not needed.", conditions: "Constant α." },
			{ latex: "s = r\\theta,\\quad v_t = r\\omega,\\quad a_t = r\\alpha", description: "Arc length and tangential motion of a point at radius r.", conditions: "θ in radians; rigid body rotating about a fixed axis." }
		],
		misconceptions: [
			{ statement: "Every point on a rotating rigid body has the same tangential speed.", correction: "All points share the same angular velocity and angular acceleration, but tangential speed is v_t = rω. A point farther from the axis moves through a larger circle and therefore has a larger tangential speed." },
			{ statement: "If angular velocity is zero, angular acceleration must also be zero.", correction: "Angular velocity and angular acceleration are separate quantities. At the instant a wheel starts from rest or reverses direction, ω can be zero while a net torque gives it a nonzero α." },
			{ statement: "Angles in degrees may be substituted directly into s = rθ and v = rω.", correction: "Those relations require radians. A radian is defined as arc length divided by radius, so the arc length comes out in the same length unit as r only when θ is in radians." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 5, Rotational Kinematics.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.1-10.3.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 10."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u5.l2",
		unitId: "ap1.u5",
		topicIds: ["ap1.u5.t3", "ap1.u5.t4"],
		title: "Torque and Rotational Inertia",
		summary: "Quantify the turning effect of a force with torque, then explain why the same torque produces different angular accelerations for different mass distributions.",
		readingMinutes: 12,
		objectiveIds: ["ap1.u5.t3.o1", "ap1.u5.t3.o2", "ap1.u5.t4.o1", "ap1.u5.t4.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "Torque: A Force Applied Off Center" },
			{ kind: "paragraph", text: "Pushing a door near its hinge barely turns it; pushing the same door near the handle turns it easily. The difference is not the force alone but where the force acts and in what direction. Torque measures the ability of a force to change an object's rotation about a chosen axis. The axis matters: the same force can produce different torques about different pivots." },
			{ kind: "equation", latex: "\\tau = rF\\sin\\theta", caption: "Torque is the product of the distance r from the axis to the point of application, the force magnitude F, and the sine of the angle θ between the position vector and the force. Counterclockwise torque is positive; clockwise torque is negative." },
			{ kind: "paragraph", text: "The factor sin θ selects the component of force perpendicular to the line from the axis. A force pointing directly away from or directly toward the axis has θ = 0° or 180°, so its torque is zero. Maximum torque occurs at θ = 90°, where the force is perpendicular to the position vector. Torque has units of newton-meters, N m. Those units are dimensionally the same as joules, but torque is not energy: torque describes a turning tendency, not a transfer of energy." },
			{ kind: "definition", term: "Lever arm", text: "The perpendicular distance from the axis to the line of action of the force, r⊥ = r sin θ. Torque can also be written τ = r⊥F. Extending the line of action of a force and measuring the perpendicular distance to the axis often makes a torque calculation easier." },
			{ kind: "diagram", spec: { kind: "free-body", caption: "A door viewed from above, hinged at its left edge. The 18 N push is perpendicular to the door and has the full door width as its lever arm. The 24 N push at 60° has lever arm r sin 60°. Forces acting at the hinge have zero lever arm.", bodyLabel: "Door viewed from above; hinge at left edge", forces: [{ label: "18 N perpendicular push", angleDeg: 90, magnitude: 18 }, { label: "24 N push at 60°", angleDeg: 60, magnitude: 24 }, { label: "Weight", angleDeg: 270, magnitude: 120 }, { label: "Hinge force", angleDeg: 180, magnitude: 90 }] } },
			{ kind: "paragraph", text: "A net torque changes angular motion, but how much angular acceleration results depends on how the object's mass is distributed around the axis. Two objects with the same mass can respond very differently. Rotational inertia, also called moment of inertia, measures resistance to angular acceleration. It is the rotational analog of mass, but it is not determined by mass alone: distance from the axis matters just as much." },
			{ kind: "equation", latex: "I = \\sum_i m_i r_i^2", caption: "Rotational inertia of a system of particles about a chosen axis. Each bit of mass contributes in proportion to the square of its distance from that axis. For continuous objects, the same idea is applied to every small piece of the body." },
			{ kind: "table", caption: "Rotational inertia for common shapes about the stated axis", headers: ["Object and axis", "Rotational inertia"], rows: [["Point mass at radius r", "mr²"], ["Hoop or thin cylindrical shell, central axis", "MR²"], ["Solid disk or solid cylinder, central axis", "½MR²"], ["Solid sphere, axis through center", "⅖MR²"], ["Thin rod, axis through center, perpendicular to rod", "(1/12)ML²"], ["Thin rod, axis through one end, perpendicular to rod", "(1/3)ML²"]] },
			{ kind: "example", title: "A falling rod pivoted at one end", problem: "A uniform rod of mass 3.0 kg and length 2.0 m is held horizontally and pivoted at one end. It is released from rest. Find the torque due to gravity about the pivot and the rod's initial angular acceleration.", steps: [{ text: "The rod's weight acts at its center of mass, which is halfway along the rod, 1.0 m from the pivot." }, { text: "The weight is perpendicular to the horizontal rod, so sin θ = 1.", latex: "\\tau_g = rF\\sin\\theta = (1.0)(3.0)(9.8)(1) = 29.4\\ \\text{N}\\cdot\\text{m}" }, { text: "For a thin rod about one end, use I = (1/3)mL².", latex: "I = \\frac{1}{3}(3.0)(2.0)^2 = 4.0\\ \\text{kg}\\cdot\\text{m}^2" }, { text: "Apply Newton's second law for rotation.", latex: "\\alpha = \\frac{\\tau_g}{I} = \\frac{29.4}{4.0} = 7.35\\ \\text{rad/s}^2" }], answer: "The gravitational torque is 29.4 N m, and the initial angular acceleration is about 7.4 rad/s² clockwise." },
			{ kind: "callout", tone: "warning", title: "Torque is not a force, and N m is not a joule", text: "Torque depends on force, distance, and angle, and it is measured in N m. Work is also measured in N m, but work requires a displacement along the force. A torque can exist while nothing rotates, in which case it transfers no energy. Calling torque a force, or reporting it in joules, hides that distinction." },
			{ kind: "simulation", simulationId: "spin", title: "Spin: change the axis and mass distribution" },
			{ kind: "practice", familyIds: [], title: "Practice: torque, lever arms, and rotational inertia" }
		],
		keyEquations: [
			{ latex: "\\tau = rF\\sin\\theta", description: "Torque about a chosen axis from a force applied at distance r.", conditions: "θ is the angle between the position vector and the force." },
			{ latex: "\\tau = r_{\\perp}F", description: "Equivalent torque expression using the lever arm r⊥.", conditions: "r⊥ is the perpendicular distance from the axis to the line of action." },
			{ latex: "I = \\sum_i m_i r_i^2", description: "Rotational inertia of a collection of particles.", conditions: "Distances measured from the chosen axis." },
			{ latex: "I_{\\text{hoop}} = MR^2", description: "Rotational inertia of a hoop or thin cylindrical shell about its central axis.", conditions: "Mass uniformly distributed at radius R." },
			{ latex: "I_{\\text{disk}} = \\frac{1}{2}MR^2", description: "Rotational inertia of a solid disk or cylinder about its central axis.", conditions: "Uniform density." },
			{ latex: "I_{\\text{sphere}} = \\frac{2}{5}MR^2", description: "Rotational inertia of a solid sphere about a diameter.", conditions: "Uniform density." },
			{ latex: "I_{\\text{rod, center}} = \\frac{1}{12}ML^2,\\quad I_{\\text{rod, end}} = \\frac{1}{3}ML^2", description: "Rotational inertia of a thin uniform rod about its center or about one end.", conditions: "Axis perpendicular to the rod." }
		],
		misconceptions: [
			{ statement: "Rotational inertia depends only on an object's mass.", correction: "Rotational inertia also depends on how that mass is distributed relative to the axis. A hoop and a solid disk of the same mass and radius have different rotational inertias because the hoop's mass lies farther from the axis." },
			{ statement: "A force applied at the pivot still produces a torque because the pivot is far from the object's center of mass.", correction: "Torque about an axis is zero when the force's line of action passes through that axis, because the lever arm is zero. Distance from the center of mass is irrelevant; distance from the chosen axis is what matters." },
			{ statement: "Torque is a form of energy, so it should be measured in joules.", correction: "Torque is measured in N m, but it is not energy. Work depends on the component of force along a displacement; torque depends on the perpendicular component of force relative to an axis." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 5, Torque and Rotational Inertia.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.3-10.4.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 10."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	},
	{
		id: "ap1.u5.l3",
		unitId: "ap1.u5",
		topicIds: ["ap1.u5.t5", "ap1.u5.t6"],
		title: "Rotational Equilibrium and Angular Acceleration",
		summary: "Use zero net torque to analyze balanced objects, then use net torque equals rotational inertia times angular acceleration to predict rotational motion.",
		readingMinutes: 12,
		objectiveIds: ["ap1.u5.t5.o1", "ap1.u5.t5.o2", "ap1.u5.t6.o1", "ap1.u5.t6.o2"],
		blocks: [
			{ kind: "heading", level: 2, text: "When Torques Cancel" },
			{ kind: "definition", term: "Rotational equilibrium", text: "The condition that the net external torque about an axis is zero, Στ = 0. If the net force is also zero, the object is in complete mechanical equilibrium. A balanced beam, a sign hanging from two cables, and a forearm held horizontally are analyzed by requiring the torques on one side of an axis to balance the torques on the other. Because the net torque is zero about every axis in equilibrium, choose an axis through an unknown force to eliminate it from the equation." },
			{ kind: "equation", latex: "\\sum \\tau = 0", caption: "Rotational equilibrium condition. Torques are summed with signs: counterclockwise positive and clockwise negative. The condition must hold about every axis when the object is in complete equilibrium." },
			{ kind: "paragraph", text: "Rotational equilibrium does not require the object to be at rest. A wheel turning at constant angular velocity has zero net torque, just as a car moving at constant velocity has zero net force. Static equilibrium means the object is also at rest; dynamic equilibrium means it moves with constant translational and angular velocity. In either case, zero net torque implies zero angular acceleration, not zero angular velocity." },
			{ kind: "example", title: "Balancing a loaded meter stick", problem: "A uniform meter stick of mass 0.20 kg is pivoted at the 40.0 cm mark. A 0.30 kg mass hangs at the 10.0 cm mark. Where must a 0.35 kg mass be placed to balance the stick?", steps: [{ text: "Choose the pivot at the 40.0 cm mark. The stick's weight acts at its center, the 50.0 cm mark, which is 0.100 m to the right." }, { text: "Compute the clockwise torque of the stick's weight.", latex: "\\tau_{\\text{stick}} = (0.20)(9.8)(0.100) = 0.196\\ \\text{N}\\cdot\\text{m}" }, { text: "The 0.30 kg mass is 0.300 m to the left, producing a counterclockwise torque.", latex: "\\tau_{\\text{left}} = (0.30)(9.8)(0.300) = 0.882\\ \\text{N}\\cdot\\text{m}" }, { text: "Let the 0.35 kg mass sit a distance d to the right of the pivot. Its clockwise torque plus the stick's torque must equal the left torque.", latex: "(0.35)(9.8)d + 0.196 = 0.882" }, { text: "Solve for d.", latex: "d = \\frac{0.882 - 0.196}{3.43} = 0.200\\ \\text{m}" }], answer: "Place the 0.35 kg mass 0.200 m to the right of the pivot, at the 60.0 cm mark." },
			{ kind: "callout", tone: "warning", title: "Equilibrium does not mean the object is at rest", text: "An object can have zero net torque and still rotate at constant angular velocity. Rotational equilibrium means zero angular acceleration, not zero angular speed. A wheel spinning steadily on a frictionless axle is in rotational equilibrium even though every point on it is moving." },
			{ kind: "heading", level: 2, text: "Newton's Second Law for Rotation" },
			{ kind: "equation", latex: "\\sum \\tau = I\\alpha", caption: "The net external torque about an axis equals the rotational inertia about that same axis times the angular acceleration. The angular acceleration has the same sign as the net torque." },
			{ kind: "paragraph", text: "This equation is the rotational analog of ΣF = ma. Only external torques count; internal forces between parts of a rigid body occur in equal and opposite pairs whose torques cancel. The rotational inertia must be computed about the same axis used for the torques. For a body rotating about a fixed axis, that axis is the natural choice. For a body that both translates and rotates, the equation applies about the center of mass, or about a fixed axis if the body is constrained to rotate about it." },
			{ kind: "table", caption: "Translational and rotational forms of Newton's second law", headers: ["Translational quantity", "Rotational quantity"], rows: [["Net force ΣF", "Net torque Στ"], ["Mass m", "Rotational inertia I"], ["Acceleration a", "Angular acceleration α"], ["ΣF = ma", "Στ = Iα"]] },
			{ kind: "example", title: "A hanging mass turns a solid pulley", problem: "A solid cylindrical pulley of mass 2.0 kg and radius 0.10 m rotates on a frictionless axle. A string wrapped around it hangs vertically and supports a 0.50 kg mass. The string does not slip. Find the acceleration of the hanging mass and the tension in the string.", steps: [{ text: "For the pulley, I = ½MR² = ½(2.0)(0.10)² = 0.010 kg m²." }, { text: "The tension exerts torque TR. With no slipping, α = a/R, so TR = I a/R² and T = (I/R²)a.", latex: "T = \\frac{0.010}{(0.10)^2}a = 1.0a" }, { text: "For the hanging mass, take downward as positive.", latex: "mg - T = ma \\quad\\Rightarrow\\quad (0.50)(9.8) - T = 0.50a" }, { text: "Substitute T = 1.0a and solve.", latex: "4.9 = 1.5a \\quad\\Rightarrow\\quad a = 3.27\\ \\text{m/s}^2" }, { text: "Find the tension from T = 1.0a.", latex: "T = 3.27\\ \\text{N}" }], answer: "The hanging mass accelerates downward at about 3.3 m/s², and the string tension is about 3.3 N, less than the 4.9 N weight." },
			{ kind: "diagram", spec: { kind: "free-body", caption: "Forces on the hanging mass. The tension is smaller than the weight because the mass accelerates downward. That same tension, applied at the pulley rim, produces the torque that angularly accelerates the pulley.", bodyLabel: "Hanging mass", forces: [{ label: "Tension", angleDeg: 90, magnitude: 3.3 }, { label: "Weight", angleDeg: 270, magnitude: 4.9 }] } },
			{ kind: "simulation", simulationId: "spin", title: "Spin: apply a torque and observe angular acceleration" },
			{ kind: "practice", familyIds: [], title: "Practice: rotational equilibrium and Στ = Iα" }
		],
		keyEquations: [
			{ latex: "\\sum \\tau = 0", description: "Rotational equilibrium condition.", conditions: "Net external torque about any axis is zero; complete equilibrium also requires ΣF = 0." },
			{ latex: "\\sum \\tau = I\\alpha", description: "Newton's second law for rotation.", conditions: "Torques and I about the same axis; fixed axis or center of mass." },
			{ latex: "a = R\\alpha", description: "Tangential acceleration of a point at radius R on a rotating body.", conditions: "No slipping between string and pulley." },
			{ latex: "\\tau_{\\text{net}} = \\tau_1 + \\tau_2 + \\cdots", description: "Net torque with counterclockwise positive and clockwise negative.", conditions: "All torques computed about the same axis." }
		],
		misconceptions: [
			{ statement: "An object in rotational equilibrium cannot be rotating.", correction: "Rotational equilibrium means zero net torque and therefore zero angular acceleration. The object may rotate at constant angular velocity, just as an object with zero net force may move at constant velocity." },
			{ statement: "The net torque must be checked only about the center of mass.", correction: "In complete equilibrium the net torque is zero about every axis, so you may choose whichever axis simplifies the calculation. For a body that is accelerating angularly, the equation Στ = Iα is applied about the fixed axis or about the center of mass." },
			{ statement: "Every force in a system contributes to the net torque in Στ = Iα.", correction: "Only external torques about the chosen axis appear. Internal forces come in action-reaction pairs whose torques cancel, and forces whose line of action passes through the axis have zero lever arm." }
		],
		sources: ["College Board. AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024. Unit 5, Rotational Equilibrium and Newton's Second Law in Rotational Form.", "OpenStax. College Physics 2e. Rice University, 2022. Sections 10.3 and 10.5.", "Serway and Jewett. Physics for Scientists and Engineers, 10th ed. Cengage, 2019. Chapter 10."],
		simulationIds: ["spin"],
		practiceFamilyIds: []
	}
];
