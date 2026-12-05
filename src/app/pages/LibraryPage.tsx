import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge, Callout, EmptyState, Stat } from "../../ui/Feedback";
import { Dialog, Field } from "../../ui/Dialog";
import { RichText } from "../../ui/TeX";
import { formatDate, formatDateTime, formatPercent, pluralize } from "../format";
import { downloadJson, downloadText, openPrintableHtml } from "../download";
import { renderWorksheetHtml } from "../../export";
import { activeProfile, initializeProfile, switchProfile } from "../profile";
import {
	checkIntegrity,
	createBackup,
	createProfile,
	deleteCollection,
	deleteExperimentRecord,
	deleteNotebookEntry,
	deleteProfile,
	deleteSavedQuestion,
	listAttempts,
	listCollections,
	listExamAttempts,
	listExperiments,
	listNotebookEntries,
	listProfiles,
	listReviewItems,
	listSavedQuestions,
	restoreBackup,
	saveCollection,
	saveNotebookEntry,
	updateCollection,
	updateNotebookEntry,
	updateProfile,
	updateSavedQuestion
} from "../../storage";
import type { IntegrityReport } from "../../storage";
import type {
	AttemptRecord,
	Collection,
	ExperimentRecord,
	NotebookEntry,
	Profile,
	SavedQuestion
} from "../../storage/types";
import { buildRecommendations, computeMasterySummary } from "../../learning";
import { curriculum } from "../../curriculum";
import { clearExam, resumeExam } from "../exam-session";
import { clearPractice } from "../practice";
import { currentRoute, linkTo, navigate } from "../router";

type Tab = "overview" | "history" | "saved" | "notebook" | "experiments" | "data";

const tabs: readonly { id: Tab; label: string }[] = [
	{ id: "overview", label: "Overview" },
	{ id: "history", label: "History" },
	{ id: "saved", label: "Saved work" },
	{ id: "notebook", label: "Notebook" },
	{ id: "experiments", label: "Experiments" },
	{ id: "data", label: "Profiles and data" }
];

