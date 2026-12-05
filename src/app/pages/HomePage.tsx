import type { JSX } from "@solidjs/web";
import { createMemo, For, Show } from "solid-js";
import { Button } from "../../ui/Button";
import { TeX } from "../../ui/TeX";
import { ArrowRightIcon } from "../../ui/icons";
import { linkTo } from "../router";
import { practiceSession } from "../practice";
import { examSession } from "../exam-session";
import { curriculum, equations, misconceptions } from "../../curriculum";
import { allLessonsIncludingImported } from "../../content";
import { listFamilies } from "../../generation/api";
import { listSimulationModels } from "../../simulation";
import { EXPERIMENTS } from "../../experiments";

function TrajectoryDiagram(): JSX.Element {
	return (
		<svg viewBox="0 0 420 236" role="img" aria-label="Projectile trajectory showing launch angle, initial velocity, and maximum height">
			<g stroke="var(--text-tertiary)" stroke-width="1.2" fill="none">
				<path d="M46 200H388" />
				<path d="M46 200V30" />
			</g>
			<path d="M382 196l6 4-6 4" fill="var(--text-tertiary)" stroke="none" />
			<path d="M42 36l4-6 4 6" fill="var(--text-tertiary)" stroke="none" />
			<path d="M52 196Q210 22 368 196" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 5" stroke-linecap="round" />
			<line x1="52" y1="196" x2="116" y2="148" stroke="var(--text)" stroke-width="1.8" stroke-linecap="round" />
			<path d="M88 196A36 36 0 0 0 80 177" fill="none" stroke="var(--text-secondary)" stroke-width="1.2" />
			<circle cx="210" cy="99" r="3.2" fill="var(--accent)" />
			<line x1="210" y1="99" x2="210" y2="196" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 4" />
			<text x="92" y="190" fill="var(--text-secondary)" font-size="11" font-style="italic">θ</text>
			<text x="120" y="145" fill="var(--text)" font-size="12" font-style="italic">v₀</text>
			<text x="218" y="146" fill="var(--text-secondary)" font-size="11" font-style="italic">h</text>
			<text x="388" y="219" fill="var(--text-secondary)" font-size="12" font-style="italic">x</text>
			<text x="27" y="30" fill="var(--text-secondary)" font-size="12" font-style="italic">y</text>
		</svg>
	);
}

