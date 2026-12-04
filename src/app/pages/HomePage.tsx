import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge } from "../../ui/Feedback";
import { BookIcon, ClipboardIcon, CompassIcon, PencilIcon } from "../../ui/icons";
import { linkTo } from "../router";
import { practiceSession } from "../practice";
import { examSession } from "../exam-session";

const environments = [
	{
		title: "Learn",
		description: "A complete AP Physics 1 textbook organized by the eight official units, with definitions, derivations, worked examples, and diagrams.",
		href: "/learn",
		icon: BookIcon
	},
	{
		title: "Practice",
		description: "Questions generated from physical models rather than a fixed bank, with progressive hints, worked solutions, and mathematical grading.",
		href: "/practice",
		icon: PencilIcon
	},
	{
		title: "Examine",
		description: "Timed multiple-choice and free-response examinations with navigation, flagging, reference sheets, and detailed scoring reports.",
		href: "/examine",
		icon: ClipboardIcon
	},
	{
		title: "Explore",
		description: "Interactive mechanics simulations and experimental investigations with model-linked graphs, uncertainty, and reproducible data.",
		href: "/explore",
		icon: CompassIcon
	}
];

export function HomePage(): JSX.Element {
	return (
		<div class="page wide">
			<PageHeader
				eyebrow="AP Physics 1"
				title="Physics from models, not memorized answers."
				lede="RandPhyQuGeA connects a textbook, a procedural question engine, mathematical grading, simulations, and experimental analysis through one scientific core. Everything runs locally in your browser."
			/>

			<Show when={practiceSession() || examSession()}>
				<section class="section" aria-labelledby="continue-heading">
					<div class="section-header">
						<h2 class="section-title" id="continue-heading">
							Continue
						</h2>
						<span class="section-note">Stored locally</span>
					</div>
					<div class="flat-list">
						<Show when={practiceSession()}>
							{(session) => (
								<div class="list-link">
									<div>
										<div class="list-link-title">Practice session in progress</div>
										<div class="list-link-meta">
											{session().entries.length} questions · {session().config.unitId ? "unit practice" : "mixed practice"}
										</div>
									</div>
									<Button href="/practice/session" variant="secondary" size="sm">
										Resume
									</Button>
								</div>
							)}
						</Show>
						<Show when={examSession()}>
							{(session) => (
								<div class="list-link">
									<div>
										<div class="list-link-title">{session().instance.title}</div>
										<div class="list-link-meta">
											{session().attempt.status === "submitted" ? "Scored, ready for review" : "Examination in progress"}
										</div>
									</div>
									<Button href="/examine/session" variant="secondary" size="sm">
										{session().attempt.status === "submitted" ? "Review" : "Resume"}
									</Button>
								</div>
							)}
						</Show>
					</div>
				</section>
			</Show>

			<section class="section" aria-labelledby="start-heading">
				<div class="section-header">
					<h2 class="section-title" id="start-heading">
						Begin
					</h2>
					<span class="section-note">No account required</span>
				</div>
				<div class="control-row">
					<Button href="/practice" variant="primary" size="lg">
						Start practice
					</Button>
					<Button href="/learn" variant="secondary" size="lg">
						Open the textbook
					</Button>
					<Button href="/examine" variant="secondary" size="lg">
						Take an examination
					</Button>
					<Button href="/explore" variant="ghost" size="lg">
						Explore simulations
					</Button>
				</div>
			</section>

			<div class="split-layout">
				<div style={{ display: "flex", "flex-direction": "column", gap: "32px", "min-width": "0" }}>
					<section class="section" aria-labelledby="environments-heading">
						<div class="section-header">
							<h2 class="section-title" id="environments-heading">
								The working environments
							</h2>
							<span class="section-note">Shared scientific representations</span>
						</div>
						<div class="flat-list">
							<For each={environments}>
								{(environment) => (
									<a class="list-link" href={linkTo(environment.href)}>
										<div style={{ display: "flex", gap: "12px", "align-items": "flex-start" }}>
											<environment.icon size={18} />
											<div>
												<div class="list-link-title">{environment.title}</div>
												<div class="list-link-meta" style={{ "margin-top": "2px", "max-width": "48rem" }}>
													{environment.description}
												</div>
											</div>
										</div>
										<span aria-hidden="true">→</span>
									</a>
								)}
							</For>
						</div>
					</section>

					<section class="section" aria-labelledby="scope-heading">
						<div class="section-header">
							<h2 class="section-title" id="scope-heading">
								First release scope
							</h2>
							<Badge tone="accent">AP Physics 1</Badge>
						</div>
						<p style={{ color: "var(--text-secondary)", "font-size": "var(--text-sm)", "line-height": "1.7" }}>
							The first curriculum covers all eight AP Physics 1 units: kinematics; force and translational dynamics; work, energy, and power; linear momentum; torque and rotational dynamics; energy and momentum of rotating systems; oscillations; and fluids. The architecture keeps physical laws, curriculum mappings, teaching content, and assessment separate so later curricula can reuse the same core.
						</p>
						<table class="lesson-table">
							<thead>
								<tr>
									<th scope="col">Unit</th>
									<th scope="col">Focus</th>
								</tr>
							</thead>
							<tbody>
								<tr>
									<td>1</td>
									<td>Kinematics in one and two dimensions</td>
								</tr>
								<tr>
									<td>2</td>
									<td>Forces, free-body diagrams, friction, circular motion</td>
								</tr>
								<tr>
									<td>3</td>
									<td>Work, energy, conservation, power</td>
								</tr>
								<tr>
									<td>4</td>
									<td>Momentum, impulse, collisions</td>
								</tr>
								<tr>
									<td>5</td>
									<td>Torque, rotational inertia, rotational dynamics</td>
								</tr>
								<tr>
									<td>6</td>
									<td>Rotational energy and angular momentum</td>
								</tr>
								<tr>
									<td>7</td>
									<td>Simple harmonic motion and energy</td>
								</tr>
								<tr>
									<td>8</td>
									<td>Density, pressure, buoyancy, fluid flow</td>
								</tr>
							</tbody>
						</table>
					</section>
				</div>

				<aside class="sticky-aside" aria-label="Technical notes">
					<div class="workspace-panel">
						<h2 class="card-title">Local by design</h2>
						<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
							Profiles, progress, saved work, and experimental records are stored in this browser. The application is a static site and does not require an account, a server, or a network connection after installation.
						</p>
					</div>
					<div class="workspace-panel">
						<h2 class="card-title">Model-derived answers</h2>
						<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
							Generated problems record their seed, model, parameters, and validation results. The same inputs reproduce the same problem and solution.
						</p>
					</div>
					<div class="workspace-panel">
						<h2 class="card-title">Scientific notation</h2>
						<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "line-height": "1.6" }}>
							Equations are typeset with KaTeX. Quantities carry dimensions and units, and grading distinguishes unit and dimensional errors from numerical errors.
						</p>
					</div>
				</aside>
			</div>
		</div>
	);
}
