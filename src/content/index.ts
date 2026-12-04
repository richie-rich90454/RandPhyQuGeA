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
export function lessonsForUnit(unitId: string): readonly Lesson[] {
	return allLessons.filter((lesson) => lesson.unitId === unitId);
}
export function lessonById(id: string): Lesson | undefined {
	return lessonIndex.get(id);
}
export function lessonsForTopic(topicId: string): readonly Lesson[] {
	return allLessons.filter((lesson) => lesson.topicIds.includes(topicId));
}
