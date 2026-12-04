import type { JSX } from "@solidjs/web";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";

export function LegalPage(): JSX.Element {
	return (
		<div class="page narrow">
			<PageHeader
				eyebrow="Legal notices"
				title="Independent educational project"
				lede="RandPhyQuGeA is an open-source physics learning environment provided for study and practice. The notices on this page summarize the project’s legal position; the Apache License 2.0 governs the software."
				actions={<Button href="/" variant="secondary">Return home</Button>}
			/>

			<section class="section" aria-labelledby="endorsement-heading">
				<div class="section-header">
					<h2 class="section-title" id="endorsement-heading">No affiliation or endorsement</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					RandPhyQuGeA is not affiliated with, authorized by, sponsored by, endorsed by, or approved by the College Board or any school, university, or examination authority. AP® and Advanced Placement® are registered trademarks of the College Board. References to AP Physics 1 identify the curriculum context only. No official AP examination questions or proprietary College Board content are reproduced.
				</p>
			</section>

			<section class="section" aria-labelledby="content-heading">
				<div class="section-header">
					<h2 class="section-title" id="content-heading">Educational content</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					Lessons, generated questions, solutions, diagrams, simulations, experiments, and assessments are project material. They are provided for practice and study without a guarantee of accuracy, completeness, or fitness for any examination, course, or assessment. Generated content may contain errors. Verify scientific and educational content with a qualified instructor before relying on it. Nothing in this application is legal, medical, financial, or professional academic advice.
				</p>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					Practice percentages and mastery indicators are not predicted AP scores. Virtual experiments are simulations and do not satisfy hands-on laboratory requirements.
				</p>
			</section>

			<section class="section" aria-labelledby="user-content-heading">
				<div class="section-header">
					<h2 class="section-title" id="user-content-heading">User content and packages</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					You are responsible for content you author, import, or distribute. You must have the rights to that content and comply with its licenses. Imported packages are validated and never execute code, but validation is not a legal review and does not make third-party content accurate, lawful, or endorsed.
				</p>
			</section>

			<section class="section" aria-labelledby="data-heading">
				<div class="section-header">
					<h2 class="section-title" id="data-heading">Local data and privacy</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					Profiles, progress, saved work, notebooks, experiments, and examination attempts are stored locally in your browser. There is no mandatory account, telemetry, advertising, or remote learning-record service. You control export and deletion. Clearing browser data or losing the device may remove records; export backups regularly. The project cannot recover data that the browser has deleted.
				</p>
			</section>

			<section class="section" aria-labelledby="third-party-heading">
				<div class="section-header">
					<h2 class="section-title" id="third-party-heading">Third-party software and links</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					Third-party software and fonts remain under their respective licenses, including the Noto Sans SIL Open Font License and the KaTeX MIT license. See the repository’s third-party notices, license inventory, and SBOM. External links are provided for reference and do not imply endorsement.
				</p>
			</section>

			<section class="section" aria-labelledby="security-heading">
				<div class="section-header">
					<h2 class="section-title" id="security-heading">Security and warranty</h2>
				</div>
				<p style={{ "font-size": "var(--text-sm)", "line-height": "1.7" }}>
					No software is free of defects or vulnerabilities. The application is provided under the Apache License 2.0 on an “AS IS” basis, without warranties or conditions of any kind, and the license’s limitation of liability applies to the fullest extent permitted by law. Nothing on this page is legal advice; consult qualified counsel for jurisdiction-specific questions.
				</p>
			</section>
		</div>
	);
}
