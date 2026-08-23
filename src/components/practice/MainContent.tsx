import {QuestionCard} from "./QuestionCard";
import {AnswerSection} from "./AnswerSection";
import {ProgressPanel} from "../analytics/ProgressPanel";
/**
 * Main content area mapped to `.main-content > .content-stack`.
 *
 * Composes the question card, the answer section (answer card + results
 * card), and the progress analytics panel. The surrounding
 * `<main id="main-content">` landmark is rendered by `AppShell`, so this
 * component only provides the practice surface layout.
 *
 * Rendered visible by default (no entrance animation) so the primary
 * practice surface can never be hidden behind a JS-driven opacity transition.
 * ponytail: entrance reveal previously gated content behind GSAP opacity:0.
 */
export function MainContent() {
    return (
        <div className="main-content">
            <div className="content-stack grid grid-cols-1 gap-4" data-testid="content-stack">
                <QuestionCard />
                <AnswerSection />
            </div>
            <ProgressPanel />
        </div>
    );
}
