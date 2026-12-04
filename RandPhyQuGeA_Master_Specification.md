# RandPhyQuGeA

## Definitive Master Product, Scientific, Educational, Architectural, Design, and Implementation Specification

**Specification:** Master specification, expanded engineering edition\
**Date:** 3 December 2026\
**Status:** Authoritative planning baseline for a clean-slate
implementation\
**Project identity:** RandPhyQuGeA\
**Initial complete release:** AP Physics 1\
**Primary language:** TypeScript\
**Frontend:** SolidJS\
**Build system:** Vite\
**Desktop shell:** Tauri 2\
**Primary distribution:** Pure static website\
**Offline model:** Installable offline-capable Progressive Web
Application\
**Mathematical typesetting:** KaTeX\
**Interface typeface:** Noto Sans throughout, except mathematical
typesetting rendered by KaTeX\
**Local persistence:** IndexedDB, with Dexie as the preferred
abstraction\
**Large local files:** OPFS where available, with robust fallbacks\
**License:** Apache License 2.0\
**Development model:** Complete clean-slate reconstruction\
**Governing standard:** Scientific correctness, mathematical rigor,
educational value, and verified functionality take precedence over speed
or superficial feature count.

------------------------------------------------------------------------

# Document control and interpretation

This document consolidates the requirements and decisions established
across six discovery rounds and subsequent refinement. It is intended to
be sufficiently explicit for an autonomous engineering agent or a
coordinated team of agents to implement the product without repeatedly
rediscovering its purpose.

It is a product and engineering specification, not evidence that any
feature has already been implemented.

## Normative language

The words **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and
**MAY** are used deliberately:

-   **MUST / MUST NOT** indicate release-blocking requirements.
-   **SHOULD / SHOULD NOT** indicate strong requirements; deviations
    require a documented rationale and approval.
-   **MAY** indicates an optional capability or implementation choice.
-   **RECOMMENDED** indicates a preferred approach that must still be
    validated against real constraints.

## Evidence and verification policy

Three kinds of statements must remain distinguishable:

1.  **Established project decisions:** requirements directly established
    in the discovery process, such as static-site independence, the
    clean-slate rebuild, AP Physics 1 first, Noto Sans, KaTeX, and the
    absence of mandatory AI.
2.  **Engineering recommendations:** proposed technologies, patterns,
    data structures, or algorithms that are recommended but must be
    tested against the product's actual needs.
3.  **External facts requiring verification:** current College Board
    requirements, current library versions, licensing, browser support,
    and platform-specific behavior. These must be verified against
    authoritative, current sources before being treated as release
    facts.

Do not silently convert a recommendation into a fixed requirement, or an
unverified assumption into a fact.

## Change control

This specification is the authoritative baseline. If implementation
reveals a genuine conflict, the responsible agent MUST:

1.  Identify the exact requirements in conflict.
2.  Explain the technical or scientific reason the conflict exists.
3.  Propose the smallest change that preserves the project's governing
    principles.
4.  Record the decision in an Architecture Decision Record (ADR).
5.  Update the requirements register and all affected acceptance tests.
6.  Preserve the original requirement and rationale in the decision
    history.

No requirement may be silently dropped, weakened, or declared out of
scope.

------------------------------------------------------------------------

# 1. Executive mandate

## 1.1 Product definition

RandPhyQuGeA is to become a comprehensive, scientifically rigorous,
computationally sophisticated, accessible, and independently
distributable physics learning and exploration environment.

It combines capabilities that are usually scattered across separate
products:

-   A complete digital physics textbook.
-   A universal physics knowledge hierarchy and graph.
-   Official curriculum frameworks and mappings.
-   A procedural physics question-generation engine.
-   A mathematical expression and computation engine.
-   A physical-system modeling engine.
-   Symbolic and numerical solution capabilities.
-   Mathematical answer grading and structured free-response assessment.
-   A full examination environment.
-   Interactive scientific simulations.
-   Virtual experimental environments.
-   Experimental data generation and analysis.
-   Scientific visualization and graphing.
-   Personal learning profiles and progress.
-   A personal library, notebooks, and collections.
-   A content-authoring environment.
-   A portable, versioned content-package ecosystem.
-   A self-hostable and static-deployable application.

These are not separate products joined by superficial navigation. They
must be coherent interfaces to shared scientific, mathematical,
curricular, and educational representations.

## 1.2 Central product thesis

A conventional question bank stores questions. A conventional textbook
stores explanations. A conventional simulation product stores scenarios.
RandPhyQuGeA should instead encode the scientific knowledge, models,
constraints, and reasoning structures from which these educational
experiences can be produced.

For example, a single inclined-plane physical-system definition should
be reusable to create:

-   A conceptual question about normal force.
-   A free-body diagram task.
-   A friction calculation.
-   An acceleration calculation.
-   A symbolic derivation.
-   A multiple-choice misconception question.
-   A graph interpretation problem.
-   A multi-part examination problem.
-   An interactive simulation.
-   An experimental investigation.
-   A synthetic measurement dataset.
-   A worked solution.
-   A guided lesson.
-   An advanced mathematical extension.

The same physical assumptions, equations, constraints, and quantities
must underpin all of these outputs. The application must not separately
hard-code unrelated physics logic in each feature.

## 1.3 Product ambition and practical interpretation

The long-term scope includes middle-school physics, high-school physics,
AP Physics, introductory university physics, advanced classical
mechanics, electromagnetism, thermodynamics, statistical mechanics,
quantum mechanics, relativity, advanced mathematical physics, and
research-level physics.

This is an architectural horizon, not a claim that all these curricula
must ship in the first release.

The first complete release is AP Physics 1. The architecture must be
extensible from the beginning, while implementation and content
production proceed in a controlled sequence.

## 1.4 Primary users

The product must serve:

-   Middle-school students.
-   High-school students.
-   Honors Physics students.
-   AP Physics 1 and 2 students.
-   AP Physics C students.
-   University introductory physics students.
-   Advanced independent learners.
-   Physics enthusiasts.
-   Teachers.
-   Tutors.
-   Laboratory instructors.
-   Educational authors.
-   Scientific-computing enthusiasts.

The application must not become childish for younger students or
inaccessible to them because it is designed exclusively for advanced
users. It should adapt explanation depth, mathematical complexity, and
navigation without fragmenting into separate products.

------------------------------------------------------------------------

# 2. Governing principles

## 2.1 Priority hierarchy

When requirements compete, use this order:

1.  Scientific correctness.
2.  Mathematical correctness.
3.  Educational integrity and learning value.
4.  Reproducibility and traceability.
5.  Functional completeness.
6.  Integration and consistency.
7.  Reliability and data integrity.
8.  Privacy and security.
9.  Performance and resource efficiency.
10. Accessibility and inclusivity.
11. Usability and clarity.
12. Maintainability and extensibility.
13. Visual refinement.
14. Delivery speed.

This is not permission to neglect lower-ranked requirements. It
establishes how trade-offs must be resolved.

## 2.2 Correctness before quantity

A small number of genuinely validated question families is preferable to
a huge collection of unreliable questions. However, the final AP Physics
1 release must still achieve complete required coverage. Correctness is
not an excuse to ship an incomplete curriculum indefinitely.

## 2.3 Depth before feature count

Features must be complete, integrated, and educationally meaningful. A
feature that exists only as a superficial screen, mock response, or
disconnected demonstration is not complete.

## 2.4 Separation of content and execution

Scientific content, curriculum definitions, mathematical models,
generation rules, and visual rendering must be separate. Content
packages must not need to know how a particular screen is implemented.

## 2.5 Scientific transparency

The application must distinguish exact results, approximations,
numerical estimates, experimental measurements, idealizations, uncertain
predictions, unsupported operations, and unverified models.

## 2.6 Independence and openness

The core must not depend on paid AI services, mandatory cloud services,
a proprietary content format, a centralized account system, or a backend
server. Users must be able to self-host, export, inspect, and
independently distribute the application and its content, subject to
applicable licenses.

## 2.7 Reproducibility

Important generated questions, simulations, numerical analyses, and
experimental datasets must carry sufficient provenance to be reproduced
under compatible versions and environments.

## 2.8 Accessibility

Accessibility is a functional requirement, not a later polish task. No
essential information may be conveyed by color alone. Keyboard
navigation, screen-reader support, mathematical accessibility,
responsive layouts, reduced motion, and accessible alternatives for
diagrams are required.

## 2.9 No engagement manipulation

Do not introduce compulsory streaks, coins, leaderboards, artificial
scarcity, intrusive reminders, random reward loops, or
engagement-maximization mechanics. Learning progress should be
meaningful, evidence-based, and user-controlled.

------------------------------------------------------------------------

# 3. Scope, curriculum strategy, and release sequencing

## 3.1 Curriculum sequence

The planned order is:

1.  AP Physics 1.
2.  AP Physics 2.
3.  AP Physics C: Mechanics.
4.  AP Physics C: Electricity and Magnetism.
5.  Middle-school Physics.
6.  High-school Honors Physics.
7.  University introductory physics.
8.  Advanced classical mechanics.
9.  Advanced electromagnetism.
10. Thermodynamics and statistical mechanics.
11. Quantum mechanics.
12. Relativity and general relativity.
13. Advanced mathematical physics.
14. Research-level physics.

Additional frameworks, including IB, A-level, and institution-specific
curricula, should be supported alongside the sequence.

## 3.2 Universal knowledge versus curriculum-specific presentation

A physical law or concept must be defined independently of any single
curriculum. Curricula map to canonical scientific concepts and specify:

-   Required depth.
-   Required mathematical methods.
-   Expected representations.
-   Learning objectives.
-   Essential knowledge.
-   Assessment expectations.
-   Prerequisites.
-   Exclusions and scope boundaries.

For example, Newton's second law is a universal concept. AP Physics 1,
AP Physics C, and university mechanics may use it at different
mathematical depths while referencing the same canonical concept.

## 3.3 Curriculum architecture

Use a combination of:

-   Official curriculum frameworks.
-   A universal physics knowledge hierarchy.
-   A concept graph.
-   Topic and subtopic organization.
-   Learning objectives.
-   Competencies.
-   Prerequisite relationships.
-   Mathematical skill mappings.
-   Science-practice mappings.
-   Assessment mappings.

The graph must be authoritative for relationships; tree-like navigation
may be generated from it.

## 3.4 AP Physics 1 first-release scope

The first release must include:

-   Complete applicable AP Physics 1 curriculum.
-   Complete textbook and lesson coverage.
-   Complete question-generation coverage for the agreed examinable
    scope.
-   Complete practice environment.
-   Full-length AP-style examinations.
-   Experimental investigations and laboratory-oriented work.
-   Mathematical answer grading.
-   Worked solutions and progressive hints.
-   Interactive simulations.
-   Local learning profiles and progress.
-   Question, worksheet, and examination exports.
-   Content-authoring functionality.
-   Public content-package format.
-   Offline-first PWA.
-   Pure static website deployment.
-   Full mobile-browser functionality.
-   Tauri desktop release, with feature parity for the agreed essential
    workflows.

The architecture must be prepared for future curricula, but AP Physics 1
completion is the first major content gate.

------------------------------------------------------------------------

# 4. AP Physics 1 curriculum and examination requirements

## 4.1 Authoritative source verification

The implementation team MUST verify the applicable College Board Course
and Exam Description (CED), current assessment information, official
updates, and examination-year rules before finalizing curriculum
content.

Starting points for verification:

-   https://apcentral.collegeboard.org/courses/ap-physics-1
-   https://apcentral.collegeboard.org/media/pdf/ap-physics-1-course-and-exam-description.pdf
-   https://apstudents.collegeboard.org/courses/ap-physics-1-algebra-based/assessment

These URLs are research starting points, not a substitute for checking
the exact current document revision. Record source title, version,
publication/effective date, retrieval date, examination year, and any
applicable errata.

Do not assume that a remembered topic list, examination format,
weighting, calculator policy, or science-practice wording remains
current.

## 4.2 Eight-unit coverage register

The initial AP Physics 1 topic register is:

