import type {QuestionTypeExtension} from "./types";
/** Registry mapping a question `type` to its UI extension (renderer + input + grader). */
export class QuestionTypeUIRegistry {
	private readonly map = new Map<string, QuestionTypeExtension>();
	public register(extension: QuestionTypeExtension): void {
		this.map.set(extension.type, extension);
	}
	public get(type: string): QuestionTypeExtension | undefined {
		return this.map.get(type);
	}
	public has(type: string): boolean {
		return this.map.has(type);
	}
}
/** Shared registry instance. Question-type modules self-register on import. */
export const questionTypeUIRegistry = new QuestionTypeUIRegistry();
