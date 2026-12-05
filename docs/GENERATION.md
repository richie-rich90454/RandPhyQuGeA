# Generation

## Principle

A question is generated from a physical model and a reasoning structure, then independently audited. Families are one component of a hybrid generator; numerical substitution alone is not treated as structural diversity.

## Family contract

Each family declares stable ID and version, title, description, curriculum units/topics/objectives, concepts, formats, difficulty range, model kind, and a seed-driven generator. Every output includes prompt, choices where applicable, answer specification, progressive hints, solution graph, rubric, objectives, concepts, tags, optional diagram, and provenance.

## Current families

38 families cover every AP Physics 1 topic and all eight units:

- Kinematics: constant acceleration, projectiles, relative velocity, vector/multi-select.
- Dynamics: incline friction, connected blocks, third law, circular motion, center of mass, gravitational force, spring force, equilibrium multi-select.
- Energy: work-energy, power, spring energy, kinetic energy.
- Momentum: elastic collision, inelastic 2D collision, impulse, momentum definition.
- Rotation: torque equilibrium, rotational kinematics, inertia, rotational second law, rolling, torque work, rotational kinetic energy, angular momentum.
- Oscillations: mass-spring, pendulum, SHM graph multi-select, SHM energy.
- Fluids: pressure with depth, buoyancy, Bernoulli/continuity.
- Free response: kinematics, spring experiment, collision, SHM energy, each with four parts.

## Pipeline

1. Select family and difficulty.
2. Fork a deterministic RNG from the seed and family identity.
3. Construct physically valid parameters and structural variant.
4. Solve with shared physics functions.
5. Build answer, hints, solution graph, rubric, and provenance.
6. Validate structure, finite values, units, choices, objectives, provenance, and completeness.

## Reproducibility

`generateQuestion` reproduces identical output for the same family, seed, and difficulty. `generateQuestions` cycles families deterministically, bounds batches at 200, and records seeds that include the request seed and index.

## Diversity

Tests sample each family over many seeds and require distinct prompts and answers. Families vary unknowns, configurations, known values, representations, misconceptions, and answer formats. There is no permanent online similarity database; local history and saved records support user-specific repetition awareness.

## Review status

Every family has automated validation and self-grading coverage. Independent human scientific and educational review is required before release-ready classification and has not yet been recorded.
