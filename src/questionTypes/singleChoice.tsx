import {useRef, type KeyboardEvent} from "react";
import {usePracticeStore} from "../stores/practiceStore";
import {MathText} from "../components/MathText";
import {choiceLetter} from "../lib/utils";
import type {GeneratedQuestion} from "../types/models";
import type {GradeResult, QuestionSurfaceProps, QuestionTypeExtension} from "./types";
/** Shared renderer: the question prompt with inline LaTeX support. */
export function QuestionTextRenderer({question}: QuestionSurfaceProps) {
	return (
		<div className="question-text">
			<MathText text={question.text} />
		</div>
	);
}
function SingleChoiceInput({question, disabled}: {question: GeneratedQuestion; disabled?: boolean}) {
	const selected = usePracticeStore(state => state.selectedChoiceIndex);
	const selectChoice = usePracticeStore(state => state.selectChoice);
	const containerRef = useRef<HTMLDivElement>(null);
	const choices = question.choices ?? [];
	if (choices.length === 0) return null;
	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const count = choices.length;
		const currentIndex = selected >= 0 ? selected : -1;
		let nextIndex: number | null = null;
		if (event.key === "ArrowDown" || event.key === "ArrowRight") {
			nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % count;
		} else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
			nextIndex = currentIndex < 0 ? count - 1 : (currentIndex - 1 + count) % count;
		}
		if (nextIndex !== null) {
			event.preventDefault();
			selectChoice(nextIndex);
			requestAnimationFrame(() => {
				containerRef.current?.querySelector<HTMLButtonElement>(`[data-choice-index="${nextIndex}"]`)?.focus();
			});
		}
	};
	return (
		<div
			ref={containerRef}
			className="choices-container question-choices"
			id="mcq-choices-container"
			role="radiogroup"
			aria-label="Answer choices"
			onKeyDown={handleKeyDown}
		>
			{choices.map((choice, index) => (
				<button
					key={`${question.id}-choice-${index}`}
					type="button"
					role="radio"
					aria-checked={selected === index}
					tabIndex={selected === index ? 0 : -1}
					data-choice-index={index}
					className={selected === index ? "choice-button selected" : "choice-button"}
					disabled={disabled}
					onClick={() => selectChoice(index)}
				>
					<span className="choice-letter" aria-hidden="true">{choiceLetter(index)}</span>
					<span className="choice-text">
						<MathText text={choice} />
					</span>
				</button>
			))}
		</div>
	);
}
function gradeSingleChoice(submitted: unknown, question: GeneratedQuestion): GradeResult {
	const index = typeof submitted === "number" ? submitted : Number(submitted);
	const choice = question.choices?.[index];
	const isCorrect = typeof choice === "string"
		&& choice.trim().toLowerCase() === question.answer.trim().toLowerCase();
	return {isCorrect, score: isCorrect ? 1 : 0};
}
/** Build an extension for single-pick choice types (MC, TF). */
export function makeSingleChoiceExtension(type: string, label: string): QuestionTypeExtension {
	return {
		type,
		label,
		Renderer: QuestionTextRenderer,
		AnswerInput: ({question, disabled}) => <SingleChoiceInput question={question} disabled={disabled} />,
		grade: gradeSingleChoice,
	};
}
/** Build an extension for free-text types (SA, FB, NE); the textarea lives in the answer card. */
export function makeTextExtension(type: string, label: string): QuestionTypeExtension {
	return {
		type,
		label,
		Renderer: QuestionTextRenderer,
		AnswerInput: () => null,
		grade: (submitted, question) => {
			const answer = typeof submitted === "string" ? submitted.trim().toLowerCase() : "";
			const isCorrect = answer !== "" && answer === question.answer.trim().toLowerCase();
			return {isCorrect, score: isCorrect ? 1 : 0};
		},
	};
}
