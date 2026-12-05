import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { PageHeader } from "../../ui/PageHeader";
import { Button } from "../../ui/Button";
import { Badge, Callout, EmptyState } from "../../ui/Feedback";
import { Field } from "../../ui/Dialog";
import { createDraft, validateDraftPayload, type DraftKind } from "../../authoring";
import { validateMathExpression, validateUnitString } from "../../authoring";
import { activeProfile } from "../profile";
import { deleteDraft, listDrafts, saveCollection, saveDraft, saveSavedQuestion } from "../../storage";
import type { AuthoringDraft, SavedQuestion } from "../../storage/types";
import { createContentPackage, exportContentPackageJson, importContentPackage } from "../../export";
import { allLessons, allLessonsIncludingImported, installImportedLessons, installedLessonIds, lessonById, removeImportedLesson } from "../../content";
import { downloadText } from "../download";
import { parseMath } from "../../math";
import { parseUnit } from "../../units";
import type { GeneratedQuestion } from "../../generation/types";
import type { Lesson } from "../../content/types";
import { listSavedQuestions, listCollections, saveImportedLesson } from "../../storage";
import { deleteImportedLesson } from "../../storage";
import { invalidateSearchIndex } from "../search";

type Tab = "drafts" | "packages" | "tools";

const templates: Readonly<Record<DraftKind, string>> = {
	question: JSON.stringify(
		{
			id: "authored.question.example",
			familyId: "authored.family",
			title: "Example question",
			prompt: "State the relationship between net force and acceleration for a constant-mass system.",
			format: "symbolic",
			difficulty: 0.5,
			unitIds: ["ap1.u2"],
			topicIds: ["ap1.u2.t5"],
			objectiveIds: ["ap1.u2.t5.o1"],
			conceptIds: ["concept.dynamics.newtons-second-law"],
			tags: ["authored", "newtons-second-law"],
			provenance: {
				generator: "authoring",
				familyVersion: "1.0.0",
				contentVersion: "2026.12.1",
				seed: "authored-example",
				createdAt: "2026-12-04T00:00:00.000Z",
				modelKind: "constant-acceleration",
				parameters: {},
				validation: ["authored"]
			},
			answer: { type: "symbolic", expression: "F/m", variables: ["F", "m"], latex: "F/m" },
			hints: ["Identify the relevant law."],
			solution: {
				steps: [{ id: "s1", title: "Apply Newton's second law", explanation: "The net force equals mass times acceleration.", latex: "a = F/m" }],
				finalAnswer: "a = F/m",
				alternatives: [],
				misconceptions: [],
				verification: "Dimensional check: N/kg = m/s^2."
			},
			rubric: [{ id: "r1", description: "Correct relationship", points: 1 }]
		},
		null,
		2
	),
	lesson: JSON.stringify(
		{
			id: "authored.lesson.example",
			unitId: "ap1.u1",
			topicIds: ["ap1.u1.t1"],
			title: "Example lesson",
			summary: "A short authored lesson.",
			readingMinutes: 5,
			objectiveIds: ["ap1.u1.t1.o1"],
			blocks: [{ kind: "paragraph", text: "Write lesson content here." }],
			keyEquations: [],
			misconceptions: [],
			sources: ["Authored locally."],
			simulationIds: [],
			practiceFamilyIds: []
		},
		null,
		2
	),
	collection: JSON.stringify({ id: "authored.collection.example", name: "Example collection", description: "Authored collection.", questionIds: [], lessonIds: [] }, null, 2)
};

