# Mathematics

## Representation

`src/math/ast.ts` defines an immutable typed expression graph: exact rational numbers, symbols, addition, multiplication, powers, functions, equations, and piecewise expressions. There are no untyped strings in the computational path and no JavaScript evaluation.

## Parsing

The tokenizer and recursive-descent parser accept a validated infix syntax, implicit multiplication, standard functions, constants, equations, and common LaTeX notation such as `\frac`, `\sqrt`, superscripts, and Greek symbols. Malformed input returns a stable error code with position guidance. Input length is bounded.

## Symbolic operations

- Exact rational folding, like-term collection, power combination, multiplication flattening.
- Pythagorean identity reduction.
- Expansion, substitution, polynomial coefficient extraction.
- Differentiation for polynomials, products, powers, trigonometric, inverse trigonometric, exponential, logarithmic, and hyperbolic functions.
- Basic symbolic integration for powers, sums, constants, sine, cosine, exponential, and logarithm.
- Limits by substitution, rational reduction, L'Hôpital iteration, two-sided numerical fallback, and infinity analysis.
- Linear and quadratic equation solving with exact coefficients.
- Gaussian elimination for linear systems with unique, none, infinite, and unsupported outcomes.
- Complex arithmetic with transcendental functions, powers, logarithms, and nth roots.
- Durand-Kerner polynomial root finding with residuals and real-root filtering.
- Interval arithmetic with explicit division-by-zero and domain failures.
- Arbitrary-precision decimal evaluation through decimal.js with configurable precision.
- Symbolic equivalence by difference simplification and expansion, with bounded sampling reported as undetermined.
- LaTeX and plain-text serialization.

## Numerical operations

Adaptive Simpson integration, bisection, Newton root finding, fixed-step RK4, linear regression with coefficient uncertainty and `r²`, independent-variable uncertainty propagation, mean/variance/standard error, and eigenvalue computation for 2x2 matrices.

## Units

The units subsystem is separate from the dimensionless expression engine. Quantities carry a value, unit, dimension, exactness, and optional uncertainty. Arithmetic tracks dimensions; conversion rejects incompatible dimensions; affine units cannot be multiplied, divided, or exponentiated.

## Explicit non-goals in this release

General high-degree symbolic closed-form solving, advanced symbolic integration techniques, PDE solvers, and general differential-equation solving are not claimed. Complex-number support and high-degree numeric roots are provided through dedicated modules rather than through the real-valued expression evaluator. Unsupported operations fail explicitly.
