import {describe, it, expect, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import {MainContent} from "../MainContent";
vi.mock("../QuestionCard", () => ({
	QuestionCard: () => <div data-testid="question-card" />,
}));
vi.mock("../AnswerSection", () => ({
	AnswerComposer: () => <div data-testid="answer-composer" />,
	ResultsCard: () => <div data-testid="results-card" />,
}));
vi.mock("../../analytics/ProgressPanel", () => ({
	ProgressPanel: () => <div data-testid="progress-panel" />,
}));
describe("MainContent", () => {
	it("renders a responsive two-column practice layout", () => {
		render(<MainContent />);
		const stack = screen.getByTestId("content-stack");
		expect(stack.className).toContain("practice-columns");
		expect(stack.className).toContain("grid-cols-1");
		expect(stack.className).toContain("lg:grid-cols-");
	});
	it("places question and composer in the primary column and feedback aside", () => {
		render(<MainContent />);
		const primary = screen.getByTestId("question-card").parentElement;
		expect(primary?.className).toContain("practice-primary");
		expect(screen.getByTestId("answer-composer").parentElement).toBe(primary);
		const secondary = screen.getByTestId("results-card").parentElement;
		expect(secondary?.className).toContain("practice-secondary");
		expect(screen.getByTestId("progress-panel")).toBeDefined();
	});
});