export function CreatePage(): JSX.Element {
	const [tab, setTab] = createSignal<Tab>("drafts");
	const [kind, setKind] = createSignal<DraftKind>("question");
	const [title, setTitle] = createSignal("Untitled draft");
	const [payloadText, setPayloadText] = createSignal(templates.question);
	const [editingDraftId, setEditingDraftId] = createSignal<string | null>(null);
	const [issues, setIssues] = createSignal<readonly { severity: string; message: string }[]>([]);
	const [drafts, setDrafts] = createSignal<readonly AuthoringDraft[]>([]);
	const [message, setMessage] = createSignal("");
	const [error, setError] = createSignal("");
	const [mathInput, setMathInput] = createSignal("F/m");
	const [unitInput, setUnitInput] = createSignal("kg*m/s^2");
	const [manifestName, setManifestName] = createSignal("My AP Physics 1 collection");
	const [manifestAuthor, setManifestAuthor] = createSignal("Local author");
	let packageInput: HTMLInputElement | undefined;

	const refreshDrafts = async () => {
		const profile = activeProfile();
		if (!profile) return;
		const result = await listDrafts(profile.id);
		if (result.ok) setDrafts(result.value);
	};

	createEffect(
		() => activeProfile()?.id,
		() => {
			void refreshDrafts();
		}
	);

	const parsedPayload = createMemo<{ ok: true; value: unknown } | { ok: false; message: string }>(() => {
		try {
			return { ok: true, value: JSON.parse(payloadText()) as unknown };
		} catch {
			return { ok: false, message: "The draft is not valid JSON." };
		}
	});

	const validate = () => {
		setMessage("");
		setError("");
		const parsed = parsedPayload();
		if (!parsed.ok) {
			setIssues([{ severity: "error", message: parsed.message }]);
			return;
		}
		const report = validateDraftPayload(kind(), parsed.value);
		setIssues(report.issues.map((issue) => ({ severity: issue.severity, message: issue.message })));
		if (report.ok) setMessage(`Valid ${kind()} draft.`);
	};

	const save = async () => {
		const profile = activeProfile();
		if (!profile) {
			setError("A local profile is required.");
			return;
		}
		const parsed = parsedPayload();
		if (!parsed.ok) {
			setError(parsed.message);
			return;
		}
		const wasEditing = Boolean(editingDraftId());
		const draft = createDraft({ profileId: profile.id, kind: kind(), title: title(), payload: parsed.value, id: editingDraftId() ?? undefined });
		if (!draft.ok) {
			setError(`${draft.error.message} ${draft.error.detail ?? ""}`);
			return;
		}
		const saved = await saveDraft(draft.value);
		if (!saved.ok) {
			setError(saved.error.message);
			return;
		}
		setEditingDraftId(saved.value.id);
		setMessage(wasEditing ? "Draft updated locally." : "Draft saved locally.");
		await refreshDrafts();
	};

	const publish = async () => {
		setMessage("");
		setError("");
		const profile = activeProfile();
		if (!profile) {
			setError("A local profile is required.");
			return;
		}
		const parsed = parsedPayload();
		if (!parsed.ok) {
			setIssues([{ severity: "error", message: parsed.message }]);
			setError(parsed.message);
			return;
		}
		const report = validateDraftPayload(kind(), parsed.value);
		setIssues(report.issues.map((issue) => ({ severity: issue.severity, message: issue.message })));
		if (!report.ok) {
			setError("The draft has validation errors and was not published.");
			return;
		}
		if (kind() === "question") {
			const question = parsed.value as GeneratedQuestion;
			const saved = await saveSavedQuestion({ profileId: profile.id, question, tags: ["authored", question.familyId] });
			if (!saved.ok) {
				setError(saved.error.message);
				return;
			}
			setMessage(`Published ${question.title} to Saved work.`);
			return;
		}
		if (kind() === "lesson") {
			const lesson = parsed.value as Lesson;
			if (allLessons.some((core) => core.id === lesson.id)) {
				setError("This lesson identifier belongs to a built-in lesson and cannot be replaced. Choose a new identifier.");
				return;
			}
			const saved = await saveImportedLesson({
				id: lesson.id,
				packageId: "local.authoring",
				importedAt: new Date().toISOString(),
				lesson
			});
			if (!saved.ok) {
				setError(saved.error.message);
				return;
			}
			installImportedLessons([lesson]);
			invalidateSearchIndex();
			setMessage(`Published ${lesson.title} to Learn. It is installed for this profile.`);
			return;
		}
		const collection = parsed.value as { readonly id?: string; readonly name: string; readonly description?: string; readonly questionIds: readonly string[]; readonly lessonIds: readonly string[] };
		const saved = await saveCollection({
			profileId: profile.id,
			id: collection.id,
			name: collection.name,
			description: collection.description ?? "",
			questionIds: collection.questionIds,
			lessonIds: collection.lessonIds
		});
		if (!saved.ok) {
			setError(saved.error.message);
			return;
		}
		setMessage(`Published ${saved.value.name} to Saved work.`);
	};

	const updateKind = (next: DraftKind) => {
		setKind(next);
		setPayloadText(templates[next]);
		setEditingDraftId(null);
		setIssues([]);
		setMessage("");
	};

	const exportPackage = async () => {
		setError("");
		setMessage("");
		const profile = activeProfile();
		if (!profile) {
			setError("A local profile is required.");
			return;
		}
		const [savedResult, collectionsResult] = await Promise.all([listSavedQuestions(profile.id), listCollections(profile.id)]);
		const questions = (savedResult.ok ? savedResult.value : []).map((record: SavedQuestion) => record.question);
		const collections = collectionsResult.ok ? collectionsResult.value : [];
		const result = await createContentPackage({
			id: "local." + profile.id,
			name: manifestName(),
			version: "1.0.0",
			author: manifestAuthor(),
			license: "CC-BY-4.0",
			description: "Locally authored lessons, questions, and collections.",
			curriculumIds: ["ap-physics-1"],
			lessons: allLessonsIncludingImported(),
			questions,
			collections
		});
		if (!result.ok) {
			setError(`${result.error.message} ${result.error.detail ?? ""}`);
			return;
		}
		downloadText(`randphyqugea-${result.value.manifest.id}.json`, exportContentPackageJson(result.value), "application/json;charset=utf-8");
		setMessage(`Package exported with ${allLessonsIncludingImported().length} lessons and ${questions.length} questions.`);
	};

	const importPackage = async (file: File) => {
		setError("");
		setMessage("");
		try {
			const parsed = JSON.parse(await file.text()) as unknown;
			const result = await importContentPackage(parsed);
			if (!result.ok) {
				setError(`${result.error.message} ${result.error.detail ?? ""}`);
				return;
			}
			const profile = activeProfile();
			if (!profile) {
				setError("A local profile is required to store imported questions.");
				return;
			}
			let imported = 0;
			for (const entry of result.value.questions) {
				const question = entry as GeneratedQuestion;
				if (!question || typeof question !== "object" || typeof question.id !== "string") continue;
				const saved = await saveSavedQuestion({ profileId: profile.id, question, tags: ["imported", result.value.manifest.id] });
				if (saved.ok) imported++;
			}
			const importedLessons: Lesson[] = [];
			for (const entry of result.value.lessons) {
				const lesson = entry as Lesson;
				if (!lesson || typeof lesson.id !== "string" || !Array.isArray(lesson.blocks)) continue;
				if (allLessons.some((core) => core.id === lesson.id)) continue;
				const saved = await saveImportedLesson({
					id: lesson.id,
					packageId: result.value.manifest.id,
					importedAt: new Date().toISOString(),
					lesson
				});
				if (saved.ok) importedLessons.push(lesson);
			}
			installImportedLessons(importedLessons);
			invalidateSearchIndex();
			let importedCollections = 0;
			let failedCollections = 0;
			for (const entry of result.value.collections) {
				const collection = entry as { readonly id?: string; readonly name?: string; readonly description?: string; readonly questionIds?: readonly string[]; readonly lessonIds?: readonly string[] };
				if (!collection || typeof collection.name !== "string" || !Array.isArray(collection.questionIds)) continue;
				const saved = await saveCollection({
					profileId: profile.id,
					id: collection.id,
					name: collection.name,
					description: collection.description ?? "",
					questionIds: collection.questionIds.filter((id): id is string => typeof id === "string"),
					lessonIds: Array.isArray(collection.lessonIds) ? collection.lessonIds.filter((id): id is string => typeof id === "string") : []
				});
				if (saved.ok) importedCollections++;
				else failedCollections++;
			}
			setMessage(`Package verified. ${imported} questions added to the library; ${importedLessons.length} lessons installed into Learn; ${importedCollections} collections added to Saved work.`);
			if (failedCollections > 0) setError(`${failedCollections} collections could not be stored. The package remains valid; retry the import after freeing storage.`);
		} catch {
			setError("The selected file is not valid JSON.");
		}
	};

	const mathParsed = createMemo(() => parseMath(mathInput()));
	const mathIssues = createMemo(() => validateMathExpression(mathInput()));
	const unitIssues = createMemo(() => validateUnitString(unitInput()));
	const parsedUnit = createMemo(() => parseUnit(unitInput()));
	const recognizedUnit = createMemo(() => {
		const result = parsedUnit();
		return result.ok ? result.value : null;
	});

	return (
		<div class="page wide">
			<PageHeader
				eyebrow="Create"
				title="Authoring and content packages"
				lede="Draft questions, lessons, and collections under the versioned content schema; validate expression and unit syntax before storing; export or import a package."
			/>

			<div class="tabs" role="tablist" aria-label="Authoring sections">
				<For each={[{ id: "drafts" as Tab, label: "Drafts" }, { id: "packages" as Tab, label: "Packages" }, { id: "tools" as Tab, label: "Validation tools" }]}>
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
			<Show when={message()}>
				<p role="status" class="section-note">{message()}</p>
			</Show>

			<Show when={tab() === "drafts"}>
				<div class="split-layout">
					<div style={{ display: "flex", "flex-direction": "column", gap: "16px", "min-width": "0" }}>
						<Field label="Draft type">
							<select class="select" value={kind()} onChange={(event) => updateKind(event.currentTarget.value as DraftKind)}>
								<option value="question">Question</option>
								<option value="lesson">Lesson</option>
								<option value="collection">Collection</option>
							</select>
						</Field>
						<Field label="Title">
							<input class="input" type="text" value={title()} onInput={(event) => setTitle(event.currentTarget.value)} />
						</Field>
						<Field label="Structured payload (JSON)" hint="The payload is validated against the versioned content contract before it can be stored.">
							<textarea class="textarea" style={{ "min-height": "420px", "font-family": "var(--font-sans)" }} value={payloadText()} onInput={(event) => setPayloadText(event.currentTarget.value)} />
						</Field>
						<div class="control-row">
							<Button onClick={validate} variant="secondary">Validate</Button>
							<Button onClick={save} variant="secondary">{editingDraftId() ? "Update draft" : "Save draft"}</Button>
							<Button onClick={publish} variant="primary">Publish</Button>
						</div>
						<Show when={issues().length > 0}>
							<div class="workspace-panel">
								<h2 class="card-title">Validation report</h2>
								<ul style={{ "font-size": "var(--text-sm)", "padding-left": "18px" }}>
									<For each={issues()}>
										{(issue) => (
											<li style={{ color: issue.severity === "error" ? "var(--danger)" : "var(--warning)" }}>
												{issue.severity}: {issue.message}
											</li>
										)}
									</For>
								</ul>
							</div>
						</Show>
					</div>

					<aside class="sticky-aside">
						<div class="workspace-panel">
							<h2 class="card-title">Saved drafts</h2>
							<Show when={drafts().length > 0} fallback={<p class="section-note">No valid drafts are stored for this profile.</p>}>
								<div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}>
									<For each={drafts()}>
										{(draft) => (
											<div style={{ "border-bottom": "1px solid var(--border)", "padding-bottom": "8px" }}>
												<div style={{ "font-size": "var(--text-sm)", "font-weight": "600" }}>{draft.title}</div>
												<div class="section-note">{draft.kind}, {new Date(draft.updatedAt).toLocaleDateString()}</div>
												<div class="control-row" style={{ "margin-top": "4px" }}>
													<Button
														onClick={() => {
															setKind(draft.kind);
															setTitle(draft.title);
															setPayloadText(JSON.stringify(draft.payload, null, 2));
															setEditingDraftId(draft.id);
															setIssues([]);
															setMessage("");
															setTab("drafts");
														}}
														variant="ghost"
														size="sm"
													>
														Load
													</Button>
													<Button
														onClick={async () => {
															if (!confirm(`Delete draft "${draft.title}"?`)) return;
															const result = await deleteDraft(draft.id);
															if (!result.ok) setError(result.error.message);
															else await refreshDrafts();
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
							</Show>
						</div>
						<Callout tone="note" title="Content integrity">
							Drafts are validated before storage. Imported packages carry a manifest version and integrity hash; mismatches are rejected rather than partially loaded.
						</Callout>
					</aside>
				</div>
			</Show>

			<Show when={tab() === "packages"}>
				<div class="split-layout">
					<div style={{ display: "flex", "flex-direction": "column", gap: "20px" }}>
						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Export a package</h2>
							</div>
							<Field label="Package name">
								<input class="input" type="text" value={manifestName()} onInput={(event) => setManifestName(event.currentTarget.value)} />
							</Field>
							<Field label="Author">
								<input class="input" type="text" value={manifestAuthor()} onInput={(event) => setManifestAuthor(event.currentTarget.value)} />
							</Field>
							<p class="section-note">
								Exports all installed lessons plus this profile's saved questions and collections as a versioned JSON package with a SHA-256 integrity hash when Web Crypto is available.
							</p>
							<Button onClick={exportPackage} variant="primary">Export package</Button>
						</section>

						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Import a package</h2>
							</div>
							<p class="section-note">
								Imported content is verified against the schema and integrity hash before any question is stored. Executable extensions are not supported.
							</p>
							<Button onClick={() => packageInput?.click()} variant="secondary">Choose package file</Button>
							<input
								ref={packageInput}
								type="file"
								accept="application/json,.json"
								style={{ display: "none" }}
								onChange={(event) => {
									const file = event.currentTarget.files?.[0];
									if (file) void importPackage(file);
									event.currentTarget.value = "";
								}}
							/>
						</section>
					</div>
					<aside class="sticky-aside">
						<Callout tone="note" title="Open format">
							The package format is JSON with explicit schema, dependency, licensing, and provenance fields. No proprietary runtime is required to inspect or redistribute exported content.
						</Callout>
						<div class="workspace-panel">
							<h2 class="card-title">Installed imported lessons</h2>
							<Show when={installedLessonIds().size > 0} fallback={<p class="section-note">No imported lessons are installed.</p>}>
								<div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}>
									<For each={[...installedLessonIds()]}>
										{(id) => (
											<div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "8px", "border-bottom": "1px solid var(--border)", "padding-bottom": "6px" }}>
												<span style={{ "font-size": "var(--text-sm)" }}>{lessonById(id)?.title ?? id}</span>
												<Button
													onClick={async () => {
														if (!confirm(`Remove imported lesson "${lessonById(id)?.title ?? id}" from Learn?`)) return;
														const result = await deleteImportedLesson(id);
														if (!result.ok) {
															setError(result.error.message);
															return;
														}
														removeImportedLesson(id);
														invalidateSearchIndex();
														setMessage("Imported lesson removed. The source package is unchanged.");
													}}
													variant="ghost"
													size="sm"
												>
													Remove
												</Button>
											</div>
										)}
									</For>
								</div>
							</Show>
						</div>
					</aside>
				</div>
			</Show>

			<Show when={tab() === "tools"}>
				<div class="split-layout">
					<div style={{ display: "flex", "flex-direction": "column", gap: "24px" }}>
						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Mathematical expression</h2>
							</div>
							<Field label="Expression" hint="Supports infix and common LaTeX notation.">
								<input class="input" type="text" value={mathInput()} onInput={(event) => setMathInput(event.currentTarget.value)} />
							</Field>
							<Show when={mathParsed().ok} fallback={<p class="section-note">The expression has not parsed yet.</p>}>
								<Callout tone="insight" title="Parsed successfully">
									The expression has been converted to a typed expression graph. It is not executed as JavaScript.
								</Callout>
							</Show>
							<Show when={mathIssues().length > 0}>
								<ul style={{ "font-size": "var(--text-sm)", color: "var(--danger)", "padding-left": "18px" }}>
									<For each={mathIssues()}>{(issue) => <li>{issue.message}</li>}</For>
								</ul>
							</Show>
						</section>
						<section class="section">
							<div class="section-header">
								<h2 class="section-title">Unit expression</h2>
							</div>
							<Field label="Unit">
								<input class="input" type="text" value={unitInput()} onInput={(event) => setUnitInput(event.currentTarget.value)} />
							</Field>
							<Show when={recognizedUnit()}>
								{(unit) => (
									<Callout tone="insight" title="Recognized unit">
										Symbol: {unit().symbol}. Dimension: {unit().dimension.L !== 0 || unit().dimension.M !== 0 || unit().dimension.T !== 0 ? `${unit().dimension.L} length, ${unit().dimension.M} mass, ${unit().dimension.T} time` : "dimensionless"}.
									</Callout>
								)}
							</Show>
							<Show when={unitIssues().length > 0}>
								<ul style={{ "font-size": "var(--text-sm)", color: "var(--danger)", "padding-left": "18px" }}>
									<For each={unitIssues()}>{(issue) => <li>{issue.message}</li>}</For>
								</ul>
							</Show>
						</section>
					</div>
					<aside class="sticky-aside">
						<Callout tone="note" title="Validation boundary">
							Mathematical strings are parsed into a typed abstract syntax tree. Unsupported syntax is rejected; the application never evaluates arbitrary input with JavaScript.
						</Callout>
					</aside>
				</div>
			</Show>
		</div>
	);
}
