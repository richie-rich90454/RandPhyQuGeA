# Data and Content

## Local persistence

Dexie 4 wraps IndexedDB. Schema version 3 stores:

- Profiles and settings.
- Attempt evidence.
- Saved questions, collections, notebook entries.
- Experiment records.
- Authoring drafts.
- Spaced-review items.
- Examination instances and attempts.
- Imported lessons.

Repository functions return structured results with stable error categories. Records are profile-scoped. Data is never silently discarded; destructive operations require confirmation.

## Backup and restore

A backup envelope records format, schema version, creation time, application version, and all profile records. Restoration validates structure and types before writing, migrates supported older schemas, and applies changes transactionally. Integrity issues are reported. Users are advised to export before clearing browser data.

## Active session storage

Practice sessions are stored under a profile-scoped settings key so a reload can resume. Examination instances and attempts are first-class records. Service-worker caches hold application assets, not user records.

## Content packages

A package contains a manifest, lessons, questions, and collections. The manifest includes:

- Format and schema version.
- Stable package ID, name, and semantic version.
- Author, license, and description.
- Curriculum IDs.
- Dependencies with versions.
- Creation time, integrity hash, and provenance.

Validation checks schema, required fields, identifiers, dependencies, content structure, mathematical expressions, units, diagram specifications, and integrity. SHA-256 is used when Web Crypto is available; a documented deterministic FNV-1a fallback is used otherwise and is not cryptographic. Import rejects mismatches and unsupported schema versions without executing code.

## Import behavior

Imported questions that pass validation can be saved to the local library. Imported lessons are installed into the Learn environment, persist in the imported-lessons table, and remain available after reload. Core lessons with the same identifier are never overwritten.

## Portability

Questions, collections, experiment CSVs, worksheets, exam papers, answer keys, and full profile backups are exportable. No proprietary format or backend is required to inspect the files. Markdown and JSON are human-readable.
