import {useState} from "react";
import {ArrowDown, ArrowUp} from "@phosphor-icons/react";
import {usePracticeStore} from "../stores/practiceStore";
import {MathText} from "../components/MathText";
import {QUESTION_TYPES} from "../types/models";
import type {GeneratedQuestion} from "../types/models";
import type {GradeResult, QuestionSurfaceProps, QuestionTypeExtension} from "./types";
import {questionTypeUIRegistry} from "./registry";
function OrderingRenderer({question}: QuestionSurfaceProps) {
	return (
		<div className="question-text">
			<MathText text={question.text} />
		</div>
	);
}
function OrderingInput({question, disabled}: {question: GeneratedQuestion; disabled?: boolean}) {
	const setUserAnswer = usePracticeStore(state => state.setUserAnswer);
	const choices = question.choices ?? [];
	const [order, setOrder] = useState<number[]>(() => choices.map((_, index) => index));
	const move = (position: number, delta: -1 | 1) => {
		if (disabled) return;
		const target = position + delta;
		if (target < 0 || target >= order.length) return;
		const next = [...order];
		const temp = next[position];
		const other = next[target];
		if (temp === undefined || other === undefined) return;
		next[position] = other;
		next[target] = temp;
		setOrder(next);
		setUserAnswer(next.join(","));
	};
	return (
		<div className="choices-container ordering-list" role="group" aria-label="Arrange the items">
			{order.map((choiceIndex, position) => (
				<div key={`${question.id}-or-${choiceIndex}`} className="ordering-item">
					<span className="ordering-position">{position + 1}</span>
					<span className="ordering-label">
						<MathText text={choices[choiceIndex] ?? ""} />
					</span>
					<span className="ordering-controls">
						<button type="button" className="icon-button" aria-label={`Move item ${position + 1} up`} disabled={disabled || position === 0} onClick={() => move(position, -1)}>
							<ArrowUp weight="bold" size={14} aria-hidden="true" />
						</button>
						<button type="button" className="icon-button" aria-label={`Move item ${position + 1} down`} disabled={disabled || position === order.length - 1} onClick={() => move(position, 1)}>
							<ArrowDown weight="bold" size={14} aria-hidden="true" />
						</button>
					</span>
				</div>
			))}
		</div>
	);
}
function grade(submitted: unknown, question: GeneratedQuestion): GradeResult {
	const submittedOrder = typeof submitted === "string" ? submitted.split(",").map(part => Number(part)) : [];
	const correct = question.correct_indices ?? [];
	const isCorrect = submittedOrder.length === correct.length && correct.every((value, index) => submittedOrder[index] === value);
	return {isCorrect, score: isCorrect ? 1 : 0};
}
/** Ordering ("arrange the steps") question type. Self-registers on import. */
export const orderingExtension: QuestionTypeExtension = {
	type: QUESTION_TYPES.OR,
	label: "Ordering",
	Renderer: OrderingRenderer,
	AnswerInput: ({question, disabled}) => <OrderingInput question={question} disabled={disabled} />,
	grade,
};
questionTypeUIRegistry.register(orderingExtension);