### Unit 1 --- Kinematics

-   Scalars and vectors in one dimension.
-   Displacement, velocity, and acceleration.
-   Representing motion.
-   Reference frames and relative motion.
-   Vectors and motion in two dimensions.

### Unit 2 --- Force and Translational Dynamics

-   Systems and center of mass.
-   Forces and free-body diagrams.
-   Newton's third law.
-   Newton's first law.
-   Newton's second law.
-   Gravitational force.
-   Kinetic and static friction.
-   Spring forces.
-   Circular motion.

### Unit 3 --- Work, Energy, and Power

-   Translational kinetic energy.
-   Work.
-   Potential energy.
-   Conservation of energy.
-   Power.

### Unit 4 --- Linear Momentum

-   Linear momentum.
-   Change in momentum and impulse.
-   Conservation of linear momentum.
-   Elastic and inelastic collisions.

### Unit 5 --- Torque and Rotational Dynamics

-   Rotational kinematics.
-   Connecting linear and rotational motion.
-   Torque.
-   Rotational inertia.
-   Rotational equilibrium and Newton's first law in rotational form.
-   Newton's second law in rotational form.

### Unit 6 --- Energy and Momentum of Rotating Systems

-   Rotational kinetic energy.
-   Torque and work.
-   Angular momentum and angular impulse.

### Unit 7 --- Oscillations

-   Defining simple harmonic motion.
-   Frequency and period of simple harmonic motion.
-   Representing and analyzing simple harmonic motion.
-   Energy of simple harmonic oscillators.

### Unit 8 --- Fluids

-   Internal structure and density.
-   Pressure.
-   Fluids and Newton's laws.
-   Fluids and conservation laws.

This register must be reconciled against the selected official CED
revision. The exact official topic titles, numbering,
essential-knowledge statements, learning-objective identifiers,
mathematical restrictions, and scope exclusions must be imported or
transcribed accurately and versioned. Do not treat this preliminary
register as a replacement for the official document.

## 4.3 Complete curriculum parity

Complete parity means all of the following:

-   Every current official topic and subtopic is represented.
-   Every examinable learning objective is mapped.
-   Every essential-knowledge statement is mapped.
-   Every prescribed concept is taught.
-   Every required mathematical relationship is represented.
-   Every relevant prerequisite is addressed.
-   Every required science practice is taught and assessed.
-   Every applicable question format is supported.
-   Every relevant representation is taught and assessed.
-   Major laboratory and experimental contexts are included.
-   Conceptual and quantitative reasoning are both practiced.
-   Official examination-style rigor is calibrated.
-   Explicit and implicitly assessed prerequisites are covered.
-   Every curriculum mapping has traceable source evidence.
-   Coverage reports show no unexplained gaps.

A topic is not complete merely because it has a page or navigation
entry.

## 4.4 Science practices

The application must explicitly represent and assess the applicable
official science practices. The following is a working mapping to verify
against the current CED:

### Creating representations

-   Create diagrams, tables, charts, and schematics for physical
    situations.
-   Create quantitative graphs with appropriate scales and units,
    including plotting data.
-   Create qualitative graph sketches representing physical models or
    system behavior.

### Mathematical routines

-   Derive symbolic expressions through logical mathematical pathways.
-   Calculate or estimate unknown quantities with appropriate units.
-   Compare physical quantities across scenarios, times, or locations.
-   Predict values or changes using functional dependencies.

### Scientific questioning and argumentation

-   Design experimental procedures appropriate to scientific questions.
-   Apply laws, definitions, relationships, and models to make claims.
-   Justify claims using experimental evidence, representations, and
    physical principles.

The final mapping must use the official language and identifiers for the
selected CED version. Each skill must be mapped to lessons, question
families, examination tasks, and rubric criteria.

## 4.5 Examination parity

The examination system must reproduce the applicable official assessment
structure for the selected examination year. The initial discovery
baseline contemplated 42 multiple-choice questions and four
free-response questions, with a multiple-choice section and a
free-response section of their respective official durations and
weights. These values, question counts, timing, delivery mode,
calculator permissions, reference sheets, and scoring rules MUST be
verified against current College Board documentation before release.

Support:

-   Full-length examinations.
-   Topic-specific examinations.
-   Mixed-topic examinations.
-   Custom examinations.
-   Timed and untimed modes.
-   Strict simulation mode.
-   Question navigation.
-   Flagging.
-   Progress indication.
-   Save and resume.
-   Reference sheets where applicable.
-   Calculator tools where permitted.
-   Graph and diagram tools.
-   Accessible mathematical input.
-   Separate review mode.
-   Partial-credit rubrics.
-   Detailed scoring breakdown.
-   Printable question papers.
-   Printable answer booklets.
-   Answer keys and worked solutions.
-   Reproducible examination generation.

The application must not claim to be Bluebook or to reproduce
proprietary examination delivery technology. It should provide an
educationally faithful practice environment.

## 4.6 Free-response categories

The assessment architecture must support the applicable official
categories, including mathematical routines, translation between
representations, experimental design and analysis, and
qualitative/quantitative translation where specified by the selected
exam framework.

Each category must have:

-   Appropriate task structures.
-   Response formats.
-   Scoring rubrics.
-   Partial-credit criteria.
-   Representation requirements.
-   Exemplars.
-   Feedback.
-   Verification rules.

## 4.7 Laboratory requirement

The platform must support experimental instruction, but virtual
experiments must not be misrepresented as satisfying any official
hands-on laboratory requirement.

Support:

-   Experimental procedures.
-   Apparatus descriptions.
-   Variable identification.
-   Measurement and repeated trials.
-   Data recording.
-   Instrument resolution.
-   Random and systematic error.
-   Uncertainty.
-   Graphing and linearization.
-   Model fitting.
-   Evidence-based conclusions.
-   Experimental limitations.

Clearly distinguish physical laboratory activities, simulated
experiments, and synthetic datasets.

## 4.8 Curriculum boundaries

Encode applicable curriculum boundaries, including restrictions on
mathematical methods, model complexity, and expected forms of analysis.
Examples that require explicit verification include center-of-mass
expectations, two-dimensional momentum expectations, rotational-inertia
scope, torque conventions, ideal-fluid assumptions, and other
CED-specific limitations.

The generator must know when a mathematically possible problem is
outside the selected curriculum.

------------------------------------------------------------------------

# 5. Universal physics knowledge architecture

## 5.1 Knowledge graph

Use a typed graph rather than a rigid hierarchy. A concept can belong to
multiple topics, have multiple prerequisites, support several equations,
and appear in different curricula at different depths.

Required node types:

-   Domain.
-   Topic.
-   Subtopic.
-   Concept.
-   Physical law.
-   Mathematical relationship.
-   Physical model.
-   Assumption.
-   Experimental method.
-   Measurement.
-   Observable.
-   Learning objective.
-   Competency.
-   Misconception.
-   Equation.
-   Derivation.
-   Application.
-   Source.
-   Lesson.
-   Question family.
-   Simulation.
-   Investigation.

Required relationship types:

-   prerequisite-of.
-   depends-on.
-   generalizes.
-   specializes.
-   equivalent-to.
-   applies-to.
-   derived-from.
-   describes.
-   constrained-by.
-   measured-by.
-   represented-by.
-   assessed-by.
-   contrasts-with.
-   related-to.

Relationships must be typed, validated, versioned, and traversable
offline.

## 5.2 Knowledge graph use cases

Support:

-   Prerequisite exploration.
-   Related-concept navigation.
-   Equation discovery.
-   Objective navigation.
-   Misconception exploration.
-   Cross-curriculum mapping.
-   Search and filtering.
-   Coverage reports.
-   Learning recommendations.
-   Authoring validation.

## 5.3 Canonical identity

Scientific concepts, equations, models, objectives, and misconceptions
require stable identifiers. Display names may change without breaking
references. Content packages must not rely on array positions or
presentation labels as identity.

------------------------------------------------------------------------

# 6. Physical-system representation and modeling engine

## 6.1 Canonical physical-system abstraction

Represent a physical system through:

-   Objects.
-   Properties.
-   Interactions.
-   State.
-   Constraints.
-   Coordinate systems and reference frames.
-   Governing laws.
-   Initial conditions.
-   Boundary conditions.
-   Assumptions and idealizations.
-   Observables.
-   Measurements.

The model must support interacting objects and composable components.

## 6.2 Core entities

### PhysicalSystem

A bounded collection of objects, interactions, constraints, and
governing relationships.

### PhysicalObject

An idealized or physically modeled entity. Depending on domain,
properties may include mass, position, velocity, acceleration,
orientation, angular velocity, angular acceleration, shape, dimensions,
material, charge, temperature, density, volume, and inertia.

### Interaction

Examples include contact, tension, static and kinetic friction, gravity,
springs, collisions, electromagnetic interactions, and pressure.

### PhysicalQuantity

Must carry magnitude or expression, dimension, unit, exactness,
uncertainty, validity domain, and provenance.

### Constraint

Examples include fixed distance, fixed string length, non-penetration,
rolling without slipping, geometric relationships, conservation
constraints, parameter bounds, and boundary restrictions.

### Additional entities

-   ReferenceFrame.
-   CoordinateFrame.
-   Equation.
-   PhysicalLaw.
-   ConservationLaw.
-   InitialCondition.
-   BoundaryCondition.
-   Assumption.
-   SystemState.
-   Observable.
-   Measurement.
-   Apparatus.
-   PhysicalModel.
-   ModelComponent.

## 6.3 Compositional models

Examples:

``` text
InclinedPlaneSystem
  = RigidBody
  + InclinedSurface
  + Gravity
  + ContactConstraint
  + OptionalFriction
```

``` text
MassSpringSystem
  = Mass
  + Spring
  + CoordinateFrame
  + InitialState
  + OptionalDamping
```

``` text
ConnectedBlocks
  = BlockA
  + BlockB
  + StringConstraint
  + PulleyModel
  + Gravity
  + ContactInteractions
```

Composition must validate component compatibility and produce explicit
equations, constraints, and assumptions.

## 6.4 Assumptions and idealizations

Represent assumptions explicitly, including:

-   Point-particle approximation.
-   Rigid-body approximation.
-   Massless string.
-   Ideal pulley.
-   Negligible air resistance.
-   Uniform gravitational field.
-   Incompressible fluid.
-   Ideal spring.
-   Negligible deformation.
-   Isolated system.
-   Constant parameters.

Assumptions must affect model validity and conclusions. They must be
visible when material to a problem.

## 6.5 Physical validity

Validate applicable:

-   Newton's laws.
-   Conservation of energy.
-   Conservation of linear momentum.
-   Conservation of angular momentum.
-   Kinematic constraints.
-   Contact and non-penetration.
-   Friction inequalities.
-   Tension and normal-force restrictions.
-   Geometry.
-   Initial and boundary conditions.
-   Positive mass and physically valid material properties.
-   Causality where relevant.
-   Mathematical domain restrictions.
-   Numerical feasibility.

Conservation laws may only be applied under their actual physical
conditions. A mathematically solvable system is not necessarily
physically admissible.

## 6.6 Domain coverage horizon

The model architecture must be extensible to:

-   Classical particle mechanics.
-   Rigid-body mechanics.
-   Rotational dynamics.
-   Oscillations and harmonic motion.
-   Gravitation and orbital mechanics.
-   Fluids and hydrostatics.
-   Thermodynamics.
-   Electrostatics.
-   Electric circuits.
-   Magnetism and induction.
-   Waves and oscillations.
-   Geometrical and physical optics.
-   Modern physics.
-   Quantum systems.
-   Relativistic systems.
-   Statistical and stochastic models.
-   Coupled systems.
-   Continuum and field models.

Only implement and advertise a domain when its models, mathematics,
validation, and educational content are genuinely complete.

------------------------------------------------------------------------

# 7. Mathematical computation architecture

## 7.1 Separation

The mathematical subsystem must be independent of the interface and
usable by generation, solutions, grading, simulation, experiments,
graphing, content validation, and authoring.

## 7.2 Typed expression graph

