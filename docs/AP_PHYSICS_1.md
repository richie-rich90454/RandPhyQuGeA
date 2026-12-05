# AP Physics 1

## Source verification

- Course framework: College Board, AP Physics 1: Algebra-Based Course and Exam Description, effective Fall 2024.
- Exam structure re-verified 2026-12-04 at `https://apstudents.collegeboard.org/courses/ap-physics-1-algebra-based/assessment`.
- Section I: 42 multiple-choice questions, 1 hour 25 minutes, 50% of score.
- Section II: 4 free-response questions, 1 hour 35 minutes, 50% of score.
- Total examination time: 3 hours. Calculator permitted. Reference materials provided.
- Free-response categories named by the source: mathematical routines; translation between representations; experimental design and analysis; qualitative/quantitative translation.

Objective statements and identifiers in this repository are authored for the project and mapped to CED topics. They are not official College Board objective identifiers.

## Implemented coverage

| Unit | Topics | Objectives | Lessons | Families |
|---|---:|---:|---:|---:|
| 1 Kinematics | 5 | 10 | 3 | 4 |
| 2 Force and Translational Dynamics | 9 | 18 | 3 | 8 |
| 3 Work, Energy, and Power | 5 | 10 | 3 | 4 |
| 4 Linear Momentum | 4 | 8 | 3 | 4 |
| 5 Torque and Rotational Dynamics | 6 | 12 | 3 | 5 |
| 6 Energy and Momentum of Rotating Systems | 3 | 6 | 3 | 3 |
| 7 Oscillations | 4 | 8 | 3 | 4 |
| 8 Fluids | 4 | 8 | 3 | 5 |
| **Total** | **40** | **80** | **24** | **38** |

Counts include families whose primary topic spans units. Automated tests verify that every topic has at least one lesson and one family, every objective has at least one lesson and one declared family mapping.

## Examination blueprints

- Full: 42 MCQ / 85 min, 4 FRQ / 95 min, equal section points, calculator allowed, reference sheet.
- Mixed: shorter combined paper across selected units.
- Unit: focused paper for one unit.
- Custom: caller-defined sections with validated counts, durations, and points.

## Science practices

Objectives map to representation creation, mathematical routines, scientific questioning, and argumentation through the `SciencePractice` union. Lessons and families carry objective mappings. Human review of practice coverage remains required.

## Boundaries and exclusions

The curriculum is algebra-based. Calculus derivations are not required. Nonuniform circular motion, general rigid-body contact, thermodynamics, electromagnetism, and modern physics are outside this release. Ideal-fluid assumptions are stated explicitly.

## Review status

Automated coverage is complete. Independent educational and scientific review has not been performed. This curriculum is not represented as officially endorsed or release-ready.
