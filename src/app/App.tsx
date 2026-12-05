import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, Match, onSettled, Show, Switch } from "solid-js";
import { AppShell } from "./AppShell";
import { currentRoute } from "./router";
import type { Command } from "./CommandPalette";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";import { LearnPage } from "./pages/LearnPage";
import { UnitPage } from "./pages/UnitPage";
import { LessonPage } from "./pages/LessonPage";
import { PracticePage } from "./pages/PracticePage";
import { PracticeSessionPage } from "./pages/PracticeSessionPage";
import { ExplorePage } from "./pages/ExplorePage";
import { SimulationPage } from "./pages/SimulationPage";
import { ExperimentPage } from "./pages/ExperimentPage";
import { SearchPage } from "./pages/SearchPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ExaminePage } from "./pages/ExaminePage";
import { ExamSessionPage } from "./pages/ExamSessionPage";
import { LibraryPage } from "./pages/LibraryPage";
import { CreatePage } from "./pages/CreatePage";
import { LegalPage } from "./pages/LegalPage";
import { applyAppearance, highContrast, reducedMotion, themePreference } from "./theme";
import { initializeProfile, profileDisplayName, activeProfile } from "./profile";
import { restorePracticeSession } from "./practice";
import { examSession, finishExam, remainingExamSeconds, resumeExam } from "./exam-session";
import { installImportedLessons } from "../content";
import { listExamAttempts, listImportedLessons } from "../storage";
import { invalidateSearchIndex } from "./search";

const navigationCommands: readonly Command[] = [
	{ id: "nav.home", label: "Home", hint: "Overview", path: "/", group: "Navigate" },
	{ id: "nav.learn", label: "Learn", hint: "Textbook and curriculum", path: "/learn", group: "Navigate" },
	{ id: "nav.practice", label: "Practice", hint: "Generated questions", path: "/practice", group: "Navigate" },
	{ id: "nav.examine", label: "Examine", hint: "Timed examinations", path: "/examine", group: "Navigate" },
	{ id: "nav.explore", label: "Explore", hint: "Simulations and experiments", path: "/explore", group: "Navigate" },
	{ id: "nav.library", label: "Library", hint: "Saved work and progress", path: "/library", group: "Navigate" },
	{ id: "nav.create", label: "Create", hint: "Authoring and packages", path: "/create", group: "Navigate" },
	{ id: "nav.search", label: "Search", hint: "All installed content", path: "/search", group: "Navigate" },
	{ id: "nav.settings", label: "Settings", hint: "Appearance and preferences", path: "/settings", group: "Navigate" }
];

export function App(): JSX.Element {
	const route = currentRoute;
	const section = createMemo(() => route().segments[0] ?? "");
	const second = createMemo(() => route().segments[1]);
	const third = createMemo(() => route().segments[2]);

	createEffect(
		() => [themePreference(), highContrast(), reducedMotion()] as const,
		() => applyAppearance()
	);

	onSettled(() => {
		const interval = setInterval(() => {
			const active = examSession();
			if (active?.attempt.status === "in-progress" && remainingExamSeconds() === 0) void finishExam();
		}, 5000);
		return () => clearInterval(interval);
	});

	onSettled(() => {
		void initializeProfile().then(async () => {
			await restorePracticeSession();
			const installed = await listImportedLessons();
			if (installed.ok) {
				installImportedLessons(installed.value.map((record) => record.lesson));
				invalidateSearchIndex();
			}
			const profile = activeProfile();
			if (profile) {
				const exams = await listExamAttempts(profile.id);
				if (exams.ok) {
					const unfinished = exams.value.find((attempt) => attempt.status === "in-progress");
					if (unfinished) await resumeExam(unfinished.id);
				}
			}
		});
	});

	return (
		<AppShell profileName={profileDisplayName()} commands={navigationCommands}>
			<Switch fallback={<NotFoundPage />}>
				<Match when={section() === ""}>
					<HomePage />
				</Match>
				<Match when={section() === "learn"}>
					<Show when={second()} fallback={<LearnPage />}>
						<Show when={third()} fallback={<UnitPage unitId={second()!} />}>
							<LessonPage unitId={second()!} lessonId={third()!} />
						</Show>
					</Show>
				</Match>
				<Match when={section() === "practice"}>
					<Show when={second() === "session"} fallback={<PracticePage />}>
						<PracticeSessionPage />
					</Show>
				</Match>
				<Match when={section() === "examine"}>
					<Show when={second() === "session"} fallback={<ExaminePage />}>
						<ExamSessionPage />
					</Show>
				</Match>
				<Match when={section() === "explore"}>
					<Show when={second()} fallback={<ExplorePage />}>
						<Show when={second() === "sim" && third()} fallback={
							<Show when={second() === "lab" && third()} fallback={<NotFoundPage />}>
								<ExperimentPage experimentId={third()!} />
							</Show>
						}>
							<SimulationPage simulationId={third()!} />
						</Show>
					</Show>
				</Match>
				<Match when={section() === "library"}>
					<LibraryPage />
				</Match>
				<Match when={section() === "create"}>
					<CreatePage />
				</Match>
				<Match when={section() === "search"}>
					<SearchPage />
				</Match>
				<Match when={section() === "settings"}>
					<SettingsPage />
				</Match>
				<Match when={section() === "legal"}>
					<LegalPage />
				</Match>
			</Switch>
		</AppShell>
	);
}