Use a typed AST or DAG with immutable nodes where appropriate. Support:

-   Integers.
-   Rationals.
-   Exact reals where feasible.
-   Approximate reals.
-   Complex numbers.
-   Variables.
-   Physical quantities.
-   Addition, subtraction, multiplication, division.
-   Powers and roots.
-   Functions.
-   Trigonometric operations.
-   Exponential and logarithmic operations.
-   Vectors and matrices.
-   Piecewise expressions.
-   Equations and inequalities.
-   Derivatives.
-   Integrals.
-   Limits.
-   Summations and products.

Do not represent all mathematics as untyped strings.

## 7.3 Parsing and input

Support:

-   Mathematical keyboard input.
-   LaTeX input.
-   Structured visual editor input.
-   Imported expression specifications.
-   A validated textual syntax.

Parsing must produce typed structures. Unsupported or ambiguous syntax
must be rejected explicitly. Never execute parsed expressions as
arbitrary JavaScript.

## 7.4 Symbolic capabilities

Required foundational capabilities:

-   Expression parsing.
-   Simplification.
-   Normalization.
-   Substitution.
-   Polynomial manipulation.
-   Rational expressions.
-   Trigonometric identities.
-   Differentiation.
-   Integration.
-   Limits.
-   Equation solving.
-   Systems of equations.
-   Algebraic equivalence.
-   Derivation verification.
-   Exact rational arithmetic.
-   Complex arithmetic.
-   Custom physics-aware operations.

Advanced symbolic capabilities may use replaceable backends.

## 7.5 Numerical capabilities

Support the architecture and, according to staged domain scope,
implementation for:

-   Floating-point arithmetic.
-   Arbitrary-precision arithmetic.
-   Adaptive precision.
-   Root finding.
-   Numerical integration.
-   Numerical differentiation.
-   ODE solvers.
-   PDE solver interfaces and later implementations.
-   Vector and matrix operations.
-   Eigenvalues and eigenvectors.
-   Optimization.
-   Monte Carlo methods.
-   Statistical analysis.
-   Numerical stability analysis.
-   Error propagation.
-   Interval arithmetic.
-   Uncertainty quantification.
-   Parallel computation.
-   GPU acceleration where justified.

## 7.6 Units and dimensions

Support:

-   SI base units.
-   SI prefixes.
-   Derived SI units.
-   Common non-SI units.
-   Unit conversion.
-   Compound units.
-   Dimensional analysis.
-   Automatic dimensional consistency checking.
-   Dimensional derivation where feasible.
-   Significant figures.
-   Measurement uncertainty.
-   Exact versus measured quantities.
-   Angle and radian handling.
-   Unit-aware symbolic expressions.
-   Unit-aware numerical solvers.
-   Detection of impossible unit combinations.

Dimensional metadata must remain attached through calculations.

## 7.7 Precision and uncertainty

Distinguish exact values, measured values, estimates, floating-point
approximations, arbitrary-precision approximations, interval-bounded
values, and statistical estimates.

Support absolute and relative uncertainty, propagation, correlated
measurements where appropriate, instrument resolution, and
significant-figure policies.

Do not confuse display precision with measurement accuracy.

## 7.8 Library strategy

Evaluate established browser-compatible libraries behind stable
adapters. Candidates include:

-   math.js for numerical expression and matrix operations.
-   Nerdamer for symbolic operations.
-   decimal.js for arbitrary-precision decimal arithmetic.
-   Specialized libraries for numerical linear algebra, statistics, and
    differential equations.

Before adoption, verify license, maintenance, correctness, browser
support, offline operation, bundle size, performance, API stability, and
compatibility. The first-party typed expression model and domain
contracts remain authoritative.

## 7.9 Solver selection and failure states

Choose methods based on mathematical structure: direct algebra, linear
solvers, nonlinear root finding, symbolic elimination, numerical
optimization, constraint propagation, and specialized physical solvers.

Distinguish:

-   Unique solution.
-   Multiple solutions.
-   No solution.
-   Underdetermined system.
-   Overdetermined system.
-   Numerically unstable system.
-   Unresolved system.
-   Unsupported operation.

Do not silently choose one physically distinct solution.

------------------------------------------------------------------------

# 8. Question-generation science

## 8.1 Fundamental rule

The generator must generate scientific problems, not merely random
numbers or permutations of stored wording.

Inputs should include learning objectives, physical models, constraints,
reasoning structures, mathematical requirements, representations,
misconception targets, and difficulty requirements.

Output must be a validated educational problem with a reproducible
solution model.

## 8.2 Supported generation paradigms

Use a hybrid of:

-   Declarative specifications.
-   Procedural generation from physical models.
-   Constraint-based generation.
-   Rule-based generation.
-   Grammar-based construction.
-   Graph-based generation.
-   Compositional generation.
-   Search over valid configurations.
-   Optimization-based parameter selection.
-   Experimental-scenario generation.
-   Reasoning-structure generation.
-   Learning-objective-driven generation.
-   Parameterized templates where appropriate.

Parameterized templates are allowed as one component, but must not
become the entire generator.

## 8.3 Pipeline

``` mermaid
flowchart TD
  A[Learning objectives and competencies] --> B[Select concepts and prerequisites]
  B --> C[Compose physical model]
  C --> D[Construct parameter domains and constraints]
  D --> E[Search or sample valid configurations]
  E --> F[Select unknowns and reasoning structure]
  F --> G[Derive solution graph]
  G --> H[Independent verification]
  H --> I[Generate representations and diagrams]
  I --> J[Evaluate difficulty and diversity]
  J --> K[Curriculum and ambiguity checks]
  K --> L[Render validated question]
```

Each stage must have explicit inputs, outputs, errors, and tests.

## 8.4 Question-family contract

Each family must define:

-   Stable identifier and version.
-   Name and description.
-   Domain and curriculum mapping.
-   Learning objectives and competencies.
-   Concepts and prerequisites.
-   Physical-model specification.
-   Allowed model components.
-   Constraints and parameter domains.
-   Unknown quantities.
-   Reasoning structure.
-   Representation requirements.
-   Answer schema.
-   Solution strategy.
-   Hint strategy.
-   Scoring rubric.
-   Difficulty dimensions.
-   Diversity requirements.
-   Validation rules.
-   Rendering requirements.
-   Provenance and references.

## 8.5 Question formats

Support:

-   Conceptual reasoning.
-   Qualitative predictions.
-   Numerical calculations.
-   Symbolic and algebraic derivations.
-   Calculus-based derivations when within scope.
-   Proof and justification.
-   Multiple choice.
-   Multi-select.
-   Free response.
-   Graph interpretation and construction.
-   Diagram interpretation and construction.
-   Experimental design.
-   Data analysis and uncertainty.
-   Error analysis.
-   Model construction.
-   Multi-part problems.
-   Open-ended investigations.
-   Research-oriented extensions.

## 8.6 Diversity

Measure diversity across:

-   Physical configurations.
-   Unknown quantities.
-   Known quantities.
-   Mathematical approaches.
-   Reasoning sequences.
-   Representations.
-   Interacting principles.
-   Boundary conditions.
-   Experimental settings.
-   Misconception targets.
-   Number of objects.
-   Abstraction level.
-   Coordinate systems.
-   Contextual scenarios.

Changing only numerical values is not sufficient structural diversity.

Use similarity detection and generation-history tracking, but do not
require a permanent online database. Local history and exported records
may support user-specific avoidance of repetition.

## 8.7 Parameter selection

Select parameters using:

-   Physical validity.
-   Curriculum restrictions.
-   Difficulty.
-   Nontriviality.
-   Significant-figure policy.
-   Algebraic complexity.
-   Conceptual complexity.
-   Realistic scenarios.
-   Boundary and limiting cases.
-   Educational value.
-   Diversity constraints.
-   Reproducible pseudorandomness.

## 8.8 Reproducibility and provenance

Record:

-   Generator version.
-   Family version.
-   Content-package version.
-   Seed.
-   Model composition.
-   Parameter values.
-   Constraint decisions.
-   Solver version where relevant.
-   Validation results.

Compatible inputs and versions must reproduce the same question and
expected solution.

## 8.9 Bounded computation

"Unlimited generation" means an extensive practically usable problem
space, not unbounded computation. Implement candidate budgets,
cancellation, time and memory limits, progress reporting, rejection
reasons, bounded caches, and clear failure states.

## 8.10 Validation gates

Every generated problem must pass applicable:

1.  Schema validation.
2.  Model validation.
3.  Physical feasibility.
4.  Mathematical validity.
5.  Solution consistency.
6.  Answer uniqueness or explicit answer-set validation.
7.  Dimensional consistency.
8.  Diagram consistency.
9.  Curriculum alignment.
10. Scope-boundary checks.
11. Ambiguity detection.
12. Difficulty plausibility.
13. Reproducibility.

New families require human scientific and educational review before
release-ready status. Statistical monitoring and automated tests do not
replace review.

------------------------------------------------------------------------

# 9. Solution generation, hints, and grading

## 9.1 Canonical solution graph

Represent a solution as a directed reasoning graph containing
assumptions, knowns, unknowns, principles, equations, transformations,
substitutions, calculations, verification, and interpretation.

The solution graph must be independent of presentation. It can be
rendered as a concise explanation, a full derivation, an interactive
walkthrough, or an assessment rubric.

## 9.2 Complete solution content

Where relevant, provide:

-   Physical interpretation.
-   Relevant principles.
-   Known and unknown quantities.
-   Assumptions and idealizations.
-   Diagram or free-body diagram.
-   Mathematical model.
-   Governing equations.
-   Symbolic derivation.
-   Numerical substitution.
-   Units at appropriate stages.
-   Dimensional verification.
-   Significant figures.
-   Physical interpretation.
-   Alternative methods.
-   Common mistakes.
-   Why incorrect approaches fail.
-   Numerical or computational verification.
-   Optional deeper mathematical explanation.

Do not force irrelevant sections into every solution.

## 9.3 Multiple solution methods

Where educationally meaningful, support independent approaches such as
Newtonian dynamics, energy, momentum, impulse, kinematics, torque, and
graphical methods. Do not fabricate alternatives that are not
applicable.

## 9.4 Progressive hints

Hints should be derived from the solution graph and learning objective.
A possible sequence is:

1.  Identify the relevant physical system.
2.  Identify the governing principle.
3.  Select a representation.
4.  Establish a relationship.
5.  Set up the equation.
6.  Perform the next mathematical step.
7.  Reveal the complete solution.

Hints should be progressively more explicit and should not reveal the
final answer prematurely unless requested.

## 9.5 Grading formats

Support numerical values, values with units, symbolic expressions,
LaTeX, vectors, matrices, multiple choice, multi-select, free response,
structured derivations, graphs, diagrams, experimental tables, and
interactive physical manipulation.

## 9.6 Error classification

Distinguish:

-   Correct.
-   Partially correct.
-   Incorrect.
-   Unit error.
-   Significant-figure error.
-   Dimensional inconsistency.
-   Conceptual error.
-   Mathematical error.
-   Incorrect model.
-   Incorrect representation.
-   Incomplete reasoning.
-   Unsupported assumption.
-   Careless or transcription error, only where evidence supports that
    classification.

Do not claim to identify a student's exact reasoning from an answer
alone when the evidence is insufficient.

## 9.7 Symbolic equivalence

Do not rely solely on numerical sampling to prove symbolic equivalence.
Use symbolic transformations and domain analysis. If equivalence cannot
be established by supported methods, report that the system cannot
determine equivalence rather than falsely marking an answer wrong or
correct.

## 9.8 Partial credit and free response

Use structured rubrics for model selection, principle, equation,
derivation, substitution, units, result, and justification.

Distinguish deterministic mathematical grading, structured rubric
grading, human review, and optional AI-assisted feedback. Arbitrary
natural-language reasoning must not be advertised as perfectly
automatically gradable.

## 9.9 Feedback behavior

Support immediate, deferred, and configurable feedback; progressive
hints; step-by-step solutions; interactive walkthroughs; visual
explanations; concise and comprehensive explanations; solution
comparison; prerequisite recommendations; lesson links; alternative
approaches; misconception explanations; and exact mistake identification
where technically justified.

