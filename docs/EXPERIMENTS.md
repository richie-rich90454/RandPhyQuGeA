# Experiments

## Model

An experiment defines a research question, hypothesis, apparatus, variables, procedure, analysis plan, settings, trials per setting, instrument resolution, noise process, true model values, and limitations.

## Investigations

- Constant acceleration on a ramp.
- Hooke's law.
- Pendulum period.
- Coefficient of kinetic friction.
- Collision momentum.
- Hydrostatic pressure.

## Synthetic measurements

Measurements are generated from the stated physical model. Gaussian noise has a documented standard deviation and fixed seed. Values are rounded to instrument resolution. Each dataset records provenance marked synthetic, model, seed, trials, resolution, noise process, true values, and limitations. Arbitrary random values are never presented as realistic data.

## Analysis

The analysis layer supports direct and linearized plotting, least-squares regression, coefficient uncertainty, `r²`, residuals, standardized-residual outlier flags, percent difference from the model, and derived physical quantities. Limitations and analysis assumptions are displayed with results.

## Notebook

Generated datasets can be saved to the local experiment notebook with measurements, conclusion, limitations, seed, and settings. Records can be deleted with confirmation and exported as CSV.

## Honesty

Virtual experiments are simulations. They do not satisfy hands-on laboratory requirements and are labeled synthetic in the interface, metadata, and export file.
