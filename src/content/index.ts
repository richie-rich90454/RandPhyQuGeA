import { createSignal } from "solid-js";
import type { Lesson } from "./types";
import { unit1Lessons } from "./lessons/unit1";
import { unit2Lessons } from "./lessons/unit2";
import { unit3Lessons } from "./lessons/unit3";
import { unit4Lessons } from "./lessons/unit4";
import { unit5Lessons } from "./lessons/unit5";
import { unit6Lessons } from "./lessons/unit6";
import { unit7Lessons } from "./lessons/unit7";
import { unit8Lessons } from "./lessons/unit8";
export const allLessons: readonly Lesson[] = [
	...unit1Lessons,
	...unit2Lessons,
	...unit3Lessons,
	...unit4Lessons,
	...unit5Lessons,
	...unit6Lessons,
	...unit7Lessons,
	...unit8Lessons
];
export const lessonIndex: ReadonlyMap<string, Lesson> = new Map(allLessons.map((lesson) => [lesson.id, lesson]));
const [importedLessons, setImportedLessons] = createSignal<readonly Lesson[]>([]);
export function allLessonsIncludingImported(): readonly Lesson[] {
	return importedLessons().length === 0 ? allLessons : [...allLessons, ...importedLessons()];
}
export function installedLessonIds(): ReadonlySet<string> {
	return new Set(importedLessons().map((lesson) => lesson.id));
}
export function installImportedLessons(lessons: readonly Lesson[]): void {
	const current = new Map(importedLessons().map((lesson) => [lesson.id, lesson]));
	for (const lesson of lessons) {
		if (!lesson || typeof lesson.id !== "string" || lessonIndex.has(lesson.id)) continue;
		current.set(lesson.id, lesson);
	}
	setImportedLessons([...current.values()]);
}
export function removeImportedLesson(id: string): void {
	setImportedLessons(importedLessons().filter((lesson) => lesson.id !== id));
}
export function lessonsForUnit(unitId: string): readonly Lesson[] {
	return allLessonsIncludingImported().filter((lesson) => lesson.unitId === unitId);
}
export function lessonById(id: string): Lesson | undefined {
	return lessonIndex.get(id) ?? importedLessons().find((lesson) => lesson.id === id);
}
export function lessonsForTopic(topicId: string): readonly Lesson[] {
	return allLessonsIncludingImported().filter((lesson) => lesson.topicIds.includes(topicId));
}