------------------------------------------------------------------------

# 10. Textbook, teaching, and educational philosophy

## 10.1 Teaching approaches

Support:

-   Independent exploration without prescribed instruction.
-   Formal textbook-style instruction.
-   Historical development of theories.
-   Intuitive physical reasoning.
-   Multiple solution methods.
-   Visual and graphical explanations.
-   Experimental and empirical learning.
-   Problem-based learning.
-   Worked examples followed by independent practice.
-   Socratic questioning.
-   Inquiry-based learning.
-   Mathematical derivation from first principles.
-   Conceptual understanding before equations.

The application must not impose one teaching style on every user.

## 10.2 Lesson specification

A lesson may contain:

-   Title.
-   Learning objectives.
-   Prerequisites.
-   Conceptual introduction.
-   Formal definitions.
-   Physical interpretation.
-   Governing laws.
-   Mathematical relationships.
-   Derivations.
-   Diagrams.
-   Worked examples.
-   Misconceptions.
-   Interactive demonstrations.
-   Practice questions.
-   Experimental context.
-   Real-world applications.
-   Historical context.
-   Advanced extensions.
-   Sources and references.

Do not insert empty or irrelevant sections merely to satisfy a template.

## 10.3 Explanation depths

Support adjustable levels:

1.  Intuitive.
2.  Introductory.
3.  Formal.
4.  Mathematical.
5.  Advanced.

Changing explanation depth must preserve the underlying scientific
meaning.

## 10.4 Textbook experience

Provide hierarchical chapters, concept-by-concept lessons, expandable
explanations, inline derivations, interactive equations, diagrams,
embedded simulations, worked examples, inline practice, cross-linked
concepts, prerequisite navigation, optional advanced sections,
historical and real-world context, printable lessons, and offline
textbook packages.

## 10.5 Writing quality

Explanations must be natural, precise, readable, and intellectually
substantive. Avoid repetitive generic introductions, artificial
verbosity, unrelated anecdotes, formula dumps, unexplained terminology,
unsupported claims, and headings that do not help the reader. The
language should remain approachable to middle-school readers without
becoming simplistic or excessively conversational.

------------------------------------------------------------------------

# 11. Learner model, mastery, and progress

## 11.1 Mastery dimensions

Track separately:

-   Conceptual understanding.
-   Mathematical proficiency.
-   Physical modeling.
-   Representational fluency.
-   Experimental reasoning.
-   Scientific argumentation.
-   Question-family mastery.
-   Retention.
-   Examination readiness.

## 11.2 Evidence model

Use correctness, question difficulty, attempt history, hint usage, error
classification, retention, time, prerequisite performance, and
performance on structurally different questions.

One correct response must not establish mastery. One error must not
permanently classify a learner as weak.

## 11.3 Adaptive practice

Support targeted practice, prerequisite remediation, spaced review,
difficulty progression, mixed-topic practice, misconception remediation,
and examination preparation.

Recommendations must be explainable and tied to evidence.

## 11.4 Readiness

Reports should show evidence collected, competencies measured,
strengths, weak areas, confidence, missing evidence, and suggested
preparation. Do not invent precise AP score predictions without
appropriate empirical calibration.

## 11.5 Learning records

Support long-term history, local progress, optional user-defined goals,
learning objectives, review schedules, saved solutions, annotations, and
personal notebooks. No compulsory gamification.

------------------------------------------------------------------------

# 12. Simulation architecture

## 12.1 Separation of responsibilities

Separate:

1.  Physical model.
2.  State representation.
3.  Numerical solver.
4.  Simulation controller.
5.  Observable collection.
6.  Visualization.
7.  Experiment record.

The renderer must never become the source of physical truth.

## 12.2 State

Support position, velocity, acceleration, orientation, angular velocity,
angular acceleration, energy, momentum, forces, torques, pressure, and
domain-specific state variables.

## 12.3 Numerical methods

Use replaceable solver strategies. Candidate methods include explicit
Euler, semi-implicit Euler, Runge--Kutta, adaptive integration, event
detection, constraint solving, and specialized mechanics integrators. Do
not apply one method indiscriminately to every system.

## 12.4 Controls

Provide start, pause, resume, reset, single-step, speed adjustment,
parameter adjustment, state inspection, graph inspection, comparison,
export, save, and reproduction.

## 12.5 Validation

Test analytical cases, conservation laws, convergence, stability,
limiting behavior, parameter sensitivity, constraint preservation, and
long-duration numerical drift.

Visual smoothness is not evidence of numerical correctness.

## 12.6 Visualization

Use SVG for diagrams, Canvas for high-volume rendering, uPlot for
efficient time-series plots, Three.js for genuine 3D, and focused D3
modules for specialized scientific visualizations. Do not add
visualization frameworks without a demonstrated need.

------------------------------------------------------------------------

# 13. Experimental laboratory

## 13.1 Experiment model

Represent research question, hypothesis, apparatus, variables,
procedure, measurements, raw data, processed data, uncertainty, model,
analysis, conclusion, and limitations.

## 13.2 Measurement model

Support instrument resolution and precision, repeated trials, random and
systematic error, uncertainty, correlation, outlier analysis, and
calibration.

## 13.3 Synthetic data

Synthetic datasets must arise from meaningful physical models. Noise
must have a documented generating process or distribution. Never present
arbitrary random values as realistic experimental data.

## 13.4 Analysis

Support graph construction, regression, linearization, curve fitting,
residual analysis, uncertainty propagation, comparison with theory, and
statistical analysis.

## 13.5 Laboratory notebook

Provide persistent local records of research questions, procedures, data
tables, graphs, calculations, conclusions, attachments, and exports.

------------------------------------------------------------------------

# 14. Product experience and navigation

## 14.1 Primary environments

Organize the product into six contextual environments:

1.  **Learn** --- textbook and conceptual instruction.
2.  **Practice** --- question solving and targeted practice.
3.  **Examine** --- timed assessment and review.
4.  **Explore** --- simulations and experiments.
5.  **Library** --- personal materials, records, and collections.
6.  **Create** --- scientific and educational authoring.

These must be interconnected. A user should be able to open a simulation
from a lesson, generate a question from a physical model, or save an
examination question into a collection without losing context.

## 14.2 Navigation capabilities

Support contextual navigation, command palette, global search,
breadcrumbs, tabbed workspaces, workspace navigation, topic-centered
navigation, recent activity, keyboard-first navigation, compact mobile
navigation, and customizable navigation.

Use Ctrl+K / Cmd+K for the command palette where appropriate.

## 14.3 Home screen

Prioritize:

-   Continue where the user left off.
-   Quickly start practice.
-   Explore curriculum.
-   Review weak topics.
-   Resume a textbook lesson.
-   Start an examination.
-   Open recent simulations.
-   Explore saved collections.
-   Access custom worksheets.
-   Search all physics content.
-   View a restrained personal overview.
-   See explainable recommendations.

Do not create a visually overwhelming dashboard.

## 14.4 Practice workflows

Support one question at a time, multiple questions per page, continuous
sessions, configurable sets, mixed and topic-specific practice,
misconception-targeted practice, difficulty control, extensive
generation, saving, flagging, pause/resume, on-demand hints, on-demand
answers, end-of-set review, and adaptive practice.

## 14.5 Examination workflows

Support authentic examination-style layout, navigation panel, flagging,
time management, progress, reference sheets where applicable, calculator
where permitted, graph and diagram tools, accessible math input,
save/resume, strict timed simulation, custom configuration, printable
papers, separate answer review, rubrics, and scoring breakdown.

## 14.6 Personal library

Support multiple local profiles, local progress across sessions,
portable backups, import/export, searchable personal library, learning
history, experiment records, saved solutions, annotations, study
folders, custom worksheets, custom question collections, bookmarks, and
personal notebooks.

## 14.7 Sharing without a backend

Support exportable question collections, QR-code sharing of exported
content or package references where feasible, teacher assignments,
portable lessons, shareable examinations, worksheets, curriculum
packages, ordinary files, printable materials, separately hosted
community repositories, and optional external synchronization
integrations.

Do not require a social network or user accounts.

## 14.8 Notifications

No intrusive notifications. No engagement-maximization mechanisms. Any
reminder capability must be optional, local, and user-controlled.

## 14.9 Search

Support global offline search across topics, equations, formulas,
concepts, definitions, objectives, questions, saved collections,
mathematical symbols, prerequisites, related concepts, curricula,
difficulty, and textbook content.

------------------------------------------------------------------------

# 15. Visual design system

## 15.1 Definitive artistic direction

**Scientific Editorial Minimalism** is the chosen direction.

Combine:

-   Swiss / International Typographic Style.
-   Academic editorial design.
-   Scientific instrument precision.
-   Modern scientific software.
-   Traditional textbook clarity, modernized.
-   Restrained, purposeful scientific illustration.

The product should feel like a distinguished scientific publication
translated into a carefully engineered interactive environment. It must
be credible in a university laboratory and approachable to younger
students.

It must not resemble a generic AI-generated SaaS dashboard.

## 15.2 Anti-slop constitution

Prohibit:

-   Random dots.
-   Random circles.
-   Floating blobs.
-   Unnecessary grids.
-   Decorative accent bars.
-   Arbitrary dividers.
-   Randomly inserted sections.
-   Unrelated stock imagery.
-   Excessive cards.
-   All-caps headings.
-   Decorative serif typography.
-   Gratuitous code snippets.
-   Random technical annotations.
-   Glassmorphism.
-   Neon accents.
-   Excessive gradients.
-   Arbitrary blur.
-   Excessive shadows.
-   Excessively rounded corners.
-   Gratuitous animation.
-   Excessive icons.
-   Emoji as interface icons.
-   Decorative 3D objects.
-   Particle effects without a scientific purpose.
-   Artificially futuristic styling.
-   Scientific imagery unrelated to the current task.
-   Decorative backgrounds that impair text.

Every visual element must serve information, interaction, orientation,
or scientific understanding. Empty space is preferable to meaningless
decoration.

## 15.3 Typography

Use **Noto Sans everywhere**:

-   Headings.
-   Body text.
-   Navigation.
-   Controls.
-   Tables.
-   Metadata.
-   Numbers.
-   Code-like interface content.
-   Authoring interfaces.
-   Documentation within the application.

Use self-hosted WOFF2 font assets. Use tabular numerals for scientific
values where appropriate. Do not introduce serif or monospace typefaces
into the interface.

The sole exception is mathematical typesetting: use KaTeX and its
required math fonts for equations and mathematical notation.

## 15.4 Mathematical typesetting

Use KaTeX for inline and display mathematics, aligned derivations,
matrices, integrals, derivatives, vectors, fractions, and complex
expressions. Self-host KaTeX assets and fonts. Provide accessible
mathematical representations. Do not use equation screenshots as a
substitute for typesetting.

## 15.5 Color

Initial light palette:

  Token            Value
  ---------------- -----------
  Background       `#F7F8FA`
  Surface          `#FFFFFF`
  Primary text     `#202630`
  Secondary text   `#66717E`
  Navy             `#263F59`
  Academic blue    `#41698D`
  Border           `#DCE3EA`
  Warm paper       `#F2F0E9`

Initial dark palette:

  Token            Value
  ---------------- -----------
  Background       `#111820`
  Surface          `#1B2631`
  Primary text     `#EDF1F5`
  Secondary text   `#A5B1BD`
  Navy             `#25394D`
  Academic blue    `#8EAFCD`
  Border           `#34424F`

Support system theme, light, dark, high contrast, warm paper, and
user-customizable accent colors. All combinations must be tested for
contrast. Color must never be the only indicator of state or meaning.

## 15.6 Component and visualization libraries

Recommended choices:

  Purpose                     Selection
  --------------------------- -----------------------------------
  UI framework                SolidJS
  Accessible primitives       Kobalte
  Styling                     CSS Modules
  Tokens                      First-party CSS custom properties
  Icons                       Lucide Solid
  Equations                   KaTeX
  Diagrams                    SVG
  Time-series plots           uPlot
  Specialized visualization   Focused D3 modules
  3D                          Three.js

