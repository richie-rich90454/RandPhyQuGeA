import {QuestionCard} from "./QuestionCard";
import {AnswerComposer, ResultsCard} from "./AnswerSection";
import {ProgressPanel} from "../analytics/ProgressPanel";
/**
 * Main content area: two-column practice surface.
 *
 * Left column holds the question and the answer composer (input + actions);
 * the right column holds the feedback/results card. Stacks to a single
 * column below the `lg` breakpoint. The progress analytics panel spans the
 * full width beneath both columns. Rendered visible by default so the
 * primary practice surface can never be hidden behind a JS animation.
 */
export function MainContent() {
    return (
        <div className="main-content">
            <div className="practice-columns grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]" data-testid="content-stack">
                <div className="practice-primary flex flex-col gap-4 min-w-0">
                    <QuestionCard />
                    <AnswerComposer />
                </div>
                <aside className="practice-secondary min-w-0" aria-label="Feedback">
                    <ResultsCard />
                </aside>
            </div>
            <ProgressPanel />
        </div>
    );
}
