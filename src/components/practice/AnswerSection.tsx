import {useEffect} from "react";
import {Check, ArrowRight} from "@phosphor-icons/react";
import {usePracticeStore} from "../../stores/practiceStore";
import {useAnswerActions} from "../../hooks/useAnswerActions";
import {Button} from "../ui";
import {AnswerCard} from "./AnswerCard";
import {ResultsCard} from "./ResultsCard";
export {ResultsCard};
/**
 * Answer input card plus primary actions (Check / Next). The interactive
 * half of the answer flow; paired with {@link ResultsCard} by layouts that
 * want feedback in a separate column.
 */
export function AnswerComposer() {
	const showFeedback = usePracticeStore(state => state.showFeedback);
	const {canSubmit, canAdvance, isSubmitting, submit, advance, handleKeyDown} = useAnswerActions();
	useEffect(() => {
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [handleKeyDown]);
	return (
		<div className="answer-card-wrapper">
			<AnswerCard />
			<div className="answer-actions">
				{showFeedback ? (
					<Button
						variant="primary"
						size="md"
						rightIcon={<ArrowRight weight="bold" />}
						onClick={advance}
						disabled={!canAdvance || isSubmitting}
						loading={isSubmitting}
					>
						Next
					</Button>
				) : (
					<Button
						variant="primary"
						size="md"
						leftIcon={<Check weight="bold" />}
						onClick={submit}
						disabled={!canSubmit || isSubmitting}
						loading={isSubmitting}
					>
						Check
					</Button>
				)}
			</div>
		</div>
	);
}
/**
 * Answer section grid mapped to `.answer-section`.
 *
 * Composes the composer (input + actions) and the results feedback card.
 * On wide screens the parent layout places these side by side; stacked on
 * mobile. Global keyboard shortcuts (1-4 for MCQ choices, Enter/Shift+Enter)
 * are attached at the composer level so they apply to the whole surface.
 */
export function AnswerSection() {
	return (
		<div className="answer-section">
			<AnswerComposer />
			<ResultsCard />
		</div>
	);
}