Kobalte provides accessible behavior, not the product's visual identity.
Build a first-party design system. Avoid large pre-styled libraries that
impose a generic appearance.

## 15.7 Layout and spacing

Use an eight-point spacing foundation with four-point adjustments.
Suggested content widths:

-   Textbook reading: approximately 680--800 px.
-   Practice: approximately 850--1100 px.
-   Scientific workspace: flexible.
-   Dataset and table views: full width where useful.

Use restrained borders, careful alignment, minimal elevation, clear
focus states, and consistent responsive behavior. These are initial
design targets to validate through real interface testing, not immutable
values.

## 15.8 Motion

Motion must communicate state, causality, or physical behavior. Respect
reduced-motion preferences. Avoid decorative transitions that delay
workflows or make scientific diagrams harder to inspect.

------------------------------------------------------------------------

# 16. Technical stack and architectural paradigm

## 16.1 Primary stack

  Layer                                   Technology
  --------------------------------------- ----------------------------
  Language                                TypeScript
  UI                                      SolidJS
  Build                                   Vite
  Desktop                                 Tauri 2
  Package manager                         pnpm
  Styling                                 CSS Modules
  Accessible primitives                   Kobalte
  Icons                                   Lucide Solid
  Equations                               KaTeX
  Numerical expression candidate          math.js
  Symbolic computation candidate          Nerdamer
  Arbitrary-precision decimal candidate   decimal.js
  Local persistence                       IndexedDB
  Persistence abstraction                 Dexie
  Large-file storage                      OPFS with fallback
  Schema validation                       JSON Schema and Ajv
  Offline                                 Service Worker and Workbox
  Unit testing                            Vitest
  Browser testing                         Playwright
  Property testing                        fast-check
  Accessibility testing                   axe-core
  CI/CD                                   GitHub Actions

Versions must be selected and locked at implementation time after
verifying current stable releases, compatibility, maintenance, security,
and licenses. Do not hard-code this document's date as a claim about the
latest package version.

## 16.2 Programming paradigms

Use a deliberate hybrid of:

-   Domain-driven design.
-   Object-oriented programming.
-   Data-oriented design.
-   Declarative programming.
-   Rule-based programming.
-   Reactive programming.
-   Contract-based design.
-   Functional programming.
-   Entity-component-system where appropriate.
-   Constraint-based programming.
-   Composition over inheritance.
-   Strong separation of concerns.

Choose paradigms per subsystem rather than forcing one style throughout.

## 16.3 Overall architecture

Use a modular monolith with:

-   Hexagonal architecture.
-   Layered architecture.
-   Domain-centric modules.
-   Independent computational engines.
-   Plugin-oriented extension points.
-   Shared core.
-   Platform-specific adapters.
-   Event-driven communication only where beneficial.

Do not introduce microservices or remote services into the core static
application.

## 16.4 Functional core and imperative shell

Use pure deterministic functions for scientific operations wherever
practical. Inject random generators, clocks, storage, worker execution,
file access, and platform capabilities. Do not hide such dependencies in
global state.

## 16.5 Dependency direction

``` mermaid
flowchart TD
  UI[User interface and workflows] --> APP[Application use cases]
  APP --> DOMAIN[Domain contracts and entities]
  DOMAIN --> SCI[Physics, mathematics, generation, simulation]
  APP --> PORTS[Infrastructure ports]
  PORTS --> ADAPTERS[Browser, IndexedDB, worker, file, Tauri adapters]
```

Scientific engines must not import UI components. Domain logic must not
depend on browser storage. Generation must not depend on rendering.
Simulation must not depend on a particular plotting library. Textbook
rendering must not own scientific definitions.

------------------------------------------------------------------------

# 17. Module architecture and responsibilities

The following modules are logical boundaries. Create packages when they
have meaningful responsibilities and stable interfaces; do not create
empty packages or excessive tiny abstractions.

  -----------------------------------------------------------------------
  Module                              Responsibility
  ----------------------------------- -----------------------------------
  Core                                Shared identifiers, contracts,
                                      errors, versioning, primitives

  Domain                              Physical entities, relationships,
                                      invariants, composition

  Physics                             Laws, interactions, models,
                                      conservation, state transitions,
                                      validation

  Mathematics                         Expression representation, parsing,
                                      evaluation, symbolic and numerical
                                      interfaces

  Symbolic                            Symbolic backend adapters and
                                      transformations

  Numerical                           Numerical algorithms and solver
                                      adapters

  Units                               Dimensions, units, conversion,
                                      precision, uncertainty

  Constraints                         Equations, inequalities, physical
                                      feasibility, solver coordination

  Generation                          Families, candidate construction,
                                      parameter selection, diversity,
                                      reproducibility

  Solutions                           Reasoning graphs, derivations,
                                      alternatives, verification

  Validation                          Scientific, mathematical, schema,
                                      content, and regression validation

  Curriculum                          Frameworks, objectives,
                                      prerequisites, mappings, coverage

  Assessment                          Examinations, grading, rubrics,
                                      scoring, feedback

  Learning                            Profiles, mastery, history,
                                      recommendations, spaced review

  Simulation                          State, integration, events,
                                      simulation lifecycle

  Experiments                         Apparatus, measurement, data,
                                      uncertainty, analysis

  Diagrams                            Model-derived scientific diagrams
                                      and layout

  Rendering                           Graphs, diagrams, visualizations,
                                      accessible alternatives

  Content schema                      Versioned content contracts

  Content runtime                     Loading, validation, resolution,
                                      compatibility

  Authoring                           Lesson, model, question,
                                      curriculum, and experiment editors

  Storage                             Local persistence, migration,
                                      backups, recovery

  Export                              PDF/print, data, packages,
                                      worksheets, question collections

  UI                                  Shared interface primitives and
                                      design system

  Platform                            Browser capabilities, PWA, Tauri,
                                      files, workers
  -----------------------------------------------------------------------

## 17.1 Repository structure

``` text
RandPhyQuGeA/
├── apps/
│   ├── web/
│   └── desktop/
├── packages/
│   ├── core/
│   ├── domain/
│   ├── physics/
│   ├── mathematics/
│   ├── symbolic/
│   ├── numerical/
│   ├── units/
│   ├── constraints/
│   ├── generation/
│   ├── solutions/
│   ├── validation/
│   ├── curriculum/
│   ├── assessment/
│   ├── learning/
│   ├── simulation/
│   ├── experiments/
│   ├── diagrams/
│   ├── rendering/
│   ├── content-schema/
│   ├── content-runtime/
│   ├── authoring/
│   ├── storage/
│   ├── export/
│   ├── ui/
│   └── platform/
├── content/
│   ├── universal-physics/
│   └── curricula/
│       └── ap-physics-1/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── scientific/
│   ├── mathematical/
│   ├── generation/
│   ├── browser/
│   ├── accessibility/
│   ├── performance/
│   └── regression/
├── docs/
│   ├── architecture/
│   ├── design/
│   ├── physics/
│   ├── mathematics/
│   ├── generation/
│   ├── curriculum/
│   ├── testing/
│   └── decisions/
├── scripts/
├── .github/workflows/
├── VISION.md
├── REQUIREMENTS.md
├── ARCHITECTURE.md
├── ROADMAP.md
├── AGENTS.md
├── PROGRESS.md
├── CONTINUE_HERE.md
├── REMAINING_WORK.md
├── IMPLEMENTATION_STATUS.md
├── RESET_LOG.md
├── CONTRIBUTING.md
├── README.md
└── LICENSE
```

The exact structure may be refined through ADRs, but module
responsibilities and dependency direction must remain enforceable.

------------------------------------------------------------------------

# 18. Content format, packages, and extension architecture

## 18.1 Declarative content

Use versioned JSON specifications as the primary portable content
format. Use a constrained domain-specific language for complex
mathematical and generation definitions. Use programmatic extensions
only when declarative definitions are insufficient and the security
implications are explicitly addressed.

## 18.2 Package contents

A package may contain:

``` text
manifest.json
schemas/
curriculum/
topics/
concepts/
objectives/
equations/
models/
question-families/
lessons/
experiments/
diagrams/
references/
validation/
migrations/
```

## 18.3 Manifest fields

Include package ID, name, version, author, license, description,
curriculum, schema compatibility, dependencies, content identifiers,
integrity hashes, optional signatures, sources, and provenance.

## 18.4 Package requirements

Support:

-   Versioned JSON specifications.
-   A constrained DSL.
-   Programmatic extensions for complex models.
-   Machine-readable curriculum packages.
-   Independent physics-topic packages.
-   Importable/exportable question collections.
-   Signed or verified community packages where practical.
-   Schema-versioned migrations.
-   Human-readable documentation generated from specifications.
-   Validation tools for authors.
-   Backward compatibility where practical.
-   No proprietary content-format lock-in.

## 18.5 Security of extensions

Default to declarative content. Imported packages must not execute
arbitrary JavaScript. Any executable extension mechanism requires
explicit trust, narrow capabilities, resource limits, and a documented
threat model. A Web Worker alone is not a complete security sandbox.

## 18.6 Validation and migration

Validate schema, identifiers, dependencies, mathematical definitions,
physical models, resource limits, integrity, and compatibility.
Migrations must be explicit, tested, report their actions, and preserve
backups before destructive changes.

------------------------------------------------------------------------

# 19. Local persistence and personal data

## 19.1 Storage architecture

IndexedDB is the primary persistent store. Dexie is the preferred
abstraction, subject to verification. OPFS may store large datasets or
files where supported, with a fallback. localStorage must not be used as
the primary database.

## 19.2 Persistent records

Support profiles, preferences, learning progress, mastery evidence,
question history, saved questions, collections, notebooks, annotations,
examinations, experimental data, content metadata, bookmarks, and review
schedules.

## 19.3 Profiles

Support creation, renaming, switching, export, import, backup, restore,
and deletion with confirmation. Profiles must work without accounts.

## 19.4 Integrity and recovery

Implement transactions, migrations, integrity checks, backups, recovery,
corruption detection, interrupted-operation handling, quota handling,
and explicit errors. Never silently discard learning records.

## 19.5 Synchronization

Local persistence across sessions is mandatory. Cross-device
synchronization is optional and must be provided through an optional
integration or portable export/import unless a future user-approved
service is introduced. No synchronization server may become a core
dependency.

------------------------------------------------------------------------

# 20. Pure static website, PWA, and platform architecture

## 20.1 Absolute static-site requirement

The complete essential application must work as a pure static site. It
must not require an application backend, server-side rendering, API
endpoints, a database server, an authentication server, or a
continuously available network service.

The static deployment is the primary product, not a demo or reduced
edition.

## 20.2 Core functionality that must work locally

-   Question generation.
-   Mathematical computation.
-   Supported symbolic operations.
-   Numerical computation.
-   Answer grading.
-   Examinations.
-   Simulations.
-   Experimental data generation.
-   Experimental analysis.
-   Local search.
-   Profiles and progress.
-   Personal library.
-   Content import/export.
-   Worksheets and printable materials.
-   Offline content packages.

## 20.3 Static hosting

Support GitHub Pages, ordinary static hosting, self-hosted static
servers, subdirectory deployment, and versioned content assets. The
build must produce ordinary static files.

## 20.4 Remote dependencies

No essential runtime dependency may be loaded from a remote CDN.
Self-host fonts, KaTeX, essential JavaScript, CSS, core content, and
necessary dependencies. Optional remote integrations must fail
gracefully.

## 20.5 Offline behavior

Use Service Workers, Workbox, IndexedDB, local content packages, local
search indexes, Web Workers, local computation, and local export.

The initial installation requires a connection unless the application is
distributed through another offline channel. Once necessary application
assets and content are installed or downloaded, essential workflows must
work offline.

## 20.6 Browser capability fallbacks

Provide fallbacks for OPFS, WebGPU, File System Access API, worker
capabilities, storage restrictions, and browser-specific APIs. No
essential feature may require WebGPU.

