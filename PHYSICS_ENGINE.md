# Physics Engine

## Design

Physics is a set of pure analytic solvers with typed inputs and structured outputs. Every solver returns a `PhysicsSolution<T>` containing the result, the assumptions used, validation findings, and an overall validity flag. Physically inadmissible inputs produce `valid: false` with an explanation instead of a plausible number.

The domain contracts in `src/physics/types.ts` represent systems, objects, interactions, assumptions, reference frames, coordinate frames, and validation findings. Generation and simulation consume the same quantities and assumptions.

## Coverage

- One-dimensional constant acceleration, free fall, reverse-time displacement.
- Projectile motion and relative velocity.
- Newton's laws, net force, free-body reasoning support, Newton's third-law pairs.
- Inclined planes with static and kinetic friction, friction-cone checks, threshold angles.
- Connected blocks and Atwood systems.
- Uniform circular motion and centripetal force analysis.
- Work, kinetic energy, gravitational potential, spring potential, conservation with nonconservative work, power.
- Impulse, momentum, one- and two-dimensional elastic and perfectly inelastic collisions, recoil.
- Rotational kinematics, torque, standard moments of inertia, rotational equilibrium, rotational Newton's second law, rolling without slipping, rotational energy, angular momentum.
- Mass-spring and small-angle pendulum oscillation, period, frequency, oscillator energy.
- Density, hydrostatic and gauge pressure, buoyancy, continuity, Bernoulli flow, Torricelli efflux.

## Assumptions

Solvers state applicable idealizations: point particles, rigid bodies, massless strings, ideal pulleys, uniform gravitational field `g = 9.8 m/s²`, negligible drag unless specified, ideal springs, small-angle pendulum period, incompressible nonviscous steady flow for Bernoulli. Assumptions material to a generated problem are included in its solution/provenance.

## Validation

Checks include finite values, positive masses and dimensions, nonnegative lengths, valid trigonometric domains, friction inequality, contact maintenance, real roots, conservation balance, and dimensional compatibility at grading time.

## Verification

Scientific tests cover known textbook cases and invariants: projectile range, incline threshold, elastic collision momentum and energy, oscillation period and energy conservation, hydrostatic pressure, and Bernoulli continuity. Automated verification is not a substitute for independent human review.
