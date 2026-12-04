# Curriculum

## Universal architecture

Scientific concepts are defined independently of any curriculum. The AP Physics 1 mapping references canonical concept slugs, equation IDs, topics, objectives, prerequisites, representations, science practices, lessons, question families, simulations, and experiments.

The implementation represents the knowledge structure through stable curriculum, topic, objective, concept, equation, misconception, lesson, family, simulation, and experiment identifiers. `src/curriculum/graph.ts` builds a typed graph with contains, prerequisite-of, teaches, assesses, uses-equation, and related-to edges, plus neighbor, prerequisite, related-node, and offline search queries. Unit pages expose prerequisite links.

## Curriculum responsibilities

A curriculum package must declare:

- Units and topics with stable IDs and numbering.
- Learning objectives with essential knowledge and science practices.
- Required mathematical relationships and conditions.
- Prerequisites and scope boundaries.
- Concept mappings.
- Lesson and question-family mappings.
- Experimental and simulation contexts.
- Source provenance and retrieval dates.

## AP Physics 1

The first curriculum contains eight units, 40 topics, 80 objectives, 73 equations, 39 misconceptions, 24 lessons, and question-family coverage for every topic. The structure follows the College Board AP Physics 1: Algebra-Based Course and Exam Description effective Fall 2024. Objective wording is project-authored and mapped to topics; official objective identifiers are not fabricated.

## Coverage

Coverage is not a navigation entry. Tests verify:

- Every unit contains the required topics.
- Every topic maps to at least one lesson and at least one question family.
- Every objective maps to at least one lesson.
- Every lesson references real units, topics, objectives, and simulations.
- Every simulation reference has a corresponding block and registered simulation.
- Every generated question references existing objectives and topics.

The release qualification still requires human review of the educational quality of these mappings.

## Curriculum boundaries

Topics carry explicit boundary notes for AP Physics 1: algebra-based methods, no calculus requirement, limitations on nonuniform circular motion, ideal-fluid assumptions, standard rigid-body inertia, and other scope restrictions. Generation selects families within the registered scope.

## Extension

Future curricula should add packages rather than fork the scientific core. A new curriculum maps its objectives to existing concepts and equations, selects the supported depth, and supplies lessons, assessment blueprints, and review evidence.