## 20.7 Mobile

Provide fully functional phone and tablet experiences, including
mathematical input, graphing, simulations, local storage, offline
operation, and import/export. Do not merely scale down desktop controls.
Design touch-appropriate interactions.

## 20.8 Desktop

Use Tauri 2 to package the shared application. Native adapters may
provide file dialogs, filesystem access, packaging, and OS integration.
The scientific core and essential workflows remain shared.

## 20.9 Feature parity

Define parity by workflow and capability, not identical window layout.
The web and desktop versions must provide equivalent essential learning,
generation, assessment, simulation, storage, and authoring capabilities,
subject to documented platform-specific constraints.

------------------------------------------------------------------------

# 21. Security, privacy, and reliability

## 21.1 Security requirements

Implement strict input validation, safe mathematical parsing, no
arbitrary `eval`, no arbitrary execution of content packages, XSS
prevention, safe HTML rendering, dependency vulnerability scanning,
secure imports, resource limits, integrity validation, extension
permissions, crash recovery, and graceful subsystem failure.

## 21.2 Threat model

Address:

-   Malicious content packages.
-   Malformed or adversarial mathematical expressions.
-   Oversized datasets.
-   Malicious SVG.
-   Malicious imported documents.
-   Storage corruption.
-   Dependency compromise.
-   Resource exhaustion.
-   Cross-origin behavior.
-   Unsafe extension execution.
-   Denial of service through pathological symbolic or numerical inputs.

## 21.3 Privacy

No mandatory accounts, telemetry, cloud service, AI provider, or
unnecessary data collection. Keep learning records local by default.
Users control export and deletion.

## 21.4 Reliability

Provide local data integrity checks, crash recovery, graceful failure of
optional subsystems, explicit unsupported-operation handling, bounded
computations, cancellation, and non-destructive recovery.

## 21.5 Honest security claims

Never claim that software has zero vulnerabilities. Maintain a threat
model, vulnerability scanning, security tests, dependency reports, known
limitations, and a responsible disclosure process.

------------------------------------------------------------------------

# 22. Performance and optimization

## 22.1 Philosophy

Optimize based on benchmarks, not intuition. Every substantial
optimization must have a baseline, target workload, benchmark,
correctness tests, regression threshold, and documentation.

## 22.2 Techniques to evaluate

-   Hash-consing of symbolic expressions.
-   Expression interning.
-   Immutable data structures where appropriate.
-   Structural sharing.
-   Memoization.
-   Incremental recomputation.
-   Common-subexpression elimination.
-   Lazy evaluation.
-   Efficient memory layouts.
-   Object pooling only where justified.
-   Vectorized operations.
-   Parallel computation.
-   SIMD.
-   WebAssembly.
-   GPU acceleration where demonstrably beneficial.
-   Sparse matrix algorithms.
-   Adaptive numerical algorithms.
-   Bounded caching.
-   Backpressure.
-   Cancellation.
-   Asynchronous computation.
-   Benchmark-guided specialization.

Do not implement every technique merely because it appears in this list.
Measure whether it helps and verify that it preserves correctness and
maintainability.

## 22.3 Worker architecture

Use Web Workers for expensive generation batches, symbolic operations,
numerical computation, simulations, statistical analysis, search
indexing, and large exports. Expensive operations should support
cancellation where feasible. The main thread must remain responsive.

## 22.4 Performance dimensions

Benchmark startup, initial load, bundle size, memory, question
generation, large batches, symbolic operations, numerical operations,
simulations, graph rendering, search, storage, export, and mobile
responsiveness.

## 22.5 Targets

Set budgets using measurements on representative real devices, including
low-memory mobile devices. Do not invent universal numeric thresholds
without workload evidence. Establish budgets for every major subsystem
and enforce regression gates.

------------------------------------------------------------------------

# 23. Testing and scientific verification

## 23.1 Mandatory testing

-   Unit tests.
-   Integration tests.
-   End-to-end tests.
-   Property-based tests.
-   Metamorphic tests.
-   Differential tests against established mathematical libraries.
-   Numerical precision tests.
-   Physical invariant tests.
-   Dimensional consistency tests.
-   Regression tests.
-   Golden cases.
-   Fuzz testing.
-   Cross-platform testing.
-   Accessibility testing.
-   Performance benchmarks.
-   Memory profiling.
-   Deterministic reproducibility tests.
-   Curriculum coverage tests.
-   Scientific peer review of new models.

## 23.2 Unit tests

Test individual functions, expression transformations, unit operations,
physical laws, constraints, and domain invariants.

## 23.3 Integration tests

Verify that models work with mathematics; mathematics works with
solutions; solutions work with grading; models work with generation and
simulation; models drive diagrams; content works with rendering; and
storage works with complete user workflows.

## 23.4 Property-based tests

Examples:

-   Unit conversion preserves the represented physical quantity.
-   Valid expression transformations preserve meaning.
-   Physical constraints remain satisfied.
-   Identical compatible seeds reproduce generated questions.
-   Valid isolated systems preserve applicable invariants.
-   Valid coordinate transformations preserve coordinate-independent
    predictions.

## 23.5 Metamorphic tests

Examples:

-   Translating a coordinate origin preserves coordinate-independent
    predictions.
-   Consistent unit changes preserve physical results.
-   Reordering independent model components does not change a model.
-   Valid symmetries produce corresponding transformed behavior.

## 23.6 Differential tests

Compare against independently implemented or established mathematical
libraries where appropriate. Agreement is evidence, not proof.
Investigate disagreements rather than choosing whichever result is
convenient.

## 23.7 Numerical testing

Test tolerances, convergence, stability, conditioning, precision loss,
domain boundaries, overflow, underflow, cancellation, and failure
reporting.

## 23.8 Scientific review

Review assumptions, equations, physical feasibility, derivations,
educational alignment, ambiguity, difficulty, diagrams, explanations,
and curriculum scope. New generation families and new physical models
require human review before release-ready classification.

------------------------------------------------------------------------

# 24. Clean-slate reconstruction: mandatory destructive reset

## 24.1 Absolute instruction

The existing application implementation must be completely removed and
rebuilt from a clean slate.

Do not incrementally repair the old project. Do not preserve the old
frontend architecture. Do not retain the old physics engine. Do not
gradually replace old components. Do not import old implementation code
into the new core.

This is an explicit greenfield reconstruction requirement.

## 24.2 Remove

-   All existing application source code.
-   All existing frontend components.
-   All existing physics-engine implementation.
-   All existing question-generation implementation.
-   All existing mathematical utilities.
-   All existing expression evaluators.
-   All existing styling and visual assets.
-   All existing application tests.
-   All existing build and bundler configuration.
-   All existing dependency manifests and obsolete lockfiles.
-   All old mock data and sample question banks.
-   All old application-specific assets and configuration.
-   All old generated build artifacts.
-   All obsolete application architecture documentation.
-   All obsolete implementation documentation.
-   All CI workflows tied to the old architecture.
-   All old application scaffolding that conflicts with the new design.

## 24.3 Preserve

-   Git history.
-   `.git` and repository metadata.
-   Repository remote.
-   GitHub repository identity.
-   Apache License 2.0.
-   Copyright obligations.
-   Third-party attribution.
-   Legally required notices.
-   Useful external research and requirements documents, but only after
    independent verification.

Do not rewrite Git history. Do not force-push without authorization. Do
not destroy uncommitted user work without recording it and resolving its
disposition.

## 24.4 Pre-reset procedure

Before deleting anything:

1.  Inspect Git status.
2.  Record HEAD commit.
3.  Record current branch.
4.  Record remote configuration.
5.  Record tracked changes.
6.  Record untracked files.
7.  Record the original repository tree.
8.  Identify license and legal documents.
9.  Identify third-party attribution obligations.
10. Identify external research.
11. Define the exact reset boundary.
12. Confirm the working tree and backup policy.

## 24.5 Reset procedure

1.  Create a clearly identified clean-slate checkpoint.
2.  Remove obsolete implementation files.
3.  Preserve repository and legal metadata.
4.  Establish the new directory structure.
5.  Create new package manifests.
6.  Configure strict TypeScript.
7.  Configure SolidJS.
8.  Configure Vite.
9.  Establish static deployment as the first integration target.
10. Establish testing infrastructure before major feature development.
11. Establish CI.
12. Establish design tokens and Noto Sans.
13. Commit the new baseline.
14. Write `RESET_LOG.md`.

No old application implementation may be imported into the new core. Old
code may only be inspected for factual reference when explicitly
authorized; it is not a source of implementation to preserve.

## 24.6 First working milestone

The first implementation milestone must be a genuinely functioning
static website, not a decorative mock. It must build, deploy, load,
navigate, execute a genuine mathematical operation, execute a genuine
physical-model operation, and work without an application backend.

------------------------------------------------------------------------

# 25. Development roadmap and milestone gates

## Phase 0 --- Clean-slate foundation

Deliver reset, repository structure, package configuration, strict
TypeScript, SolidJS, Vite, static deployment, CI, tests, initial design
tokens, and font loading.

**Exit gate:** a functioning static application deployed to an ordinary
static host.

## Phase 1 --- Scientific domain

Deliver physical systems, objects, interactions, quantities, units,
constraints, coordinate systems, laws, initial conditions, assumptions,
and compositional models.

**Exit gate:** independently validated foundational physical models.

## Phase 2 --- Mathematics

Deliver expression graph, parser, evaluator, simplifier, symbolic
adapters, numerical operations, units, dimensional analysis, and
regression suite.

**Exit gate:** verified mathematical capabilities and explicit
unsupported-operation behavior.

## Phase 3 --- Generation

Deliver question-family schemas, model-driven generation, parameter
selection, constraint solving, reasoning structures, solutions,
verification, reproducibility, and diversity.

**Exit gate:** validated question families with repeatable generation
and verified solutions.

## Phase 4 --- AP Physics 1 content

Deliver knowledge graph, official curriculum package, complete topic
coverage, objectives, essential knowledge, lessons, equations,
misconceptions, prerequisites, question-family mapping, and experimental
mapping.

**Exit gate:** traceable curriculum coverage with no unexplained gaps.

## Phase 5 --- Learn and Practice

Deliver textbook, practice, mathematical editors, grading, hints,
solutions, progress, mastery, and recommendations.

**Exit gate:** complete student learning workflow.

## Phase 6 --- Examination

Deliver examination blueprint, multiple-choice, all applicable
free-response categories, timers, navigation, scoring, rubrics,
printable materials, and reports.

**Exit gate:** complete verified examination workflow.

## Phase 7 --- Explore

Deliver diagrams, graphs, mechanics simulations, rotational simulations,
oscillations, fluids, experimental datasets, uncertainty, and laboratory
notebooks.

**Exit gate:** validated scientific exploration workflows.

## Phase 8 --- Create

Deliver visual and structured editors, model editor, question-family
editor, curriculum editor, validation, preview, package import/export,
and documentation generation.

**Exit gate:** functional authoring environment.

## Phase 9 --- Offline and platforms

Deliver PWA, Service Worker, local storage, offline content, local
search, mobile workflows, static deployment verification, and Tauri
packaging.

**Exit gate:** complete backend-independent application on supported
platforms.

## Phase 10 --- Release qualification

Deliver scientific audit, mathematical audit, curriculum audit,
accessibility audit, security audit, performance audit, cross-browser
audit, documentation, SBOM, signed releases, and release verification.

**Exit gate:** all release gates pass, with known limitations
documented.

Phases may overlap where dependencies permit. Parallel implementation
must not allow unstable foundational contracts to proliferate.

------------------------------------------------------------------------

# 26. Autonomous development and agent governance

## 26.1 Specification-first, implementation-focused

The agent must read this complete specification and supporting
requirements before implementation. Treat the specification as
authoritative. Do not repeatedly rewrite plans instead of implementing
features.

## 26.2 Parallel agents

Use many parallel subagents where genuinely independent work is
possible. Potential workstreams:

