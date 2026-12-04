import { createRng } from "../core/rng";
import { ALL_FAMILIES } from "./families";
import type { GeneratedQuestion, GenerationRequest, QuestionFamily } from "./types";
import { validateQuestion } from "./validate";
export const contentVersion = "2026.12.1";
export function allFamilies(): readonly QuestionFamily[] {
	return ALL_FAMILIES;
}
export function findFamily(id: string): QuestionFamily | undefined {
	return ALL_FAMILIES.find((family) => family.id === id);
}
export interface FamilyFilter {
	readonly unitIds?: readonly string[];
	readonly topicIds?: readonly string[];
	readonly objectiveIds?: readonly string[];
	readonly formats?: readonly string[];
}
function matchesFilter(values: readonly string[], requested: readonly string[] | undefined): boolean {
	if (!requested || requested.length === 0) return true;
	return values.some((value) => requested.includes(value));
}
export function listFamilies(filter?: FamilyFilter): QuestionFamily[] {
	return ALL_FAMILIES.filter(
		(family) =>
			matchesFilter(family.unitIds, filter?.unitIds) &&
			matchesFilter(family.topicIds, filter?.topicIds) &&
			matchesFilter(family.objectiveIds, filter?.objectiveIds) &&
			matchesFilter(family.formats, filter?.formats)
	);
}
function resolveDifficulty(family: QuestionFamily, requested: number): number {
	if (!Number.isFinite(requested)) throw new Error("Question difficulty must be a finite number.");
	const bounded = Math.min(1, Math.max(0, requested));
	const minimum = family.difficultyRange[0];
	const maximum = family.difficultyRange[1];
	return Math.min(maximum, Math.max(minimum, bounded));
}
export interface GenerateQuestionRequest {
	readonly familyId: string;
	readonly seed: string;
	readonly difficulty: number;
}
export function generateQuestion(request: GenerateQuestionRequest): GeneratedQuestion {
	const family = findFamily(request.familyId);
	if (!family) throw new Error(`Unknown question family "${request.familyId}". Call allFamilies() to list the available families.`);
	if (!request.seed || request.seed.trim().length === 0) throw new Error("A nonempty seed is required to generate a question.");
	const difficulty = resolveDifficulty(family, request.difficulty);
	const rng = createRng(request.seed, `family:${family.id}:difficulty:${difficulty.toFixed(2)}`);
	const question = family.generate({ seed: request.seed, difficulty, rng, contentVersion });
	const audit = validateQuestion(question);
	if (!audit.passed) {
		const messages = audit.issues.filter((entry) => entry.severity === "error").map((entry) => `${entry.code}: ${entry.message}`).join("; ");
		throw new Error(`Family "${family.id}" generated an invalid question: ${messages}`);
	}
	return question;
}
export function generateQuestions(request: GenerationRequest): GeneratedQuestion[] {
	if (!Number.isInteger(request.count) || request.count < 0) throw new Error("Generation count must be a nonnegative integer.");
	if (request.count > 200) throw new Error("Generation count is bounded at 200 questions per request.");
	if (!request.seed || request.seed.trim().length === 0) throw new Error("A nonempty seed is required to generate questions.");
	let pool = listFamilies({ unitIds: request.unitIds, objectiveIds: request.objectiveIds, formats: request.formats });
	if (request.familyIds && request.familyIds.length > 0) {
		const allowed = new Set(request.familyIds);
		pool = pool.filter((family) => allowed.has(family.id));
	}
	pool = pool.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
	if (pool.length === 0) throw new Error("No question families match the requested filters. Relax the unit, objective, format, or family filters.");
	if (request.count === 0) return [];
	const selection = createRng(request.seed, "generation-selection");
	const start = selection.int(0, pool.length - 1);
	const questions: GeneratedQuestion[] = [];
	for (let index = 0; index < request.count; index++) {
		const family = pool[(start + index) % pool.length]!;
		const seed = `${request.seed}:${index}`;
		questions.push(generateQuestion({ familyId: family.id, seed, difficulty: request.difficulty }));
	}
	return questions;
}
export { validateQuestion };
export type { FamilyFilter as ListFamiliesFilter };