export function HomePage(): JSX.Element {
	const units = createMemo(() =>
		curriculum.units.map((unit) => ({
			...unit,
			lessonCount: allLessonsIncludingImported().filter((lesson) => lesson.unitId === unit.id).length
		}))
	);
	const lessonTotal = createMemo(() => allLessonsIncludingImported().length);
	const scope = createMemo(() => ({
		topics: curriculum.units.reduce((total, unit) => total + unit.topics.length, 0),
		objectives: curriculum.objectives.length,
		families: listFamilies().length,
		equations: equations.length,
		misconceptions: misconceptions.length,
		simulations: listSimulationModels().length,
		experiments: EXPERIMENTS.length
	}));

	return (
		<div class="page wide home">
			<section class="home-masthead" aria-labelledby="home-title">
				<div class="home-copy">
					<div class="eyebrow">Physics</div>
					<h1 class="home-title" id="home-title">Motion, forces, energy, and fluids.</h1>
					<p class="home-lede">
						The course begins with position, velocity, and acceleration, then develops Newton's laws, conservation of energy and momentum, rotational motion, oscillations, and fluid mechanics. Each unit combines a reading, worked examples, and generated problems.
					</p>
					<div class="home-links">
						<Button href="/practice" variant="primary">
							Start a practice set
							<ArrowRightIcon size={15} />
						</Button>
						<a href={linkTo("/learn/ap1.u1")}>Read Unit 1</a>
						<a href={linkTo("/examine")}>Examination formats</a>
					</div>
					<p class="home-note">Current curriculum: AP Physics 1 (algebra-based). Equations are set in KaTeX; quantities carry units, and numerical answers are checked for dimensions as well as value.</p>
				</div>
				<figure class="model-figure">
					<div class="model-figure-header">
						<span class="model-figure-title">Figure 1</span>
						<span class="model-figure-caption">Projectile motion</span>
					</div>
					<TrajectoryDiagram />
					<figcaption>
						A projectile launched at speed v₀ and angle θ follows a parabolic path when air resistance is negligible. At the highest point the vertical velocity is zero; the horizontal velocity remains v₀ cos θ.
					</figcaption>
					<div class="model-figure-note">
						<span>Maximum height</span>
						<TeX source="h=\dfrac{v_0^2\sin^2\theta}{2g}" display />
					</div>
				</figure>
			</section>

			<Show when={practiceSession() || examSession()}>
				<section class="home-continue" aria-labelledby="continue-heading">
					<h2 class="home-section-title" id="continue-heading">
						Continue
					</h2>
					<div class="flat-list">
						<Show when={practiceSession()}>
							{(session) => (
								<div class="list-link">
									<div>
										<div class="list-link-title">{session().finishedAt ? "Practice set complete" : "Practice session in progress"}</div>
										<div class="list-link-meta">
											{session().entries.length} questions · {session().config.unitId ? "unit practice" : "mixed practice"}
										</div>
									</div>
									<Button href="/practice/session" variant="secondary" size="sm">
										{session().finishedAt ? "Review" : "Resume"}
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

			<div class="home-grid">
				<section class="home-contents" aria-labelledby="contents-heading">
					<div class="section-header">
						<h2 class="home-section-title" id="contents-heading">
							Course contents
						</h2>
						<span class="section-note">AP Physics 1 · {units().length} units · {lessonTotal()} lessons</span>
					</div>
					<ol class="course-list">
						<For each={units()}>
							{(unit, index) => (
								<li>
									<a href={linkTo(`/learn/${unit.id}`)}>
										<span class="course-number">{String(index() + 1).padStart(2, "0")}</span>
										<span class="course-body">
											<span class="course-title">{unit.title}</span>
											<span class="course-summary">{unit.description}</span>
										</span>
										<span class="course-meta">
											{unit.topics.length} topics
											<br />
											{unit.lessonCount} lessons
										</span>
									</a>
								</li>
							)}
						</For>
					</ol>
					<p class="course-scope">
						{scope().topics} topics · {scope().objectives} learning objectives · {scope().families} question families · {scope().equations} equations · {scope().misconceptions} misconceptions · {scope().simulations} simulations · {scope().experiments} experiments
					</p>
				</section>

				<aside class="home-aside" aria-label="Study tools">
					<section class="side-block">
						<h2>Practice</h2>
						<p>Problems are generated from the same models used in the text. A fixed seed reproduces the family and parameters.</p>
						<a href={linkTo("/practice")}>Build a problem set</a>
					</section>
					<section class="side-block">
						<h2>Examination</h2>
						<dl class="side-facts">
							<dt>Multiple choice</dt>
							<dd>42 questions, 85 minutes</dd>
							<dt>Free response</dt>
							<dd>4 questions, 95 minutes</dd>
							<dt>Weighting</dt>
							<dd>50% for each section</dd>
						</dl>
						<a href={linkTo("/examine")}>Open the examination setup</a>
					</section>
					<section class="side-block">
						<h2>Simulations and experiments</h2>
						<p>{scope().simulations} numerical models, including projectile motion, the mass–spring oscillator, and uniform circular motion. {scope().experiments} experiments add instrument resolution and seeded noise.</p>
						<ul class="side-list">
							<li>
								<a href={linkTo("/explore")}>All simulations</a>
							</li>
							<For each={EXPERIMENTS.slice(0, 3)}>
								{(experiment) => (
									<li>
										<a href={linkTo(`/explore/lab/${experiment.id}`)}>{experiment.title}</a>
									</li>
								)}
							</For>
						</ul>
						<a href={linkTo("/explore")}>All experiments</a>
					</section>
					<section class="side-block">
						<h2>Workspace</h2>
						<p>Records are stored in this browser and remain available offline after the first load. Lessons and question sets can be authored and exported locally.</p>
						<ul class="side-list">
							<li>
								<a href={linkTo("/library")}>Library</a>: attempts, saved questions, notes, and experiment records
							</li>
							<li>
								<a href={linkTo("/create")}>Create</a>: lesson and question authoring, validation, and package export
							</li>
						</ul>
					</section>
				</aside>
			</div>
		</div>
	);
}