1.  Architecture and build.
2.  Scientific domain.
3.  Mathematics.
4.  Numerical computation.
5.  Question generation.
6.  Curriculum.
7.  Educational content.
8.  Assessment.
9.  Simulation.
10. Experiments.
11. Frontend and design system.
12. Storage and offline.
13. Authoring and packages.
14. Quality assurance and release.

## 26.3 Ownership and contracts

Each agent must receive:

-   Responsibility.
-   Scope.
-   Public interfaces.
-   Dependencies.
-   Files or modules owned.
-   Prohibited changes.
-   Tests.
-   Acceptance criteria.
-   Integration contact.

Avoid multiple agents independently changing shared foundational
interfaces.

## 26.4 Work priority

The preferred execution priority is:

1.  Write and complete missing functionality.
2.  Integrate real features.
3.  Run necessary scientific and correctness checks.
4.  Commit coherent completed work.
5.  Update progress and continuation documentation.
6.  Conduct major reviews after substantial integrated milestones.

Do not waste effort on repetitive audits of plans or premature
large-scale reviews. However, do not allow unverified scientific or
mathematical foundations to propagate into dependent modules.

## 26.5 Continuous integration

Integrate continuously against explicit interfaces. The coordinating
agent must manage shared types, dependency direction, build stability,
integration tests, compatibility, and conflicts.

## 26.6 Commits

Use Conventional Commits. Commit the clean-slate baseline, completed
modules, integrated features, verified question families, curriculum
milestones, and release milestones. Do not describe unfinished
functionality as complete.

## 26.7 Continuation system

Maintain and continuously update:

-   `PROGRESS.md`
-   `CONTINUE_HERE.md`
-   `REMAINING_WORK.md`
-   `IMPLEMENTATION_STATUS.md`
-   `RESET_LOG.md`
-   `CHANGELOG.md`

`CONTINUE_HERE.md` must always identify:

-   Completed work.
-   Current work.
-   Exact next task.
-   Relevant files.
-   Module ownership.
-   Passing tests.
-   Failing tests.
-   Unresolved dependencies.
-   Architectural decisions.
-   Known limitations.
-   Prohibited changes.
-   Commands needed to resume.

The continuation package must be sufficient for a new agent or session
to continue without guessing.

## 26.8 Completion behavior

Continue until all agreed requirements are implemented, integrated,
tested, and documented. Do not stop merely because the application
launches, the interface looks polished, one question works, one
simulation works, the first curriculum unit exists, the build passes, or
documentation is complete.

If blocked, report the exact requirement, blocker, impact, attempts,
alternatives, and remaining work. Never claim unverified success.

------------------------------------------------------------------------

# 27. Open-source governance and contribution standards

Use Apache License 2.0 and preserve required notices. Provide:

-   README.
-   CONTRIBUTING guide.
-   Code of conduct.
-   Public development roadmap.
-   Transparent issue tracking.
-   Architecture decision records.
-   Scientific content contribution standards.
-   Mathematical verification requirements.
-   Third-party license attribution.
-   Reproducible public releases.
-   Community-maintained curriculum packages.
-   Independent scientific review.
-   Maintainer-reviewed core changes.
-   No proprietary core functionality.
-   Self-hosting and independent distribution instructions.

Community content must include sources, author, license, curriculum
mapping, assumptions, validation evidence, and known limitations.

------------------------------------------------------------------------

# 28. Documentation and traceability

## 28.1 Required documentation

  Document                  Purpose
  ------------------------- ----------------------------------
  `VISION.md`               Product identity and philosophy
  `REQUIREMENTS.md`         Complete requirements register
  `ARCHITECTURE.md`         System architecture
  `PHYSICS_ENGINE.md`       Physical domain model
  `MATHEMATICS.md`          Mathematical computation
  `GENERATION.md`           Question-generation science
  `CURRICULUM.md`           Universal curriculum
  `AP_PHYSICS_1.md`         Complete first curriculum
  `EDUCATIONAL_DESIGN.md`   Pedagogy and mastery
  `DESIGN_SYSTEM.md`        Visual identity and components
  `UX_SPECIFICATION.md`     Workflows and interaction
  `DATA_AND_CONTENT.md`     Persistence and content packages
  `SIMULATION.md`           Simulation architecture
  `EXPERIMENTS.md`          Laboratory architecture
  `SECURITY.md`             Threat model and security
  `PERFORMANCE.md`          Budgets and benchmarks
  `TESTING.md`              Verification methodology
  `ROADMAP.md`              Development phases
  `AGENTS.md`               Agent execution instructions
  `CONTRIBUTING.md`         Contribution standards
  `RESET_LOG.md`            Clean-slate record
  `KNOWN_LIMITATIONS.md`    Verified limitations
  `PROGRESS.md`             Current status
  `CONTINUE_HERE.md`        Exact continuation point
  `REMAINING_WORK.md`       Unfinished requirements

Documents must contain real, maintained information, not generic
placeholders.

## 28.2 Requirements traceability

Every requirement must have:

-   Stable identifier.
-   Title.
-   Description.
-   Priority.
-   Source.
-   Rationale.
-   Owning module.
-   Dependencies.
-   Status.
-   Verification method.
-   Acceptance criteria.
-   Evidence.
-   Known limitations.

## 28.3 Status vocabulary

Use:

-   Not started.
-   In design.
-   Implemented.
-   Integrated.
-   Automated tests passing.
-   Scientifically verified.
-   Independently reviewed.
-   Release-ready.
-   Deprecated.

Code existing is not equivalent to release readiness.

------------------------------------------------------------------------

# 29. Release acceptance criteria

## 29.1 AP Physics 1 curriculum

-   Every official topic is represented.
-   Every examinable objective is mapped.
-   Every essential-knowledge statement is mapped.
-   Every required equation is covered.
-   Every applicable boundary is encoded.
-   Every relevant science practice is taught and assessed.
-   Major misconceptions have targeted practice.
-   Relevant experimental competencies are represented.
-   Required representations are supported.
-   All mappings are source-traceable.

## 29.2 Questions and generation

-   Every required family is implemented.
-   Parameter domains are valid.
-   Physical validation passes.
-   Mathematical validation passes.
-   Solutions are verified.
-   Structural diversity is measured.
-   Reproducibility works.
-   Hints are functional.
-   Grading is functional.
-   Ambiguity checks are present.
-   New families have human review evidence.

## 29.3 Textbook

-   Lessons are complete.
-   Explanations are accurate and readable.
-   Derivations are correct.
-   Diagrams are meaningful.
-   Worked examples are included.
-   Prerequisites and cross-links work.
-   Offline access works.
-   Printable/exportable output works.

## 29.4 Assessment

-   Full-length examination support works.
-   All applicable question categories are supported.
-   Timers and navigation work.
-   Flagging and review work.
-   Rubrics and partial credit work.
-   Scoring reports work.
-   Printable materials work.
-   Examination generation is reproducible.

## 29.5 Simulation and experiments

-   Required AP Physics 1 simulation domains are implemented.
-   Physical state can be inspected.
-   Graphs are linked to the model.
-   Numerical behavior is tested.
-   Experiments support data and uncertainty.
-   Records can be saved and reproduced.
-   Export works.

## 29.6 Storage and authoring

-   Local profiles work.
-   Progress persists.
-   Saved questions and collections work.
-   Notebooks and experiments persist.
-   Backup and restore work.
-   Import/export works.
-   Authoring editors perform real validation.
-   Content packages are versioned and portable.

## 29.7 Platform

-   Static hosting works.
-   No backend is required.
-   Offline workflows work after installation and content caching.
-   Mobile workflows work.
-   Browser fallbacks work.
-   Desktop packaging works.
-   Essential functionality does not rely on a remote CDN or AI
    provider.

## 29.8 Quality

-   No known critical scientific errors.
-   No known critical mathematical errors.
-   No unresolved critical security vulnerabilities.
-   No known data-loss bugs.
-   No broken primary workflows.
-   No major accessibility barriers.
-   No silent numerical failures.
-   No unexplained curriculum gaps.
-   No misleading claims about supported capabilities.

These are release criteria, not claims that absolute absence of defects
can be proven.

------------------------------------------------------------------------

# 30. Mandatory disconnected-browser acceptance test

Deploy the static application to GitHub Pages or ordinary static
hosting.

Then perform the following test:

1.  Open the application.
2.  Create a local profile.
3.  Select AP Physics 1.
4.  Download or cache the curriculum.
5.  Disconnect from the internet.
6.  Reopen the application.
7.  Read a lesson.
8.  Inspect equations.
9.  Open diagrams.
10. Generate a new question.
11. Reproduce it using its seed.
12. Submit a numerical answer.
13. Submit a symbolic answer.
14. Receive feedback.
15. Request progressive hints.
16. Inspect the worked solution.
17. Run a simulation.
18. Change parameters.
19. Inspect graphs.
20. Conduct an experiment.
21. Export experimental data.
22. Complete an examination.
23. Receive a scoring report.
24. Save a collection.
25. Export a worksheet.
26. Export a profile backup.
27. Restart the browser.
28. Verify persisted progress.
29. Reimport exported material.
30. Verify integrity and usability.

Every applicable operation must work without an application backend.
Record browser, OS, build, content package, test results, and
limitations.

------------------------------------------------------------------------

# 31. Cross-browser and device acceptance

Test current supported versions of:

-   Chrome.
-   Edge.
-   Firefox.
-   Safari.
-   Android Chrome.
-   iOS Safari.

Also test:

-   Subdirectory deployment.
-   Browser refresh and deep links.
-   Storage limits.
-   Missing OPFS.
-   Missing WebGPU.
-   File API limitations.
-   Interrupted downloads.
-   Service Worker failure.
-   Corrupted packages.
-   Low-memory devices.
-   Interrupted computations.
-   Offline updates.
-   Backup recovery.
-   Touch input.
-   Keyboard-only operation.
-   Screen-reader operation.
-   Reduced motion.
-   High contrast.

Essential features require compatible fallbacks or a clear, honest
limitation. No essential feature may silently fail.

------------------------------------------------------------------------

# 32. Absolute prohibitions and prohibited shortcuts

The following are prohibited:

1.  Reusing the old application implementation.
2.  Incrementally repairing the old architecture.
3.  Preserving old source code merely to save time.
4.  Building only a frontend shell.
5.  Leaving nonfunctional controls.
6.  Implementing placeholder engines.
7.  Using a stored question bank as the primary generator.
8.  Treating numerical substitution as sufficient generation diversity.
9.  Producing unvalidated questions.
10. Producing unverified solutions.
11. Ignoring units.
12. Ignoring uncertainty.
13. Using arbitrary JavaScript evaluation.
14. Executing imported packages without a secure, explicit extension
    model.
15. Depending on a mandatory backend.
16. Depending on external AI.
17. Depending on mandatory remote CDNs.
18. Creating separate scientific engines for desktop and browser.
19. Using physically meaningless animations.
20. Claiming curriculum completeness without evidence.
21. Claiming unsupported mathematical capabilities.
22. Ignoring mobile functionality.
23. Ignoring accessibility.
24. Silently discarding user data.
25. Overengineering abstractions without value.
26. Optimizing without measurement.
27. Repeatedly rewriting plans instead of implementing.
28. Reviewing trivial changes excessively.
29. Declaring features complete without integration.
30. Declaring the product finished without acceptance testing.
31. Using random decorative elements that violate the design
    constitution.
32. Hiding unsupported operations or numerical failure.
33. Misrepresenting synthetic data as real experimental observations.
34. Claiming virtual laboratory work satisfies physical laboratory
    requirements.
35. Claiming perfect automatic grading of arbitrary free response.
36. Claiming zero vulnerabilities or zero defects.

------------------------------------------------------------------------

