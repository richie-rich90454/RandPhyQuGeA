import type { Curriculum, CurriculumSource, CurriculumTopic, CurriculumUnit, LearningObjective, SciencePractice } from "./types";
interface ObjectiveSeed {
	readonly statement: string;
	readonly essentialKnowledge: readonly string[];
	readonly practices: readonly SciencePractice[];
}
interface TopicSeed {
	readonly title: string;
	readonly summary: string;
	readonly concepts: readonly string[];
	readonly equations: readonly string[];
	readonly lessons: readonly string[];
	readonly prerequisites: readonly string[];
	readonly boundaries: readonly string[];
	readonly objectives: readonly ObjectiveSeed[];
}
const objectiveStore: LearningObjective[] = [];
function makeTopic(unitNumber: number, topicNumber: number, seed: TopicSeed): CurriculumTopic {
	const id = `ap1.u${unitNumber}.t${topicNumber}`;
	const code = `${unitNumber}.${topicNumber}`;
	const objectiveIds = seed.objectives.map((objective, index) => {
		const objectiveId = `${id}.o${index + 1}`;
		objectiveStore.push({
			id: objectiveId,
			code: `AP1-${code}-O${index + 1}`,
			statement: objective.statement,
			topicId: id,
			essentialKnowledge: objective.essentialKnowledge,
			practices: objective.practices,
		});
		return objectiveId;
	});
	return {
		id,
		code,
		title: seed.title,
		unitId: `ap1.u${unitNumber}`,
		summary: seed.summary,
		conceptIds: seed.concepts,
		equationIds: seed.equations,
		lessonIds: seed.lessons,
		objectiveIds,
		prerequisites: seed.prerequisites,
		boundaries: seed.boundaries,
	};
}
function makeUnit(number: number, title: string, description: string, topics: readonly CurriculumTopic[]): CurriculumUnit {
	return {
		id: `ap1.u${number}`,
		number,
		code: `Unit ${number}`,
		title,
		description,
		topics,
		examWeight: "Not asserted in this register; consult the current CED weighting table for the examination year.",
	};
}
export const apPhysics1Source: CurriculumSource = {
	title: "AP Physics 1: Algebra-Based Course and Exam Description",
	publisher: "College Board",
	url: "https://apcentral.collegeboard.org/media/pdf/ap-physics-1-course-and-exam-description.pdf",
	effectiveYear: "2024 (effective Fall 2024)",
	retrieved: "2026-12-04",
	notes: "The eight-unit organization, unit titles, and topic register were reconciled to the AP Physics 1 CED effective Fall 2024 and to the RandPhyQuGeA master specification coverage register. Learning-objective statements, project objective codes, essential-knowledge paraphrases, concept slugs, prerequisites, and boundary notes are authored for this project and mapped to CED topics. They are not official College Board objective identifiers or verbatim CED text. Exam weighting, equation-sheet contents, and laboratory requirements must be verified against the current CED revision before release.",
};
const unit1Topics = [
	makeTopic(1, 1, {
		title: "Scalars and Vectors in One Dimension",
		summary: "Physical quantities divide into scalars, which have magnitude only, and vectors, which require both magnitude and direction. Along a single axis, a signed number is enough to specify a vector.",
		concepts: ["concept.kinematics.scalar", "concept.kinematics.vector", "concept.kinematics.vector-addition"],
		equations: ["eq.kinematics.vector-resultant-1d", "eq.kinematics.vector-components"],
		lessons: ["ap1.u1.l1"],
		prerequisites: [],
		boundaries: [
			"Only collinear vector addition and subtraction are developed in this topic.",
			"Resolution into perpendicular components and projectile motion are treated in topic 1.5.",
			"Vector calculus, cross products, and formal linear-algebra notation are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Distinguish scalar quantities from vector quantities and represent one-dimensional vectors using signed components.",
				essentialKnowledge: [
					"A scalar is fully specified by a magnitude and a unit, while a vector requires both magnitude and direction.",
					"Choosing a positive axis lets a single signed number encode the magnitude and direction of a one-dimensional vector.",
				],
				practices: ["representation.create", "mathematics.calculate"],
			},
			{
				statement: "Add and subtract collinear vectors and interpret the magnitude and sign of the resultant.",
				essentialKnowledge: [
					"Collinear vectors combine by adding signed components, and the sign of the sum identifies the direction of the resultant.",
					"Vector addition is commutative, and subtracting a vector is equivalent to adding its opposite.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(1, 2, {
		title: "Displacement, Velocity, and Acceleration",
		summary: "Displacement describes a change in position, velocity describes how quickly displacement changes, and acceleration describes how quickly velocity changes. Constant-acceleration kinematics links these quantities algebraically.",
		concepts: ["concept.kinematics.displacement", "concept.kinematics.velocity", "concept.kinematics.acceleration", "concept.kinematics.constant-acceleration"],
		equations: ["eq.kinematics.average-velocity", "eq.kinematics.average-acceleration", "eq.kinematics.velocity-time", "eq.kinematics.position-time", "eq.kinematics.velocity-squared"],
		lessons: ["ap1.u1.l1"],
		prerequisites: ["ap1.u1.t1"],
		boundaries: [
			"The algebraic kinematic equations apply only when acceleration is constant.",
			"When acceleration changes, graphs, average rates, or piecewise analysis must be used instead of a single constant-acceleration equation.",
			"Calculus-based definitions and derivations are not required; average rates and graphical reasoning are the expected tools.",
		],
		objectives: [
			{
				statement: "Distinguish displacement from distance traveled and calculate average velocity from a change in position.",
				essentialKnowledge: [
					"Displacement is the change in position and depends only on the initial and final positions, while distance traveled is the scalar path length.",
					"Average velocity is displacement divided by the elapsed time, so its sign carries directional information.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Describe acceleration as the rate of change of velocity and apply constant-acceleration kinematic relationships.",
				essentialKnowledge: [
					"Acceleration is the change in velocity divided by the time interval and can arise from a change in speed, a change in direction, or both.",
					"The kinematic equations v = v0 + at, x = x0 + v0t + at^2/2, and v^2 = v0^2 + 2a(x - x0) are valid only for constant acceleration.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(1, 3, {
		title: "Representing Motion",
		summary: "Position-time, velocity-time, and acceleration-time graphs are interchangeable representations of the same motion. Slopes and areas connect the graphs quantitatively.",
		concepts: ["concept.kinematics.motion-graph", "concept.kinematics.slope", "concept.kinematics.area"],
		equations: ["eq.kinematics.average-velocity", "eq.kinematics.velocity-time", "eq.kinematics.position-time"],
		lessons: ["ap1.u1.l2"],
		prerequisites: ["ap1.u1.t2"],
		boundaries: [
			"Graph analysis is limited to one-dimensional motion described by line segments or simple curves.",
			"Areas are computed from triangles, rectangles, and trapezoids; formal integration is not required.",
			"Graph sketches are expected to show correct signs, intercepts, and qualitative curvature rather than artistic precision.",
		],
		objectives: [
			{
				statement: "Interpret position-time and velocity-time graphs to extract velocity, acceleration, and displacement.",
				essentialKnowledge: [
					"The slope of a position-time graph gives velocity, and the slope of a velocity-time graph gives acceleration.",
					"The area between a velocity-time graph and the time axis gives displacement, with area below the axis counted as negative displacement.",
				],
				practices: ["representation.graph", "mathematics.calculate"],
			},
			{
				statement: "Construct qualitative and quantitative motion graphs consistent with a physical description.",
				essentialKnowledge: [
					"Constant velocity appears as a straight position-time line and a horizontal velocity-time line.",
					"Constant nonzero acceleration appears as a parabolic position-time curve and a straight velocity-time line.",
				],
				practices: ["representation.create", "argumentation.justify"],
			},
		],
	}),
	makeTopic(1, 4, {
		title: "Reference Frames and Relative Motion",
		summary: "Position, velocity, and acceleration measurements depend on the reference frame. For frames moving at constant velocity relative to each other, velocities combine by vector addition.",
		concepts: ["concept.kinematics.reference-frame", "concept.kinematics.relative-velocity", "concept.kinematics.inertial-frame"],
		equations: ["eq.kinematics.relative-velocity"],
		lessons: ["ap1.u1.l2"],
		prerequisites: ["ap1.u1.t2", "ap1.u1.t3"],
		boundaries: [
			"Quantitative relative-motion analysis is limited to frames moving at constant velocity relative to one another.",
			"Accelerating frames and fictitious forces are not analyzed quantitatively in AP Physics 1.",
			"Relativistic velocity addition and the invariance of the speed of light are outside this course.",
		],
		objectives: [
			{
				statement: "Explain how observations of motion depend on the choice of reference frame.",
				essentialKnowledge: [
					"A reference frame is a coordinate system plus a state of motion from which positions and velocities are measured.",
					"An inertial frame moves at constant velocity relative to another inertial frame, so observers in both frames measure the same acceleration.",
				],
				practices: ["argumentation.claim", "representation.create"],
			},
			{
				statement: "Apply vector velocity addition to relate velocities measured in different inertial frames.",
				essentialKnowledge: [
					"The velocity of an object relative to frame A equals its velocity relative to frame B plus the velocity of B relative to A.",
					"In two dimensions the relative-velocity relation is applied separately to perpendicular components.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
		],
	}),
	makeTopic(1, 5, {
		title: "Vectors and Motion in Two Dimensions",
		summary: "Two-dimensional motion is analyzed by resolving vectors into perpendicular components. Projectile motion combines constant horizontal velocity with constant vertical acceleration.",
		concepts: ["concept.kinematics.vector-component", "concept.kinematics.projectile", "concept.kinematics.independence-of-motion"],
		equations: ["eq.kinematics.vector-components", "eq.kinematics.vector-magnitude", "eq.kinematics.projectile-x", "eq.kinematics.projectile-y"],
		lessons: ["ap1.u1.l3"],
		prerequisites: ["ap1.u1.t1", "ap1.u1.t2"],
		boundaries: [
			"Projectile problems neglect air resistance and treat g as constant near Earth's surface.",
			"The horizontal and vertical motions are independent except for sharing the same time variable.",
			"Curvilinear motion with a speed-dependent drag force or a rotating Earth is outside the quantitative scope.",
		],
		objectives: [
			{
				statement: "Resolve vectors into perpendicular components and reconstruct magnitude and direction from components.",
				essentialKnowledge: [
					"A vector of magnitude v at angle theta has components v cos theta and v sin theta when theta is measured from the positive x-axis.",
					"The magnitude is the square root of the sum of the squared components, and the direction requires quadrant checking.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Analyze projectile motion by treating horizontal and vertical motions independently.",
				essentialKnowledge: [
					"With air resistance neglected, the horizontal acceleration is zero and the vertical acceleration is g downward.",
					"The same time coordinate applies to the horizontal and vertical equations, which links the two component motions.",
				],
				practices: ["mathematics.calculate", "mathematics.predict", "argumentation.justify"],
			},
		],
	}),
];
const unit2Topics = [
	makeTopic(2, 1, {
		title: "Systems and Center of Mass",
		summary: "A system is the collection of objects chosen for analysis. External forces change the motion of the system as a whole, and the center of mass summarizes the mass-weighted average position.",
		concepts: ["concept.dynamics.system", "concept.dynamics.external-force", "concept.dynamics.center-of-mass"],
		equations: ["eq.dynamics.center-of-mass"],
		lessons: ["ap1.u2.l1"],
		prerequisites: ["ap1.u1.t2"],
		boundaries: [
			"Center-of-mass calculations are limited to discrete particles and simple symmetric objects.",
			"Center-of-mass integrals and calculus-based derivations are not required.",
			"For irregular extended bodies, center-of-mass information is supplied or treated qualitatively.",
		],
		objectives: [
			{
				statement: "Define a system and distinguish internal forces from external forces.",
				essentialKnowledge: [
					"The choice of system determines which forces are internal and which are external.",
					"Internal forces occur in third-law pairs and cannot change the total momentum of the system by themselves.",
				],
				practices: ["argumentation.claim", "representation.create"],
			},
			{
				statement: "Calculate the center of mass of a system of particles and explain how it represents the system's motion.",
				essentialKnowledge: [
					"The center-of-mass coordinate is the mass-weighted average of the particle positions.",
					"The center of mass of a system accelerates as if all external forces acted at that point on the total mass.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(2, 2, {
		title: "Forces and Free-Body Diagrams",
		summary: "A force is an interaction that can change an object's motion or shape. Free-body diagrams isolate one system and show every external force acting on it.",
		concepts: ["concept.dynamics.force", "concept.dynamics.free-body-diagram", "concept.dynamics.net-force"],
		equations: ["eq.dynamics.newton-second", "eq.dynamics.weight"],
		lessons: ["ap1.u2.l1"],
		prerequisites: ["ap1.u1.t5"],
		boundaries: [
			"Forces are treated as vectors applied to a particle or to the center of mass unless rotation is the focus.",
			"Free-body diagrams show forces on one chosen object, never forces exerted by that object on others.",
			"Deformation, stress, and elasticity beyond ideal springs are outside the quantitative scope.",
		],
		objectives: [
			{
				statement: "Identify the forces acting on an object and represent them in a free-body diagram.",
				essentialKnowledge: [
					"Contact forces arise from physical contact, while long-range forces such as gravity act without contact.",
					"Each force arrow in a free-body diagram should indicate the direction of the force and be labeled by its source and type.",
				],
				practices: ["representation.create", "argumentation.claim"],
			},
			{
				statement: "Resolve forces into components and determine the net force on a system.",
				essentialKnowledge: [
					"The net force is the vector sum of all external forces acting on the chosen system.",
					"Perpendicular components are summed independently, and a zero component sum in one direction does not imply zero net force overall.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
		],
	}),
	makeTopic(2, 3, {
		title: "Newton's Third Law",
		summary: "Every interaction produces equal-magnitude, opposite-direction forces on the two interacting objects. These forces act on different objects and therefore never cancel within one free-body diagram.",
		concepts: ["concept.dynamics.interaction-pair", "concept.dynamics.newton-third-law"],
		equations: ["eq.dynamics.newton-third"],
		lessons: ["ap1.u2.l1"],
		prerequisites: ["ap1.u2.t2"],
		boundaries: [
			"All force pairs, including gravitational and normal forces, are treated as simultaneous interactions.",
			"Fields transmit interactions in this course, but field-theory formalism is not required.",
			"Third-law pairs are always the same type of force and always act on two different objects.",
		],
		objectives: [
			{
				statement: "Identify interaction pairs and explain why they do not cancel.",
				essentialKnowledge: [
					"Third-law pairs are equal in magnitude, opposite in direction, and act on different objects.",
					"Forces can sum to zero only when they act on the same object, so an interaction pair never cancels in a single free-body diagram.",
				],
				practices: ["argumentation.justify", "representation.create"],
			},
			{
				statement: "Apply Newton's third law to explain the motion of interacting objects.",
				essentialKnowledge: [
					"Equal forces produce unequal accelerations when the interacting objects have different masses.",
					"Propulsion by pushing on a surrounding medium, such as a swimmer pushing water, is explained by an interaction pair.",
				],
				practices: ["argumentation.claim", "mathematics.compare"],
			},
		],
	}),
	makeTopic(2, 4, {
		title: "Newton's First Law",
		summary: "An object's velocity remains constant when the net force on it is zero. This law defines inertia and identifies the inertial frames in which Newton's laws hold.",
		concepts: ["concept.dynamics.inertia", "concept.dynamics.equilibrium", "concept.dynamics.inertial-frame"],
		equations: ["eq.dynamics.newton-first"],
		lessons: ["ap1.u2.l2"],
		prerequisites: ["ap1.u2.t2", "ap1.u2.t3"],
		boundaries: [
			"Quantitative analysis is limited to inertial reference frames.",
			"Fictitious forces in accelerating frames are not required, although qualitative discussion is permitted.",
			"Equilibrium includes both rest and uniform motion; it does not require zero velocity.",
		],
		objectives: [
			{
				statement: "Explain inertia and the condition for constant velocity in an inertial frame.",
				essentialKnowledge: [
					"Mass is a measure of inertia, the tendency of an object to resist changes in velocity.",
					"In an inertial frame, the velocity of an object is constant exactly when the net external force on it is zero.",
				],
				practices: ["argumentation.claim", "argumentation.justify"],
			},
			{
				statement: "Use equilibrium conditions to analyze objects at rest or moving with constant velocity.",
				essentialKnowledge: [
					"Translational equilibrium requires the net force to be zero in every direction.",
					"An object moving at constant velocity is in equilibrium even though it is not at rest.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
		],
	}),
	makeTopic(2, 5, {
		title: "Newton's Second Law",
		summary: "The net external force on a system equals its mass times its acceleration. Component equations turn free-body diagrams into quantitative predictions.",
		concepts: ["concept.dynamics.newton-second-law", "concept.dynamics.acceleration", "concept.dynamics.mass"],
		equations: ["eq.dynamics.newton-second", "eq.dynamics.newton-first", "eq.dynamics.weight"],
		lessons: ["ap1.u2.l2"],
		prerequisites: ["ap1.u2.t4"],
		boundaries: [
			"The mass of the system is treated as constant.",
			"Motion is limited to translation; rotational acceleration is treated in Unit 5.",
			"Variable forces are handled graphically or with average values, not with differential equations.",
		],
		objectives: [
			{
				statement: "Relate the net force on a system to its mass and acceleration.",
				essentialKnowledge: [
					"The acceleration of a system is proportional to the net external force and inversely proportional to its mass.",
					"Acceleration is parallel to the net force, while velocity may point in a different direction.",
				],
				practices: ["mathematics.derive", "argumentation.justify"],
			},
			{
				statement: "Solve dynamics problems using free-body diagrams and component equations.",
				essentialKnowledge: [
					"Newton's second law is applied independently along perpendicular axes.",
					"Unknown forces such as tension or a normal force are determined by combining the component equations with constraints on the motion.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(2, 6, {
		title: "Gravitational Force",
		summary: "Every pair of masses attracts with a force proportional to each mass and inversely proportional to the square of their separation. Near a planet, this interaction produces a nearly constant gravitational field.",
		concepts: ["concept.dynamics.gravitational-force", "concept.dynamics.gravitational-field", "concept.dynamics.weight"],
		equations: ["eq.dynamics.gravitational-force", "eq.dynamics.gravitational-field", "eq.dynamics.weight"],
		lessons: ["ap1.u2.l2"],
		prerequisites: ["ap1.u2.t5"],
		boundaries: [
			"Gravitational force calculations assume point masses or spherically symmetric bodies.",
			"Near-surface problems may use constant g, while larger-distance problems require the inverse-square law.",
			"Orbital mechanics and Kepler's laws are not developed quantitatively in this unit.",
		],
		objectives: [
			{
				statement: "Apply Newton's law of universal gravitation to pairs of masses.",
				essentialKnowledge: [
					"The gravitational force is proportional to the product of the masses and inversely proportional to the square of the center-to-center distance.",
					"Gravitational forces form third-law pairs even when the masses are unequal.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
			{
				statement: "Relate gravitational field strength to mass and distance, and distinguish weight from mass.",
				essentialKnowledge: [
					"The gravitational field strength of a spherically symmetric body is GM/r^2 and is measured in N/kg or m/s^2.",
					"Weight is the gravitational force on an object and depends on the local field, while mass is an intrinsic measure of inertia.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(2, 7, {
		title: "Kinetic and Static Friction",
		summary: "Friction is a contact interaction parallel to a surface that opposes relative sliding or its tendency. Static friction adjusts up to a maximum, while kinetic friction has a nearly constant magnitude during sliding.",
		concepts: ["concept.dynamics.static-friction", "concept.dynamics.kinetic-friction", "concept.dynamics.normal-force"],
		equations: ["eq.friction.static", "eq.friction.kinetic"],
		lessons: ["ap1.u2.l3"],
		prerequisites: ["ap1.u2.t2", "ap1.u2.t5"],
		boundaries: [
			"Friction is modeled as independent of contact area and sliding speed for the dry surfaces considered.",
			"Coefficients of friction are treated as given constants.",
			"Rolling resistance, viscous drag, and stick-slip oscillations are outside the quantitative scope.",
		],
		objectives: [
			{
				statement: "Distinguish static friction from kinetic friction and determine when each applies.",
				essentialKnowledge: [
					"Static friction acts when surfaces are not sliding relative to each other and can have any magnitude up to mu_s N.",
					"Kinetic friction acts during relative sliding and has magnitude mu_k N, directed opposite the relative sliding.",
				],
				practices: ["argumentation.claim", "mathematics.calculate"],
			},
			{
				statement: "Apply friction models to predict motion or the threshold of slipping.",
				essentialKnowledge: [
					"Slipping begins when the required static friction exceeds its maximum value.",
					"The normal force must be determined from the perpendicular force balance rather than assumed equal to the weight.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(2, 8, {
		title: "Spring Forces",
		summary: "An ideal spring exerts a restoring force opposite its displacement from equilibrium and proportional to that displacement. The spring constant measures the stiffness.",
		concepts: ["concept.dynamics.spring-force", "concept.dynamics.hookes-law", "concept.dynamics.equilibrium-position"],
		equations: ["eq.spring.force"],
		lessons: ["ap1.u2.l3"],
		prerequisites: ["ap1.u2.t2"],
		boundaries: [
			"Ideal springs are massless and obey Hooke's law within their elastic limit.",
			"The displacement is measured from the relaxed length, not from an arbitrary coordinate origin.",
			"Series and parallel spring combinations are not a required quantitative topic.",
		],
		objectives: [
			{
				statement: "Describe the direction and magnitude of an ideal spring force.",
				essentialKnowledge: [
					"An ideal spring exerts a force opposite the displacement from equilibrium, with magnitude proportional to the displacement.",
					"The spring constant k has units of N/m and measures the stiffness of the spring.",
				],
				practices: ["representation.create", "argumentation.justify"],
			},
			{
				statement: "Apply Hooke's law in equilibrium and dynamics contexts.",
				essentialKnowledge: [
					"In equilibrium, the spring force balances the other forces acting on the attached object.",
					"When the spring force is not balanced, it contributes to the net force and therefore to acceleration.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(2, 9, {
		title: "Circular Motion",
		summary: "An object moving along a circular path at constant speed still accelerates because its velocity direction changes. The inward radial component of the net force provides this centripetal acceleration.",
		concepts: ["concept.dynamics.centripetal-acceleration", "concept.dynamics.centripetal-force", "concept.dynamics.uniform-circular-motion"],
		equations: ["eq.circular.centripetal-acceleration", "eq.circular.centripetal-force", "eq.circular.period"],
		lessons: ["ap1.u2.l3"],
		prerequisites: ["ap1.u2.t5", "ap1.u1.t5"],
		boundaries: [
			"Quantitative analysis in this topic is limited to uniform circular motion with constant speed.",
			"Nonuniform circular motion with a tangential acceleration is outside the scope of this topic and is addressed only through energy extensions in later units.",
			"Centripetal force is treated as the radial component of real forces, never as an additional interaction.",
		],
		objectives: [
			{
				statement: "Explain why an object in uniform circular motion accelerates toward the center.",
				essentialKnowledge: [
					"Velocity is tangent to the circular path, so its direction changes continuously even when its magnitude is constant.",
					"The centripetal acceleration has magnitude v^2/r and points toward the center of the circle.",
				],
				practices: ["argumentation.claim", "representation.create"],
			},
			{
				statement: "Analyze the forces that provide centripetal acceleration in circular motion.",
				essentialKnowledge: [
					"The inward radial component of the net force equals mv^2/r and may be supplied by tension, friction, gravity, a normal force, or a combination.",
					"The tangential component of the net force is zero in uniform circular motion.",
				],
				practices: ["mathematics.calculate", "argumentation.justify", "questioning.design"],
			},
		],
	}),
];
const unit3Topics = [
	makeTopic(3, 1, {
		title: "Translational Kinetic Energy",
		summary: "Translational kinetic energy is the energy associated with the motion of an object's center of mass. It is a scalar proportional to mass and to the square of speed.",
		concepts: ["concept.energy.kinetic", "concept.energy.scalar", "concept.energy.units"],
		equations: ["eq.energy.kinetic"],
		lessons: ["ap1.u3.l1"],
		prerequisites: ["ap1.u1.t2"],
		boundaries: [
			"Only translational kinetic energy is developed in this topic; rotational kinetic energy appears in Unit 6.",
			"Relativistic kinetic energy is outside AP Physics 1.",
			"Internal thermal energy is not tracked at the molecular level; changes are treated as energy transfers.",
		],
		objectives: [
			{
				statement: "Define and calculate translational kinetic energy for a moving object or system.",
				essentialKnowledge: [
					"Kinetic energy equals one half the mass times the square of the speed and is always nonnegative.",
					"Doubling the speed multiplies kinetic energy by four, while doubling the mass doubles it.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
			{
				statement: "Compare kinetic energies of objects and explain why kinetic energy is a scalar rather than a vector.",
				essentialKnowledge: [
					"Two objects with equal momentum can have different kinetic energies when their masses differ.",
					"Kinetic energy depends on the square of speed, so the direction of motion does not enter the formula.",
				],
				practices: ["mathematics.compare", "argumentation.justify"],
			},
		],
	}),
	makeTopic(3, 2, {
		title: "Work",
		summary: "Work is the energy transferred to or from a system by a force acting through a displacement. Only the force component along the displacement contributes, and the net work equals the change in kinetic energy.",
		concepts: ["concept.energy.work", "concept.energy.work-energy-theorem", "concept.energy.negative-work"],
		equations: ["eq.work.constant-force", "eq.work.net", "eq.circular.centripetal-force"],
		lessons: ["ap1.u3.l1"],
		prerequisites: ["ap1.u3.t1", "ap1.u2.t5"],
		boundaries: [
			"The expression W = Fd cos theta applies to a constant force over a straight displacement.",
			"Variable forces are analyzed through graph areas or average forces rather than line integrals.",
			"Work done by a force perpendicular to the displacement, including the centripetal force in uniform circular motion, is zero.",
		],
		objectives: [
			{
				statement: "Calculate the work done by a constant force, including the sign of the work.",
				essentialKnowledge: [
					"Work equals the product of force, displacement magnitude, and the cosine of the angle between them.",
					"Work is positive when the force has a component along the displacement, negative when it opposes the displacement, and zero when perpendicular.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Apply the work-energy theorem to relate net work and change in kinetic energy.",
				essentialKnowledge: [
					"The net work done on a system equals its change in kinetic energy.",
					"Individual forces may do work that cancels in the net work, so the work-energy theorem uses the sum of all work contributions.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(3, 3, {
		title: "Potential Energy",
		summary: "Potential energy is energy stored in a system because of the configuration of its interacting parts. Gravitational and elastic potential energies are the two forms used in AP Physics 1.",
		concepts: ["concept.energy.potential", "concept.energy.gravitational-potential", "concept.energy.elastic-potential"],
		equations: ["eq.energy.gravitational-potential", "eq.energy.spring-potential"],
		lessons: ["ap1.u3.l2"],
		prerequisites: ["ap1.u3.t2", "ap1.u2.t6", "ap1.u2.t8"],
		boundaries: [
			"Gravitational potential energy uses the near-surface approximation with constant g.",
			"Elastic potential energy is limited to ideal springs obeying Hooke's law.",
			"The universal gravitational potential energy -GMm/r and calculus-based potential functions are outside this course.",
		],
		objectives: [
			{
				statement: "Calculate gravitational potential energy for a system near a planet's surface and interpret the choice of reference level.",
				essentialKnowledge: [
					"Gravitational potential energy equals mgh when h is measured from a chosen reference height and g is approximately constant.",
					"Only changes in potential energy affect the motion, so the zero reference may be placed wherever convenient.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
			{
				statement: "Calculate elastic potential energy stored in an ideal spring.",
				essentialKnowledge: [
					"Elastic potential energy equals kx^2/2, where x is the displacement from the relaxed length.",
					"The stored energy depends on the square of the displacement, so doubling the stretch quadruples the energy.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(3, 4, {
		title: "Conservation of Energy",
		summary: "For an isolated system with only conservative internal forces doing work, total mechanical energy is constant. Nonconservative forces such as friction transfer energy between mechanical and other forms.",
		concepts: ["concept.energy.conservation", "concept.energy.mechanical-energy", "concept.energy.nonconservative-work", "concept.energy.system-boundary"],
		equations: ["eq.energy.mechanical", "eq.energy.conservation", "eq.energy.work-nonconservative", "eq.energy.kinetic", "eq.energy.gravitational-potential", "eq.energy.spring-potential"],
		lessons: ["ap1.u3.l2"],
		prerequisites: ["ap1.u3.t1", "ap1.u3.t2", "ap1.u3.t3"],
		boundaries: [
			"Energy accounting is limited to mechanical, elastic, and thermal energy transfers described in the course.",
			"Thermal energy is treated as an increase in internal energy, not as a microscopic kinetic calculation.",
			"Rotational kinetic energy is not included until Unit 6, and thermodynamic processes are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Define the system and identify conservative and nonconservative forces in an energy analysis.",
				essentialKnowledge: [
					"Choosing the system determines whether a force stores potential energy or does external work.",
					"Gravity and ideal spring forces are conservative within the model, while kinetic friction is nonconservative.",
				],
				practices: ["representation.create", "argumentation.claim"],
			},
			{
				statement: "Apply conservation of energy and the work-nonconservative relation to analyze motion.",
				essentialKnowledge: [
					"When no nonconservative force does work, the sum of kinetic and potential energy is constant.",
					"The work done by nonconservative forces equals the change in mechanical energy, which is negative when friction removes mechanical energy.",
				],
				practices: ["mathematics.calculate", "mathematics.predict", "argumentation.justify"],
			},
		],
	}),
	makeTopic(3, 5, {
		title: "Power",
		summary: "Power is the rate at which work is done or energy is transferred. Average power uses a time interval, while instantaneous power can be expressed as the product of force and velocity.",
		concepts: ["concept.energy.power", "concept.energy.rate", "concept.energy.instantaneous-power"],
		equations: ["eq.energy.power", "eq.energy.power-force"],
		lessons: ["ap1.u3.l3"],
		prerequisites: ["ap1.u3.t2"],
		boundaries: [
			"Power calculations use constant or average forces unless an instantaneous value is explicitly requested.",
			"Electrical power, thermodynamic efficiency, and energy-cost calculations are outside AP Physics 1.",
			"The watt is treated as a derived unit equal to one joule per second.",
		],
		objectives: [
			{
				statement: "Calculate average power from work or energy transfer over a time interval.",
				essentialKnowledge: [
					"Average power equals the work done divided by the elapsed time.",
					"The same power can be delivered by a small force over a long time or a large force over a short time.",
				],
				practices: ["mathematics.calculate", "mathematics.compare"],
			},
			{
				statement: "Relate instantaneous power to force and velocity.",
				essentialKnowledge: [
					"Instantaneous power equals Fv cos theta, the component of force along the velocity multiplied by the speed.",
					"For a force perpendicular to the velocity, the instantaneous power is zero.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
];
const unit4Topics = [
	makeTopic(4, 1, {
		title: "Linear Momentum",
		summary: "Linear momentum is a vector quantity equal to mass times velocity. It measures how difficult an object is to stop and is distinct from kinetic energy.",
		concepts: ["concept.momentum.linear-momentum", "concept.momentum.vector", "concept.momentum.momentum-vs-energy"],
		equations: ["eq.momentum.definition"],
		lessons: ["ap1.u4.l1"],
		prerequisites: ["ap1.u1.t2", "ap1.u3.t1"],
		boundaries: [
			"Momentum is treated nonrelativistically, with mass independent of speed.",
			"Only linear momentum is developed here; angular momentum appears in Unit 6.",
			"Momentum is a vector, so opposite directions require opposite signs.",
		],
		objectives: [
			{
				statement: "Define linear momentum as a vector and calculate it for objects and systems.",
				essentialKnowledge: [
					"Linear momentum equals mass times velocity and points in the direction of the velocity.",
					"The total momentum of a system is the vector sum of the momenta of its parts.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Compare momentum and kinetic energy for objects with different masses and speeds.",
				essentialKnowledge: [
					"Momentum is proportional to speed, while kinetic energy is proportional to the square of speed.",
					"Two objects can have equal momentum but different kinetic energies, or equal kinetic energy but different momentum magnitudes.",
				],
				practices: ["mathematics.compare", "argumentation.justify"],
			},
		],
	}),
	makeTopic(4, 2, {
		title: "Change in Momentum and Impulse",
		summary: "Impulse is the product of an average force and the time over which it acts. The impulse delivered to a system equals its change in momentum.",
		concepts: ["concept.momentum.impulse", "concept.momentum.impulse-momentum-theorem", "concept.momentum.force-time-graph"],
		equations: ["eq.momentum.impulse", "eq.momentum.impulse-momentum"],
		lessons: ["ap1.u4.l1"],
		prerequisites: ["ap1.u4.t1", "ap1.u2.t5"],
		boundaries: [
			"Impulse is computed with an average force or from the area under a force-time graph.",
			"Time-dependent forces are not analyzed with differential equations.",
			"Impulse is a vector, and its direction equals the direction of the momentum change.",
		],
		objectives: [
			{
				statement: "Calculate impulse from force and time or from the area under a force-time graph.",
				essentialKnowledge: [
					"Impulse equals the average force multiplied by the contact time and carries the direction of that force.",
					"The area under a force-time graph equals the impulse delivered by that force.",
				],
				practices: ["mathematics.calculate", "representation.graph"],
			},
			{
				statement: "Apply the impulse-momentum theorem to explain changes in motion.",
				essentialKnowledge: [
					"The impulse delivered to a system equals its change in momentum.",
					"Extending the contact time for a given momentum change reduces the average force, which explains safety features such as airbags.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(4, 3, {
		title: "Conservation of Linear Momentum",
		summary: "The total momentum of an isolated system is constant. Internal interactions redistribute momentum among the parts but cannot change the total.",
		concepts: ["concept.momentum.conservation", "concept.momentum.isolated-system", "concept.momentum.external-impulse"],
		equations: ["eq.momentum.conservation"],
		lessons: ["ap1.u4.l2"],
		prerequisites: ["ap1.u4.t1", "ap1.u4.t2", "ap1.u2.t3"],
		boundaries: [
			"Conservation applies when the net external impulse on the system is zero or negligible during the interaction.",
			"Explosions and recoil are treated with momentum conservation; chemical energy conversion is not modeled microscopically.",
			"Two-dimensional conservation is limited to problems resolvable into perpendicular components.",
		],
		objectives: [
			{
				statement: "Identify an isolated system and apply conservation of linear momentum.",
				essentialKnowledge: [
					"Total momentum is conserved when no net external impulse acts on the system.",
					"Internal forces can change individual momenta but always do so in equal and opposite pairs.",
				],
				practices: ["argumentation.claim", "mathematics.calculate"],
			},
			{
				statement: "Analyze explosions, recoil, and multi-object interactions using momentum conservation.",
				essentialKnowledge: [
					"An initially stationary system has zero total momentum, so the parts must move with equal and opposite total momenta after an explosion.",
					"Momentum conservation determines velocities but does not by itself determine the energy released in an inelastic process.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(4, 4, {
		title: "Elastic and Inelastic Collisions",
		summary: "Collisions conserve momentum when external impulse is negligible. Elastic collisions also conserve kinetic energy, while inelastic collisions convert some kinetic energy into internal energy.",
		concepts: ["concept.momentum.elastic-collision", "concept.momentum.inelastic-collision", "concept.momentum.kinetic-energy-loss"],
		equations: ["eq.momentum.elastic-collision-1d", "eq.momentum.perfectly-inelastic", "eq.momentum.components-2d"],
		lessons: ["ap1.u4.l3"],
		prerequisites: ["ap1.u4.t3"],
		boundaries: [
			"Collision analysis assumes external impulses are negligible during the brief interaction.",
			"One-dimensional elastic collisions use the standard final-velocity relations; simple two-dimensional collisions use momentum components.",
			"Rotational collisions, coefficient-of-restitution calculations, and continuous deformation are outside this unit.",
		],
		objectives: [
			{
				statement: "Classify collisions as elastic or inelastic by comparing kinetic energy before and after.",
				essentialKnowledge: [
					"Kinetic energy is conserved in an elastic collision and decreases in an inelastic collision when the objects remain separate or stick together.",
					"Momentum is conserved in both elastic and inelastic collisions when external impulse is negligible.",
				],
				practices: ["mathematics.compare", "argumentation.justify"],
			},
			{
				statement: "Solve one-dimensional and simple two-dimensional collision problems using momentum conservation.",
				essentialKnowledge: [
					"In a perfectly inelastic collision the objects share the same final velocity.",
					"In two dimensions, momentum conservation is applied independently to perpendicular components.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
];
const unit5Topics = [
	makeTopic(5, 1, {
		title: "Rotational Kinematics",
		summary: "Rotational motion is described by angular position, angular velocity, and angular acceleration. For constant angular acceleration, the rotational equations mirror the linear kinematic equations.",
		concepts: ["concept.rotation.angular-position", "concept.rotation.angular-velocity", "concept.rotation.angular-acceleration"],
		equations: ["eq.rotation.angular-velocity", "eq.rotation.angular-acceleration", "eq.rotation.kinematics-velocity", "eq.rotation.kinematics-position", "eq.rotation.kinematics-velocity-squared"],
		lessons: ["ap1.u5.l1"],
		prerequisites: ["ap1.u1.t2"],
		boundaries: [
			"Angular quantities are defined about a fixed axis unless the problem states otherwise.",
			"Constant angular acceleration is required for the algebraic rotational kinematic equations.",
			"Angles must be expressed in radians when used in linear-rotational relations.",
		],
		objectives: [
			{
				statement: "Define angular position, angular velocity, and angular acceleration with consistent sign conventions.",
				essentialKnowledge: [
					"Angular velocity is the rate of change of angular position, and angular acceleration is the rate of change of angular velocity.",
					"Counterclockwise is conventionally positive, and the sign of each angular quantity encodes its direction about the axis.",
				],
				practices: ["representation.create", "mathematics.calculate"],
			},
			{
				statement: "Apply constant-angular-acceleration equations to rotating systems.",
				essentialKnowledge: [
					"The rotational kinematic equations have the same structure as the linear equations with theta, omega, and alpha replacing x, v, and a.",
					"The equations apply only while the angular acceleration is constant.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(5, 2, {
		title: "Connecting Linear and Rotational Motion",
		summary: "Points on a rotating rigid body share the same angular motion but have tangential speeds and accelerations proportional to their distance from the axis.",
		concepts: ["concept.rotation.arc-length", "concept.rotation.tangential-speed", "concept.rotation.centripetal-acceleration"],
		equations: ["eq.rotation.arc-length", "eq.rotation.linear-velocity", "eq.rotation.tangential-acceleration", "eq.circular.centripetal-acceleration"],
		lessons: ["ap1.u5.l1"],
		prerequisites: ["ap1.u5.t1", "ap1.u2.t9"],
		boundaries: [
			"Linear-rotational relations apply to points at a fixed radius on a rigid body.",
			"Tangential acceleration and centripetal acceleration are distinct components of a point's acceleration.",
			"Rolling without slipping is treated only when explicitly introduced with energy or angular momentum.",
		],
		objectives: [
			{
				statement: "Relate arc length, tangential speed, and tangential acceleration to angular quantities.",
				essentialKnowledge: [
					"Arc length equals radius times angular displacement when the angle is in radians.",
					"Tangential speed equals r omega and tangential acceleration equals r alpha.",
				],
				practices: ["mathematics.calculate", "mathematics.derive"],
			},
			{
				statement: "Distinguish tangential acceleration from centripetal acceleration on a rotating body.",
				essentialKnowledge: [
					"Tangential acceleration changes the speed of a point, while centripetal acceleration changes the direction of its velocity.",
					"A point on a rotating body can have both components, and the total acceleration is their vector sum.",
				],
				practices: ["mathematics.compare", "argumentation.justify"],
			},
		],
	}),
	makeTopic(5, 3, {
		title: "Torque",
		summary: "Torque measures the ability of a force to cause rotation about an axis. It depends on the force, the distance from the axis, and the angle between them.",
		concepts: ["concept.rotation.torque", "concept.rotation.lever-arm", "concept.rotation.torque-sign"],
		equations: ["eq.rotation.torque"],
		lessons: ["ap1.u5.l2"],
		prerequisites: ["ap1.u1.t5", "ap1.u2.t2"],
		boundaries: [
			"Torque is computed about an explicitly chosen axis, and the choice of axis affects the individual torques but not the net torque in equilibrium.",
			"The angle in the torque formula is between the position vector and the force, not the angle of the force above horizontal.",
			"Vector cross-product notation is not required; lever-arm reasoning is expected.",
		],
		objectives: [
			{
				statement: "Calculate torque about a chosen axis using force, distance, and angle.",
				essentialKnowledge: [
					"Torque magnitude equals rF sin theta, where theta is the angle between the position vector and the force.",
					"The lever arm is the perpendicular distance from the axis to the line of action of the force.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Apply a consistent sign convention to determine the net torque on an object.",
				essentialKnowledge: [
					"Torques that tend to rotate an object counterclockwise are conventionally positive and clockwise torques are negative.",
					"The net torque is the algebraic sum of the individual torques about the same axis.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(5, 4, {
		title: "Rotational Inertia",
		summary: "Rotational inertia measures resistance to angular acceleration and depends on both the mass and how that mass is distributed about the rotation axis.",
		concepts: ["concept.rotation.rotational-inertia", "concept.rotation.mass-distribution", "concept.rotation.axis-dependence"],
		equations: ["eq.rotation.inertia-point"],
		lessons: ["ap1.u5.l2"],
		prerequisites: ["ap1.u5.t1", "ap1.u2.t5"],
		boundaries: [
			"Rotational inertia is calculated for point masses using I = mr^2 and for extended bodies using supplied formulas.",
			"The parallel-axis theorem and calculus-based integration are not required.",
			"Rotational inertia is always evaluated about a specified axis.",
		],
		objectives: [
			{
				statement: "Calculate the rotational inertia of a system of point masses about a given axis.",
				essentialKnowledge: [
					"The rotational inertia of a point mass is mr^2, where r is the perpendicular distance to the axis.",
					"Rotational inertia is additive, so the total is the sum of the contributions from all masses.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Explain how mass distribution and axis choice affect rotational inertia.",
				essentialKnowledge: [
					"Mass located farther from the axis contributes more to rotational inertia than the same mass near the axis.",
					"The same object can have different rotational inertias about different axes.",
				],
				practices: ["argumentation.justify", "mathematics.compare"],
			},
		],
	}),
	makeTopic(5, 5, {
		title: "Rotational Equilibrium and Newton's First Law in Rotational Form",
		summary: "An object has constant angular velocity when the net torque about any axis is zero. Static equilibrium requires both zero net force and zero net torque.",
		concepts: ["concept.rotation.rotational-equilibrium", "concept.rotation.static-equilibrium", "concept.rotation.pivot"],
		equations: ["eq.rotation.equilibrium", "eq.dynamics.newton-first"],
		lessons: ["ap1.u5.l3"],
		prerequisites: ["ap1.u5.t3", "ap1.u2.t4"],
		boundaries: [
			"Equilibrium analysis is limited to rigid bodies in a uniform gravitational field or with explicitly given forces.",
			"Static equilibrium requires zero net force and zero net torque; rotational equilibrium alone does not guarantee translational equilibrium.",
			"Deformable bodies and indeterminate structures are outside the scope.",
		],
		objectives: [
			{
				statement: "Apply the condition of zero net torque to analyze rotational equilibrium.",
				essentialKnowledge: [
					"An object with zero net torque about an axis has constant angular velocity about that axis.",
					"In static equilibrium the net torque is zero about every axis, so a convenient pivot may be chosen to simplify the analysis.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
			{
				statement: "Solve static equilibrium problems involving balanced forces and torques.",
				essentialKnowledge: [
					"Static equilibrium requires both the net force and the net torque to be zero.",
					"Choosing the pivot at the point of application of an unknown force eliminates that force from the torque equation.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(5, 6, {
		title: "Newton's Second Law in Rotational Form",
		summary: "The net torque about an axis equals the rotational inertia about that axis times the angular acceleration. This relation governs how forces cause changes in rotation.",
		concepts: ["concept.rotation.rotational-newton-second", "concept.rotation.angular-acceleration", "concept.rotation.net-torque"],
		equations: ["eq.rotation.newton-second"],
		lessons: ["ap1.u5.l3"],
		prerequisites: ["ap1.u5.t4", "ap1.u5.t5", "ap1.u2.t5"],
		boundaries: [
			"The rotation axis is fixed in an inertial frame for the simple form of the law.",
			"The rotational inertia must be evaluated about the same axis used to compute the net torque.",
			"Systems with translating and rotating parts are analyzed by combining Newton's second law in both forms.",
		],
		objectives: [
			{
				statement: "Relate net torque, rotational inertia, and angular acceleration about a fixed axis.",
				essentialKnowledge: [
					"The angular acceleration is proportional to the net torque and inversely proportional to the rotational inertia.",
					"The direction of angular acceleration is the direction of the net torque about the axis.",
				],
				practices: ["mathematics.derive", "argumentation.justify"],
			},
			{
				statement: "Solve rotational dynamics problems involving pulleys, rods, and other rigid bodies.",
				essentialKnowledge: [
					"Free-body diagrams for rotating systems must show where each force acts so that torques can be computed.",
					"A tension that is not perpendicular to the radius produces a torque component rF sin theta.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
];
const unit6Topics = [
	makeTopic(6, 1, {
		title: "Rotational Kinetic Energy",
		summary: "A rotating rigid body stores kinetic energy equal to one half its rotational inertia times the square of its angular speed. An object that both translates and rotates can have both forms of kinetic energy.",
		concepts: ["concept.rotation.rotational-kinetic-energy", "concept.rotation.total-kinetic-energy", "concept.rotation.rolling"],
		equations: ["eq.rotation.kinetic-energy", "eq.energy.kinetic"],
		lessons: ["ap1.u6.l1"],
		prerequisites: ["ap1.u5.t4", "ap1.u3.t1"],
		boundaries: [
			"Rotational kinetic energy is calculated about a fixed axis or about the center of mass for rolling.",
			"The rolling-without-slipping condition v = r omega is used only when the problem states or implies it.",
			"Work-energy methods replace detailed internal deformation analysis for rigid bodies.",
		],
		objectives: [
			{
				statement: "Calculate rotational kinetic energy for a rigid body rotating about a fixed axis.",
				essentialKnowledge: [
					"Rotational kinetic energy equals half the rotational inertia times the square of the angular speed.",
					"Rotational kinetic energy is a scalar and is always nonnegative.",
				],
				practices: ["mathematics.calculate", "mathematics.compare"],
			},
			{
				statement: "Analyze systems that have both translational and rotational kinetic energy.",
				essentialKnowledge: [
					"The total kinetic energy of a rolling object is the sum of its translational and rotational contributions.",
					"For an object rolling without slipping, the translational speed and angular speed are related by v = r omega.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(6, 2, {
		title: "Torque and Work",
		summary: "A torque acting through an angular displacement does work and can change a system's rotational kinetic energy. Rotational power is the product of torque and angular velocity.",
		concepts: ["concept.rotation.torque-work", "concept.rotation.rotational-power", "concept.rotation.work-energy"],
		equations: ["eq.rotation.work", "eq.rotation.power", "eq.energy.power-force"],
		lessons: ["ap1.u6.l2"],
		prerequisites: ["ap1.u5.t3", "ap1.u5.t4", "ap1.u6.t1"],
		boundaries: [
			"The expression W = tau delta theta applies to a constant torque.",
			"Variable torque is handled graphically or with average torque, not with integration.",
			"Thermodynamic and electrical energy transfers are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Calculate the work done by a torque through an angular displacement.",
				essentialKnowledge: [
					"Work done by a constant torque equals the torque multiplied by the angular displacement in radians.",
					"Positive torque in the direction of rotation does positive work, while opposing torque does negative work.",
				],
				practices: ["mathematics.calculate", "mathematics.derive"],
			},
			{
				statement: "Apply work-energy reasoning to rotating systems and calculate rotational power.",
				essentialKnowledge: [
					"The net work done by torque equals the change in rotational kinetic energy when other energy transfers are absent.",
					"Instantaneous rotational power equals torque times angular velocity.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(6, 3, {
		title: "Angular Momentum and Angular Impulse",
		summary: "Angular momentum measures the rotational quantity of motion about an axis or point. Angular impulse changes angular momentum, and angular momentum is conserved when the net external torque is zero.",
		concepts: ["concept.rotation.angular-momentum", "concept.rotation.angular-impulse", "concept.rotation.conservation-angular-momentum"],
		equations: ["eq.rotation.angular-momentum", "eq.rotation.angular-impulse", "eq.rotation.angular-momentum-point", "eq.rotation.conservation-angular-momentum"],
		lessons: ["ap1.u6.l3"],
		prerequisites: ["ap1.u5.t4", "ap1.u5.t6", "ap1.u4.t1"],
		boundaries: [
			"Angular momentum is computed about a specified axis or point.",
			"Conservation requires zero net external torque about that axis or point.",
			"Quantitative problems use rigid bodies and point masses, not continuous mass distributions requiring integration.",
		],
		objectives: [
			{
				statement: "Calculate angular momentum for rigid bodies and point particles.",
				essentialKnowledge: [
					"For a rigid body about a fixed axis, angular momentum equals rotational inertia times angular velocity.",
					"For a particle, angular momentum about a point equals mvr sin theta, using the perpendicular component of velocity.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Apply angular impulse and conservation of angular momentum to rotating systems.",
				essentialKnowledge: [
					"The change in angular momentum equals the average torque multiplied by the time interval.",
					"When the net external torque is zero, changes in rotational inertia are compensated by changes in angular velocity so that angular momentum stays constant.",
				],
				practices: ["mathematics.calculate", "argumentation.justify", "questioning.design"],
			},
		],
	}),
];
const unit7Topics = [
	makeTopic(7, 1, {
		title: "Defining Simple Harmonic Motion",
		summary: "Simple harmonic motion occurs when a restoring force is proportional to displacement from equilibrium and directed opposite that displacement. The resulting acceleration is also proportional and opposite.",
		concepts: ["concept.oscillation.restoring-force", "concept.oscillation.equilibrium", "concept.oscillation.simple-harmonic-motion"],
		equations: ["eq.spring.force", "eq.oscillation.position", "eq.oscillation.acceleration"],
		lessons: ["ap1.u7.l1"],
		prerequisites: ["ap1.u2.t8", "ap1.u3.t4"],
		boundaries: [
			"The restoring force must be linear in displacement for the motion to be simple harmonic.",
			"Large-angle pendulum motion is periodic but not simple harmonic and is not analyzed quantitatively.",
			"Damped and driven oscillations are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Identify the conditions that produce simple harmonic motion.",
				essentialKnowledge: [
					"A linear restoring force directed toward equilibrium produces simple harmonic motion.",
					"At equilibrium the net force is zero, but the speed is generally maximum rather than zero.",
				],
				practices: ["argumentation.claim", "representation.create"],
			},
			{
				statement: "Relate displacement, restoring force, and acceleration in simple harmonic motion.",
				essentialKnowledge: [
					"Acceleration is opposite the displacement and proportional to it, with proportionality constant omega squared.",
					"The acceleration is maximum at the endpoints and zero at equilibrium.",
				],
				practices: ["mathematics.derive", "argumentation.justify"],
			},
		],
	}),
	makeTopic(7, 2, {
		title: "Frequency and Period of Simple Harmonic Motion",
		summary: "Period and frequency describe the timing of an oscillation. For ideal springs and small-angle pendulums, the period depends on the system parameters and not on the amplitude.",
		concepts: ["concept.oscillation.period", "concept.oscillation.frequency", "concept.oscillation.angular-frequency"],
		equations: ["eq.oscillation.angular-frequency", "eq.oscillation.spring-period", "eq.oscillation.pendulum-period", "eq.circular.period"],
		lessons: ["ap1.u7.l2"],
		prerequisites: ["ap1.u7.t1"],
		boundaries: [
			"The spring period formula assumes an ideal massless spring and no damping.",
			"The pendulum period formula assumes a small angular amplitude, typically below about ten degrees.",
			"Period is independent of amplitude only within the simple-harmonic approximation.",
		],
		objectives: [
			{
				statement: "Relate period, frequency, and angular frequency for a periodic oscillation.",
				essentialKnowledge: [
					"Frequency is the number of cycles per second, and period is the time per cycle; they are reciprocals.",
					"Angular frequency equals 2 pi times the frequency and 2 pi divided by the period.",
				],
				practices: ["mathematics.calculate", "mathematics.compare"],
			},
			{
				statement: "Determine the period of mass-spring and simple-pendulum oscillators.",
				essentialKnowledge: [
					"The period of an ideal mass-spring system is 2 pi times the square root of m/k.",
					"The period of a small-angle pendulum is 2 pi times the square root of L/g and is independent of mass.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(7, 3, {
		title: "Representing and Analyzing Simple Harmonic Motion",
		summary: "Simple harmonic motion is represented by sinusoidal position, velocity, and acceleration graphs. Amplitude, period, phase, and the quarter-cycle relationships connect the graphs.",
		concepts: ["concept.oscillation.sinusoidal-motion", "concept.oscillation.phase", "concept.oscillation.motion-graph"],
		equations: ["eq.oscillation.position", "eq.oscillation.acceleration", "eq.oscillation.angular-frequency"],
		lessons: ["ap1.u7.l2"],
		prerequisites: ["ap1.u7.t1", "ap1.u1.t3"],
		boundaries: [
			"Graphs are analyzed for amplitude, period, phase, and quadrant relationships rather than derived from calculus.",
			"Phase differences are limited to simple shifts such as a quarter cycle.",
			"Superposition of multiple oscillations is outside the required scope.",
		],
		objectives: [
			{
				statement: "Interpret position, velocity, and acceleration graphs for simple harmonic motion.",
				essentialKnowledge: [
					"The position graph is sinusoidal with amplitude A and period T.",
					"Velocity is zero at maximum displacement and maximum at equilibrium, while acceleration is opposite the displacement.",
				],
				practices: ["representation.graph", "mathematics.compare"],
			},
			{
				statement: "Use phase and amplitude to describe the state of an oscillator at a given time.",
				essentialKnowledge: [
					"The phase constant determines the oscillator's position and direction at t = 0.",
					"Velocity leads position by a quarter cycle in phase, and acceleration is opposite position.",
				],
				practices: ["representation.create", "argumentation.justify"],
			},
		],
	}),
	makeTopic(7, 4, {
		title: "Energy of Simple Harmonic Oscillators",
		summary: "An undamped oscillator continuously exchanges kinetic and potential energy while the total mechanical energy stays constant. The total energy is proportional to the square of the amplitude.",
		concepts: ["concept.oscillation.energy-exchange", "concept.oscillation.total-energy", "concept.oscillation.turning-point"],
		equations: ["eq.oscillation.energy", "eq.energy.spring-potential", "eq.energy.kinetic"],
		lessons: ["ap1.u7.l3"],
		prerequisites: ["ap1.u7.t1", "ap1.u3.t4"],
		boundaries: [
			"Energy analysis assumes an ideal undamped oscillator.",
			"Thermal energy from damping is not tracked quantitatively.",
			"The energy relation E = kA^2/2 applies to the spring oscillator model used in this course.",
		],
		objectives: [
			{
				statement: "Describe the exchange between kinetic and potential energy during simple harmonic motion.",
				essentialKnowledge: [
					"Potential energy is maximum at the endpoints and zero at equilibrium, while kinetic energy is maximum at equilibrium and zero at the endpoints.",
					"The sum of kinetic and potential energy is constant for an undamped oscillator.",
				],
				practices: ["argumentation.justify", "representation.graph"],
			},
			{
				statement: "Calculate total energy, speed, or displacement in simple harmonic motion using energy conservation.",
				essentialKnowledge: [
					"The total energy of an ideal spring oscillator equals kA^2/2.",
					"At any position, the sum of kx^2/2 and mv^2/2 equals the total energy.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
];
const unit8Topics = [
	makeTopic(8, 1, {
		title: "Internal Structure and Density",
		summary: "Matter can be modeled as a continuous medium whose mass is distributed through a volume. Density relates mass to volume and helps predict floating, sinking, and pressure behavior.",
		concepts: ["concept.fluids.density", "concept.fluids.continuous-medium", "concept.fluids.incompressibility"],
		equations: ["eq.fluids.density"],
		lessons: ["ap1.u8.l1"],
		prerequisites: [],
		boundaries: [
			"Fluids are modeled as continuous media rather than collections of individual molecules.",
			"Liquids are treated as incompressible in the problems in this unit.",
			"Microscopic kinetic theory and thermal expansion are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Calculate density and use it to relate mass and volume for uniform materials.",
				essentialKnowledge: [
					"Density equals mass divided by volume and is a property of the material when the sample is uniform.",
					"Cutting an object into pieces does not change the density of the material.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
			{
				statement: "Compare densities to predict whether an object will float or sink in a fluid.",
				essentialKnowledge: [
					"An object with average density less than the fluid density can float in equilibrium.",
					"An object with average density greater than the fluid density sinks unless another force supports it.",
				],
				practices: ["mathematics.compare", "argumentation.justify"],
			},
		],
	}),
	makeTopic(8, 2, {
		title: "Pressure",
		summary: "Pressure is the perpendicular force per unit area exerted by a fluid or surface. In a static fluid, pressure increases with depth because deeper fluid must support the weight above it.",
		concepts: ["concept.fluids.pressure", "concept.fluids.gauge-pressure", "concept.fluids.pressure-depth"],
		equations: ["eq.fluids.pressure", "eq.fluids.pressure-depth"],
		lessons: ["ap1.u8.l1"],
		prerequisites: ["ap1.u8.t1", "ap1.u2.t5"],
		boundaries: [
			"Pressure is treated as a scalar, while the force it produces is perpendicular to the surface.",
			"The pressure-depth relation assumes a static, incompressible fluid with constant density.",
			"Atmospheric pressure is treated as a known reference value when needed.",
		],
		objectives: [
			{
				statement: "Calculate pressure from perpendicular force and area and distinguish absolute from gauge pressure.",
				essentialKnowledge: [
					"Pressure equals the perpendicular force divided by the area over which it acts.",
					"Gauge pressure is the difference between absolute pressure and atmospheric pressure.",
				],
				practices: ["mathematics.calculate", "representation.create"],
			},
			{
				statement: "Apply the pressure-depth relationship in static fluids.",
				essentialKnowledge: [
					"Absolute pressure at depth h equals the pressure at the reference level plus rho g h.",
					"Pressure at a given depth is independent of the shape or horizontal extent of the container.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
		],
	}),
	makeTopic(8, 3, {
		title: "Fluids and Newton's Laws",
		summary: "Fluids exert pressure forces and buoyant forces on objects. Newton's laws connect these forces to equilibrium, apparent weight, and acceleration of submerged or floating objects.",
		concepts: ["concept.fluids.buoyancy", "concept.fluids.apparent-weight", "concept.fluids.pascal-principle"],
		equations: ["eq.fluids.buoyancy", "eq.fluids.pascal", "eq.fluids.pressure-depth"],
		lessons: ["ap1.u8.l2"],
		prerequisites: ["ap1.u8.t2", "ap1.u2.t5"],
		boundaries: [
			"Buoyancy problems use static fluids and objects in equilibrium or with a specified acceleration.",
			"Pascal's principle is applied to enclosed incompressible fluids with negligible height differences unless stated otherwise.",
			"Surface tension, viscosity, and drag are outside the quantitative scope.",
		],
		objectives: [
			{
				statement: "Calculate the buoyant force on a submerged or floating object.",
				essentialKnowledge: [
					"The buoyant force equals the weight of the displaced fluid, rho_fluid V_submerged g.",
					"Buoyancy arises from the difference in pressure forces on the bottom and top of an object.",
				],
				practices: ["mathematics.calculate", "argumentation.justify"],
			},
			{
				statement: "Apply Newton's laws to objects that float, sink, or are suspended in a fluid.",
				essentialKnowledge: [
					"A floating object in equilibrium has buoyant force equal to its weight.",
					"Apparent weight is the object's actual weight minus the buoyant force when it is fully submerged.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
		],
	}),
	makeTopic(8, 4, {
		title: "Fluids and Conservation Laws",
		summary: "Steady flow of an incompressible fluid obeys conservation of mass, expressed as constant volume flow rate. Conservation of energy along a streamline leads to Bernoulli's relation among pressure, speed, and height.",
		concepts: ["concept.fluids.continuity", "concept.fluids.bernoulli", "concept.fluids.energy-density"],
		equations: ["eq.fluids.continuity", "eq.fluids.bernoulli"],
		lessons: ["ap1.u8.l3"],
		prerequisites: ["ap1.u8.t1", "ap1.u8.t2", "ap1.u3.t4"],
		boundaries: [
			"Flow is steady, laminar, incompressible, and nonviscous for Bernoulli applications.",
			"Bernoulli's equation is applied along a streamline, not across arbitrary streamlines.",
			"Turbulence, viscosity, and compressible high-speed gas flow are outside AP Physics 1.",
		],
		objectives: [
			{
				statement: "Apply the continuity equation to incompressible fluid flow in pipes.",
				essentialKnowledge: [
					"The volume flow rate is the product of cross-sectional area and flow speed.",
					"For an incompressible fluid in steady flow, the volume flow rate is constant along a pipe.",
				],
				practices: ["mathematics.calculate", "mathematics.predict"],
			},
			{
				statement: "Apply Bernoulli's equation to relate pressure, speed, and height along a streamline, and design a test of the relation.",
				essentialKnowledge: [
					"The sum of pressure, kinetic energy density, and gravitational potential energy density is constant along a streamline in ideal flow.",
					"At constant height, a region of faster flow has lower pressure than a region of slower flow.",
				],
				practices: ["mathematics.calculate", "argumentation.justify", "questioning.design"],
			},
		],
	}),
];
export const apPhysics1: Curriculum = {
	id: "ap1",
	title: "AP Physics 1: Algebra-Based",
	shortTitle: "AP Physics 1",
	version: "0.1.0",
	description: "An eight-unit, algebra-based introductory physics curriculum covering kinematics, force and translational dynamics, work and energy, linear momentum, torque and rotational dynamics, rotational energy and angular momentum, oscillations, and fluids. The register contains 40 topics and 80 project-authored learning objectives mapped to the AP Physics 1 Course and Exam Description effective Fall 2024.",
	source: apPhysics1Source,
	units: [
		makeUnit(1, "Kinematics", "Motion described with position, velocity, acceleration, graphs, reference frames, vectors, and projectile motion.", unit1Topics),
		makeUnit(2, "Force and Translational Dynamics", "Systems, free-body diagrams, Newton's three laws, gravitation, friction, springs, and circular motion.", unit2Topics),
		makeUnit(3, "Work, Energy, and Power", "Kinetic energy, work, potential energy, conservation of energy, and power in translational systems.", unit3Topics),
		makeUnit(4, "Linear Momentum", "Momentum, impulse, conservation of momentum, and elastic and inelastic collisions.", unit4Topics),
		makeUnit(5, "Torque and Rotational Dynamics", "Rotational kinematics, connections between linear and angular motion, torque, rotational inertia, and rotational equilibrium and dynamics.", unit5Topics),
		makeUnit(6, "Energy and Momentum of Rotating Systems", "Rotational kinetic energy, work done by torque, angular momentum, angular impulse, and conservation of angular momentum.", unit6Topics),
		makeUnit(7, "Oscillations", "Simple harmonic motion, period and frequency, graphical representations, and energy in oscillating systems.", unit7Topics),
		makeUnit(8, "Fluids", "Density, pressure, buoyancy, Newton's laws applied to fluids, continuity, and Bernoulli's equation.", unit8Topics),
	],
	objectives: objectiveStore,
	boundaryNotes: [
		"The curriculum is algebra-based; calculus is not required for any objective, derivation, or assessment item.",
		"Quantitative circular-motion analysis is limited to uniform circular motion unless a problem explicitly combines circular dynamics with energy conservation; general nonuniform circular motion is outside the required scope.",
		"Rotational inertia is computed for point masses and taken from supplied formulas for extended bodies; the parallel-axis theorem and calculus-based integration are not required.",
		"Rotational dynamics assumes a fixed axis in an inertial frame; general three-dimensional rigid-body motion and gyroscopic precession are outside the course.",
		"Fluid mechanics is limited to static incompressible fluids and steady, laminar, nonviscous flow; viscosity, turbulence, surface tension, and compressible flow are excluded.",
		"Simple harmonic motion is limited to ideal undamped springs and small-angle pendulums; damped, driven, and coupled oscillations are excluded.",
		"Thermodynamics, electromagnetism, optics, and modern physics are not part of AP Physics 1 and are not assessed in this curriculum.",
	],
};
export const apPhysics1Units: readonly CurriculumUnit[] = apPhysics1.units;
export const apPhysics1Objectives: readonly LearningObjective[] = apPhysics1.objectives;
export const apPhysics1Topics: readonly CurriculumTopic[] = apPhysics1.units.flatMap((unit) => unit.topics);