export function LibraryPage(): JSX.Element {
	const [tab, setTab] = createSignal<Tab>("overview");
	const [profiles, setProfiles] = createSignal<readonly Profile[]>([]);
	const [attempts, setAttempts] = createSignal<readonly AttemptRecord[]>([]);
	const [saved, setSaved] = createSignal<readonly SavedQuestion[]>([]);
	const [collections, setCollections] = createSignal<readonly Collection[]>([]);
	const [notebook, setNotebook] = createSignal<readonly NotebookEntry[]>([]);
	const [experiments, setExperiments] = createSignal<readonly ExperimentRecord[]>([]);
	const [examAttempts, setExamAttempts] = createSignal<readonly { id: string; instanceId: string; status: string; startedAt: string; result?: { percentage: number } }[]>([]);
	const [reviewItems, setReviewItems] = createSignal<readonly { objectiveId: string; dueAt: string; intervalDays: number }[]>([]);
	const [error, setError] = createSignal("");
	const [notice, setNotice] = createSignal("");
	const [loading, setLoading] = createSignal(true);
	const [integrity, setIntegrity] = createSignal<IntegrityReport | null>(null);
	const [selectedQuestion, setSelectedQuestion] = createSignal<SavedQuestion | null>(null);
	const [targetCollectionId, setTargetCollectionId] = createSignal("");
	const [showCollectionDialog, setShowCollectionDialog] = createSignal(false);
	const [collectionName, setCollectionName] = createSignal("");
	const [collectionDescription, setCollectionDescription] = createSignal("");
	const [showNotebookDialog, setShowNotebookDialog] = createSignal(false);
	const [noteTitle, setNoteTitle] = createSignal("");
	const [noteBody, setNoteBody] = createSignal("");
	const [editingNoteId, setEditingNoteId] = createSignal<string | null>(null);
	const [questionNote, setQuestionNote] = createSignal("");
	const [profileName, setProfileName] = createSignal("");
	const [newProfileName, setNewProfileName] = createSignal("");
	const [showProfileDialog, setShowProfileDialog] = createSignal(false);
	let importInput: HTMLInputElement | undefined;

	void initializeProfile();

	createEffect(
		() => currentRoute().query.tab,
		(value) => {
			const next = tabs.find((entry) => entry.id === value);
			if (next) setTab(next.id);
		}
	);

	const recommendationHref = (kind: string, targetId: string): string => {
		if (kind === "lesson") return linkTo(`/learn/${targetId.split(".").slice(0, 2).join(".")}`);
		if (kind === "simulation") return linkTo(`/explore/sim/${targetId}`);
		if (kind === "exam") return linkTo("/examine");
		return linkTo("/practice");
	};

	const load = async (profileId: string) => {
		setLoading(true);
		setError("");
		setIntegrity(null);
		const [attemptsResult, savedResult, collectionsResult, notebookResult, experimentsResult, examsResult, profilesResult, reviewResult] = await Promise.all([
			listAttempts(profileId, { limit: 500 }),
			listSavedQuestions(profileId),
			listCollections(profileId),
			listNotebookEntries(profileId),
			listExperiments(profileId),
			listExamAttempts(profileId),
			listProfiles(),
			listReviewItems(profileId)
		]);
		const failures = [attemptsResult, savedResult, collectionsResult, notebookResult, experimentsResult, examsResult, profilesResult, reviewResult].filter((result) => !result.ok);
		if (failures.length > 0) {
			const failure = failures[0]!;
			setError(failure.ok ? "" : failure.error.message);
		}
		if (attemptsResult.ok) setAttempts(attemptsResult.value);
		if (savedResult.ok) setSaved(savedResult.value);
		if (collectionsResult.ok) setCollections(collectionsResult.value);
		if (notebookResult.ok) setNotebook(notebookResult.value);
		if (experimentsResult.ok) setExperiments(experimentsResult.value);
		if (examsResult.ok) {
			setExamAttempts(examsResult.value.map((attempt) => ({ id: attempt.id, instanceId: attempt.instanceId, status: attempt.status, startedAt: attempt.startedAt, result: attempt.result ? { percentage: attempt.result.percentage } : undefined })));
		}
		if (profilesResult.ok) setProfiles(profilesResult.value);
		if (reviewResult.ok) setReviewItems(reviewResult.value);
		setLoading(false);
	};

	createEffect(
		() => activeProfile()?.id,
		(id) => {
			if (!id) return;
			setProfileName(activeProfile()?.name ?? "");
			void load(id);
		}
	);

	const mastery = createMemo(() => computeMasterySummary(attempts(), { profileId: activeProfile()?.id, objectiveIds: curriculum.objectives.map((objective) => objective.id) }));
	const recommendations = createMemo(() =>
		buildRecommendations(mastery(), { objectives: curriculum.objectives, topics: curriculum.units.flatMap((unit) => unit.topics), limit: 5 })
	);
	const accuracy = createMemo(() => {
		const answered = attempts().filter((attempt) => attempt.maxScore > 0);
		if (answered.length === 0) return 0;
		return answered.reduce((total, attempt) => total + attempt.score / attempt.maxScore, 0) / answered.length;
	});
	const objectivesWithEvidence = createMemo(() => mastery().objectives.filter((objective) => objective.evidenceCount > 0).length);
	const dueReviews = createMemo(() => {
		const now = new Date().toISOString();
		return reviewItems()
			.filter((item) => item.dueAt <= now)
			.map((item) => ({
				...item,
				objective: curriculum.objectives.find((objective) => objective.id === item.objectiveId)
			}));
	});

	const refresh = async () => {
		const id = activeProfile()?.id;
		if (id) await load(id);
	};

	const saveProfileName = async () => {
		const profile = activeProfile();
		if (!profile) return;
		const result = await updateProfile(profile.id, { name: profileName() });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		await switchProfile(profile.id);
		setNotice("Profile name updated.");
		await refresh();
	};

	const createNewProfile = async () => {
		const name = newProfileName().trim();
		if (!name) return;
		const result = await createProfile({ name });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		clearPractice();
		clearExam();
		await switchProfile(result.value.id);
		setShowProfileDialog(false);
		setNewProfileName("");
		setNotice(`Created profile ${result.value.name}.`);
		await initializeProfile();
	};

	const exportBackup = async () => {
		const result = await createBackup(activeProfile()?.id);
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		downloadJson(`randphyqugea-backup-${new Date().toISOString().slice(0, 10)}.json`, result.value);
		setNotice("Backup exported.");
	};

	const exportAllBackup = async () => {
		const result = await createBackup();
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		downloadJson(`randphyqugea-all-profiles-${new Date().toISOString().slice(0, 10)}.json`, result.value);
		setNotice("Backup exported with every local profile.");
	};

	const runIntegrityCheck = async () => {
		setError("");
		const result = await checkIntegrity(activeProfile()?.id);
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setIntegrity(result.value);
		setNotice(result.value.ok ? "Storage integrity check passed." : `Storage integrity check found ${result.value.issues.length} issues.`);
	};

	const importBackup = async (file: File) => {
		setError("");
		try {
			const text = await file.text();
			const parsed = JSON.parse(text) as unknown;
			if (!confirm("Restoring a backup adds its records to this browser. Existing records with the same identifiers will be replaced. Continue?")) return;
			const result = await restoreBackup(parsed);
			if (!result.ok) {
				setError(`${result.error.message}${result.error.detail ? ` ${result.error.detail}` : ""}`);
				return;
			}
			setNotice("Backup restored. Reloading records.");
			await refresh();
		} catch {
			setError("The selected file is not valid JSON.");
		}
	};

	const exportHistory = () => {
		downloadText(
			`randphyqugea-attempts-${new Date().toISOString().slice(0, 10)}.csv`,
			[
				["submittedAt", "familyId", "difficulty", "correct", "score", "maxScore", "hintsUsed", "mode", "objectiveIds"].join(","),
				...attempts().map((attempt) =>
					[
						attempt.submittedAt,
						attempt.familyId,
						attempt.difficulty,
						attempt.correct,
						attempt.score,
						attempt.maxScore,
						attempt.hintsUsed,
						attempt.mode,
						`"${attempt.objectiveIds.join(" ")}"`
					].join(",")
				)
			].join("\n"),
			"text/csv;charset=utf-8"
		);
	};

	const createNewCollection = async () => {
		const profile = activeProfile();
		if (!profile || !collectionName().trim()) return;
		const result = await saveCollection({ profileId: profile.id, name: collectionName(), description: collectionDescription() });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setShowCollectionDialog(false);
		setCollectionName("");
		setCollectionDescription("");
		setNotice("Collection created.");
		await refresh();
	};

	const savedQuestionTitle = (id: string) => saved().find((record) => record.question.id === id)?.question.title ?? "Question no longer saved";

	const addSelectedToCollection = async () => {
		const record = selectedQuestion();
		const collection = collections().find((entry) => entry.id === targetCollectionId());
		if (!record || !collection) return;
		if (collection.questionIds.includes(record.question.id)) {
			setNotice("This question is already in that collection.");
			return;
		}
		const result = await updateCollection(collection.id, { questionIds: [...collection.questionIds, record.question.id] });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setNotice(`Added to ${collection.name}.`);
		await refresh();
	};

	const openNewNote = () => {
		setEditingNoteId(null);
		setNoteTitle("");
		setNoteBody("");
		setShowNotebookDialog(true);
	};

	const openNoteEditor = (entry: NotebookEntry) => {
		setEditingNoteId(entry.id);
		setNoteTitle(entry.title);
		setNoteBody(entry.body);
		setShowNotebookDialog(true);
	};

	const saveNote = async () => {
		const profile = activeProfile();
		if (!profile) {
			setError("A local profile is still loading. Try again in a moment.");
			return;
		}
		if (!noteTitle().trim()) return;
		const editing = editingNoteId();
		const result = editing
			? await updateNotebookEntry(editing, { title: noteTitle(), body: noteBody() })
			: await saveNotebookEntry({ profileId: profile.id, title: noteTitle(), body: noteBody() });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setShowNotebookDialog(false);
		setEditingNoteId(null);
		setNoteTitle("");
		setNoteBody("");
		setNotice(editing ? "Notebook entry updated." : "Notebook entry saved.");
		await refresh();
	};

	const saveQuestionAnnotation = async () => {
		const record = selectedQuestion();
		if (!record) return;
		const result = await updateSavedQuestion(record.id, { note: questionNote().trim() });
		if (!result.ok) {
			setError(result.error.message);
			return;
		}
		setSelectedQuestion(result.value);
		setNotice("Question annotation saved.");
		await refresh();
	};

	const printCollection = (collection: Collection, includeAnswerKey: boolean) => {
		const questions = collection.questionIds.flatMap((id) => {
			const record = saved().find((entry) => entry.question.id === id);
			return record ? [record.question] : [];
		});
		if (questions.length === 0) {
			setError("This collection has no saved questions to print.");
			return;
		}
		try {
			openPrintableHtml(
				renderWorksheetHtml(questions, {
					title: collection.name,
					subtitle: `${questions.length} questions${includeAnswerKey ? ", answer key" : ""}`,
					includeAnswerKey,
					showRubric: includeAnswerKey
				})
			);
		} catch (error) {
			setError(error instanceof Error ? error.message : "The printable worksheet could not be opened.");
		}
	};

	return (
		<div class="page wide">
			<PageHeader
				eyebrow="Library"
				title={activeProfile()?.name ?? "Your library"}
				lede="Attempt history, mastery evidence, saved questions, notes, and experiment records for the active profile. Records are stored in this browser and can be exported as a backup."
				actions={
					<>
						<Button onClick={exportBackup} variant="secondary">
							Export backup
						</Button>
						<Button onClick={() => setShowProfileDialog(true)} variant="primary">
							New profile
						</Button>
					</>
				}
			/>

			<div class="tabs" role="tablist" aria-label="Library sections">
				<For each={tabs}>
					{(entry) => (
						<button type="button" class="tab" role="tab" aria-selected={tab() === entry.id ? "true" : "false"} onClick={() => setTab(entry.id)}>
							{entry.label}
						</button>
					)}
				</For>
			</div>

			<Show when={error()}>
				<p role="alert" style={{ color: "var(--danger)" }}>{error()}</p>
			</Show>
			<Show when={notice()}>
				<p role="status" class="section-note">{notice()}</p>
			</Show>

			<Show when={tab() === "overview"}>
				<div class="stat-row">
					<Stat value={attempts().length} label="Recorded attempts" />
					<Stat value={formatPercent(accuracy(), 1)} label="Mean score" />
					<Stat value={`${objectivesWithEvidence()}/${curriculum.objectives.length}`} label="Objectives with evidence" />
					<Stat value={saved().length} label="Saved questions" />
				</div>

				<Show when={dueReviews().length > 0}>
					<section class="section" aria-labelledby="due-review-heading">
						<div class="section-header">
							<h2 class="section-title" id="due-review-heading">
								Due for review
							</h2>
							<span class="section-note">{dueReviews().length} objectives</span>
						</div>
						<div class="flat-list">
							<For each={dueReviews()}>
								{(item) => (
									<div class="list-link">
										<div>
											<div class="list-link-title">{item.objective?.statement ?? item.objectiveId}</div>
											<div class="list-link-meta">Due {formatDate(item.dueAt)}, interval {item.intervalDays} days</div>
										</div>
										<Button
											href={item.objective ? `/practice?unit=${item.objective.topicId.split(".").slice(0, 2).join(".")}` : "/practice"}
											variant="secondary"
											size="sm"
										>
											Review
										</Button>
									</div>
								)}
							</For>
						</div>
					</section>
				</Show>

				<div class="split-layout">
					<div style={{ display: "flex", "flex-direction": "column", gap: "24px" }}>
						<section class="section" aria-labelledby="recommendations-heading">
							<div class="section-header">
								<h2 class="section-title" id="recommendations-heading">
									Recommended next
								</h2>
							</div>
							<Show
								when={recommendations().length > 0}
								fallback={<EmptyState>Recommendations appear after a practice set or examination records evidence.</EmptyState>}
							>
								<div class="flat-list">
									<For each={recommendations()}>
										{(recommendation) => (
											<a
												class="list-link"
												href={recommendationHref(recommendation.kind, recommendation.targetId)}
											>
												<div>
													<div class="list-link-title">{recommendation.title}</div>
													<div class="list-link-meta">{recommendation.reason}</div>
												</div>
												<Badge tone="accent">{recommendation.kind}</Badge>
											</a>
										)}
									</For>
								</div>
							</Show>
						</section>

						<section class="section" aria-labelledby="recent-heading">							<div class="section-header">
								<h2 class="section-title" id="recent-heading">
									Recent attempts
								</h2>
								<Button onClick={() => setTab("history")} variant="ghost" size="sm">
									View all
								</Button>
							</div>
							<Show when={attempts().length > 0} fallback={<EmptyState>No attempts have been recorded yet.</EmptyState>}>
								<div class="flat-list">
									<For each={attempts().slice(0, 8)}>
										{(attempt) => (
											<div class="list-link">
												<div>
													<div class="list-link-title">{attempt.familyId}</div>
													<div class="list-link-meta">{formatDateTime(attempt.submittedAt)}, {attempt.mode}</div>
												</div>
												<Badge tone={attempt.correct ? "success" : attempt.score > 0 ? "warning" : "neutral"}>
													{attempt.score}/{attempt.maxScore}
												</Badge>
											</div>
										)}
									</For>
								</div>
							</Show>
						</section>
					</div>

					<aside class="sticky-aside">
						<div class="workspace-panel">
							<h2 class="card-title">Profile</h2>
							<Field label="Display name">
								<input class="input" type="text" value={profileName()} onInput={(event) => setProfileName(event.currentTarget.value)} />
							</Field>
							<Button onClick={saveProfileName} variant="secondary" size="sm">
								Save name
							</Button>
							<dl class="definition-list" style={{ "margin-top": "8px" }}>
								<dt>Created</dt>
								<dd>{formatDate(activeProfile()?.createdAt)}</dd>
							</dl>
						</div>
						<div class="workspace-panel">
							<h2 class="card-title">Mastery evidence</h2>
							<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "line-height": "1.6" }}>
								Mastery is computed from correctness, difficulty, recency, hint use, and repeated evidence. A single answer is not treated as mastery, and no AP score is predicted.
							</p>
							<dl class="definition-list">
								<dt>Objectives</dt>
								<dd>{mastery().objectives.length}</dd>
								<dt>Strengths</dt>
								<dd>{mastery().strengths.length}</dd>
								<dt>Weak areas</dt>
								<dd>{mastery().weaknesses.length}</dd>
							</dl>
						</div>
					</aside>
				</div>
			</Show>

			<Show when={tab() === "history"}>
				<div class="control-row">
					<Button onClick={exportHistory} variant="secondary" size="sm" disabled={attempts().length === 0}>
						Export CSV
					</Button>
					<span class="section-note">{loading() ? "Loading" : `${attempts().length} attempts`}</span>
				</div>
				<Show when={attempts().length > 0} fallback={<EmptyState>No attempt history is stored for this profile.</EmptyState>}>
					<div style={{ "overflow-x": "auto" }}>
						<table class="lesson-table">
							<thead>
								<tr>
									<th scope="col">Date</th>
									<th scope="col">Family</th>
									<th scope="col">Mode</th>
									<th scope="col">Difficulty</th>
									<th scope="col">Score</th>
									<th scope="col">Hints</th>
								</tr>
							</thead>
							<tbody>
								<For each={attempts()}>
									{(attempt) => (
										<tr>
											<td>{formatDate(attempt.submittedAt)}</td>
											<td>{attempt.familyId}</td>
											<td>{attempt.mode}</td>
											<td>{attempt.difficulty}</td>
											<td>{attempt.score}/{attempt.maxScore}</td>
											<td>{attempt.hintsUsed}</td>
										</tr>
									)}
								</For>
							</tbody>
						</table>
					</div>
				</Show>
				<Show when={examAttempts().length > 0}>
					<section class="section">
						<div class="section-header">
							<h2 class="section-title">Examination attempts</h2>
						</div>
						<div class="flat-list">
							<For each={examAttempts()}>
								{(attempt) => (
									<div class="list-link">
										<div>
											<div class="list-link-title">{attempt.instanceId}</div>
											<div class="list-link-meta">{formatDateTime(attempt.startedAt)}, {attempt.status}</div>
										</div>
										<Badge>{attempt.result ? formatPercent(attempt.result.percentage, 1) : "Incomplete"}</Badge>
										<Show when={attempt.status === "in-progress"}>
											<Button
												onClick={async () => {
													const resumed = await resumeExam(attempt.id);
													if (resumed) navigate("/examine/session");
													else setError("The examination session could not be resumed.");
												}}
												variant="secondary"
												size="sm"
											>
												Resume
											</Button>
										</Show>
									</div>
								)}
							</For>
						</div>
					</section>
				</Show>
			</Show>

			<Show when={tab() === "saved"}>
				<div class="control-row">
					<Button onClick={() => setShowCollectionDialog(true)} variant="secondary" size="sm">
						New collection
					</Button>
					<span class="section-note">{saved().length} questions, {collections().length} collections</span>
				</div>
				<Show when={saved().length > 0} fallback={<EmptyState>Save a generated question from practice to build a collection.</EmptyState>}>
					<div class="flat-list">
						<For each={saved()}>
							{(record) => (
								<div class="list-link">
									<button
										type="button"
										style={{ background: "transparent", border: 0, padding: 0, "text-align": "left", color: "inherit" }}
										onClick={() => {
											setSelectedQuestion(record);
											setQuestionNote(record.note ?? "");
										}}
									>
										<div class="list-link-title"><RichText text={record.question.title} /></div>
										<div class="list-link-meta">{record.question.familyId}, saved {formatDate(record.savedAt)}</div>
										<Show when={record.note}>
											<div class="list-link-meta">{record.note}</div>
										</Show>
									</button>
									<Button
										onClick={async () => {
											if (!confirm("Delete this saved question?")) return;
											const result = await deleteSavedQuestion(record.id);
											if (!result.ok) setError(result.error.message);
											else await refresh();
										}}
										variant="ghost"
										size="sm"
									>
										Delete
									</Button>
								</div>
							)}
						</For>
					</div>
				</Show>
				<Show when={collections().length > 0}>
					<section class="section">
						<div class="section-header">
							<h2 class="section-title">Collections</h2>
						</div>
						<div class="flat-list">
							<For each={collections()}>
								{(collection) => (
									<div class="list-link" style={{ "align-items": "flex-start" }}>
										<div>
											<div class="list-link-title">{collection.name}</div>
											<div class="list-link-meta">{collection.description || "No description"}, {pluralize(collection.questionIds.length, "question")}</div>
											<Show when={collection.questionIds.length > 0}>
												<details style={{ "margin-top": "6px" }}>
													<summary class="section-note" style={{ cursor: "pointer" }}>
														View questions
													</summary>
													<ul style={{ "margin-top": "6px", "padding-left": "18px", "font-size": "var(--text-sm)" }}>
														<For each={collection.questionIds}>{(id) => <li><RichText text={savedQuestionTitle(id)} /></li>}</For>
													</ul>
												</details>
											</Show>
										</div>
										<div class="control-row">
											<Button onClick={() => printCollection(collection, false)} variant="secondary" size="sm">
												Print worksheet
											</Button>
											<Button onClick={() => printCollection(collection, true)} variant="ghost" size="sm">
												Answer key
											</Button>
											<Button
												onClick={async () => {
													if (!confirm(`Delete collection "${collection.name}"?`)) return;
													const result = await deleteCollection(collection.id);
													if (!result.ok) setError(result.error.message);
													else await refresh();
												}}
												variant="ghost"
												size="sm"
											>
												Delete
											</Button>
										</div>
									</div>
								)}
							</For>
						</div>
					</section>
				</Show>
			</Show>

			<Show when={tab() === "notebook"}>
				<div class="control-row">
					<Button onClick={openNewNote} variant="secondary" size="sm" disabled={!activeProfile()}>
						New entry
					</Button>
					<span class="section-note">{notebook().length} entries</span>
				</div>
				<Show when={notebook().length > 0} fallback={<EmptyState>Write a derivation, record a question, or note an experimental limitation.</EmptyState>}>
					<div class="flat-list">
						<For each={notebook()}>
							{(entry) => (
								<details class="list-link" style={{ display: "block" }}>
									<summary style={{ cursor: "pointer" }}>
										<span class="list-link-title">{entry.title}</span>
										<span class="list-link-meta" style={{ "margin-left": "8px" }}>{formatDate(entry.updatedAt)}</span>
									</summary>
									<p style={{ "white-space": "pre-wrap", "margin-top": "8px", "font-size": "var(--text-sm)" }}>{entry.body}</p>
									<div class="control-row">
										<Button onClick={() => openNoteEditor(entry)} variant="secondary" size="sm">
											Edit
										</Button>
										<Button
											onClick={async () => {
												if (!confirm("Delete this notebook entry?")) return;
												const result = await deleteNotebookEntry(entry.id);
												if (!result.ok) setError(result.error.message);
												else await refresh();
											}}
											variant="ghost"
											size="sm"
										>
											Delete
										</Button>
									</div>
								</details>
							)}
						</For>
					</div>
				</Show>
			</Show>

			<Show when={tab() === "experiments"}>
				<Show when={experiments().length > 0} fallback={<EmptyState>Generated experimental datasets can be saved to a local laboratory notebook.</EmptyState>}>
					<div class="flat-list">
						<For each={experiments()}>
							{(record) => (
								<div class="list-link">
									<div>
										<div class="list-link-title">{record.title}</div>
										<div class="list-link-meta">
											{record.experimentId}, {record.measurements.length} measurements, seed {record.seed}
										</div>
										<div class="section-note">{record.researchQuestion}</div>
									</div>
									<Button
										onClick={async () => {
											if (!confirm("Delete this experiment record?")) return;
											const result = await deleteExperimentRecord(record.id);
											if (!result.ok) setError(result.error.message);
											else await refresh();
										}}
										variant="ghost"
										size="sm"
									>
										Delete
									</Button>
								</div>
							)}
						</For>
					</div>
				</Show>
			</Show>

			<Show when={tab() === "data"}>
				<div class="split-layout">
					<div style={{ display: "flex", "flex-direction": "column", gap: "24px" }}>
						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Profiles</h2>
								<Button onClick={() => setShowProfileDialog(true)} variant="secondary" size="sm">Create profile</Button>
							</div>
							<div class="flat-list">
								<For each={profiles()}>
									{(profile) => (
										<div class="list-link">
											<div>
												<div class="list-link-title">{profile.name}</div>
												<div class="list-link-meta">Created {formatDate(profile.createdAt)}</div>
											</div>
											<Show
												when={profile.id !== activeProfile()?.id}
												fallback={<Badge tone="success">Active</Badge>}
											>
												<div class="control-row">
													<Button
														onClick={async () => {
															clearPractice();
															clearExam();
															const switched = await switchProfile(profile.id);
															if (!switched) setError("The profile could not be activated.");
															else await refresh();
														}}
														variant="secondary"
														size="sm"
													>
														Switch
													</Button>
													<Button
														onClick={async () => {
															if (!confirm(`Delete profile "${profile.name}" and all of its local records? This cannot be undone.`)) return;
															const result = await deleteProfile(profile.id);
															if (!result.ok) setError(result.error.message);
															else {
																setNotice(`Deleted profile ${profile.name}.`);
																await refresh();
															}
														}}
														variant="danger"
														size="sm"
													>
														Delete
													</Button>
												</div>
											</Show>
										</div>
									)}
								</For>
							</div>
						</section>

						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Portable backup</h2>
							</div>
							<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)", "max-width": "46rem" }}>
								Export the active profile or every profile as a versioned JSON envelope. Import accepts only the documented backup format and does not execute code.
							</p>
							<div class="control-row">
								<Button onClick={exportBackup} variant="primary" size="sm">Export active profile</Button>
								<Button onClick={exportAllBackup} variant="secondary" size="sm">Export all profiles</Button>
								<Button onClick={() => importInput?.click()} variant="secondary" size="sm">Import backup</Button>
								<Button onClick={runIntegrityCheck} variant="ghost" size="sm">Check integrity</Button>
								<input
									ref={importInput}
									type="file"
									accept="application/json,.json"
									style={{ display: "none" }}
									onChange={(event) => {
										const file = event.currentTarget.files?.[0];
										if (file) void importBackup(file);
										event.currentTarget.value = "";
									}}
								/>
							</div>
							<Show when={integrity()}>
								{(report) => (
									<div class="workspace-panel" role="status">
										<h3 class="card-title">{report().ok ? "Integrity check passed" : "Integrity issues found"}</h3>
										<dl class="definition-list">
											<For each={Object.entries(report().counts)}>
												{([table, count]) => (
													<>
														<dt>{table}</dt>
														<dd>{count}</dd>
													</>
												)}
											</For>
										</dl>
										<ul style={{ "font-size": "var(--text-sm)", color: "var(--warning)", "padding-left": "18px" }}>
											<For each={report().issues}>
												{(issue) => (
													<li>
														{issue.severity}: {issue.message} ({issue.table}
														{issue.recordId ? `, ${issue.recordId}` : ""})
													</li>
												)}
											</For>
										</ul>
										<span class="section-note">Checked {formatDateTime(report().checkedAt)}</span>
									</div>
								)}
							</Show>
						</section>
					</div>

					<aside class="sticky-aside">
						<Callout tone="note" title="Local data">
							Records live in IndexedDB on this device. Clearing browser data removes them, so export a backup before clearing site data or changing devices.
						</Callout>
					</aside>
				</div>
			</Show>

			<Dialog
				open={showProfileDialog()}
				title="Create local profile"
				onClose={() => setShowProfileDialog(false)}
				actions={
					<>
						<Button onClick={() => setShowProfileDialog(false)} variant="secondary">Cancel</Button>
						<Button onClick={createNewProfile} variant="primary" disabled={!newProfileName().trim()}>Create</Button>
					</>
				}
			>
				<Field label="Profile name">
					<input class="input" type="text" value={newProfileName()} onInput={(event) => setNewProfileName(event.currentTarget.value)} />
				</Field>
				<p style={{ "font-size": "var(--text-xs)", color: "var(--text-secondary)", "margin-top": "8px" }}>
					A profile stores progress and saved work locally. No email, password, or network connection is involved.
				</p>
			</Dialog>

			<Dialog
				open={showCollectionDialog()}
				title="New collection"
				onClose={() => setShowCollectionDialog(false)}
				actions={
					<>
						<Button onClick={() => setShowCollectionDialog(false)} variant="secondary">Cancel</Button>
						<Button onClick={createNewCollection} variant="primary" disabled={!collectionName().trim()}>Create</Button>
					</>
				}
			>
				<Field label="Name">
					<input class="input" type="text" value={collectionName()} onInput={(event) => setCollectionName(event.currentTarget.value)} />
				</Field>
				<Field label="Description">
					<input class="input" type="text" value={collectionDescription()} onInput={(event) => setCollectionDescription(event.currentTarget.value)} />
				</Field>
			</Dialog>

			<Dialog
				open={showNotebookDialog()}
				title={editingNoteId() ? "Edit notebook entry" : "New notebook entry"}
				onClose={() => setShowNotebookDialog(false)}
				actions={
					<>
						<Button onClick={() => setShowNotebookDialog(false)} variant="secondary">Cancel</Button>
						<Button onClick={saveNote} variant="primary" disabled={!noteTitle().trim() || !activeProfile()}>{editingNoteId() ? "Save changes" : "Save entry"}</Button>
					</>
				}
			>
				<Field label="Title">
					<input class="input" type="text" value={noteTitle()} onInput={(event) => setNoteTitle(event.currentTarget.value)} />
				</Field>
				<Field label="Notes">
					<textarea class="textarea" value={noteBody()} onInput={(event) => setNoteBody(event.currentTarget.value)} />
				</Field>
			</Dialog>

			<Dialog
				open={Boolean(selectedQuestion())}
				title={selectedQuestion()?.question.title ?? "Saved question"}
				onClose={() => setSelectedQuestion(null)}
				actions={<Button onClick={() => setSelectedQuestion(null)} variant="secondary">Close</Button>}
			>
				<Show when={selectedQuestion()}>
					{(record) => (
						<div style={{ display: "flex", "flex-direction": "column", gap: "12px" }}>
							<RichText text={record().question.prompt} />
							<div class="metadata-row">
								<span>{record().question.familyId}</span>
								<span>Seed {record().question.provenance.seed}</span>
								<span>{pluralize(record().question.hints.length, "hint")}</span>
							</div>
							<Field label="Annotation" hint="Stored with this saved question and included in search.">
								<textarea class="textarea" value={questionNote()} onInput={(event) => setQuestionNote(event.currentTarget.value)} />
							</Field>
							<Button onClick={saveQuestionAnnotation} variant="secondary" size="sm">
								Save annotation
							</Button>
							<div>
								<div class="field-label">Worked solution</div>
								<For each={record().question.solution.steps}>
									{(step) => (
										<div style={{ "margin-top": "6px" }}>
											<strong style={{ "font-size": "var(--text-sm)" }}>{step.title}</strong>
											<p style={{ "font-size": "var(--text-sm)", color: "var(--text-secondary)" }}>{step.explanation}</p>
										</div>
									)}
								</For>
							</div>
							<Show
								when={collections().length > 0}
								fallback={<p class="section-note">Create a collection in Saved work to group this question.</p>}
							>
								<Field label="Add to collection">
									<select class="select" value={targetCollectionId()} onChange={(event) => setTargetCollectionId(event.currentTarget.value)}>
										<option value="">Choose a collection</option>
										<For each={collections()}>{(collection) => <option value={collection.id}>{collection.name}</option>}</For>
									</select>
								</Field>
								<Button onClick={addSelectedToCollection} variant="secondary" size="sm" disabled={!targetCollectionId()}>
									Add to collection
								</Button>
							</Show>
						</div>
					)}
				</Show>
			</Dialog>

			<Show when={loading()}>
				<p class="section-note" role="status">Loading local records...</p>
			</Show>
		</div>
	);
}