# 33. Consolidated architectural decision register

  -----------------------------------------------------------------------
  Topic                               Decision
  ----------------------------------- -----------------------------------
  Project identity                    Retain RandPhyQuGeA

  Existing implementation             Delete and rebuild from scratch

  Repository                          Preserve identity and remote

  Git history                         Preserve

  Legal obligations                   Preserve

  License                             Apache 2.0

  Initial curriculum                  AP Physics 1

  Future curricula                    Universal architecture, staged
                                      implementation

  Primary language                    TypeScript

  UI                                  SolidJS

  Build                               Vite

  Package manager                     pnpm

  Desktop                             Tauri 2

  Static deployment                   Primary product

  Backend                             Not required

  Mobile                              Full browser functionality

  Offline                             Essential functionality after
                                      installation/content caching

  Mathematics                         Independent, typed, replaceable
                                      subsystem

  Symbolic computation                Specialized adapters

  Numerical computation               Established libraries and verified
                                      algorithms

  Physics                             Canonical shared physical models

  Generation                          Hybrid procedural, declarative,
                                      constraint-based

  Content                             Versioned JSON and constrained DSL

  Persistence                         IndexedDB

  Large files                         OPFS with fallback

  Diagrams                            SVG

  Graphs                              uPlot and focused D3

  3D                                  Three.js

  Equations                           KaTeX

  Interface font                      Noto Sans everywhere else

  Accessible primitives               Kobalte

  Visual design                       Scientific Editorial Minimalism

  Mastery                             Evidence-based

  AI                                  Optional, never mandatory

  Telemetry                           Not mandatory

  Social features                     Not mandatory

  Scientific review                   Required for new release-ready
                                      models and families

  Optimization                        Benchmark-driven

  Development                         Parallel, modular, continuously
                                      integrated

  Completion                          Verified end-to-end functionality
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 34. Authoritative final product statement

RandPhyQuGeA is an independent, open-source scientific and educational
environment built around the rigorous computational representation of
physical systems.

Its purpose is to make scientific knowledge teachable, physical problems
generatable, mathematical solutions verifiable, experiments
reproducible, and physical phenomena explorable.

Its first complete educational implementation is AP Physics 1. Its
architecture must accommodate the progression from middle-school physics
through advanced mathematical and research-level physics.

The application must be completely functional as a pure static website,
independently deployable, offline-capable, and usable without mandatory
application backends, external AI, authentication servers, or cloud
services.

The same scientific core must serve browser, mobile-browser, and desktop
environments.

The system must combine a complete textbook, sophisticated procedural
question generator, mathematical computation engine, physical-system
modeling environment, assessment platform, interactive simulations,
experimental laboratories, and content-authoring capabilities.

Every major subsystem must use shared scientific representations.

Scientific correctness, mathematical rigor, educational depth,
reproducibility, reliability, performance, accessibility, and usability
are non-negotiable.

The existing application implementation must be completely removed and
rebuilt from a clean slate. Git history, repository identity, legal
obligations, and the open-source license must remain intact.

The objective is not to produce the most impressive demonstration or the
largest collection of superficially implemented features. The objective
is to produce an integrated, trustworthy, genuinely useful,
exceptionally well-engineered physics environment.

------------------------------------------------------------------------

# Appendix A --- Initial requirements register

The following register establishes stable identifiers. It must be
expanded into machine-readable records with owner, dependencies, status,
verification method, and evidence.

## A.1 Product requirements

  ID       Requirement
  -------- ---------------------------------------------
  PR-001   Preserve RandPhyQuGeA identity
  PR-002   Support multiple educational levels
  PR-003   Prioritize AP Physics 1
  PR-004   Support independent scientific exploration
  PR-005   Integrate textbook and practice
  PR-006   Integrate question generation and solutions
  PR-007   Integrate simulations and experiments
  PR-008   Support content authoring
  PR-009   Support portable content
  PR-010   Provide local profiles
  PR-011   Provide a complete static website
  PR-012   Support offline operation
  PR-013   Support mobile browsers
  PR-014   Support desktop packaging
  PR-015   Require no mandatory accounts
  PR-016   Require no mandatory external services
  PR-017   Remain open source
  PR-018   Support self-hosting

## A.2 Scientific requirements

  ID       Requirement
  -------- --------------------------------
  SC-001   Typed physical quantities
  SC-002   Dimensional analysis
  SC-003   Physical-model composition
  SC-004   Explicit assumptions
  SC-005   Physical constraints
  SC-006   Initial conditions
  SC-007   Boundary conditions
  SC-008   Conservation-law validation
  SC-009   Physical feasibility
  SC-010   Reproducible physical models
  SC-011   Independent model verification
  SC-012   Scientific provenance

## A.3 Mathematical requirements

  ID       Requirement
  -------- ---------------------------------------
  MA-001   Typed expression graph
  MA-002   Safe mathematical parsing
  MA-003   Numerical evaluation
  MA-004   Symbolic simplification
  MA-005   Equation solving
  MA-006   Algebraic equivalence
  MA-007   Unit-aware computation
  MA-008   Arbitrary precision where justified
  MA-009   Uncertainty propagation
  MA-010   Numerical stability reporting
  MA-011   Replaceable backends
  MA-012   Independent mathematical verification

## A.4 Generation requirements

  ID       Requirement
  -------- ---------------------------------------
  GE-001   Versioned question-family definitions
  GE-002   Physical-model-driven generation
  GE-003   Constraint-based generation
  GE-004   Seeded randomness
  GE-005   Reproducibility
  GE-006   Diversity analysis
  GE-007   Difficulty dimensions
  GE-008   Solution generation
  GE-009   Independent solution verification
  GE-010   Ambiguity checks
  GE-011   Resource limits
  GE-012   Cancellation
  GE-013   Curriculum alignment
  GE-014   Scientific review

## A.5 Platform requirements

  ID       Requirement
  -------- ------------------------------
  PF-001   Pure static deployment
  PF-002   No application backend
  PF-003   No mandatory API
  PF-004   Offline mathematics
  PF-005   Offline generation
  PF-006   Offline grading
  PF-007   Offline simulations
  PF-008   Offline storage
  PF-009   Offline import/export
  PF-010   GitHub Pages compatibility
  PF-011   Mobile-browser functionality
  PF-012   Tauri compatibility
  PF-013   Browser fallbacks
  PF-014   Local search

## A.6 Quality requirements

  ID       Requirement
  -------- --------------------------
  QA-001   Unit tests
  QA-002   Integration tests
  QA-003   End-to-end tests
  QA-004   Property-based tests
  QA-005   Metamorphic tests
  QA-006   Differential tests
  QA-007   Physical invariant tests
  QA-008   Dimensional tests
  QA-009   Reproducibility tests
  QA-010   Accessibility tests
  QA-011   Performance tests
  QA-012   Cross-browser tests
  QA-013   Scientific peer review
  QA-014   Release verification

------------------------------------------------------------------------

# Appendix B --- Illustrative data contracts

These examples communicate intended semantics. They are not frozen final
schemas. Actual schemas must be versioned, validated, documented, and
tested.

## B.1 Physical quantity

``` json
{
  "id": "quantity.mass",
  "kind": "physical-quantity",
  "value": {
    "type": "rational",
    "numerator": 5,
    "denominator": 1
  },
  "unit": "kg",
  "dimension": {
    "mass": 1,
    "length": 0,
    "time": 0
  },
  "exactness": "exact"
}
```

## B.2 Question family

``` json
{
  "id": "mechanics.inclined-plane.force-analysis",
  "version": "1.0.0",
  "kind": "question-family",
  "curriculum": ["ap-physics-1"],
  "objectives": ["official-objective-reference"],
  "model": {
    "type": "inclined-plane",
    "components": [
      "rigid-body",
      "inclined-surface",
      "gravity",
      "contact"
    ]
  },
  "generation": {
    "strategy": "constraint-based",
    "seedRequired": true
  },
  "validation": {
    "physical": true,
    "mathematical": true,
    "dimensional": true,
    "reproducible": true
  }
}
```

## B.3 Experiment

``` json
{
  "id": "experiment.motion.constant-acceleration",
  "version": "1.0.0",
  "kind": "experiment",
  "researchQuestion": "How does position change with time?",
  "model": "constant-acceleration",
  "variables": {
    "independent": "time",
    "dependent": "position",
    "controlled": [
      "initial-position",
      "initial-velocity",
      "acceleration"
    ]
  },
  "measurement": {
    "resolution": "configurable",
    "uncertainty": "modeled"
  }
}
```

------------------------------------------------------------------------

# Appendix C --- Structured error and recovery contract

The application must use structured errors with stable codes, user-safe
explanations, diagnostic context, and recovery guidance.

  -----------------------------------------------------------------------
  Category                Example                 Required behavior
  ----------------------- ----------------------- -----------------------
  Physics                 Impossible              Reject model and
                          configuration           explain violated
                                                  constraint

  Mathematics             Invalid expression      Identify syntax or
                                                  unsupported operation

  Dimensions              Incompatible units      Explain dimensional
                                                  mismatch

  Numerical               Non-convergence         Report method, limits,
                                                  and failure

  Generation              No valid candidate      Explain constraint
                                                  conflict or exhausted
                                                  budget

  Content                 Unsupported schema      Provide compatibility
                                                  report

  Storage                 Quota exceeded          Preserve existing
                                                  records and offer
                                                  recovery

  Import                  Invalid package         Reject safely without
                                                  partial corruption

  Simulation              Unstable integration    Stop, preserve
                                                  inspectable state,
                                                  report

  Browser                 Unsupported capability  Use fallback or explain
                                                  limitation
  -----------------------------------------------------------------------

Never silently convert a failed computation into a plausible-looking
answer.

------------------------------------------------------------------------

# Appendix D --- Required release artifacts

Every release must include:

-   Versioned application.
-   Versioned content packages.
-   Release notes.
-   Known limitations.
-   Testing report.
-   Scientific validation report.
-   Mathematical validation report.
-   Curriculum coverage report.
-   Security report.
-   Software bill of materials.
-   License information.
-   Third-party attribution.
-   Reproducible build information.
-   Static deployment instructions.
-   Offline installation guide.
-   User manual.
-   Developer documentation.
-   Migration documentation where applicable.

------------------------------------------------------------------------

# Appendix E --- Final agent execution checklist

## Before development

-   [ ] Read the complete specification.
-   [ ] Read all supporting requirements.
-   [ ] Inspect repository metadata.
-   [ ] Record original HEAD.
-   [ ] Record branch and remote.
-   [ ] Record working-tree state.
-   [ ] Preserve legal obligations.
-   [ ] Record reset boundary.
-   [ ] Execute complete clean-slate reset.
-   [ ] Establish new directory structure.
-   [ ] Build static application.
-   [ ] Establish testing.
-   [ ] Establish CI.

## During development

-   [ ] Maintain module ownership.
-   [ ] Use parallel agents where appropriate.
-   [ ] Implement actual functionality.
-   [ ] Maintain explicit contracts.
-   [ ] Integrate continuously.
-   [ ] Validate physical models.
-   [ ] Validate mathematics.
-   [ ] Verify question generation.
-   [ ] Maintain reproducibility.
-   [ ] Commit coherent work.
-   [ ] Update progress.
-   [ ] Update remaining work.
-   [ ] Update continuation instructions.
-   [ ] Document architectural decisions.
-   [ ] Document limitations.

## Before release

-   [ ] Verify every AP Physics 1 objective.
-   [ ] Verify every essential-knowledge mapping.
-   [ ] Verify every question family.
-   [ ] Verify all examination formats.
-   [ ] Verify all required experimental contexts.
-   [ ] Verify mathematical grading.
-   [ ] Verify simulation correctness.
-   [ ] Verify accessibility.
-   [ ] Verify security.
-   [ ] Verify performance.
-   [ ] Verify static hosting.
-   [ ] Verify disconnected operation.
-   [ ] Verify local persistence.
-   [ ] Verify imports and exports.
-   [ ] Verify mobile workflows.
-   [ ] Verify documentation.
-   [ ] Verify SBOM and release artifacts.
-   [ ] Verify the known-limitations register.

## Final execution instruction

Do not stop at a working foundation, a visually complete interface, or a
collection of partially implemented subsystems. Continue until the
complete agreed release scope has been implemented, integrated,
independently verified where appropriate, and documented.

The clean-slate deletion instruction is for the authorized
implementation phase. This specification itself does not authorize
modifying the GitHub repository.
