# Simulation

## Separation

Physical model, state, numerical solver, controller, observables, visualization, and experiment record are separate. The renderer never computes physical truth.

## Models

- Projectile motion with optional linear drag.
- Block on an incline with static/kinetic friction.
- Mass-spring oscillator with optional damping.
- Nonlinear pendulum with damping and small-angle period reporting.
- Uniform circular motion.
- Rotating rigid body with torque, inertia, and damping.
- Hydrostatic fluid column.

Each model declares parameters with ranges, initial state, state labels and units, derivatives, observables, energy where meaningful, validation, and event detection.

## Integration

The controller uses fixed-step RK4 with an accumulator, bounded substeps, speed control, pause/resume, single-step, reset, and a maximum simulated time. Non-finite state, invalid validation, or a physical event stops the run while preserving inspectable state. The main thread remains responsive; the current models are inexpensive enough to run directly.

## Visualization

Canvas renders the current state with a scientific, non-decorative drawing for each model. uPlot records time series of state variables. Observable values are also presented as text. The canvas is an illustration of the model state, not the source of that state.

## Validation

Tests compare projectile range with the analytic result, oscillator period and energy conservation over many steps, pendulum small-angle period, RK4 convergence, and parameter validation. Long-duration drift and low-memory device performance remain to be measured.

## Controls

Start, pause, single-step, reset, speed slider, parameter sliders, state observables, energy display, validation status, and recorded plot. Changing a parameter constructs a new model and resets the state so the integrator never mixes inconsistent assumptions.
