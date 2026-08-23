import {usePracticeStore} from "../stores/practiceStore";
import {MathText} from "../components/MathText";
import {QUESTION_TYPES} from "../types/models";
import type {GeneratedQuestion} from "../types/models";
import type {AnswerInputProps, GradeResult, QuestionSurfaceProps, QuestionTypeExtension} from "./types";
import {questionTypeUIRegistry} from "./registry";
function MultiSelectRenderer({question}: QuestionSurfaceProps) {
	return (
		<div className="question-text">
			<MathText text={question.text} />
		</div>
	);
}
function MultiSelectInput({question, disabled}: AnswerInputProps) {
	const selected = usePracticeStore(state => state.selectedChoiceIndices);
	const setSelected = usePracticeStore(state => state.setSelectedChoiceIndices);
	const toggle = (index: number) => {
		if (disabled) return;
		setSelected(selected.includes(index)
			? selected.filter(i => i !== index)
			: [...selected, index].sort((a, b) => a - b));
	};
	return (
		<div className="choices-container question-choices" role="group" aria-label="Answer choices (select all that apply)">
			{question.choices?.map((choice, index) => {
				const isSelected = selected.includes(index);
				return (
					<button
						key={`${question.id}-ms-${choice}`}
						type="button"
						role="checkbox"
						aria-checked={isSelected}
						tabIndex={0}
						className={isSelected ? "choice-button selected" : "choice-button"}
						disabled={disabled}
						onClick={() => toggle(index)}
						onKeyDown={event => {
							if (event.key === " " || event.key === "Enter") {
								event.preventDefault();
								toggle(index);
							}
						}}
					>
						<span className="choice-text">
							<MathText text={choice} />
						</span>
					</button>
				);
			})}
		</div>
	);
}
function sortAscending(values: number[]): number[] {
	return [...values].sort((a: number, b: number) => a - b);
}
function grade(submitted: unknown, question: GeneratedQuestion): GradeResult {
	const chosen = Array.isArray(submitted) ? submitted.filter((value): value is number => typeof value === "number") : [];
	const correct = question.correct_indices ?? [];
	const sortedChosen = sortAscending(chosen);
	const sortedCorrect = sortAscending(correct);
	const isCorrect = sortedChosen.length === sortedCorrect.length && sortedChosen.every((value, index) => value === sortedCorrect[index]);
	return {isCorrect, score: isCorrect ? 1 : 0};
}
/** Multi-select ("select all that apply") question type. Self-registers on import. */
export const multiSelectExtension: QuestionTypeExtension = {
	type: QUESTION_TYPES.MS,
	label: "Multi-select",
	Renderer: MultiSelectRenderer,
	AnswerInput: MultiSelectInput,
	grade,
};
questionTypeUIRegistry.register(multiSelectExtension);
