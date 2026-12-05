# Privacy

## Local-first design

RandPhyQuGeA has no mandatory account, application server, database server, telemetry endpoint, advertising service, or remote AI provider. The web application and desktop shell perform scientific computation and persistence locally.

## Data stored on the device

The application may store:

- Local profile names and display preferences.
- Practice and examination attempts, scores, and mastery evidence.
- Saved questions, collections, notebook entries, and annotations.
- Experimental records, drafts, imported lessons, and content packages.
- Examination instances and in-progress attempts.

In the browser this data lives primarily in IndexedDB. The desktop shell uses the same local application storage. Preferences may also use small browser-local settings.

## What is not collected

The project does not operate a service that receives learning records, does not include third-party analytics, and does not require a network connection for essential workflows after installation and caching. Optional external links are ordinary navigations; the project does not control those sites.

## Your control

You can export a profile backup, export data as CSV or JSON, remove saved items, and delete profiles. Confirmed profile deletion removes associated local records. Clearing browser site data or uninstalling the desktop application may remove all local records.

Back up before clearing storage, changing devices, or reinstalling. The project cannot recover data that the browser or operating system has deleted. Anyone with access to the device or browser profile may be able to read locally stored records.

## Children and personal information

The application is designed for learners and does not require names, email addresses, birth dates, or account credentials. Use a display name that does not contain sensitive personal information. Notes and authored content are stored locally but may be included in exports you create.

## Third-party services

No third-party service is required. If you open an external link, visit a third-party repository, or distribute an exported package, the terms and privacy practices of that destination apply. The project does not control those services.

## Contact

Privacy questions and correction requests can be raised through the repository issue tracker. Security reports should follow [SECURITY.md](SECURITY.md). This document is a project statement, not legal advice or a certification of compliance with any particular privacy regulation.
